# Virtue Valley Script Format (`.vvs`)

A screenplay-like plain-text format. The engine turns it into a fully animated, voiced, scored and subtitled 1080p video, so **only the vocabulary listed here exists**. Validate with:

```
python3 tools/validate.py scripts/ep01_honesty.vvs
```

Lines starting with `#` are comments. Blank lines are ignored.

---

## 1. Header (top of file)

```
EPISODE: 1
VIRTUE: Honesty
TITLE: The Cracked Honey Pot
MANTRA: Tell the truth, set your heart free!
LOGLINE: One sentence for the YouTube description.
THUMB_TEXT: WHO BROKE IT?          # 2–4 punchy words, ALL CAPS
THUMB_CHAR: gigi                   # character on the thumbnail
THUMB_EMOTION: scared              # an emotion from §4
THUMB_PROP: honeypot_cracked       # a prop from §6 (or none)
THUMB_SETTING: bakery              # a setting from §5
```

## 2. Segments

Each segment starts with a line `=== TYPE | key=value | key=value`.

| TYPE | Params | Body |
|---|---|---|
| `COLD_OPEN` | `setting`, `time`, `weather`, `music` | dialogue + directives |
| `TITLE` | – | **empty** (automatic theme intro) |
| `STORY` | `setting`, `time`, `weather`, `music`, `chapter="Chapter title"`, `bridge=` (river only) | dialogue + directives |
| `QUESTION` | `kind=choice|predict|think|spot`, `seconds=5` | `Q:`, `A:`, `B:`, optional `C:`, dialogue, one `@countdown`, dialogue |
| `MANTRA` | – | optional dialogue said **before** the automatic chant |
| `SEED` | `time`, `music` (setting is always `virtue_tree`) | dialogue + directives; include `@fx seed_glow` where the fruit lights up |
| `QUIZ` | – | exactly 3 blocks of `Q:` `A:` `B:` `C:` `ANSWER:` `WHY:` |
| `MISSION` | – | `TEXT:` (the mission sentence) + NARRATOR lines |
| `GROWNUPS` | – | 2–3 `POINT:` lines (shown on screen) + `HOST:` lines (spoken) |
| `TEASER` | `setting`, `time`, `weather`, `music` | dialogue + directives (start with NARRATOR "Next time on Virtue Valley…") |
| `OUTRO` | – | **empty** (automatic goodbye) |

Required order: `COLD_OPEN`, `TITLE`, `STORY` (the recap at `setting=virtue_tree`), more `STORY`/`QUESTION` segments, `MANTRA`, `SEED`, `QUIZ`, `MISSION`, `GROWNUPS`, `TEASER`, `OUTRO`.
Use **exactly two** `QUESTION` segments, placed between story chapters.

Scene params: `time=dawn|day|sunset|night` (default day), `weather=clear|cloudy|rain|storm` (default clear), `music=` a cue from §8.

## 3. Dialogue lines

```
SPEAKER: Text to be spoken.
SPEAKER (mod, mod, mod): Text to be spoken.
```

Speakers: `NARRATOR`, `BO`, `CLOVER`, `GIGI`, `SHELLY`, `RUBY`, `BENNY`, `CODY`, `BRIJ`, `APPLEWOOD`, `ALL` (all six young friends in chorus), `HOST` (GROWNUPS only).

Every speaking character other than NARRATOR/HOST must be on stage (`@cast` or `@enter`) in that segment. `ALL` makes every young friend on stage speak.

**Mods** (any order, comma-separated):
- an **emotion** (§4) — the face changes and stays until changed again
- an **action** (§4) — a one-shot body animation
- an **emote** (§4) — a little icon pops above the head
- `look=<id>` — whom they look at (default: whoever spoke last)
- `shot=close|medium|wide` — camera hint (default: automatic cinematography)
- `whisper`, `shout`, `slow`, `fast` — delivery

Keep each line ≤ 35 words. Children's lines short and punchy; Bo can be a little longer.
Spell sounds the way they should be spoken: `Hmm-hmm.`, `Leaping lettuce!`, `B-a-a-ah-bother.`

## 4. Emotions, actions, emotes

**Emotions:** `neutral happy joyful excited sad hurt worried scared angry surprised guilty proud thinking sleepy determined embarrassed loving shy sneaky tired`

