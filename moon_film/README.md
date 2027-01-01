# The Moon That Never Changed

A 60-second animated short for children and families (1920×1080, 30 fps, stereo).
The watchable file is `The_Moon_That_Never_Changed.mp4`.

A girl asks why the moon is "broken" tonight. Her father, using a lamp and a ball,
shows the family that the moon never changes shape: half of it is always lit, and we
only see it from different sides. Her brother brings in Galileo, who saw Venus show
the same phases in 1610, evidence that the planets go around the sun. Her mother turns
the lesson into one about integrity (*integer* means "whole"): the moon is the same
whether it is seen or unseen, and it has no light of its own but reflects the sun.
The film closes on Matthew 5:16: "Let your light so shine."

## How it was made

The characters, backgrounds, score and sound effects were all made for this film. The
art is drawn in code, the music is an original MIDI score played through the FluidR3
General MIDI soundfont, and the sound effects are synthesised.

| Stage | Tool / file |
|---|---|
| Script and voices | `script_lines.py`, `gen_tts.py`: neural text-to-speech with word timings |
| Lip-sync | Rhubarb Lip Sync (Preston Blair visemes) → `audio/cues/*.json`, cross-faded mouth shapes |
| Timeline | `build_timeline.py` → `web/timeline.js`: line onsets, words, visemes, loudness envelopes |
| Music | `compose.py`: original MIDI score (celesta, harp, pizzicato, horn, choir) rendered with FluidSynth |
| Mix | `mix.py`: synthesised sound effects, dialogue ducking, loudness normalised to -14.5 LUFS |
| Animation | `web/*.js`: a procedural HTML5-canvas engine with parallax layers, a keyframed camera, rigged characters, IK arms, springs and physics |
| Render | `render_all.sh` → `render.mjs`: headless Chromium in parallel workers → ffmpeg/x264 |

### The animation engine (`web/`)

- `lib.js`: maths, easing, springs, noise, and textures in the style of the reference
  art (stipple grain, translucent facets, zig-zag, diamond, greek-key and floral
  fabrics, spiral clouds, stacked-triangle trees, sunbursts). Also physically
  correct moon phases (terminator ellipse plus earthshine).
- `chars.js`: the cast. Six rigged people plus a puppy, a lamb and an owl. Mouths are
  driven by visemes; nods and brow raises land on stressed syllables; characters
  blink and breathe.
- `scenes.js`: the terrace, study and Padua-balcony sets, plus fireflies, moths,
  orbits at Kepler speeds and Venus phases.
- `shots.js`: 17 shots, whip-pan and iris transitions, karaoke captions and the
  end-card call to action.

Preview one frame with `node snap.mjs <outdir> 12.5`. Render the whole film with
`./render_all.sh`.

### Rebuilding the audio

```
python3 gen_tts.py            # voices → audio/lines
rhubarb -f json -d L01.txt --extendedShapes GHX audio/lines/L01.wav > audio/cues/L01.json   # per line
python3 build_timeline.py     # → timeline.json, web/timeline.js
python3 compose.py            # → audio/music/score.mid, score_raw.wav
python3 mix.py                # → audio/final_mix.wav
```

Dependencies:

- Python: edge-tts, mido, numpy, scipy, soundfile, pyloudnorm.
- Other tools: fluidsynth with the FluidR3_GM soundfont, Rhubarb Lip Sync 1.13, ffmpeg, and Node with Playwright/Chromium.

Fonts (SIL Open Font License, from google/fonts): Nunito, Cinzel, Cinzel Decorative,
EB Garamond, Fraunces.
