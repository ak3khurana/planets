# आनंद बगिया · Anand Bagiya

**Bible stories told through songs, by vegetables who live in Nani's garden.** This is a Hindi children's channel. Every film is a real story, with original songs, voice acting and 3D characters. The goal is the one in the Westminster Shorter Catechism: *to glorify God and enjoy Him forever*.

- Read first: `docs/SERIES_BIBLE.md`, which covers the channel, cast, brand, watermark, thumbnail grammar, release plan and the thousand-year plan.
- Pilot screenplay: `pilot/SCREENPLAY.md` (छोटा दाऊद, बड़ा परमेश्वर, 1 Samuel 16–17, 18 minutes).
- Upload sheet: `pilot/YOUTUBE.md` (titles, descriptions, chapters, tags).

## Pilot deliverables

| What | Where |
|---|---|
| Full film (18:07), 720p preview | `release/chhota_daud_bada_parmeshwar_720p.mp4` |
| Six song cuts with end screens, 720p | `release/songs/*.mp4` |
| Thumbnails, 1280×720 JPG under 2 MB, ready to upload | `release/thumbs/*.jpg` |
| Phone-size thumbnail checks (336×188) | `release/thumbs/*_phone.png` |
| The seven songs as audio, for home and Sunday school | `release/audio/*.m4a` |

The 1080p upload master (`studio/build/pilot/chhota_daud_bada_parmeshwar.mp4`, about 0.5 GB) is too large for git. `finish.py` rebuilds it, and `release.py` makes the copies above from it.

## How a film is made (everything is generated here, from text)

```
pilot/songs.py        lyrics + melodies (note:beats)      ─┐
studio/audio/         TTS → WORLD vocoder singing,          ├─ produce.py <song> → song .wav + timing .json
                      FluidSynth arrangement, mix           ─┘
pilot/episode.py      the film, written as staged action   ─→ director.py → timeline.json + mix.wav (+ stems)
studio/blender/       cast.py (3D characters) → sprites.py ─→ assets/sprites  (3 views + face anchors)
                      sets.py (3D sets)                    ─→ assets/plates   (plate + fg layer + camera)
studio/comp/          render.js (2.5D compositor: camera, acting, faces, lip-sync, props, effects, captions)
studio/finish.py      parallel render → film, song cuts, thumbnails
studio/release.py     upload-ready thumbnails, 720p film and song copies
```

Rebuild from nothing:

```bash
cd studio/blender && blender -b --python sprites.py -- ../assets/sprites nani,chhotu,david,bholu,goliath,baingan,saul,tinku,pinku,chinku,aloo,lahsun,chili,carrot,radish,lamb
blender -b --python sets.py -- ../assets/plates garden_dusk,garden_night,hills,jesse,elah,elah_close,camp,tent,brook
cd ../audio && for s in theme charwaha goliath kankad anthem anthem_reprise aashish; do python3 produce.py $s ../build/songs/$s.wav; done
cd ../../pilot && SONG_DIR=../studio/build/songs python3 episode.py ../studio/build/pilot
cd ../studio && python3 finish.py build/pilot build/songs --workers 4
python3 release.py build/pilot ../release --audio build/songs
```

Requirements: Blender 4, Python 3 with numpy, scipy, pyworld, mido, pedalboard and edge-tts, FluidSynth with MuseScore_General.sf3, ffmpeg, and Node 20 with `@napi-rs/canvas` (`cd studio/comp && npm install`).

## Rules the films keep

- **God is never drawn.** His presence is light and a voice. Jesus is never played by a vegetable.
- Scripture is quoted faithfully and referenced on screen. Story liberties are only comic texture around the biblical events, never changes to them.
- Violence is handled the way a picture Bible handles it: a stone, a "टन्न!", a fall, no blood.
- Every song should be singable by a mother with no instrument.