**Actions:** `jump hop bounce shake tremble nod headshake shrink spin wiggle lean wave cheer point sigh bow hug`

**Emotes:** `exclaim question heart sparkle sweat zzz music idea storm tear anger dots star`

## 5. Settings

`meadow virtue_tree bakery garden river fair forest orchard cottage pond hilltop`
(River extra param: `bridge=whole|broken|wobbly|new|none`.)

## 6. Props

`honeypot honeypot_cracked honeypot_golden honey_cakes basket lantern scroll map trophy notebook story_stone wax_apple sweet_apple wagon wagon_broken watering_can seed_bag sunflowers flower sack plank hammer rope spectacles scarf cake pebble chart invitation paintbrush paint_pot bell wool_thread sign balloon mud checklist book water_jug banana_peel`

## 7. Directives (lines starting with `@`)

| Directive | Meaning |
|---|---|
| `@cast <id> <x> [emotion] [facing=left|right] [y=ground|mid|high]` | Character on stage when the segment starts. `x` is 0.0 (left) … 1.0 (right); use 0.15–0.85. |
| `@enter <id> <x> [from=left|right] [emotion]` | Character walks in. |
| `@exit <id> [to=left|right]` | Character walks off. |
| `@move <id> <x> [y=ground|mid|high]` / `@run <id> <x>` | Walk / run to a new spot (y=high to climb up onto something). |
| `@face <id> left|right` | Turn. |
| `@emotion <id> <emotion>` | Change face without speaking. |
| `@action <id> <action>` | One-shot animation without speaking. Comedy actions: `laugh` (a real belly laugh: rocks back, shakes, doubles over), `giggle` (small, shy giggle), `tumble` (harmless pratfall: arms fly up, bump! onto the bottom, a dizzy wobble; the character ends SITTING, so follow with `@pose <id> stand` when they get up), `doubletake` (looks, looks away, looks BACK with a little jump), `flail` (windmilling arms: slipping, wobbling). |
| `@emote <id> <emote>` | Pop an icon without speaking. |
| `@pose <id> sit\|lie\|sleep\|nap\|doze\|stand` | Change body posture and HOLD it until the next `@pose` (a walk/run stands them up first). `sit` = really sits down on the ground (or on the seat, if at y=mid); `lie` = lies down, awake; `sleep` = lies down on a pillow under a quilt, eyes closed, breathing, drifting Z's; `nap` = lies down asleep on the grass (no quilt); `doze` = falls asleep sitting up, chin drooping; `stand` = gets up. Before a segment's first line the posture is set instantly (the scene opens with them already asleep/seated). Whenever dialogue or narration says someone sits, sleeps, lies down, naps, dozes off, wakes up or stands up, stage it with `@pose`. |
| `@prop <prop> <x> [y=ground|table|shelf|high] [scale=1.0]` | Place a prop. |
| `@unprop <prop>` | Remove a prop. |
| `@swap <old_prop> <new_prop>` | Replace a prop in place (e.g. honeypot → honeypot_cracked). |
| `@give <prop> <id>` | The character now holds the prop. |
| `@drop <prop>` | The holder puts the prop on the ground. |
| `@sfx <name>` | Sound effect (§8). |
| `@fx <name> [target]` | Visual effect (§9). |
| `@pause <seconds>` | Silent beat (0.3–4). |
| `@caption <text>` | Small on-screen caption, e.g. `@caption Later that afternoon...` |
| `@music <cue>` | Change music mid-segment. |
| `@memory on` / `@memory off` | Dreamy sepia "memory" look for flashbacks. |
| `@countdown` | (QUESTION only) the think-time countdown happens here. |

Directives take effect at that point in time, in order.

## 8. Music cues & sound effects

**Music:** `theme pastoral playful tension sad wonder triumph night think storm warm mystery reverent parable none`
(`reverent` is hushed harp + choir with no percussion, the default under VERSE and PRAYER; `parable` is a lilting harp-and-flute storytelling tune, the default under PARABLE.)

**SFX:** `crash crack pop whoosh ding sparkle chime tick bell thunder splash boing knock magic drumroll applause birds wind heartbeat snore slide page gulp tada rustle`

## 9. Visual effects (`@fx`)

