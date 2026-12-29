# सब्ज़ी सितारे (Sabzi Sitare) — episode script schema

A series of 20 animated Hindi learning videos for children aged 3–8. Each episode stars one
vegetable as a talking cartoon character, with the host **मिट्ठू** (Mitthu), a cheerful green
parrot. `01_tamatar.json` is the reference episode: match its tone, length and quality.

The engine adds its own fixed host lines: the greeting, section announcements, the quiz
countdown, the series catchphrase "सब्ज़ी खाओ, ताक़त पाओ!" and the goodbye. So the JSON holds
only the episode-specific lines.

## Speakers
- `"veg"` — the vegetable itself, speaking in first person. Use verb forms that match `gender`
  (m: होता हूँ / उगता हूँ; f: होती हूँ / उगती हूँ).
- `"host"` — Mitthu the parrot. Mitthu calls the veg भैया (m) or दीदी (f).

## Fields
| field | notes |
|---|---|
| `num`, `key`, `hi`, `en`, `gender` | episode number, ascii key, Hindi name, English name, grammatical gender of the Hindi word (`m`/`f`). |
| `voice` | `{"pitch": "+6Hz", "rate": "+0%"}`: a small tweak to the veg's voice to give it personality. Pitch from -8Hz to +18Hz; rate from -6% to +8%. A spicy veg can be faster, a big calm one slower and lower. |
| `color` | theme hex colour: the vegetable's main colour. |
| `title` | catchy rhyming episode title, 3–6 words, e.g. "टमाटर लाल, करे कमाल!" |
| `riddle` | 4 short rhyming lines (a पहेली) in the vegetable's voice ("मैं…"), read by the host while a silhouette is on screen. Clues should be guessable by a 5-year-old. The last line asks "बूझो तो, मैं कौन…?" or similar. Do NOT say the name in the riddle. |
| `reveal` | host line that names the answer excitedly, ending with the name. |
| `intro` | 4 lines `[speaker, text]`: the veg greets the kids and names itself; one line gives the English name ("अंग्रेज़ी में मुझे कहते हैं — Tomato!"; write the English word in Latin letters); a host reaction; a fun personality line. |
| `spell` | `{"word": "...", "parts": [...]}`: the name split into spoken syllables (अक्षर) that concatenate exactly to `word`. For two-word names, spell the main word only (e.g. "शिमला मिर्च" → word "शिमला", or "मिर्च"). Each part must be pronounceable on its own: keep a conjunct with its vowel, e.g. प्याज़ → ["प्या","ज़"], मिर्च → ["मि","र्च"] is BAD, use ["मिर्च"] or split differently. |
| `song` | exactly 8 short lines (6–9 words each) in rhyming couplets (AABB), with a bouncy chantable rhythm, sung by the veg. Line 8 must be exactly "सब्ज़ी खाओ, ताक़त पाओ!". Line 7 should lead into it. |
| `pehchan` | three cards. `rang`: `{label, hex, t}`; `aakar`: `{label, t}`; `swad`: `{label, emoji, t}`. Each `t` is one veg line (first person) about the colour, shape and taste. Compare to things kids know (गेंद, गुब्बारा, अँगूठा…). |
| `grow` | `{type, stages, lines}`. `type` is one of `underground` (root, tuber or bulb), `plant` (bush), `vine` (creeper/climber, बेल), `leafy` (leaves or head on short stem), `stalk` (tall stalk). `stages`: 3–4 short labels shown in order (e.g. "बीज", "अंकुर", "बेल", "फूल", name). `lines`: 2–3 `[speaker, text]` lines that explain how it grows, scientifically correct and simple. |
| `power` | exactly 3 `{emoji, label, nut, t}` health "super powers": `label` 1–3 words (e.g. "तेज़ आँखें"), `nut` = the nutrient (e.g. "विटामिन A", "आयरन", "फ़ाइबर", "पोटैशियम"), `t` = one veg line. They must be TRUE for this vegetable and modest: say "मदद करता है", never that it cures disease. |
| `funfact` | `{emoji, lines}`: a genuinely surprising, TRUE fact (2–3 lines, the last can be a host reaction). |
| `kitchen` | `{dishes, lines}`: 3 popular Indian dishes `{emoji, name}` (name ≤ 2 words) and 2–3 lines. Pick emoji that look like the dish. |
| `quiz` | exactly 3 questions `{q, opts, emojis, ans, explain}`. 3 options, 1–3 words each, with one emoji per option. `ans` is the 0-based index of the correct option. Vary the position of the right answer across the 3 questions. Wrong options can be silly but not confusing. Questions must be answerable from this episode's content. `explain` starts with "सही जवाब — <answer>!" then one short reason. |
| `habit` | `{emoji, t}`: one healthy habit line linked to this veg (wash before eating, don't waste food, eat colourful plates, drink water, chew well, help in the kitchen with an adult, grow a plant…). Use a different habit in every episode. |
| `outro` | `{lines, nextHint}`: 1 closing veg line. `nextHint` is a teaser clue for the NEXT episode's vegetable that completes the sentence "अगली बार मिलेंगे एक नए सब्ज़ी सितारे से…", without naming it. |

## Style rules
- Simple, warm, spoken Hindi for small children, the register of the best Hindi kids' channels. Short sentences. Use the nukta (ज़, फ़, ख़) where standard. Avoid hard Sanskrit words.
- Each line at most about 18 words, because it is shown as an on-screen subtitle.
- Use Devanagari only, except the English name in `intro`. Write numbers in words (तीन, not 3).
- Use the em dash — for dramatic pauses, as in the reference.
- Every fact must be correct. When unsure, leave it out.
- No brand names, no real people, no scary content, no junk-food promotion.
- Emoji: use common ones (Unicode 15 or older). Write ❤️ and 🛡️ as in the reference.
- Output valid JSON (UTF-8, 2-space indent), with the same key order as the reference.
