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
| `@action <id> <action>` | One-shot animation without speaking. |
| `@emote <id> <emote>` | Pop an icon without speaking. |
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

**Music:** `theme pastoral playful tension sad wonder triumph night think storm warm mystery none`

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
