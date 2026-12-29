# Production Guide: From This Package to a Finished Episode

For the producer (you) and the studio you hire. It explains the order of work, who does what, what to ask for, and where the faithfulness checks happen.

## 1. The order of work

Animation is always made to the recorded voices, so the voices come early.

| Step | What happens | Who | Faith review gate |
|---|---|---|---|
| 1 | **Lock the script.** Two or three pastors read it against Scripture and your doctrinal statement. | You and the reviewers | ✅ Gate 1: script approval |
| 2 | **Design.** Character model sheets, sets, props and the logo, from `series/DESIGN_BRIEFS.md` and `series/BRAND_KIT.md`. | Studio art team, or freelance designers | ✅ Gate 2: approve Selah, Drakon and the "light without a source" look |
| 3 | **Cast and record voices,** using `series/CASTING.md` and the recording script. | Voice director, casting, audio engineer | |
| 4 | **Songs and score,** from `series/music/MUSIC_BRIEF.md`. The songs are recorded early because animation follows them. | Composer and song producer | |
| 5 | **Storyboard and animatic.** The storyboard artists draw the shot list (`S01E01_Shot_List.md`) to the recorded voices. The editor cuts the drawings to the voices to make a timed animatic. **This is where timing is locked.** | Studio storyboard artists and editor | ✅ Gate 3: animatic review. This is the cheapest point to change anything. |
| 6 | **Build:** models, rigs, sets and lighting. | Studio | |
| 7 | **Animate, light, render.** | Studio | |
| 8 | **Graphics:** stamps, fact cards, verse cards, quiz, watermark, end slate. | Motion-graphics artist | ✅ Gate 4: every on-screen verse checked word for word against the KJV |
| 9 | **Sound and mix:** dialogue edit, effects, music, final mix and stems. | Sound team | |
| 10 | **Final review, captions, upload.** | You | ✅ Gate 5: final picture |

## 2. Finding a studio

**Options:**
- an animation studio that already makes children's or faith content;
- a church or ministry media team with animation experience;
- a small team of freelancers led by an experienced animation producer.

**Ask at least three for a quote.** Send each the same package:
1. the script PDF;
2. the design briefs;
3. the shot list;
4. the music brief;
5. the delivery specs in section 3.

**What drives the price:**
- 3D or 2D;
- how many minutes;
- how many characters and sets must be built (the first episode costs the most, because the characters and sets are reused afterwards);
- how much character acting;
- the number of review rounds;
- whether music and voices are included.

**Ask every studio:**
- Can we see children's work you've made, and talk to a past client?
- Who owns the files? *(The answer must be: we do, all of them, including models, rigs and project files.)*
- Will you work in Blender with open formats, and deliver every source file?
- How many review rounds are included, and at which steps?
- Can you make an animatic before full production, and price it separately?
- How do you handle a script with faith-review gates?

**Red flags:**
- they won't hand over source files;
- they want to own or reuse the characters;
- there is no animatic step;
- they want "AI-generated" output with no human artists named on it.

**A first step that saves money:** pay for **the animatic and the character designs first** (steps 2 to 5). You then have a timed story reel to show partners and donors before committing to full animation.

## 3. Delivery specs (put these in the contract)

| Item | Spec |
|---|---|
| Picture master | 3840×2160 (4K) or 1920×1080, 24 fps, ProRes 422 HQ or image sequence (OpenEXR / PNG) |
| Distribution file | H.264 or H.265 MP4, 1080p and 4K |
| Audio | 48 kHz, 24-bit WAV. Stems: **dialogue**, **music**, **effects**, and a full **M&E** (music and effects without dialogue, for dubbing into other languages) |
| Loudness | Online: about −14 LUFS integrated, true peak no higher than −1 dBTP. Broadcast version: per the broadcaster's spec (often −23 or −24) |
| Captions | English SRT, timed, with Scripture exactly as spoken |
| Graphics | Separate, textless picture version (no burned-in graphics or watermark), plus the graphics as separate layers, so every language can redo the text |
| Source files | All project files, models, rigs, textures, sets, storyboards, the animatic and audio sessions |
| Ownership | Work-for-hire. All rights to the series' owning entity |

## 4. Legal and rights checklist

- [ ] The name and logo are cleared (trademark search) and registered.
- [ ] Every artist, actor, musician and writer has signed a work-for-hire or full assignment contract.
- [ ] Child performers are covered: permits, guardians, and any required earnings trust.
- [ ] Scripture: KJV on screen (public domain in the US). Before distributing in the UK, check Cambridge University Press's permissions, because the KJV is under Crown copyright there. To use ESV, get a licence from Crossway, since a long series will exceed the free-quotation limit.
- [ ] All music is original (commissioned) and owned.
- [ ] Fonts are licensed for commercial use. The brand fonts are all Open Font License.

## 5. Uploading to YouTube

- **Set every episode to "Made for Kids."** This is required for children's content under US children's privacy law (COPPA). It switches off personalized ads, comments, end screens, cards and the channel watermark feature. That is why the watermark and end slate are burned in (see `series/BRAND_KIT.md`).
- **Plan income that doesn't depend on ads.** Made for Kids videos earn little from ads. Ministry partners, church licensing of the lesson kits, books and the app are better long-term support.
- **Upload:** captions, chapters in the description, the KJV memory verse, and a link to the free church and family kit.
- **Shorts:** every Memory Verse Song, plus 30–60 second clips (the city blackout, "Let there be light," the plaid chameleon, each LIE DETECTED moment).

## 6. The archive (for the next thousand years)

For every episode, keep:
1. the picture master;
2. the M&E and all stems;
3. the textless version;
4. all source files;
5. the script in **plain text** (`.fountain`).

Keep **three copies in three places**: cloud storage, an offline drive, and a copy held by a second organization (a partner church or seminary library). Check the copies once a year. Plain text and open formats will outlive every program used to make them.
