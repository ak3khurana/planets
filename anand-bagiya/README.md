# आनंद बगिया · Anand Bagiya

**Bible stories told by vegetables who live in Nani's garden.** This is a Hindi children's channel. Every film is a real Bible story, told with calm narration, natural voices, gentle background music and 3D characters. The goal is the one in the Westminster Shorter Catechism: *to glorify God and enjoy Him forever*.

- Read first: `docs/SERIES_BIBLE.md`, which covers the channel, cast, brand, voices, watermark, thumbnail grammar, release plan and the thousand-year plan.
- Pilot screenplay: `pilot/SCREENPLAY.md` (छोटा दाऊद, बड़ा परमेश्वर, 1 Samuel 16–17). It is generated from the film, so it always matches the video.
- Review notes: `pilot/REVIEW.md`, every error found in the pilot and how it was fixed.
- Upload sheet: `pilot/YOUTUBE.md` (title, description, chapters, tags, captions).

## Pilot deliverables

| What | Where |
|---|---|
| Full film, 720p preview | `release/chhota_daud_bada_parmeshwar_720p.mp4` |
| Hindi captions for YouTube | `release/captions_hi.srt` |
| Thumbnails, 1280×720 JPG under 2 MB, ready to upload | `release/thumbs/*.jpg` |
| Phone-size thumbnail checks (336×188) | `release/thumbs/*_phone.png` |

The 1080p upload master (`studio/build/pilot/chhota_daud_bada_parmeshwar.mp4`) is too large for git. `finish.py` rebuilds it, and `release.py` makes the copies above from it.

## How a film is made (everything is generated here, from text)

```
pilot/episode.py      the film, written as staged action and dialogue
studio/audio/         act.py (natural neural voices, no processing) + cues.py (calm background music)
studio/director.py    episode.py → timeline.json + mix.wav (+ stems) + captions_hi.srt
studio/qa_speech.py   proof-listening: every spoken line transcribed and compared with the script
studio/blender/       cast.py (3D characters) → sprites.py ─→ assets/sprites  (3 views + face anchors)
                      sets.py (3D sets)                    ─→ assets/plates   (plate + fg layer + camera)
studio/comp/          render.js (2.5D compositor: camera, acting, faces, lip-sync, props, effects, captions)
studio/finish.py      parallel render → film, thumbnails
studio/release.py     upload-ready thumbnails and a 720p copy of the film
pilot/screenplay.py   SCREENPLAY.md, written from the film itself
```

Rebuild from nothing:

```bash
cd studio/blender && blender -b --python sprites.py -- ../assets/sprites nani,chhotu,david,bholu,goliath,baingan,saul,tinku,pinku,chinku,aloo,lahsun,chili,carrot,radish,lamb
blender -b --python sets.py -- ../assets/plates garden_dusk,garden_night,hills,jesse,elah,elah_close,camp,tent,brook
cd ../../pilot && python3 episode.py x --prefetch          # synthesize every line once (cached)
python3 episode.py ../studio/build/pilot && python3 screenplay.py
cd ../studio && python3 qa_speech.py ../pilot/episode.py --report ../pilot/speech_check.md
python3 finish.py build/pilot --workers 4
python3 release.py build/pilot ../release
```

Requirements: Blender 4, Python 3 with numpy, scipy, pedalboard, edge-tts and faster-whisper, FluidSynth with MuseScore_General.sf3, ffmpeg, and Node 20 with `@napi-rs/canvas` (`cd studio/comp && npm install`).

The song tools (`pilot/songs.py`, `studio/audio/{sing,produce,arrange}.py`) are kept for reference but are not used: synthetic singing was not good enough.

## Rules the films keep

- **God is never drawn.** His presence is light and a voice. Jesus is never played by a vegetable.
- Scripture is quoted faithfully and referenced on screen. Story liberties are only comic texture around the biblical events, never changes to them.
- Violence is handled the way a picture Bible handles it: a stone, a "टन्न!", a fall, no blood.
- Voices stay natural, simple and calm; music stays soft and low under the voices.
- Every line is proof-listened by speech recognition before release.
