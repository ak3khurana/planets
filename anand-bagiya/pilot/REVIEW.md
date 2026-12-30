# Story 1 review: every error found and how it was fixed

This review covers the first cut of "छोटा दाऊद, बड़ा परमेश्वर". It answers the feedback on that cut: the singing was not acceptable, several voices were too heavy (the bearded garlic Samuel, the moustached potato Jesse, the pumpkin Bholu/Goliath), and the script needed a careful proofread with its gaps filled.

The film was rebuilt as a **spoken story with calm background music**. Every line was proofread three ways:

- **Against the Bible.** Each scripture line was checked word for word against the Hindi Bible, using the open text of the Indian Revised Version (the revision of the O.V.).
- **As Hindi.** The whole script was read for spelling, grammar and wording a child can follow.
- **By listening.** Speech recognition transcribed every spoken line and compared it with the script (`speech_check.md`).

The final film was also checked frame by frame, one frame every six seconds.

## A. Sound

| # | Error in the first cut | Fix |
|---|---|---|
| 1 | Seven synthetic songs. The singing sounded robotic and off-key. | All songs removed. Each song's place in the story is now a spoken scene (table below). |
| 2 | Heavy voices. Every voice went through a vocoder that lowered pitch by up to 3 semitones, darkened the formants (0.84–0.94) and added breath and tremble. The old characters (Samuel, Jesse) and the pumpkin (Bholu, Goliath) were the worst. | Vocoder removed. Every character now speaks with a clean, natural voice, adjusted only slightly for pace and pitch (section C). |
| 3 | Emotions were done by distorting the voice (growl, shake, breath). | Emotion is now only a small change of pace, pitch or loudness: gentle is slower and softer, excited is a little quicker. |
| 4 | Goliath had a valley echo. Narration had a bass boost. | Echo removed. Narration is dry and clear, like a storyteller sitting beside you. |
| 5 | Twelve music styles, including brass fanfares, timpani, tuba and bassoon. The music changed often and was loud. | Seven calm styles: piano, flute, harp, cello, soft strings, music box. No brass and no drums. The music sits low and dips further whenever someone speaks. |
| 6 | Loud sound effects, including a brass stab. | Effects made quieter. Brass stab removed. |
| 7 | Laughs written as text ("हा हा हा", "हि-हि-हि"). A text-to-speech voice reads these as words, and they sounded false. | Removed. |
| 8 | Chhotu, the lead (and David), used a multilingual voice (Ava). Proof-listening showed that it mispronounced Hindi: छोटा came out like "चोना", लड़ूँगा like "लंगाय", चार like "काइड", and "परमेश्वर के नाम से" was garbled. Its lines differed from the script by 15% on average, against 3% for the native Hindi voices. | Recast with the native Hindi voice Swara, raised to a child's pitch. Six voices were tested on his hardest lines: the error fell from 47% (Ava) to 13% (Swara). The only miss left is the single word "पाँच!", which every voice failed, so that miss is the recogniser's, not the voice's. |

### What replaced each song

| Old song | Now |
|---|---|
| Theme song "आनंद बगिया" | Nani greets the children and each friend introduces themself. Then the title card. |
| "मेरा चरवाहा" (Psalm 23) | David speaks Psalm 23:1, 2 and 4 to his lamb, in the Bible's wording, with the reference on screen. |
| "मैं हूँ गोलियत" | Goliath's spoken challenge, 1 Samuel 17:8–10. |
| "पाँच कंकड़" (counting song) | David counts the stones aloud, एक to पाँच, and the children are invited to count with him. |
| "मेरा परमेश्वर बड़ा है" (battle anthem) | The fight is narrated, followed by Saul's question and David's answer (17:55–58). |
| The anthem reprise at the fair | Chhotu recites a four-line poem at the fair. |
| "आशीष" (lullaby) | Nani speaks the blessing, Numbers 6:24–26, with the references, and Chhotu answers "आमीन". |

## B. Script: Bible accuracy, Hindi and story gaps

