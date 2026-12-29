# SALT & LIGHT

> **Superseded.** This 2D pilot and its 25–30-minute format have been replaced by [Lantern Harbor · *Pinch & Lumi*](../lantern-harbor/README.md): a musical, 3D series with episodes of up to 15 minutes. This folder is kept as an archive and story bank.

*An animated faith-and-science series for kids, teens and families: 5 seasons × 50 episodes × 25–30 minutes.*

> *"You are the light of the world… let your light shine before men; that they may see your good works, and glorify your Father who is in heaven."* — Matthew 5:14–16 (WEB)

Five kids in the river town of Harbor Hill learn that **words can wound, hands can heal, and love can cross any line**. Every episode pairs a cliffhanger story with a real science or psychology lab, a true story from history, a scripture deep dive, and a real-world **Mission** viewers do that week.

| Season | Title | God-focus | Teaches |
|---|---|---|---|
| 1 | **Words That Heal** | God speaks life | No teasing, no gossip or rumors, keep secrets (with the safety exception), ask before you believe, stop rumors you started, apologize |
| 2 | **Love Without Borders** | God so loved the world | Compassion and help for people of other religions, of no faith, and of other cultures and abilities; gentle, respectful gospel sharing |
| 3 | **Healing Hands** | Jesus touched the untouchable | Visiting and helping the sick and injured; leprosy (Hansen's disease) myth vs. fact; touch without fear; tell the gospel |
| 4 | **Chains Broken** | He sets the captives free | Walking with people struggling with addiction, drugs and weaknesses: no shame, real help, real grace |
| 5 | **Keepers of the Garden** | The earth is the Lord's | Stewardship of God's creation, creation-care science, volunteering in the community |

## What's here

| Path | What it is |
|---|---|
| [`SERIES_BIBLE.md`](SERIES_BIBLE.md) | Premise, world, characters, season arcs, episode format, visual style, accuracy and safety standards |
| [`episode-guide/`](episode-guide/) | All 250 episodes: loglines, story, SPARK LAB science, Hero File, Word Vault, Mission and cliffhanger for each |
| [`episodes/s01e01-the-whisper/script.txt`](episodes/s01e01-the-whisper/script.txt) | The pilot's full script, in the format the engine renders |
| [`episodes/s01e01-the-whisper/screenplay.md`](episodes/s01e01-the-whisper/screenplay.md) | The same pilot as a readable, timestamped screenplay (26:44) |
| [`engine/`](engine/) | The production pipeline that turns a script into a finished, narrated, animated video |
| [`web/`](web/) | A browsable, searchable episode-guide page (`index.html`). `engine/guide_to_json.py` rebuilds `web/episodes.json` from the guides |

The rendered pilot, `video/s01e01-the-whisper.mp4` (1080p, about 27 minutes), is not committed because it is too large for git. Rebuild it with one command (below).

## The pilot: S1E01 "The Whisper"

An anonymous account posts that the new kid, Arjun, was expelled for stealing. Eli forwards it with a mean meme, and Maya lets slip a secret Arjun trusted her with. By sixth period someone has stuck **THIEF** on Arjun's locker. The episode then moves through its segments:

- **SPARK LAB:** exponential spread, Bartlett's 1932 "War of the Ghosts" chain, Allport & Postman's leveling, sharpening and assimilation, the 2018 MIT study (false news is about 70% more likely to be shared), Dunbar's research on gossip, and the rumor formula *R ≈ importance × ambiguity*. The lesson: **asking** drives ambiguity to zero.
- **HERO FILE:** the 1938 *War of the Worlds* "panic", which was itself mostly a rumor, and the feather-pillow parable.
- **WORD VAULT:** Proverbs 11:13 and 18:13, 17; James 3:5; Ephesians 4:29; Matthew 5:23–24; Peter's three denials and three restorations.
- **ACT 3:** apologies with no "but", a public correction, and trust rebuilt slowly.
- **MISSION:** the 4 Rules of Words and the THINK filter.
- **CLIFFHANGER:** Whisper strikes again, and the signal comes from inside the school.

## Rendering an episode

Requirements: Python 3 with `numpy` and `edge-tts`, Node.js 22, and `ffmpeg`.

```bash
cd salt-and-light/engine && npm install && cd ..
pip install numpy edge-tts
engine/render_episode.sh episodes/s01e01-the-whisper 3   # 3 = parallel render workers
# -> video/s01e01-the-whisper.mp4  (H.264 1080p30, AAC, soft English subtitles, chapter markers)
```

The pipeline:

1. **`engine/build_audio.py`** parses the script, voices every line with a distinct neural voice per character (emotion changes the rate and pitch), lays out the timeline, and mixes dialogue with ducked music and sound effects. It writes `timeline.json`, `audio.wav`, `subtitles.srt` and chapters.
2. **`engine/sound.py`** synthesizes all music beds and sound effects from scratch, so the score is original.
3. **`engine/render/`** draws every frame with `@napi-rs/canvas`: a character rig with lip-sync from the audio level, blinking, gaze, 20 emotions and name tags; story backgrounds with camera moves; and scene painters for each segment (holographic SPARK LAB diagrams, the sepia Hero File archive, the golden Word Vault, Mission cards, phone and group-chat UIs). Frames stream straight into ffmpeg.
4. **`engine/script_to_md.py`** writes the timestamped screenplay.

### Script format

```text
@segment ACT 1                       # chapter marker
@music warm                          # mystery | warm | tender | tension | lab | hero | vault | triumph | title
@scene story bg=hallway chars=eli,maya mood=tense
@cue reveal                          # timed beat inside the current scene
@sfx sting                           # buzz, ding, whoosh, pop, swell, sting, send, door, wind, chime, stamp, radar, ...
@chat from=Eli text="..."            # a message appears in the chat UI
@pause 1.2
ELI [ashamed]: I drew that cartoon. I'm really sorry.
```

Story backgrounds: `hallway`, `cafeteria`, `library`, `garden`, `laundromat`, `eli_room`. Moods: `tense`, `flashback`, `golden`, `warm`, `night`. Characters: `eli`, `maya`, `arjun`, `lily`, `ruth`, `toby`, `kayden`, `raj`, `spark`. The pilot uses about 30 more full-screen scene types (see `SCENES` in `engine/render/scenes.mjs`).

## Making the other 249 episodes

The guide gives each episode's story, science, history, scripture and mission. To produce one:

1. Write its `script.txt` (about 3,900 spoken words fills 25–30 minutes; the pilot is the template).
2. Add any new settings or diagrams as painters in `engine/render/`. Later seasons need a hospital, India and flood scenes, for example.
3. Run `engine/render_episode.sh`.

## Production notes

- **Voices:** the narration uses Microsoft neural voices through the free `edge-tts` service, which is fine for prototyping and review. For public or commercial release, re-voice with licensed TTS (for example Azure AI Speech, which offers the same voices under a commercial license) or with human voice actors. Character casting is in `VOICES` in `engine/build_audio.py`.
- **Scripture:** World English Bible (public domain), checked word-for-word.
- **Fonts:** Fredoka, Nunito, Lora, Caveat, Cinzel, Special Elite and Bebas Neue (SIL Open Font License or Apache 2.0, from Google Fonts).
- **Safety:** every episode about secrets repeats the rule that if someone is in danger, you tell a trusted adult. Season 4 always points to 988 and SAMHSA (1-800-662-4357) and never gives drug-use details.
