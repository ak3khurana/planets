/* Course text, part 2: Level 1 (Beginner) and Level 2 (Developing). */
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});
  DM.course = DM.course || [];
  const C = (o) => DM.course.push(o);

  C({ id: 'c05', part: 'Part III — Level 1: Beginner', level: 1, title: 'Pulse, Counting and Reading',
    summary: 'Note values, counting systems, time signatures and the drum staff, with a reliable method for reading anything.',
    checks: ['Clap and count quarters, eighths and sixteenths at 60 BPM', 'Name every note and rest value on the chart', 'Name every line and space of the drum key', 'Play reading lines L1-13, L1-14 and L1-03 at 80 BPM'],
    md: `
Music is organised sound in time. Before we play grooves we must be able to feel the pulse, count it and read it.

## Pulse and tempo

The **pulse** (or beat) is the steady heartbeat under the music — what you tap your foot to. **Tempo** is the speed of that pulse, measured in **beats per minute (BPM)**. At 60 BPM there is one beat per second; at 120 BPM, two.

| Tempo | Feel | Typical music |
| --- | --- | --- |
| 50–70 | Slow | Reflective hymns, ballads, Communion |
| 72–100 | Moderate | Most hymns, many gospel songs |
| 100–130 | Bright | Celebration, processionals, upbeat songs |
| 130+ | Fast | Southern gospel two-beat, festive and concert pieces |

**Exercise:** put on any hymn recording and tap the pulse on your knee. Then press \`CLICK\` on your kit and adjust \`TEMPO\` until the click matches. You have just measured a tempo.

## Note values and rests

@figure notevalues

Each note value is half the length of the one before it. Each has a matching **rest** — a symbol for silence of the same length. A **dot** after a note adds half of its value: a dotted quarter lasts a quarter plus an eighth.

## Counting systems

Drummers count aloud. It feels awkward at first; it is the fastest way to learn.

| Subdivision | Notes per beat | Spoken |
| --- | --- | --- |
| Quarter notes | 1 | **1**  2  3  4 |
| Eighth notes | 2 | **1** &  **2** &  **3** &  **4** & |
| Eighth-note triplets | 3 | **1** trip-let  **2** trip-let … (or **1** & a) |
| Sixteenth notes | 4 | **1** e & a  **2** e & a … |
| Sixteenth triplets (sextuplets) | 6 | **1** ta-la & ta-la … |

## Time signatures

The **time signature** at the start of the music has two numbers. The top number says how many beats are in each bar; the bottom says which note value gets one beat.

- **4/4** — four quarter-note beats per bar. The most common meter in all music.
- **3/4** — three quarter-note beats. The "waltz" meter of many beloved hymns.
- **2/4** — two quarter-note beats. Marches and brisk hymns.
- **6/8** — six eighth notes grouped as **two** big beats of three: "**1** & a **2** & a".
- **9/8** — three big beats of three eighths.
- **12/8** — four big beats of three eighths; the meter of slow gospel ballads.

Meters whose beats divide into two (2/4, 3/4, 4/4) are called **simple**. Meters whose beats divide into three (6/8, 9/8, 12/8) are called **compound**.

## The drum staff

Drum music uses a five-line staff with a **percussion clef** (two thick vertical lines). Each line and space stands for one drum or cymbal. Hands are written with stems up; feet with stems down.

@figure drumkey

## The grid view

The web app can also show each exercise as a **grid**: one row for each part of the kit, one column for each count. A filled circle is a hit; a large ringed circle an accent; a small hollow circle a ghost note; a large open circle an open hi-hat. Grids are an excellent bridge into standard notation. Use both, and you will soon read notation fluently.

## A method for reading anything

1. Find the **time signature** and the smallest note value in the bar.
2. **Count** a full bar aloud at a slow tempo, using that subdivision.
3. **Speak** the rhythm ("1, 2 &, 3, 4") while tapping it on your knee.
4. **Play** it with the click at a slow tempo.
5. Only then, **raise the tempo**.

## Reading exercises

@pattern L1-13

Quarter notes and quarter rests. Count every beat aloud — especially the silent ones. Silence has to be counted as carefully as sound.

@pattern L1-14

Eighth notes and eighth rests. Keep your hands moving in the air during the rests, like a conductor; your time stays steadier.

@pattern L1-03

The first line with sticking. "R" is right hand, "L" is left. The right hand plays the numbers; the left plays the "&"s. This **alternating sticking** keeps your hands in time with the beat.
` });

  C({ id: 'c06', part: 'Part III — Level 1: Beginner', level: 1, title: 'Time: The Drummer’s First Responsibility',
    summary: 'How to use the kit’s metronome and the app’s timing tools, how to practise with a click, and the most common time faults and their cures.',
    checks: ['Set the kit’s click, tempo, click type and click volume without looking at the book', 'Play L1-02 for 2 minutes at 72 BPM with the click “buried”', 'Score 70+ in the app’s timing lab at 80 BPM', 'Pass a gap-click test: 2 bars on, 2 bars off, at 72 BPM'],
    md: `
Of everything a drummer offers, **steady time** is the most important. A congregation can sing beautifully over a simple, steady beat. It cannot sing over a beat that rushes and drags, however impressive the fills.

@scripture 1 Corinthians 14:8 | For if the trumpet give an uncertain sound, who shall prepare himself to the battle?

## The metronome on your kit

- \`CLICK\` starts and stops the metronome.
- \`TEMPO−\` / \`TEMPO+\` change the speed; the display shows the BPM.
- \`CLICK TYPE\` changes the beat setting. Press it while the click runs and listen for where the accent falls. Set it to match the meter you are practising: four for 4/4, three for 3/4.
- \`CLICK VOL\` sets the click's loudness independently of the drums.

## The metronome in the app

The app's metronome adds features designed for building time:

- **Subdivisions** — hear eighths, triplets or sixteenths between the beats.
- **Accent on beat 1**, and any meter from 2/4 to 12/8.
- **Gap click** — the click plays for some bars and goes silent for others. When it returns, are you still together?
- **Speed trainer** — raises the tempo automatically after a set number of bars.
- **Tap tempo** — tap a button in time with a song to measure its BPM.
- **Visual beat** — a flashing beat display for silent practice.

The **Timing Lab** listens to you (through USB MIDI, the computer keyboard or the screen) and measures how early or late each note is, in milliseconds. It shows your average and your consistency. Use it weekly to see real progress.

## Practising with a click

**Bury the click.** When your note lands exactly with the click, the click seems to disappear under your sound. When you hear the click separately — a "flam" between you and the click — you are early or late. Aim to make the click vanish.

**Count aloud.** Counting keeps your mind inside the beat instead of racing ahead.

**Subdivide.** At slow tempos, feel (or say) the eighths or sixteenths between clicks. The space between beats is where time is lost.

**Use the three-in-a-row rule.** Play the exercise three times in a row cleanly before raising the tempo.

**Record and listen.** Record with \`REC\`, then listen back with the click off. Does it still feel steady?

## The most common time faults

| Fault | What happens | Cure |
| --- | --- | --- |
| Rushing fills | The fill speeds up and lands early | Practise fills slowly with a click; count the fill aloud |
| Speeding up when loud | Excitement drives the tempo forward | Practise crescendos with the click; relax the shoulders |
| Slowing when soft | Soft playing loses energy | Keep the subdivision alive inside you |
| Dragging at slow tempos | The space between beats feels too long | Subdivide; use the gap click at 50–60 BPM |
| Flamming limbs | Kick and hands are not exactly together | Practise unisons slowly; listen for one sound, not two |

## The tempo ladder

To build speed without building tension:

1. Start at a tempo where the exercise is easy and relaxed.
2. Play it three times cleanly.
3. Raise the tempo by **4 BPM**.
4. If it falls apart, drop **8 BPM** and rebuild.
5. Stop at the first sign of tension. Tomorrow you will begin a little higher.

@tip The app's player has a built-in tempo ladder: set "raise by 4 BPM every 4 loops" and it climbs for you, stopping at your goal tempo.

## The gap click test

Set the app's metronome to 72 BPM with "2 bars on, 2 bars off". Play quarter notes on the snare. When the click returns, are you still exactly with it? When you pass at 72, try 60, then 50 — slow tempos are the true test of time. Then try "1 bar on, 3 bars off".
` });

  C({ id: 'c07', part: 'Part III — Level 1: Beginner', level: 1, title: 'Your First Grooves',
    summary: 'The roles of each limb, the layering method, the quarter-note and eighth-note beats, kick variations, the crash and two essential 3/4 hymn feels.',
    checks: ['L1-04 at 100 BPM, counting aloud', 'L1-05 at 100 BPM, counting aloud', 'All four kick variations at 90 BPM', 'L1-07 crash on one at 100 BPM', 'L1-11 and L1-12 at 90 BPM', 'Play L1-05 along with a demo song using DRUM OFF'],
    md: `
A **groove** is a repeating pattern that gives a song its pulse and feel. Your first grooves are the foundation of thousands of songs and hymns.

## The role of each limb

- **Right hand — the timekeeper.** Plays the hi-hat (later the crash, toms or ride patterns). Steady and even.
- **Left hand — the backbeat.** Plays the snare, usually on beats 2 and 4.
- **Right foot — the foundation.** Plays the kick drum, usually locking with the bass line.
- **Left foot — the anchor.** Holds the hi-hat pedal down so the hi-hat sounds closed (on the RJTTED02 it rings open while the pedal is up), and lifts only for open notes.

Find your hi-hat pad with the app’s Pad finder (Chapter 2). If it is on your left, right-handed drummers usually cross the right hand over the left to play it, so that the left hand stays free for the snare — just as on a full kit. If crossing feels awkward on the tabletop, you may play the hi-hat with the left hand and the snare with the right ("open-handed"). If it is on your right, simply play it with the right hand. Choose one approach and be consistent.

@church Keep the hi-hat pedal pressed for nearly all hymn and worship grooves: a ringing open hi-hat is far too busy under a congregation.

## The layering method

Never try to put all limbs together at once. Build every groove in layers:

1. Play the **hi-hat** part alone, counting aloud, until it is steady.
2. Add the **kick**. Play hat + kick until relaxed.
3. Play hat + **snare** without the kick.
4. Put all three together, very slowly.
5. Raise the tempo with the ladder.

## The quarter-note beat

@pattern L1-04

Kick on 1 and 3, snare on 2 and 4, hi-hat on every beat. This is the simplest complete groove — and a beautiful, unobtrusive support for many hymns in 4/4.

## The foundational eighth-note beat

@pattern L1-05

The hi-hat now plays eighth notes ("1 & 2 & 3 & 4 &"). The kick and snare stay the same. Count aloud; notice that the kick lands *with* the hi-hat on 1 and 3, and the snare *with* the hi-hat on 2 and 4.

@grid L1-05

## Kick variations

Moving the kick changes the character of the groove while the hands stay the same. This is your first step towards **independence**.

@pattern L1-06a L1-06b L1-06c L1-06d

## Crash on beat one

@pattern L1-07

The crash marks the beginning of a section. On beat 1 your right hand moves to the crash pad (with the kick), then returns to the hi-hat on the "&". Crash with a relaxed, glancing stroke; on many kits a soft crash is far more musical than a hard one.

## Hymn feels in 3/4

Many of the best-loved hymns are in 3/4. Here are your first two feels for them:

@pattern L1-11

"Boom–chick–chick": kick on 1, light snare with the hi-hat on 2 and 3. Play the snare softly; this pattern must never compete with the singing.

@pattern L1-12

A flowing 3/4: kick on 1, snare on 3, hi-hat eighths. Gentle and singable — try it under *Amazing Grace* or *Be Thou My Vision* at about 80 BPM.

@church In a hymn, the drums usually enter on the second verse after the first has established the melody and the words. Ask your leader what they prefer.

## Playing along

1. Press \`DEMO\` and listen to each song. Choose one with a clear rock or pop beat.
2. Slow it down with \`TEMPO−\`.
3. Press \`DRUM OFF\` and play L1-05 along with it.
4. Connect your phone to the **AUX input** and play along with hymn recordings, choosing the feel that fits.

@tip Do not play along with everything at full speed straight away. Slow the song, play simply and match the time perfectly. Ornaments can wait.
` });

  C({ id: 'c08', part: 'Part III — Level 1: Beginner', level: 1, title: 'Fills and Phrases',
    summary: 'What fills are for, how to count phrases, your first fills, and the rules of tasteful filling.',
    checks: ['Count 4-bar and 8-bar phrases aloud over a recording', 'L1-08 and L1-09 at 100 BPM landing exactly on beat 1', 'L1-10 four-bar phrase at 100 BPM, five times without stopping', 'Pass the Level 1 exam (Appendix H)'],
    md: `
A **fill** is a short musical figure — usually at the end of a phrase — that leads the listener into what comes next. Fills are signposts. A good fill says "something new begins here" without disturbing the time.

## Thinking in phrases

Music is built in **phrases** — musical sentences — most often 4 or 8 bars long. Hymns are usually made of 4-bar phrases; contemporary songs often of 8-bar sections. To feel phrases, count the bar number in place of the "1":

> **1**-2-3-4, **2**-2-3-4, **3**-2-3-4, **4**-2-3-4

Practise this counting while listening to hymns and songs. You will soon feel where each phrase ends without counting — which is exactly where a fill belongs.

## Your first fills

@pattern L1-08

The fill replaces beats 3 and 4 of the second bar with eighth notes on the snare. The crash lands on the next beat 1. The most common error is rushing the last notes so the crash arrives early. Count the fill aloud: "3 & 4 & **crash**".

@pattern L1-09

The same rhythm moving around the toms: snare, Tom 1, Tom 2. Notice how moving from high to low creates a sense of arrival.

## The four-bar phrase

@pattern L1-10

Three bars of groove and a one-bar fill. Play this form over and over: it trains you to feel the phrase. Count the bar numbers aloud.

## Rules of tasteful filling

1. **Keep the time.** A fill that changes the tempo is worse than no fill.
2. **Land on one.** Finish with crash and kick together on the downbeat.
3. **Shorter is often better.** A one-beat fill often says more than a whole bar.
4. **Fill between phrases, not over words.** In worship, the words come first.
5. **Prepare the next section.** A soft verse needs a soft lead-in; a big chorus a stronger one.
6. **Not every phrase needs a fill.** Sometimes the most musical choice is to keep the groove going.

@church The end of each hymn verse — just before the next begins — is a natural place for a small fill. The final verse may deserve a slightly bigger one. The "Amen", if sung, normally needs no drums at all.

## Level 1 complete

When you can play every Level 1 exercise at its goal tempo by the mastery standard, take the Level 1 exam in Appendix H. Record it, listen back, and celebrate faithfully: you can now play the beat underneath a great deal of music.
` });

  C({ id: 'c09', part: 'Part IV — Level 2: Developing', level: 2, title: 'Rudiments: The Drummer’s Vocabulary',
    summary: 'The forty international rudiments, the fourteen essentials, how to practise them, and how to move them around the kit.',
    checks: ['Single stroke roll (R01) at 120 BPM in 16ths', 'Double stroke roll (R06) at 100 BPM in 16ths', 'Single paradiddle (R16) at 110 BPM with accents', 'Flam, flam tap and flam accent clean at 80 BPM', 'Five- and nine-stroke rolls at 90 BPM', 'Play the paradiddle around the toms'],
    md: `
**Rudiments** are the standard sticking patterns of drumming — its alphabet and vocabulary. The Percussive Arts Society lists **40 International Drum Rudiments** in four families: roll rudiments, diddle rudiments, flam rudiments and drag rudiments. You do not need all forty to serve a congregation well, but the essential ones will give your hands control, evenness and a large vocabulary of fills.

## How to practise rudiments

- **Slow–fast–slow ("open–close–open").** Start slowly with full strokes, gradually speed up to the fastest tempo you can play *relaxed*, then gradually slow down again. One cycle should take one to two minutes.
- **With the click.** Practise each rudiment at a fixed tempo for one minute; raise by 4 BPM per day.
- **With both leads.** Practise rudiments starting with the left hand too. Your weaker hand needs extra time.
- **With accents.** Accents make the stroke types (full, down, tap, up) automatic.
- **In the app.** The rudiment trainer plays right-hand notes in your right ear and left-hand notes in your left ear, so you can *hear* correct sticking.

## The essential fourteen

**Single Stroke Roll** — the most important rudiment. Even alternating strokes.

@pattern R01

**Double Stroke Open Roll** — two strokes per hand: a wrist stroke and a controlled rebound (or finger) stroke. Both notes must be equal in volume.

@pattern R06

**Single Paradiddle** — "para" (two singles) + "diddle" (a double). Notice how the lead hand alternates each group.

@pattern R16

**Double Paradiddle** and **Paradiddle-Diddle** — paradiddle variations for triplet feels.

@pattern R17 R19

**Five Stroke Roll** and **Nine Stroke Roll** — short rolls built from doubles, ending with an accent. The foundation of roll endings and swells.

@pattern R07 R10

**Flam** — a soft grace note from one hand just before the main stroke from the other. Start with the grace note low (2–3 cm) and the main note high. The two should sound like one fat note, not two separate strokes.

@pattern R20

**Flam Accent**, **Flam Tap** and **Flam Paradiddle** — the flam combined with triplets, doubles and paradiddles.

@pattern R21 R22 R24

**Drag**, **Single Drag Tap** and **Single Ratamacue** — two soft grace notes (a double bounce from one hand) before the main stroke.

@pattern R31 R32 R38

## Moving rudiments around the kit

Rudiments become fills and grooves when you move them around the pads:

- Play a single paradiddle with the **right hand on Tom 2** and the **left hand on the snare**.
- Play the accents of the paradiddle on the **crash with the kick**, and the soft notes on the snare.
- Play singles in groups of four: snare, Tom 1, Tom 2, snare — then reverse.
- Play the flam accent with each triplet on a different pad (see L4-09 later).

The complete list of all 40 rudiments is in Appendix B.

@tip Five minutes of rudiments at the start of every session, every day, will do more for your hands than an hour once a week.
` });

  C({ id: 'c10', part: 'Part IV — Level 2: Developing', level: 2, title: 'Sixteenth Notes and Dynamics',
    summary: 'Sixteenth-note grooves with one and two hands, sixteenth-note kick placement, accents, taps and the first ghost notes.',
    checks: ['L2-01 at 80 BPM relaxed', 'L2-02 at 100 BPM', 'All four 16th kick variations at 90 BPM', 'L2-17 accent movement at 90 BPM', 'Play L1-05 at four different dynamic levels'],
    md: `
Sixteenth notes divide each beat into four: "**1** e & a". They give grooves energy and detail.

## Sixteenths on the hi-hat

@pattern L2-01

With one hand, sixteenths are demanding at higher tempos. Use a relaxed wrist and the rebound; play the hi-hat at a soft-to-medium height so you can sustain it. If tension creeps in, slow down.

@pattern L2-02

With two hands alternating, much higher tempos are possible. The right hand moves to the snare on 2 and 4 while the left continues on the hi-hat. This hand-to-hand style is common in fast gospel and pop music.

## Placing the kick on sixteenths

Each variation adds one kick on a sixteenth-note partial. Count every partial aloud and place the kick precisely.

@pattern L2-03a L2-03b L2-03c L2-03d

## Dynamics on a velocity-sensitive kit

The pads respond to how hard you play. **Stick height controls volume**, so dynamics are a matter of precise heights (see the table in Chapter 4).

@pattern L2-17

Accent movement: the accent moves through each sixteenth position. Accents are **down strokes** from high; the note before each accent is an **up stroke**; all others are **taps** from low. Keep the taps very even.

## Ghost notes

A **ghost note** is a very soft note — written in parentheses — that adds texture without being clearly heard. On this kit, ghost notes need a very low stick height (1–2 cm). Practise them in the gospel shuffle (L3-08) and funk groove (L3-12) at Level 3.

## Playing at four volumes

Play the eighth-note beat (L1-05) for eight bars at each of these levels: **pp**, **mp**, **mf**, **f**. Keep the tempo identical at every level. Most drummers slow down when soft and speed up when loud — practise until neither happens.

@church In most churches you will spend more time playing at **p** and **mp** than at **f**. Soft, even, confident playing is a mark of a mature church drummer.
` });

  C({ id: 'c11', part: 'Part IV — Level 2: Developing', level: 2, title: 'The Hi-Hat Foot and Coordination',
    summary: 'How the RJTTED02 hi-hat pedal behaves, open hi-hat notes, feet working together, the kick ladder and a method for limb independence.',
    checks: ['Describe what your hi-hat pedal does on Kit 1', 'L2-04 and L2-05 with clean open/close', 'L2-06 feet together at 100 BPM', 'All six kick-ladder patterns at 100 BPM'],
    md: `
The left foot completes the drummer. On a full kit it opens and closes the hi-hat cymbals; on your tabletop kit it controls the hi-hat sound and can play a quiet "chick".

## How your hi-hat pedal works

The maker’s guide describes it simply: with the pedal **not pressed**, the hi-hat pad plays an **open** hi-hat; with the pedal **pressed**, it plays a **closed** hi-hat. Check it on Kit 1:

1. Hold the pedal down and strike the hi-hat pad — a tight, short **closed** sound.
2. Lift your foot and strike the pad — a ringing **open** sound.
3. Press the pedal without striking a pad. Do you hear a soft foot “chick”, or nothing? (Units differ.)
4. Strike the pad with the foot up, then press the pedal. Does the ringing stop?

Write the results in your journal. If the hi-hat always sounds open, check that the pedal is plugged into the hi-hat jack — not the kick jack — before you switch on.

## Open hi-hat

@pattern L2-04

The small circle (o) means "open". Lift the left foot for the open note and close it exactly on beat 1 — notice the foot note (stem down, x below the staff) on beat 1.

@pattern L2-05

Open on the "&" of 2 and the "&" of 4, closing on 3 and 1. This creates a lift in the groove that is very common in upbeat songs.

## The feet together

@pattern L2-06

The kick plays 1 and 3; the hi-hat foot plays 2 and 4 — the feet "walk" left–right while the hands play steady eighths on the snare. This is also the foot pattern of swing and many slow ballads.

## The kick ladder

Keep the hands playing the eighth-note beat while the kick adds one extra note in each of six positions:

@pattern L2-07a L2-07b L2-07c L2-07d L2-07e L2-07f

## A method for independence

**Independence** means each limb plays its own part without the others copying it. The method is always the same:

1. Choose an **ostinato** — a pattern for some limbs that never changes (for example, the hands of L1-05).
2. Choose a **variable** — a part for the remaining limb that changes (for example, the kick positions above).
3. Play the ostinato until it is automatic, then add each variable slowly.
4. When a variable works, combine two variables in a two-bar phrase.

Use this method throughout your drumming life. At Level 4 the ostinato might be a swing ride pattern and the variable a snare comping figure; the method does not change.
` });

  C({ id: 'c12', part: 'Part IV — Level 2: Developing', level: 2, title: 'Triple Feels: 6/8, 12/8 and the Shuffle',
    summary: 'Compound meters, the 6/8 and 12/8 ballad feels, and the swung triplet feel of the shuffle.',
    checks: ['Count 6/8 and 12/8 aloud over recordings', 'L2-08 and L2-09 at 56 BPM (dotted quarter)', 'L2-10 at 60 BPM', 'L2-11 shuffle at 110 BPM', 'Find three hymns or songs in a triple feel'],
    md: `
Many hymns, carols, gospel songs and ballads are built on beats that divide into **three** rather than two. Playing them well requires a different internal feel.

## Compound meters

In **6/8** there are six eighth notes in each bar, grouped into **two big beats** of three: "**1** & a **2** & a". At slow tempos some musicians count all six ("1 2 3 4 5 6"); at moderate tempos, feel two. In **12/8** there are four big beats of three. In **9/8** there are three.

In this course, the tempo for compound meters is given for the **big beat** (the dotted quarter note). A 6/8 ballad at "♩. = 50" has six eighth notes at 150 per minute.

@pattern L2-08

The basic 6/8 ballad: kick on 1, snare on 2 (the fourth eighth note), hi-hat on every eighth.

@pattern L2-09

A pickup kick on the last eighth note leads back into beat 1 and gives the feel gentle motion.

@pattern L2-10

The 12/8 gospel ballad: four big beats, each a triplet, with the snare on beats 2 and 4. Lean into the backbeat gently; it should feel like a slow, deep sway.

## The shuffle

The **shuffle** is in 4/4 but its eighth notes are **swung**: long–short, the second note falling on the last partial of a triplet.

@pattern L2-11

Say "**1** – let **2** – let": the first note lasts two-thirds of the beat and the second one-third. Many gospel, blues and older popular songs use it.

@key "Straight" eighths divide the beat exactly in half. "Swung" eighths divide it long–short on a triplet grid. Always ask, or listen: is this song straight or swung?

@church Look in your hymnal for hymns in 6/8 and 9/8, and gospel songs with a "swing" feel. Choose a feel from this chapter for each and write it in your service planner.
` });

  C({ id: 'c13', part: 'Part IV — Level 2: Developing', level: 2, title: 'Musical Fills and Song Sections',
    summary: 'Half-time feel, sixteenth-note and triplet fills, ensemble hits, song form and the energy map.',
    checks: ['L2-12 half-time at 80 BPM', 'L2-13, L2-14 and L2-15 at 90 BPM landing on 1', 'L2-16 triplet fill at 80 BPM', 'L2-18 ensemble hits exactly with the click', 'Read L2-19 at 70 BPM', 'Draw an energy map for two hymns and two songs', 'Pass the Level 2 exam (Appendix H)'],
    md: `
At Level 2 your fills begin to take shape, and you learn to think about the whole song: where it starts, where it builds, where it rests.

## The half-time feel

@pattern L2-12

At the same tempo, moving the snare to beat 3 makes the music feel twice as broad. Half-time is a powerful tool for bridges and reflective verses.

## Sixteenth-note fills

@pattern L2-13

A one-beat fill: four sixteenths on the snare on beat 4. Simple and very useful.

@pattern L2-14

A two-beat fill moving from the snare to the toms.

@pattern L2-15

A full-bar fill around the kit. Use this sparingly — at the end of an eight-bar section or before a final chorus.

## Triplet fills

@pattern L2-16

Triplets give a rolling, broader sound. Count "**3** trip-let **4** trip-let" and land on 1.

## Ensemble hits

@pattern L2-18

**Hits** (or "kicks") are notes the whole band plays together. Count the rests between them as carefully as the notes. Watch the leader.

## Song form

| Section | Purpose | Typical drum approach |
| --- | --- | --- |
| Intro | Establish key, tempo and mood | Count-in, light pattern or cymbal swell |
| Verse | Tell the story | Lighter, more space |
| Pre-chorus | Build anticipation | Gradual build, often more kick or tom |
| Chorus | The main message | Fuller groove, crash on 1 |
| Bridge | Contrast | Half-time, toms, or a drop to near silence |
| Tag / Outro | Repeat and close | Hold the groove, follow the leader's ending |

Hymns are usually **strophic**: several verses (stanzas) to the same music, sometimes with a refrain after each. Your interest comes from changing the feel and intensity from verse to verse, following the meaning of the words.

## The energy map

Before playing any song, sketch its **energy** on a scale of 1 to 10, section by section — for example: Intro 3, Verse 1 2, Chorus 5, Verse 2 4, Chorus 6, Bridge 3 → 8, Final chorus 9, Outro 4. Then choose your grooves, fills and dynamics to follow that line. The service planner in the app lets you write this map for every song.

## Reading sixteenths

@pattern L2-19

## Level 2 complete

Take the Level 2 exam in Appendix H. You now have a real vocabulary: rudiments, sixteenths, triple feels, the hi-hat foot and musical fills.
` });
})(typeof window !== 'undefined' ? window : globalThis);