| # | Error in the first cut | Fix |
|---|---|---|
| 9 | **Gap.** In the camp, David never says he will fight, yet a soldier then tells Saul that a boy wants to fight Goliath. | David now says it: "अगर कोई उससे नहीं लड़ेगा… तो मैं लड़ूँगा! परमेश्वर मेरे साथ है।" |
| 10 | **Gap.** David's first words to Saul (17:32) were missing. | Added: "महाराज, किसी का मन उसके कारण न घबराए। आपका दास जाकर उस पलिश्ती से लड़ेगा।" |
| 11 | **Gap.** The story ended at the battle. Saul's question about whose son David is (17:55–58) was left out. | Added Saul's "बेटा, तू किसका पुत्र है?" and David's answer, "मैं आपके दास, बेतलेहेमी यिशै का पुत्र हूँ।" |
| 12 | **Gap.** The lesson stopped at the memory verse and was never brought into the children's own lives. | New scene: Nani asks each friend when they feel afraid (in the dark, in thunder, when Mummy is away, of spiders). She connects their fears to the verse, then leads a short prayer. |
| 13 | **Gap.** The opening never introduced the characters. | Each friend says their name at the start. |
| 14 | **Gap.** The film jumped from the bedtime story straight to the fair with no explanation. | Narration added: "अगली शाम, बगिया में मेला लगा…" |
| 15 | **Gap.** Bholu boasts about the contest, but the story never paid it off. It was a song contest, which no longer fit. | The contest is now a poem recital. Bholu boasts that he will recite. At the fair Chhotu recites, and Bholu praises him: "वाह, छोटू! आज तो तूने सबसे बड़ी बात कह दी!" |
| 16 | Goliath was called "दानव" (monster, demon). The Bible calls him a champion and warrior. | Changed to "योद्धा". |
| 17 | Goliath's height was vague ("बहुत बड़ा"). | Now as in 17:4: "छह हाथ और एक बित्ता — यानी लगभग तीन मीटर". |
| 18 | Jesse called Samuel "शमूएल बाबा". "बाबा" suggests a holy man or sadhu in Hindi. | Changed to "शमूएल जी". |
| 19 | Samuel's words in 16:11 were incomplete. | "जब तक वह न आए, हम भोजन करने नहीं बैठेंगे।" |
| 20 | "जीवते परमेश्वर" is an archaic form. | Changed to "जीवित परमेश्वर". |
| 21 | "भेड़ें" in David's reply to Saul. 17:34 has "भेड़-बकरियाँ". | Corrected. |
| 22 | Goliath said "चटनी बना दूँगा". That is a joke the Bible does not have, and it loses the meaning of 17:44 ("I will give your flesh to the birds"). | Changed to "मैं तुझे चिड़ियों का दाना बना दूँगा!" This keeps the meaning (birds) gently, for children. |
| 23 | Jesse sent paneer with David. In 17:18 the cheeses are for the captain, not the brothers. | Removed. Jesse sends roasted grain and ten loaves, as in 17:17. |
| 24 | 17:37 had no on-screen reference. | Reference added. |
| 25 | Psalm 23 was a loose paraphrase. | Now the Bible text of 23:1, 2 and 4, with references. The archaic "तौभी" (which the recogniser also misheard) is the revised "तो भी". |
| 26 | The blessing was sung and had no references. | Spoken as Numbers 6:24, 25 and 26, each with its reference, and answered with "आमीन". |
| 27 | The end card tagline promised songs. | Now "आनंद बगिया — बगिया के दोस्तों के साथ बाइबल की कहानियाँ". |
| 28 | "नन्हीं" (for the lamb) is a misspelling. | Corrected to "नन्ही". |
| 29 | Samuel turned Jesse's sons away with a bare "नहीं… यह नहीं", which also came out unclear (heard as "जहर"). | Now Samuel's words from 16:8–9: "नहीं… परमेश्वर ने इसे नहीं चुना", "यहोवा ने इसको भी नहीं चुना", "इसको भी नहीं". |
| 30 | The memory verse was announced as "भजन संहिता छप्पन, तीन". That is hard for a small child to follow, and the "तीन" was lost. | "भजन संहिता, अध्याय छप्पन, पद तीन". |
| 31 | The soldiers' single shout "भागो!" was too short to hear clearly. | "भागो! भागो!" |
| 32 | **Picture and sound disagreed.** For 17:37 the card on screen showed the Bible text ("सिंह… बचाया है, वह… उस पलिश्ती"), but David said other words ("शेर… बचाया, वही… इस पलिश्ती"). | David now says exactly what the card shows: "यहोवा जिसने मुझे सिंह और भालू दोनों के पंजे से बचाया है, वह मुझे उस पलिश्ती के हाथ से भी बचाएगा।" |
| 33 | David's account of the lion and the bear (17:34) said "शेर". The Bible says "सिंह", and the next verse on screen does too. | "सिंह", so all three mentions match. |
| 34 | 17:47 was given as "युद्ध तो यहोवा का है". The Bible says "संग्राम तो यहोवा का है". | Corrected in both the spoken line and the card. |
| 35 | 16:12 ended "यही है वह". | The Bible's "उठकर इसका अभिषेक कर; यही है।" |
| 36 | Jesse (16:11) and Eliab (17:28) said "भेड़ें", while David says "भेड़-बकरियाँ" as in the Bible. | All three now say "भेड़-बकरियाँ". |

