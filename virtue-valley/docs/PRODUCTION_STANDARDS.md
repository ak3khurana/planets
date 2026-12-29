# Virtue Valley — Production Standards (the basics)

Every episode, in every series, must pass these checks before it ships. Most are enforced by the
engine; the rest are checked in QA.

## 1. Picture

| Rule | Standard | Where |
|---|---|---|
| Title-safe | Text, logos and the watermark stay 96 px from the sides and 54 px from the top/bottom (5 %) | `engine/cards.py`, `tools/apply_watermark.py` |
| Brand corner | The top-right box (1684–1824 × 54–154) is kept free for the watermark | `cards.BRAND_ZONE` |
| No half-cut characters | Everyone on screen is whole (at most 3 % clipped) or out (at most an 8 % sliver). Measured art extents include ears, horns and raised arms | `Renderer.fit_edges`, `HALF_EXTENT` |
| Shot choice | Each scene opens wide; dialogue is mostly medium or close; narrator lines frame the character named; group lines and movement go wide | `Renderer.shot_for` |
| Shot size | A medium shot puts the speaker at about half the frame height, with look-room toward the listener | `Renderer.direct` |
| Eye-lines | Speakers face the last speaker; listeners face the speaker | `Renderer.draw_actor` |
| Cuts | Cut, don't glide, on a big change of framing, never sooner than 1.4 s after the last cut | `Renderer.direct` |

## 2. Voice and pace

| Rule | Standard |
|---|---|
| Speech pace | Median about 165 words per minute for lines of 5+ words. No voice faster than ×1.02 |
| Air | +0.06 s after every sentence; 0.27 s between lines by the same speaker, 0.39 s on a change of speaker |
| Long lines | 26 words at most per line; split longer thoughts into two lines |
| Pronunciation | Coined words get a rule in `tts.PRONOUNCE` (or the series list) |
| Questions to the viewer | Followed by a real pause (the QUESTION card holds 10+ s) |

## 3. Sound

| Rule | Standard |
|---|---|
| Loudness | −15 LUFS integrated (YouTube plays it back without turning it down) |
| Dialogue over music | Median ≥ 20 dB; music ducks 0.18 s before every line and comes back up over 0.45 s |
| Clicks | No clicks or ticks: the click detector finds none in the dialogue, music or effects stems |
| Jingles | Intro and outro jingles play once at full level and never under speech |

## 4. Text on screen

| Rule | Standard |
|---|---|
| Subtitles | Burned in, inside action-safe (bottom panel y 956–1039), speaker label in the character's colour |
| Captions file | `.en.srt` beside each MP4, same timing as the burned-in subtitles |
| Reading speed | Aim for ≤ 17 characters per second; split chunks that run faster |

## 5. Length

| Series | Target |
|---|---|
| Series 1 (virtues) | 10–11.5 minutes |
| Series 2 onward (faith) | 12–15 minutes |

## 6. QA before delivery

1. The frame count matches the plan (`duration × 24`).
2. The loudness reads −15 LUFS, and the file carries its `vv_watermark=N` tag.
3. A contact sheet of one frame per spoken line shows clean framing (no half-cut characters, nothing in the brand corner).
4. Spot-check the hook, the title card, one question card, the quiz and the end slate at full size.
5. Regenerate the metadata (`tools/make_metadata.py`) so chapter times match the final cut.
