# Harvest Hollow video pipeline

This folder turns an episode script into a finished video. Episode 1, *Who Owns the Garden?*, is the first one built with it.

Every frame is a pure function of time. The shot list (`ep001/shots_*.js`) returns an SVG for any moment `t`. Headless Chromium draws that SVG, and ffmpeg encodes the frames. Audio is built separately from the same timeline, so picture and sound share one clock.

## Rebuild Episode 1

Run from this folder, in order:

```bash
python3 lib/tts.py ep001        # character voices, from ep001/beats.py (edge-tts, cached in build/tts_cache)
python3 lib/songs.py ep001      # title chant, memory-verse song, Pip's reprise (speech re-pitched with WORLD)
python3 lib/timeline.py ep001   # build/ep001/timeline.json, captions.vtt/.srt (lyrics + mouth shapes merged)
python3 lib/asr_check.py ep001  # optional: Whisper check that every line says what the script says
python3 lib/sfx.py              # synthesized sound effects -> build/sfx/
python3 lib/music.py            # score cues (MIDI -> FluidSynth) -> build/ep001/music/, cues.json
python3 lib/mix.py ep001        # final mix -> build/ep001/mix.wav (-16 LUFS, -1.5 dBTP)

python3 -m http.server 8765 --bind 127.0.0.1 &   # the renderer loads the engine over HTTP
node render.cjs ep001 --workers 4                 # out/ep001.mp4: 1080p24, AAC, soft English subtitles, chapters
python3 lib/flashcheck.py out/ep001.mp4           # photosensitivity screen (approximate general/red flash rules)
python3 lib/web.py ep001                          # out/ep001-web/: watch page, 720p chapter parts, thumbnails
```

## What each part does

| Path | Purpose |
|---|---|
| `ep001/beats.py` | The beat sheet: every line, who says it, voice settings, pauses, sound effects and segment titles |
| `ep001/shots_a.js` … `shots_d.js` | The shot list: cameras, staging, acting and learning graphics for each beat |
| `engine/` | The drawing kit: characters (`chars.js`), sets (`sets.js`), learning graphics (`fx.js`), the Ring Window scenes (`ringwindow.js`), plate rasterizer and frame hook (`stage.js`) |
| `lib/music.py`, `lib/songdefs.py` | The score: leitmotifs (theme, Fenton, Owl, Ring Window) and the song melodies |
| `lib/mix.py` | Dialogue fx (distant, whisper, thought, phone), ducking, loudness and true-peak limiting |
| `web/index.html` | The watch page template (custom player, captions, chapters, family companion) |

Requirements: Python 3 with numpy, scipy, soundfile, pyloudnorm, pyworld, mido, edge-tts and faster-whisper; FluidSynth with the FluidR3_GM soundfont; ffmpeg; Node with Playwright and Chromium.