| fx | Effect |
|---|---|
| `flash` | white flash |
| `lightning` | lightning flash (use with `@sfx thunder`) |
| `screen_shake` | camera shake |
| `sparkles [id]` | sparkle burst (on a character, or centre) |
| `hearts [id]` | floating hearts |
| `confetti` | celebration confetti |
| `ripple` | ripples spreading on water (pond/river) |
| `seed_glow` | (SEED) the new Virtue Fruit lights up |
| `rain_on` / `rain_off` | start/stop rain |
| `fireflies_on` / `fireflies_off` | fireflies |
| `stone <id>` | a grey guilt-stone appears and follows the character |
| `stone_grow` | the guilt stone grows bigger and heavier |
| `stone_crumble` | the stone crumbles into sparkles |
| `glow <id>` | warm golden aura around a character |
| `unglow <id>` | remove aura |
| `spots <id>` | brown spots appear on a character (Ep 3) |
| `bloom` | blossoms burst open on the trees |
| `golden_blossom` | (finale) the Virtue Tree's Golden Blossom blooms |
| `lanterns` | glowing lanterns float up into the sky |
| `leaves_fall` | leaves drift down |
| `timelapse` | sun and moon race across the sky — "days later" |
| `splash` | water splash |
| `dim` / `undim` | darken the scene (sad moment) / restore |

---

## 10. Series 2 and later (faith segments)

Add `SERIES: 2` as the first header line. Everything above still applies, plus the following.

**Required order (Series 2+):** `COLD_OPEN`, `TITLE`, `STORY` (recap at `setting=vine_arbor`), story chapters with exactly two `QUESTION`s between them, one `PARABLE` (usually inside the mentor chapter, right after Grandpa Bo says "Let me tell you a story from the Good Book"), the resolution chapter(s), `VERSE`, one or two `DIAGRAM`s, `SEED` (at the `vine_arbor`), `QUIZ`, `PRAYER`, `MISSION`, `GROWNUPS`, `TEASER`, `OUTRO`. `MANTRA` is optional (0 or 1): the memory verse now does the repeat-after-me job.

New setting: `vine_arbor` — the Spirit Vine on its wooden arbor at the top of the valley, where the Spirit Fruits grow. New music cues: `reverent` (soft, prayerful), `parable` (warm storytelling with harp and flute).

New props: `kite kite_broken nest seedling painting painting_ruined toy_lamb bread_loaf flowerpot umbrella picnic_blanket sandcastle sandcastle_broken medal bible`.
New fx: `vine_glory` (finale only: the whole Spirit Vine bursts into golden light).

### `VERSE` — memory verse (automatic recall game)
```
=== VERSE | ref="1 Corinthians 13:4"
TEXT: Love is patient and is kind.
BO (loving): God's Word has a treasure for us today.
```
- `TEXT:` must be an **exact** excerpt of the World English Bible (the validator checks it against `tools/bible.py`; Old Testament "Yahweh" is written "the LORD"). Max 30 words; 8–20 is ideal for children.
- 0–2 intro lines (BO, CLOVER, APPLEWOOD or NARRATOR). Then the engine runs the game by itself: Grandpa Bo reads the verse on an open Bible with each word lighting up → the friends say it together → some words hide (blanks) and the child fills them in → most words hide → the reference is read ("First Corinthians thirteen, four") → celebration.

### `PARABLE` — shadow-puppet Bible story
A lantern-lit puppet theatre: black silhouettes on a glowing cloth screen, with the six friends sitting in front of it as the audience (any friend can whisper a line; they are always "on stage" here). Told mainly by `BO` and `NARRATOR`.
```
=== PARABLE | title="The Good Samaritan" | ref="Luke 10:30-37" | mood=day
@scene road
@puppet trav man 0.2 facing=right
BO (thinking): Once, Jesus told a story about a man walking down a lonely road.
@pmove trav 0.45
@puppet rob1 man 0.9 facing=left
...
```
Directives (PARABLE only):
| Directive | Meaning |
|---|---|
| `@scene <backdrop> [mood=…]` | Switch the painted silhouette backdrop (a curtain swish). Backdrops: `road pasture sea city field palace_hall cave garden mountain desert village`. |
| `@mood <mood>` | Change the screen's light: `dawn day sunset night storm`. |
| `@puppet <id> <kind> <x> [facing=left|right] [y=ground|high|water|back] [scale=1.0]` | A puppet pops onto the screen. `id` is your own short name. `y=water` sits a boat on the sea line; `y=back` is smaller and further away. |
| `@pmove <id> <x> [speed=walk|run|slow]` | Walk / run to a new spot (bobbing walk cycle). |
| `@pact <id> <action>` | Pose: `stand kneel pray lie sleep sit raise point bow wave carry hug fall jump cower give help lookup shake`. `jump`, `bow`, `wave`, `shake` are one-shots; the rest hold until changed. |
| `@pface <id> left|right` | Turn around. |
| `@pexit <id> [left|right]` | Walk off the screen. |
| `@pfx <fx> [id]` | `rain_on rain_off storm_on storm_off lightning rainbow shake dove hearts`, `glow <id>` / `unglow <id>` (a soft holy light around a puppet). |
| `@pause`, `@sfx`, `@music` | As usual. |

