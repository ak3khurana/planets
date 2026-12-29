# लकड़ी का घोड़ा — *Lakdi Ka Ghoda* (The Wooden Horse)

An **original** Hindi children's song and animated music video (1080p, 60 fps, 2 min 33 s).

A child rides a painted wooden folk-toy horse from dawn to dream. They gallop through the
village and the mustard fields, fly over the clouds and leap a river. At the fair the drums
play and everyone asks whose horse it is. By night they ride under the stars to a palace of
fireworks and lanterns, then come home to bed.

**▶ [`lakdi-ka-ghoda.mp4`](lakdi-ka-ghoda.mp4)**

> The theme is a tribute to the classic wooden-horse nursery song, but the lyrics, melody and
> arrangement here are all new. Nothing is copied from the 1983 film song
> "Lakdi ki kathi" (Gulzar / R.D. Burman), which is under copyright.

## Lyrics

**Verse 1**

| हिन्दी | Roman | English |
|---|---|---|
| सुबह-सुबह जब सूरज जागा | Subah-subah jab sooraj jaaga | Early, early, when the sun woke up |
| मेरा घोड़ा झट से भागा | Mera ghoda jhat se bhaaga | My horse was off in a flash |
| लकड़ी का है, रंग-बिरंगा | Lakdi ka hai, rang-biranga | He's made of wood, all colours bright |
| दिल है उसका मस्त-मलंगा | Dil hai uska mast-malanga | And his heart is wild and free |
| ना चारा माँगे, ना पानी | Na chaara maange, na paani | He asks for no hay, no water |
| सुनता है बस एक कहानी | Sunta hai bas ek kahaani | He only wants to hear a story |
| पीठ पे बैठा, थामी लगाम | Peeth pe baitha, thaami lagaam | I sat on his back and took the reins |
| चल पड़े हम, सुबह से शाम | Chal pade hum, subah se shaam | And off we went, from dawn to dusk |

**Chorus**

| हिन्दी | Roman | English |
|---|---|---|
| लकड़ी का घोड़ा, टगडम-टगडम | Lakdi ka ghoda, tagdam-tagdam | Wooden horse, clip-clop, clip-clop |
| हवा से बातें, छम-छम-छम | Hawa se baatein, chham-chham-chham | Racing the wind, jingle-jingle-jingle |
| नदिया-पर्बत, खेत-खलिहान | Nadiya-parbat, khet-khalihaan | Rivers and mountains, fields and farmyards |
| घोड़ा मेरा, मेरी जान | Ghoda mera, meri jaan | My horse, my darling |
| हिन-हिन करके, ता-धिन-ता | Hin-hin karke, taa-dhin-taa | Neighing *hin-hin*, *taa-dhin-taa* |
| जैसे उड़ता बादल-सा | Jaise udta baadal-sa | Like a cloud that flies |
| लकड़ी का घोड़ा, टगडम-टगडम | Lakdi ka ghoda, tagdam-tagdam | Wooden horse, clip-clop, clip-clop |
| चल रे साथी, संग-संग हम | Chal re saathi, sang-sang hum | Come on, friend, together we go |

**Verse 2**

| हिन्दी | Roman | English |
|---|---|---|
| सरसों के पीले खेत मिले | Sarson ke peele khet mile | We found yellow mustard fields |
| रस्ते में सौ फूल खिले | Raste mein sau phool khile | A hundred flowers bloomed on the way |
| नदिया बोली, "रुक जा भाई!" | Nadiya boli, "ruk ja bhai!" | The river said, "Stop, brother!" |
| घोड़े ने इक छलाँग लगाई | Ghode ne ik chhalaang lagaai | And the horse made one great leap |
| पहुँचे मेले, ढोल बजे | Pahunche mele, dhol baje | We reached the fair, the drums were playing |
| रंग-बिरंगे झूले सजे | Rang-birange jhoole saje | The colourful rides were all decked out |
| "किसका है ये?" सबने पूछा | "Kiska hai ye?" sabne poochha | "Whose is this?" everyone asked |
| "मेरा घोड़ा, सबसे ऊँचा!" | "Mera ghoda, sabse ooncha!" | "My horse, the greatest of all!" |

**Bridge** (sung by Papa, with the child joining in)

