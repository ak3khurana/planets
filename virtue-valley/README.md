# Virtue Valley — *Little Hearts, Big Values*

A 10-episode animated series (English, 1080p, ~10½ minutes each) that teaches ten virtues to children and the grown-ups watching with them. The cast is a family of farm animals and garden friends: Grandpa Bo the buffalo, Mama Clover the cow, Gigi the goat, Shelly the sheep, Ruby the apple, Benny the banana, Cody the carrot and Brij the brinjal.

| # | Virtue | Episode | Chant |
|---|---|---|---|
| 1 | Honesty | The Cracked Honey Pot | Tell the truth, set your heart free! |
| 2 | Integrity | Shiny on the Outside | Same inside, same outside — true all the way to the core! |
| 3 | Compassion | Benny's Brown Spots | I see you, I feel with you, I'm here for you. |
| 4 | Kindness | The Secret Kindness Keeper | One kind deed makes ripples that travel far. |
| 5 | Hard Work | Benny's Shortcut Garden | Little by little, day by day — hard work grows the sweetest fruit. |
| 6 | Punctuality | The Balloon Leaves at Nine | Plan ahead, leave early — being on time shows I care. |
| 7 | Meticulousness | The Wobbly Bridge | Measure twice, cut once — small details make a big difference. |
| 8 | Courage | Shelly and the Storm Lantern | Brave isn't fearless — brave is doing right, even when I'm scared. |
| 9 | Honoring Parents | The Apple and the Old Tree | Honor your roots — they help you grow. |
| 10 | Respecting Elders | The Golden Blossom | Listen to elders with love — their wisdom lights the way. |

## What's in each episode

Each episode follows the same structure. The structure is built on learning-science principles, explained in `docs/SERIES_BIBLE.md` and `docs/PARENT_TEACHER_GUIDE.md`:

cold-open hook → **Like & Subscribe** card (two friends tap the buttons with the viewer) → title with the **"Virtue! Valley! HEY!"** theme jingle → the Virtue Tree's "Big Question" → story chapters → **"What would YOU do?"** pause with a countdown → mentor moment → prediction question → resolution → **chant** (said three times, then by the child alone) → **Virtue Fruit** lights up (N/10) → **3-question quiz** → **mission** for the week → **Grown-Ups' Corner** → **"Next time…"** teaser → **Like & Subscribe** card → goodbye with the outro jingle, timed so its last "HEY!" lands on the final frame.

## Deliverables (`output/`)

- `Virtue_Valley_EpNN_<Title>.mp4`: H.264 1080p24 with AAC stereo audio at −15 LUFS. Subtitles are burned in. MP4s are not committed to git because of their size.
- `Virtue_Valley_EpNN_<Title>.en.srt`: a separate English subtitle track for YouTube.
- `Virtue_Valley_EpNN_thumbnail.jpg` / `.png`: 1280×720 thumbnails with a Like / Subscribe / Share button column on the right edge (the bottom-right corner stays clear for YouTube's duration stamp).
- `Virtue_Valley_EpNN_youtube.md`: YouTube title, description with chapters, tags and upload settings.
- `EPISODE_INDEX.md` and `docs/PARENT_TEACHER_GUIDE.md`.

## How it's made (everything is generated from code)

- `scripts/*.vvs`: episode scripts in a small screenplay format (`docs/SCRIPT_FORMAT.md`). Each script holds dialogue, emotions, actions, staging, effects and the pause-and-think questions.
- `engine/`
  - `characters.py`, `settings.py` and `props.py`: vector art drawn with skia-python.
  - `render.py`: stage simulation (walking, acting, lip-sync, gaze), an automatic camera (wide, medium and close shots with cuts, slow push-ins and punch-ins on big moments), parallax, lighting, weather and a living world (birds, butterflies, swaying flowers, light motes), plus comic sound-word pops ("KNOCK! KNOCK!", "SPLASH!").
  - `acting.py`: procedural character acting based on the principles of animation: anticipation, squash and stretch, overshoot, gestures on stressed words, listener nods and double-takes, emotion-driven bounce or droop, happy skips, and leaps that stretch on take-off and squash on landing.
  - `fxlib.py`: effects, including the guilt stone, the glowing virtue fruits, the Golden Blossom, rain, fireflies, lanterns and confetti.
  - `cards.py`: title, question, chant, quiz, mission, grown-ups and outro cards, plus subtitles.
  - `tts.py`: [Kokoro-82M](https://github.com/thewh1teagle/kokoro-onnx) neural voices (Apache-2.0, run locally with ONNX). Each character has a blended voice, cartoon pitch and formant shaping, emotion-aware pacing, a studio voice chain, word timings for karaoke subtitles, and a mouth-shape signal for lip-sync.
  - `timeline.py`: turns a script into a frame-accurate timeline.
  - `music.py`: a procedural orchestral score with 12 cues, rendered by FluidSynth, plus the intro and outro theme jingles: a 128 BPM I–V–vi–IV pop hook (glockenspiel and whistle lead, nylon-guitar strums, bass, brass stabs, claps and tambourine) with a kids' chorus chanting "Virtue! Valley! HEY!", sung by the show's own character voices. The intro is synced to the title card (a hit on the flash, a xylophone note per logo letter, the chant as the friends pop in), and the outro's tempo is fitted to each episode's goodbye.
  - `sfx.py`: sound effects.
  - `mix.py`: the final mix (dialogue with a light room reverb, ducked music, SFX and ambience) with two-pass loudness normalisation.
- `tools/`
  - `validate.py`: script checker and runtime estimate.
  - `build_episode.py`: parallel render, mux, SRT and chapters.
  - `make_thumbnails.py` and `make_metadata.py`.

### Rebuild

```bash
apt-get install -y fluidsynth fluid-soundfont-gm ffmpeg libegl1 libgl1 libgles2
pip install skia-python kokoro-onnx onnxruntime pedalboard scipy soundfile mido numpy fonttools
# voice model (Apache-2.0), downloaded once into build/models/
mkdir -p build/models && cd build/models && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin && cd ../..
python3 tools/warm_tts.py scripts/ep*.vvs                              # optional: pre-synthesise all dialogue
python3 tools/build_episode.py scripts/ep01_honesty.vvs --workers 4   # ~30 min on 4 cores
python3 tools/make_thumbnails.py && python3 tools/make_metadata.py
```

Fonts in `assets/fonts` are under the SIL Open Font License or Apache 2.0 (see the license files there).