## C. Picture and staging

| # | Error in the first cut | Fix |
|---|---|---|
| 37 | Goliath's off-screen shout in the camp was lip-synced on David, so David's mouth moved with Goliath's words. | The line now belongs to Goliath, who is off screen, so no one on screen lip-syncs it. |
| 38 | Nani greeted the children while facing away from the camera. | She now faces front. |
| 39 | Captions were promised but never made. | `captions_hi.srt` is written from the film's own timeline: every spoken line with exact times. |
| 40 | `SCREENPLAY.md` said "sunrise" for a scene that is dusk in the film, and still listed the songs. | `SCREENPLAY.md` is now generated from the film itself (`screenplay.py`), so it cannot drift from the film. |

### Voice cast

| Character | Voice | Setting |
|---|---|---|
| Nani (also the storyteller) | Swara (Hindi, female) | a little lower and slower: warm, unhurried |
| Chhotu (and David) | Swara (Hindi, female) | raised to a child's pitch (about 8 semitones above Nani) |
| Bholu | Madhur (Hindi, male) | natural pitch, slightly slow |
| Goliath | Madhur | natural pitch, slower and a little louder. No echo, no growl. |
| King Saul | Brian (multilingual, male) | natural, slightly slow |
| Jesse | Brian | natural, slow |
| Samuel | Madhur | natural, slow |
| Tinku, Pinku, Chinku (and Jesse's sons) | Madhur | raised in three steps, so the three okras sound different |
| Soldiers, Philistines | Madhur, Brian | light and quick |

## D. Proof-listening

All 142 different spoken lines were transcribed with Whisper (medium) and compared with the script. The full table is in `speech_check.md`.

| | First check (first cast) | Final check |
|---|---|---|
| Average difference from the script, all lines | 8.5% | 6.0% (median 2.1%) |
| Chhotu and David (45 lines) | 14.6% | 7.8% |
| Narration (24 lines) | 4.4% | 4.3% |
| Soldiers (5 lines) | 11.5% | 4.8% |

A small difference is normal, because the recogniser spells by ear (it writes छोटा as "चोटा" and दाऊद as "दाहूद"). The comparison ignores those spelling habits.

The lines still flagged are not voice errors:

- **The counting words "तीन", "चार", "पाँच".** Single words are too short for the recogniser. Played in sequence, as the viewer hears them, all five come back correct: "एक, दो, तीन, चार, पाच".
- **Chinku's "मैं? मैं? मैं?".** The recogniser merges repeated short words. The audio has three separate bursts of speech, one for each "मैं".
- **Bholu's "सॉरी छोटू".** The recogniser correctly wrote "Sorry, Chotu" in English letters.
- **"भजन संहिता, अध्याय छप्पन, पद तीन".** The recogniser wrote the numbers as digits ("56", "3"), which is also correct.

The scripture references were checked as well. Psalm 56:3 is numbered 56:4 in some Bible data sets, which count the psalm's title as verse 1. Printed Hindi Bibles number it 56:3, which is what the film shows.

## E. Known limits

- The voices are synthetic. They are clean and calm, but a real voice actor would bring more warmth and timing.
- In close shots of Goliath with David, Goliath's helmet runs off the top of the frame. This is on purpose, to show how big he is next to David.
- The music is generated here from a small set of instruments. It is calm, but simple.