| हिन्दी | Roman | English |
|---|---|---|
| रात हुई, चंदा मुस्काया | Raat hui, chanda muskaaya | Night fell, and the moon smiled |
| तारों ने इक दीप जलाया | Taaron ne ik deep jalaaya | The stars lit a lamp |
| धीरे-धीरे घर को लौटे | Dheere-dheere ghar ko laute | Slowly, slowly we came home |
| सपनों के पंखों पे बैठे | Sapnon ke pankhon pe baithe | Riding on the wings of dreams |

**Spoken:** "चलो!" (Let's go!) · "चलो, उड़ चलें!" (Come on, let's fly!) · "कल फिर चलेंगे…" (We'll ride again tomorrow…)

## Song structure

The song is a 6/8 *dadra*-style gallop at 96 dotted-quarter bpm. It is in C major and
modulates up to D major for the last chorus.

| Time (s) | Section | Scene |
|---|---|---|
| 0–10 | Intro (bansuri) | Dawn: title, the horse wakes up |
| 10–30 | Verse 1 | The village |
| 30–50 | Chorus 1 | Fields, with a falling-petal shower |
| 50–60 | Interlude (sitar, shehnai) | Flying above the clouds |
| 60–80 | Verse 2 | The river, and the leap |
| 80–100 | Chorus 2 | The mela (fair) at dusk |
| 100–112.5 | Bridge and build | Night: stars, aurora, the horse rears up |
| 112.5–140 | Final chorus (key change) and tag | The palace: fireworks and sky lanterns |
| 140–153 | Outro (celesta) | Home: the child asleep with the toy horse |

## How it was made

Everything is generated from code in this folder. Nothing here is sampled or copied from
recordings.

* **Vocals**: `singer.py`, `vocals.py`
  * Edge neural TTS (`hi-IN-SwaraNeural` for the child and choir, `hi-IN-MadhurNeural` for
    Papa) speaks each lyric line and returns word timings.
  * The WORLD vocoder (`pyworld`) turns the speech into singing. Each word is split into
    syllables. Each vowel is time-warped onto its note, with the consonants placed just
    before the beat.
  * The pitch is replaced by the melody, with scoops, portamento and delayed vibrato. The
    formants are shifted up to give a child's voice.
  * The choruses are built from several layers: doubles, a harmony a third above and a third
    below, and a low octave.
* **Music**: `music.py`
  * The arrangement is written as MIDI: bansuri, sitar, shehnai, santoor, harmonium, strings,
    brass, choir, harp, celesta, bass and timpani. It is rendered with FluidSynth and the
    FluidR3 GM soundfont.
  * Dholak, hoof clip-clops, ghungroo bells, neighs, whooshes, crickets and fireworks are
    synthesized in numpy.
* **Mix**: `mix.py`
  * Per-stem EQ, compression and reverb sends (`pedalboard`).
  * The music ducks under the vocals.
  * A look-ahead limiter brings the master to −14 LUFS, with peaks at −1.3 dBFS.
* **Animation**: `anim/`
  * Hand-coded HTML Canvas 2D at 1920×1080. Every frame is a pure function of time, so frames
    can be rendered in parallel.
  * The horse is a lacquered Indian folk toy with a mandala saddle cloth, yarn mane, plume and
    bells. It has trot, gallop, fly and rear gaits.
  * Nine parallax scenes cross-fade into each other. Karaoke lyrics in Devanagari and Roman
    script highlight word by word, with a bouncing *bindu* on the syllable being sung.
  * The fonts are Baloo 2, Yatra One, Kalam and Poppins (SIL OFL). They are bundled in
    `anim/fonts`.

### Rebuild

You need: Python 3 with `numpy scipy soundfile pyworld edge-tts mido pedalboard pyloudnorm`,
`fluidsynth` with `fluid-soundfont-gm`, Node.js with `playwright` (Chromium), and `ffmpeg`.

```sh
python3 song.py        # composition → build/song.json
python3 vocals.py      # sung vocal stems (needs network for TTS; cached in build/tts_cache)
python3 music.py       # arrangement, percussion, SFX → build/stems, build/events.json
python3 mix.py         # → build/song_master.wav
python3 export_data.py # → anim/data/song.js
node render.mjs build/frames 60 4      # 9180 frames with 4 parallel browsers
ffmpeg -framerate 60 -i build/frames/f_%05d.jpg -i build/song_master.wav \
  -c:v libx264 -preset slow -tune animation -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart lakdi-ka-ghoda.mp4
```

For a live preview with sound, open `anim/index.html?play` and click. You can also open
`anim/index.html?t=85` to see a single frame.