Puppet kinds — people: `man woman boy girl elder king soldier shepherd priest jesus lame` (`lame` = a man walking with a crutch; `jesus` is drawn as a robed figure with a soft glow, never with a face). Animals: `sheep lamb donkey lion dove camel elephant giraffe`. Scenery objects (also placed with `@puppet`): `boat ark house palace throne table palm olive bush rock well wheat vine campfire tent`.

Camera: the theatre starts wide (title curtain, curtains opening), then pushes in so the screen fills the frame while the story is told. It pulls back to show the friends in the front row whenever one of them speaks, at every `@scene` swish, and for the closing curtain. So a friend's line inside a PARABLE doubles as a reaction shot: use one or two.

Puppets in a boat: any person or animal with `y=water` rides in the nearest boat: kept inside the hull, rocking and heaving with it. A sleeping (`@pact <id> sleep`) puppet shows rising "z z z".

Keep it 150–230 spoken words (1½–2 minutes), 4–8 puppets, 2–3 scene changes at most. Retell the Bible story faithfully and simply (no invented miracles, no added characters with names), then let one friend connect it to the valley story.

### `DIAGRAM` — the idea, drawn
```
=== DIAGRAM | kind=path | title="Two Ways to Wait"
STEP: left | Grab the swing | anger
STEP: l1 | Pip falls and cries | tear
STEP: right | Wait for my turn | heart
STEP: r1 | Everyone gets to play | music
NARRATOR: When we have to wait, we can choose one of two paths.
@reveal left
...
```
- `kind=path` — a road that forks into two paths (cause → effect). Slots: `left l1 l2 l3` (the unwise path, drawn on the left) and `right r1 r2 r3` (the wise path, on the right).
- `kind=seeds` — the episode's Spirit Fruit cut open, with three seeds = the three parts of the virtue (e.g. *Stop · Breathe · Trust*). Slots: `s1 s2 s3`.
- `kind=chart` — two columns, "is" and "is not" (examples and non-examples). Slots `is1 is2 is3 not1 not2 not3`; set the column titles with `yes="Love is…"` and `no="Love is not…"`.
- `STEP: <slot> | <text ≤ 34 characters> | <icon>`; icons: `exclaim question heart sparkle sweat zzz music idea storm tear anger dots star smile frown hands gift clock sun cloud book pray seed`.
- Speakers: NARRATOR, BO, or the friends. `@reveal <slot>` makes a step appear at that moment (put it just before the line that explains it). Every STEP should be revealed.

### `PRAYER`
```
=== PRAYER
SHELLY (loving): Dear God, thank you for loving us first.
SHELLY (loving): Please help me be patient when waiting is hard.
ALL (loving): Amen!
```
2–4 short, simple lines in a child's own words (thank God, ask for help with today's fruit, pray for someone else), then `ALL: Amen!`. The friends bow their heads under the evening sky.

### `GROWNUPS` additions
Add one or two `TALK:` lines: family discussion questions shown on the card (e.g. `TALK: When is it hardest for you to be patient?`). The `HOST` may invite parents to share their child's "fruit moments" with other parents.

## Voice tags inside dialogue (Season scripts)

A line may carry up to two voice tags, spoken by the actor and hidden from the subtitles:
`[laugh]`, `[chuckle]`, `[gasp]`, `[sigh]`. Put a laugh or chuckle at the START of the line or between
sentences, not at the very end (an end laugh is often dropped). A line may be only a tag, e.g.
`ALL (joyful, laugh): [laugh]` — the whole group laughs together. Pair big laughs with the `laugh`
action (as a mod or an `@action`) so the laughter is SEEN as well as heard.

