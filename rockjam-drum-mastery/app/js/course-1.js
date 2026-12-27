/* Course text, part 1: how to use the course, the heart of the drummer, Level 0. */
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});
  DM.course = DM.course || [];
  const C = (o) => DM.course.push(o);

  C({ id: 'c00', part: 'Before you begin', level: null, title: 'How to Use This Course',
    summary: 'The three tools, the six levels, the mastery standard and the daily rhythm that takes you from first stroke to faithful service.',
    checks: ['Open the web app and find the Course, Player and Metronome', 'Print or open the Workbook pages', 'Choose a regular daily practice time'],
    md: `
This course takes you from never having held a drumstick to playing with mastery — in church, at concerts, at home and wherever you are called to serve. It is written for the **RockJam RJTTED02** tabletop electronic drum kit, but everything you learn will carry over to any drum kit you play in the future.

## Three tools that work together

- **The book** (this PDF, and the editable Word version) explains every concept, gives every exercise in standard drum notation, and contains the workbook pages, reference charts and level exams.
- **The web app** plays every exercise for you, shows the notation with a moving cursor, gives you a professional metronome, a rudiment trainer, a timing lab that measures how steady you are, a practice planner, a journal and a service planner. Connect the kit by USB and the app can hear your real pads.
- **The workbook pages** (Appendix I, and fully editable in the Word version) are where you record your kit catalogue, your practice log and your service plans.

## The six levels

@figure levels

Each level has chapters, exercises, a checklist and an exam (Appendix H). Do not skip levels. A drummer who can play a simple groove with beautiful time is far more useful — in church and on any stage — than one who knows many tricks but cannot keep a steady beat.

## The mastery standard

An exercise is **mastered** when you can do all of the following:

1. Play it **three times in a row without a mistake**, with the click, at the goal tempo.
2. Stay **relaxed**: shoulders down, breathing easily, grip loose.
3. **Count aloud** while you play (for Levels 1–3).
4. Play it again **the next day**, cold, without warming up on it first.

If any of these fail, the exercise is not yet mastered. That is not failure; it is simply where you are today.

## The four-step method for every exercise

1. **Read** — look at the notation, find the time signature and count one bar aloud without playing.
2. **Speak and tap** — say the rhythm and tap it on your knees, hands only, then add the feet.
3. **Play slowly** — with the click at the starting tempo, until it is perfectly even.
4. **Build** — raise the tempo in small steps (4 BPM at a time) after three clean repetitions; drop back 8 BPM whenever it falls apart.

@tip In the web app, press **Play** on any exercise to hear it, then use the tempo ladder to raise the speed automatically each time you complete a set number of loops.

## How much and how often

Short, daily, focused practice beats long, occasional practice. A realistic plan:

| Stage | Daily practice | Weekly minimum |
| --- | --- | --- |
| Levels 0–1 | 15–30 minutes | 5 days |
| Levels 2–3 | 30–45 minutes | 5 days |
| Levels 4–5 | 45–90 minutes | 5–6 days |

The practice planner in the app builds each session for you, divided into warm-up, technique, time and reading, grooves, fills, repertoire and review.

## An honest timeline

Most adults who practise faithfully reach Level 3 — ready to serve a congregation with confidence — in about a year. Level 4 typically takes another one to two years. Level 5 is not a finish line but a way of serving that deepens for the rest of your life. Children and those with previous music training often move faster; busy adults sometimes slower. Both are fine. Faithfulness matters more than speed.

@scripture Galatians 6:9 | And let us not be weary in well doing: for in due season we shall reap, if we faint not.
` });

  C({ id: 'c01', part: 'Part I — The Heart of the Drummer', level: 0, title: 'Called to Play Skilfully',
    summary: 'Why skill matters to God, what Scripture shows about rhythm and percussion in worship, and the character of a faithful musician.',
    checks: ['Write in your journal why you want to learn the drums', 'Memorise Psalm 33:3', 'Speak with your pastor or worship leader about how drums are used in your church', 'Write a short prayer to begin each practice session'],
    md: `
Before we touch a drumstick we must settle why we are learning at all. A drummer can bless a congregation, steady a choir, lift a concert hall and bring joy to a family — or distract, dominate and draw attention to themselves. The difference is rarely talent. It is the heart.

@scripture Psalm 33:3 | Sing unto him a new song; play skilfully with a loud noise.

## Skill is an offering

The Bible does not treat musical skill as unimportant. When David organised the music of the house of the LORD, leaders were chosen because they were able:

@scripture 1 Chronicles 15:22 | And Chenaniah, chief of the Levites, was for song: he instructed about the song, because he was skilful.

The musicians were *instructed* — they were trained — and they served *under* appointed leadership, "according to the king's order" (1 Chronicles 25:6). Skill, training and order belong together. Learning your instrument well is not vanity; it is stewardship of a gift, offered to God and to His people.

@scripture Colossians 3:23 | And whatsoever ye do, do it heartily, as to the Lord, and not unto men.

## Rhythm and percussion in Scripture

Percussion appears throughout the worship of Israel. Miriam took a timbrel — a hand drum — and led the women in praise after the crossing of the Red Sea (Exodus 15:20). The Psalms call for the timbrel (Psalm 81:2; 149:3; 150:4) and for cymbals, "loud" and "high sounding" (Psalm 150:5). Heman, Asaph and Ethan "were appointed to sound with cymbals of brass" (1 Chronicles 15:19).

We should be careful not to claim too much: the instruments of ancient Israel were not the modern drum kit. But the principle is clear. Rhythm and percussion have served the praise of God in an ordered, appointed way, and the goal was unity:

@scripture 2 Chronicles 5:13 | It came even to pass, as the trumpeters and singers were as one, to make one sound to be heard in praising and thanking the LORD.

*As one, to make one sound.* That is the drummer's calling in a sentence.

## The keeper of time is a servant

In any ensemble the drummer holds the time. Singers, pianists, organists and congregations lean on that pulse, often without knowing it. If the time wavers, everyone is unsettled.

@scripture 1 Corinthians 14:8 | For if the trumpet give an uncertain sound, who shall prepare himself to the battle?

This is why so much of this course is about steady time, touch and restraint. The most valuable thing a church drummer gives is not a clever fill but a pulse the whole congregation can trust. That is a servant's work.

@scripture 1 Corinthians 13:1 | Though I speak with the tongues of men and of angels, and have not charity, I am become as sounding brass, or a tinkling cymbal.

Skill without love is noise. Every exercise in this book is ultimately for the sake of others.

## Respecting conviction and authority

Faithful Christians hold different convictions about drums in public worship. Some congregations use none; some use them only for certain services; some welcome them gladly. If you serve in a church, **learn and honour its practice**. Never press for drums or for more volume. Offer your gift, and gladly accept the answer.

@scripture Hebrews 13:17 | Obey them that have the rule over you, and submit yourselves: for they watch for your souls, as they that must give account.

If your church does not use drums, your skill is not wasted. It will serve in family worship, in concerts of sacred music, in schools, in outreach, and in a lifetime of musicianship that makes you a better singer and listener.

## Marks of a faithful musician

- **Prepared** — you know the songs before rehearsal, not during it.
- **Punctual** — set up, sound-checked and quiet before others arrive.
- **Teachable** — you welcome correction from leaders and from more experienced players.
- **Restrained** — you play what serves the song, which is usually less than you can play.
- **Modest** — in dress, in movement and in manner. Your playing should point people to God, not to yourself.
- **Faithful in small things** — you give your best to the small service in the side room as to the large concert.
- **Peaceable** — you do not complain about monitors, set lists or other musicians; you bring problems privately and gently.
- **Prayerful** — you pray before you practise, before you rehearse and before you serve.

@scripture Philippians 2:3 | Let nothing be done through strife or vainglory; but in lowliness of mind let each esteem other better than themselves.

## Practice as stewardship

Practice is often repetitive, sometimes frustrating and always humbling. Scripture expects that:

@scripture Hebrews 12:11 | Now no chastening for the present seemeth to be joyous, but grievous: nevertheless afterward it yieldeth the peaceable fruit of righteousness unto them which are exercised thereby.

Begin each session with a short prayer. Here is one you may use or adapt:

> Lord, thank You for the gift of music and for this time to learn. Give me patience, steady hands and a humble heart. Let what I practise today be used for Your glory and for the good of Your people. In Jesus' name, Amen.

@church Before your first lesson, ask your pastor or worship leader how drums are used in your congregation, what volume they prefer and which services include them. Write the answers in your journal. You are learning to serve *this* church.
` });

  C({ id: 'c02', part: 'Part II — Level 0: Orientation', level: 0, title: 'Meet Your RJTTED02',
    summary: 'Every pad, pedal, button and connection on the kit, the honest strengths and limits of a tabletop kit, and your first power-on.',
    checks: ['Complete the first power-on checklist', 'Run the Pad finder and write your pad map in this chapter', 'Audition all 12 kits and fill in the kit catalogue', 'Listen to all 10 demo songs and fill in the song catalogue', 'Record yourself and play it back'],
    md: `
The RockJam RJTTED02 is a seven-piece electronic drum kit in tabletop form: five velocity-sensitive pads, a bass-drum (kick) pedal and a hi-hat pedal, with its own speakers, metronome, recorder and USB MIDI. "Velocity-sensitive" means the harder you strike, the louder the sound — which means you can play with real dynamics.

## The sounds of your kit

If you have never played drums, here is what each sound is — in plain words. Tap each pad on the drawing in the web app to hear the app’s version.

| Sound | What you hear | What it is for |
| --- | --- | --- |
| Hi-hat | A short “tss” or “tick” cymbal | Keeps the steady beat — the clock of the band |
| Snare | A sharp “crack” | The strong beats 2 and 4 (the backbeat) |
| Crash | A big “pshhh” that rings a long time | Marks the start of a new verse or chorus |
| Mid tom (Tom 1) | A round, higher “dum” | Fills — short phrases between sections |
| Low tom (Tom 2) | A deep “doom” | Fills, endings and big moments |
| Kick (bass drum) | A deep “thump” from a pedal | The foundation under the beat |

## Which pad is which on your kit

The maker’s user guide numbers the five pads like this: **1 — open/close hi-hat, 2 — snare, 3 — low tom, 4 — crash, 5 — mid tom**, with two pedals: the **bass drum (kick)** and the **open/close hi-hat** pedal. Where each number sits is shown in the guide’s drawing of the front panel.

@figure kitmap

You do not need to recognise the sounds to find them. Use the web app’s **Pad finder** (Kit & MIDI page): one pad glows on the screen, you hit that pad on your kit, and the app works out which sound it is — exactly, from the note your kit sends over its USB-C cable, or by listening through the microphone. It takes about a minute. From then on every drawing and lesson in the app shows your own kit. Write the result here, in pencil:

@figure wb-pads

@key **Your feet:** the kick pedal goes under your right foot and the hi-hat pedal under your left (the other way round if you play left-handed). The Pad finder also checks this and tells you if the pedals are swapped.

**Which hand plays which pad?** Right-handed drummers keep time with the right hand on the hi-hat and play the snare with the left. If your hi-hat pad is on your left, cross the right hand over the left to reach it, as on a full kit — or play it with the left hand ("open-handed") if crossing feels awkward on the tabletop. If it is on your right, play it with the right hand without crossing. Choose one way and keep to it.

## The control panel

@figure controls

## Connections

@figure ports

## What a tabletop kit teaches well — and what it does not

An honest view of your instrument will help you practise wisely.

**It is excellent for:** learning to read, count and keep time; rudiments and hand technique; coordination between hands and feet; quiet practice at any hour with headphones; play-along practice with the built-in songs, your own recordings or the web app; and serving in small rooms through a sound system.

**It differs from a full drum kit in these ways:**

- The pads are closer together than the drums of a full kit, so your movements are smaller.
- There is no separate ride cymbal; in this course the hi-hat (and sometimes the crash) takes that role.
- The hi-hat is controlled by a pedal switch rather than real cymbals, so open-and-closed sounds are simpler.
- The pedals are triggers rather than full-size pedals with beaters; kick technique feels different.
- The dynamic range is smaller than an acoustic drum.

None of this prevents mastery. Timing, touch, reading, coordination and musical judgement transfer completely. Chapter 27 explains how to move to a full kit when the time comes.

## First power-on checklist

1. **Charge** the battery fully before your first long session.
2. Place the kit on a **solid, flat table**, ideally on a thin non-slip mat.
3. **Connect both pedals** before switching on. Place them on a rug or mat so they do not slide.
4. Turn the volume **down**.
5. Press \`POWER\`. The display lights.
6. Use \`KIT−\` / \`KIT+\` to choose Kit 1.
7. Strike each pad gently, then firmly. Notice how the sound changes with force.
8. Press \`CLICK\`, then set \`TEMPO\` to 60. Listen: one click per second.
9. Press \`DEMO\`, listen, then try \`DRUM OFF\` and play along on the snare.
10. Press \`REC\`, play eight slow beats, stop, then press \`PLAY\` to hear yourself.

## Your kit and song catalogues

Your kit has 12 kits and 10 demo songs. Before Level 1, audition every one and fill in the catalogues in Appendix I. For each kit, note its character (warm, bright, electronic, natural), whether the crash is gentle or harsh, and where you would use it: home practice, Sunday worship, concerts. For each song, note its style and tempo, and whether it is suitable for play-along practice.

@tip For worship, choose the kit with the most natural, warm sound and a gentle crash. For practice, choose a dry kit with clear attack so you hear your timing honestly.
` });

  C({ id: 'c03', part: 'Part II — Level 0: Orientation', level: 0, title: 'Setting Up for a Lifetime of Healthy Playing',
    summary: 'Table, seat, pedals, posture, hearing and care of the kit, so that you can play for decades without strain.',
    checks: ['Set table, seat and pedal positions and photograph them for reference', 'Learn the 5-minute warm-up', 'Set a safe headphone volume', 'Clean and store the kit correctly'],
    md: `
Good set-up prevents most of the aches, tension and bad habits that slow drummers down. Take time over this chapter; you will benefit for the rest of your playing life.

## The table

Use a sturdy table that does not wobble or bounce. A light folding table can bounce when you play the kick pedal, and a bouncing surface can make pads trigger by themselves. Place a thin rubber or non-slip mat under the kit.

The pads should sit at about the height of your belt or a little lower when you are seated. Your upper arms should hang naturally from relaxed shoulders, with the forearms sloping very slightly down towards the pads and the wrists roughly level with the forearms. If you have to lift your shoulders or reach upwards, the table is too high or the seat too low.

## The seat

- Use a **stable seat without arms** — a drum throne is ideal; a firm, armless chair works.
- Sit on the **front half** of the seat, with your weight balanced over your sitting bones.
- Adjust the height so your **hips are slightly higher than your knees**. Your thighs should slope gently downward.
- Sit **tall but not stiff**, as though a thread lifts the crown of your head.
- Place the seat close enough that you can reach every pad without leaning, but not so close that your elbows are cramped against your body.

## The pedals

- The **kick pedal** goes under your right foot, the **hi-hat pedal** under your left (reverse both for a left-handed set-up).
- Place them so your knees bend at roughly a right angle or slightly more open.
- Put the pedals on a rug or mat so they cannot creep away. A strip of hook-and-loop tape under a mat helps on hard floors.
- Your ankles should be relaxed; you should be able to rest a foot on each pedal without triggering it.

@tip Once everything feels right, take a photograph of your set-up and note the seat height. You can then restore it in seconds, wherever you play.

## Left-handed players

If you lead naturally with your left hand, you may mirror everything: hi-hat with the left hand, kick with the left foot, hi-hat pedal with the right foot. Change the pad map in the app to match. Many left-handed drummers also learn the right-handed set-up successfully. Choose one and keep it.

## Posture check

Run through this list at the start of every session:

1. Feet flat and relaxed on the pedals.
2. Hips slightly above knees.
3. Spine tall, shoulders dropped and wide.
4. Elbows hanging naturally, a hand's width from the ribs.
5. Wrists level and loose.
6. Jaw unclenched; breathing slow and easy.

## Protecting your hearing

Electronic kits allow quiet practice, but headphones can be dangerously loud without your noticing. Keep the volume at the lowest level at which you can hear soft notes clearly. If someone at arm's length can hear the sound leaking from your headphones, it is too loud. Rest your ears for a few minutes every half hour. Hearing loss is permanent; good habits are free.

## Caring for the kit

- Wipe pads and body with a soft, slightly damp cloth; never use solvents or polish.
- Keep drinks away from the kit and from the control panel.
- Avoid leaving the kit in direct sun, in a hot car or in damp rooms.
- Charge the battery regularly; for long storage, leave it partly charged in a cool place.
- Coil cables loosely; never wrap them tightly around the pedals.
- Use the drumsticks provided or light wood sticks; avoid metal or very hard sticks that may damage the pads.
- Transport the kit flat in a padded bag or its original box.

## Caring for your body: the 5-minute warm-up

1. **Shoulder rolls** — 10 slow rolls backwards, 10 forwards.
2. **Wrist circles** — 10 each direction, both hands.
3. **Finger stretches** — open the hands wide, then make soft fists, 10 times.
4. **Forearm stretch** — arm straight, palm up, gently draw the fingers back with the other hand for 15 seconds; repeat palm down.
5. **Slow single strokes** — 1 minute of relaxed quarter notes at 60 BPM, then eighth notes, focusing on rebound.

@warn Stop if you feel pain, numbness or tingling. Rest, check your grip and posture, and resume more gently. Pain that persists for days should be seen by a doctor. Never "play through" pain.
` });

  C({ id: 'c04', part: 'Part II — Level 0: Orientation', level: 0, title: 'Grip and Stroke: The Foundation of Everything',
    summary: 'Matched grip step by step, the four strokes, rebound, stick heights and dynamics, and the basics of both pedals.',
    checks: ['Find the fulcrum of each stick by the bounce test', 'Play 8 even full strokes with each hand', 'Demonstrate the four strokes at two heights', 'Play L1-01 and L1-02 at 80 BPM with relaxed rebound', 'Play steady quarter notes on the kick and the hi-hat pedal'],
    md: `
Everything a drummer does is built from one motion: a relaxed stroke that lets the stick bounce. If this motion is right, speed, control and endurance come naturally. If it is wrong, every later skill is harder.

## Choosing sticks

The sticks included with your kit are fine to begin with. When you buy more, choose light wood sticks — sizes **7A** (lighter) or **5A** (standard). Wood or nylon tips are both suitable for pads. Hold a pair of each before buying: the right stick feels balanced, not heavy.

## Matched grip, step by step

In matched grip both hands hold the stick the same way. It is the standard grip for kit drumming.

1. **Find the balance point.** Hold the stick loosely between your thumb and index finger about one-third of the way from the butt end. Let it drop onto the snare pad. Move your grip slightly forward or back until the stick bounces most freely. This is your **fulcrum**.
2. **Pinch, do not squeeze.** The fulcrum is between the pad of the thumb and the first or second joint of the index finger (some players prefer the middle finger). Use only enough pressure to stop the stick falling.
3. **Wrap the back fingers loosely.** The middle, ring and little fingers curl gently around the stick, guiding it without gripping.
4. **Leave a gap.** The butt end of the stick should not press into the palm; there should be a little space inside the hand.
5. **Check the angle.** The two sticks form a relaxed "V" of roughly 60–90 degrees, meeting over the centre of the snare pad.

## Three hand positions

| Position | Palms | Main motion | Character |
| --- | --- | --- | --- |
| German | Facing down | Wrist | Power, full strokes |
| American | About 45° | Wrist and fingers | Versatile — the default for this course |
| French | Thumbs on top | Fingers | Finesse, speed at soft volumes |

Begin with the **American** position. As you advance, you will move naturally between all three depending on the music.

@key Traditional grip — where the left hand holds the stick underhand between thumb and fingers — comes from military snare drumming. It is beautiful and still used in jazz and drum corps, but it is not required for anything in this course. Learn matched grip first.

## The four strokes

Every note you play is one of four strokes, defined by where the stick starts and where it stops.

@figure strokes

- **Full stroke** — starts high, strikes, rebounds back up high. For repeated loud notes.
- **Down stroke** — starts high, strikes, and is stopped low. For an accent followed by soft notes.
- **Tap** — starts low, strikes, returns low. For soft notes.
- **Up stroke** — starts low, strikes softly, then lifts high. A soft note that prepares the next accent.

Practise each stroke slowly, saying its name aloud. You will use them in every accent pattern, fill and groove for the rest of your life.

## Rebound: let the pad do the work

Think of dribbling a basketball: you do not lift the ball back up, you let it bounce and guide it. A drumstick is the same. Throw the stick down with a relaxed wrist; let it rebound; guide it back to the starting height. Muscles lift only what rebound cannot.

**Exercise — eight on a hand:** at 60 BPM, play eight quarter notes with the right hand, then eight with the left. Every stroke must start and finish at the same height. Watch the sticks; listen for even volume. Repeat at 72, 80 and 92 BPM.

## Stick height controls volume

Because the pads are velocity-sensitive, **height is volume**. Consistent height gives consistent volume; this is the secret of even playing.

| Dynamic | Name | Approximate stick height |
| --- | --- | --- |
| pp | pianissimo — very soft | 2–3 cm (1 in) |
| p | piano — soft | 5–8 cm (2–3 in) |
| mp | mezzo-piano | 12–15 cm (5–6 in) |
| mf | mezzo-forte | 20–25 cm (8–10 in) |
| f | forte — loud | 30 cm (12 in) |
| ff | fortissimo | 40 cm (15 in) and more |

## The feet

**Kick pedal.** There are two basic techniques:

- **Heel down** — the heel rests on the pedal or floor and the motion comes from the ankle. Excellent control at soft and medium volumes. Begin here.
- **Heel up** — the heel lifts and the motion comes from the leg. More power and speed; used later for loud and fast music.

Because tabletop pedals are triggers rather than full pedals, experiment with how lightly yours responds. Aim for a short, relaxed motion — not a stamp.

**Hi-hat pedal.** Rest the heel on the floor and control the pedal with the ball of the foot. On the RJTTED02 the maker’s guide says the hi-hat pad plays an **open** (ringing) hi-hat while the pedal is **not** pressed, and a **closed** (short) hi-hat while it **is** pressed. Most grooves use the closed sound, so get used to keeping the hi-hat pedal held down, and lift the foot only for open notes. Test yours now and note the result in your journal.

## First exercises

@pattern L1-01 L1-02

Play each with the click at the starting tempo. Count aloud. Watch your stick heights. When each is even and relaxed at 80 BPM, you are ready for Level 1.

@tip Practise in front of a mirror, or record a short video on your phone. Many tension problems — raised shoulders, a clenched jaw, a stiff wrist — are obvious on video but invisible to the player.
` });
})(typeof window !== 'undefined' ? window : globalThis);
