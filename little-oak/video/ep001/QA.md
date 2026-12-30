# Episode 1 quality check

*Little Oak · Who Owns the Garden?* · final render 30 Dec 2026 · 13:50.7 · 1920×1080 at 24 fps · H.264 + AAC 192 kb/s ·
soft English subtitles · 12 chapters · `out/ep001.mp4` (381 MiB)

## Round 2 changes (after the first review)
| Requested | Done |
|---|---|
| A simpler series name that lasts | **Little Oak**, in the title song, title card, end card, badges, file metadata, captions, scripts, bible, journal and site (`tools/rename_series.py`) |
| A clean, kind male voice for Grandpa, in the professor's accent | Grandpa Moss is now **en-GB-OliverNeural** (British, like Professor Hoot), a little slower and lower (rate −10 %, pitch −3 Hz). All his lines and his sung lines were regenerated and re-timed. |
| Words spilling out of boxes | Every text box now measures its words and shrinks or wraps them to fit (`core.js` textW/fitSize). A new frame-by-frame audit (`textaudit.cjs`) checks 3,323 frames. |
| The fox's head not joined to his body | Felix now has a neck joining his head to his body, so the head stays attached through every pose and turn. |
| Simpler, memorable names | Pip → **Sammy Sparrow**, Fenton Foxglove → **Felix Fox**, Professor Sophia Hootsworth → **Professor Hoot**, and the ferret in Ep 107 → **Freddie Ferret** (so he isn't confused with Felix). Changed in all 120 scripts. |

## Results (final render)
| Check | Result |
|---|---|
| Loudness | −16.0 LUFS integrated, true peak −1.60 dBTP. The final limiter cuts at most 1.4 dB, and no frame is cut by more than 1 dB. |
| Dialogue over music and effects | 15.5–22.2 dB louder than the music and effects in every segment while someone speaks |
| Speech recognition on the final mix | Whisper heard all 120 spoken lines with a mean match of **0.947** against the script. The 10 lines under 0.8 are numbers heard as digits ("five coins" → "5 coins"), names in very short lines ("Sammy, wait for me" → "Saw me…"), and the Greek words in the Owl's Deep Dive. Every line is also in the captions. |
| Photosensitivity (approximate general- and red-flash rules) | **Pass.** The worst case is 12.3 % of the screen at 9:15 (the leaf wipe into the Owl's Deep Dive), against a 25 % limit. No red flashes. |
| Text fit | 3,323 frames (every 0.25 s) plus every plate measured. All 29 remaining flags were checked by eye and are not overflows: text sliding in from the edge, signs cut off by camera moves, the moving BELONGS TO GOD tag, and free-standing titles that the audit measured against the shape behind them. |
| Names | No "Harvest Hollow", "Pip", "Fenton" or "Hootsworth" in the picture, captions, chapters or file metadata |
| Picture review | Contact sheets of the whole episode, plus full-size checks of every fix (fox neck, every box and badge, the title song, the end card) |

## Delivered with the episode
- `out/ep001.en.srt`: English captions with speaker labels, for upload to YouTube
- `out/ep001-thumbs/`: 5 thumbnails (1280×720) and a check sheet with small previews (`thumbs.cjs`)
- `out/ep001-shorts/`: 5 vertical Shorts, 39–42 s each, made straight from the animation at full sharpness
  (`shorts.cjs` + `lib/shorts.py`):
  - the frame follows whoever is speaking;
  - each word lights up in its speaker's color in the captions;
  - each ends on a 4-second FULL EPISODE card with the sung tag;
  - audio at −14 LUFS / −1.7 dBTP;
  - the first frame of every Short was checked so no frame of the previous shot slips in.
- `../launch/EP001_YOUTUBE_UPLOAD_KIT.md` and `../launch/YOUTUBE_CHANNEL_STRATEGY.md`

## Fixed after the first full render (round 1)
- **Title swoop:** the camera started past the edge of the scenery, so a black strip showed for about 0.3 s.
- **Steward chalkboard:** the last two lines of the definition never finished writing.
- **Badges:** the "Virtue Spotlight" and "Steward Challenge" badges now size their text to fit.
- **Petal transition:** softened after the Ring Window (24.1 % → 10.1 % of the screen in the flash test).
- **Group lines:** one lead voice now carries each line, with the others behind it.
- **Muxing:** the video is cut to the exact running time, so the end card is never dropped.

## Known limits
- The voices are synthetic text-to-speech, and the songs are those voices re-pitched with a vocoder. A human cast is
  the next step for broadcast quality.
- The art is 2D storybook vector, not the painterly 3D described in the series bible.
- The flash test is an automated approximation, not a certified Harding test.
- The bible (§6) asks for a theologian and a finance professional to sign off on the script before publishing.
