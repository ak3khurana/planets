/* Course text, part 3: Level 3 (Intermediate) and Level 4 (Advanced). */
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});
  DM.course = DM.course || [];
  const C = (o) => DM.course.push(o);

  C({ id: 'c14', part: 'Part V — Level 3: Intermediate', level: 3, title: 'Grooves for Worship',
    summary: 'Ballad verse and chorus, the bridge build, the final chorus, tom swells and the 3/4, 6/8 and 9/8 hymn feels — with a full plan for shaping a song.',
    checks: ['L3-01 and L3-02 at 68 BPM, switching every 4 bars', 'L3-03 building from pp to f over 8 bars', 'L3-04 at 76 BPM', 'L3-05 tom swell landing exactly with the leader', 'L3-14, L3-15 and L3-16 at their goal tempos', 'Plan and play a full hymn arrangement from the hymn table'],
    md: `
At Level 3 you begin to serve. This chapter gives you the core grooves of congregational worship and shows how to shape a song from its first verse to its last.

## The worship ballad

@pattern L3-01

The verse feel: hi-hat on quarter notes, snare only on beat 3. Spacious and supportive; it leaves room for the words.

@pattern L3-02

The chorus feel: hi-hat moves to eighth notes and the snare to 2 and 4. The tempo has not changed, but the music lifts.

## Building a bridge

@pattern L3-03

Tom 2 eighth notes over a steady quarter-note kick. Begin very softly — almost a heartbeat — and grow steadily over four or eight bars. This is one of the most effective builds in congregational music, and it works beautifully on the tabletop kit.

@pattern L3-04

The final chorus: crash on 1, quarter-note kick ("four on the floor") and snare on 2 and 4. Use this only for the true climax of a song.

## The tom swell

@pattern L3-05

On a full kit, drummers often swell a cymbal with soft mallets before an important entrance. On this kit, a soft single-stroke roll on Tom 2 that grows into the crash does the same work. Use it for hymn introductions, key changes and the start of a final verse. Watch the leader for the exact moment to land.

## Hymn feels at Level 3

@pattern L3-14

A moving 3/4 for fuller verses. The kick on the "&" of 3 gives forward motion into the next bar.

@pattern L3-15

The 6/8 lilt. Hi-hat only on the two big beats; a soft snare on beat 2. Gentle enough for a carol.

@pattern L3-16

The 9/8 hymn feel: three big beats, each a triplet.

## Shaping a hymn: a worked example

Here is one tasteful plan for a four-verse hymn in 3/4, such as *Great Is Thy Faithfulness*:

| Section | Plan | Pattern |
| --- | --- | --- |
| Introduction | Tacet, or a tom swell into verse 1 | L3-05 |
| Verse 1 | Tacet — let the words and melody be heard | — |
| Refrain 1 | Kick and hi-hat foot only | W-02 adapted to 3/4 |
| Verse 2 | Flowing 3/4 | L1-12 |
| Refrain 2 | Moving 3/4 | L3-14 |
| Verse 3 | Drop back to flowing 3/4, softer | L1-12 |
| Verse 4 | Big 3/4, crash on phrase starts | W-04 |
| Final refrain | Big 3/4, ritardando on the last line | W-04 → W-03 |

The hymn table in Appendix C gives a meter, tempo range and suggested approach for many well-known public-domain hymns. Always check the meter against your own hymnal, and always follow your leader's plan over your own.

@church The goal of every arrangement is to help the congregation sing the words with understanding. If the words of a verse are tender, play tenderly — or not at all. If they are triumphant, let the drums rise with them.
` });

  C({ id: 'c15', part: 'Part V — Level 3: Intermediate', level: 3, title: 'A Survey of Styles',
    summary: 'Country, Southern gospel, gospel shuffle, march, swing, bossa nova, funk and celebration grooves — the styles you will meet in concerts and special music.',
    checks: ['Train beat at 140 BPM', 'Two-beat at 150 BPM', 'Gospel shuffle with even ghost notes at 100 BPM', 'March cadence at 112 BPM', 'Swing at 140 BPM with feathered kick', 'Bossa nova and funk groove at goal tempo'],
    md: `
Concerts, choir specials and community events will ask for many styles. Each has a characteristic groove and, more importantly, a characteristic *feel*. Listen to good recordings of each style; then use these patterns as your starting point.

## Country and Southern gospel

@pattern L3-06

The **train beat**: steady sixteenths on the snare with accents on 2 and 4. The taps stay very soft and even; the accents ring out. Excellent for country-gospel and bluegrass-style numbers.

@pattern L3-07

The **two-beat**: kick on 1 and 3 with the bass, snare on 2 and 4, hi-hat on every "&". At brisk tempos this is the classic Southern gospel feel.

## Gospel shuffle

@pattern L3-08

The shuffle with **ghost notes** on the snare between the backbeats. Keep the ghost notes far softer than the hi-hat; they should be felt more than heard.

## March

@pattern L3-09

A **processional march cadence**. The right hand plays every downbeat and "&", the left fills in the "e" and "a" — "hand-to-hand by position", which keeps the march perfectly steady. Use it, with discretion, for hymns such as *Onward, Christian Soldiers* or patriotic services, and for processional music in concerts. A march must be dignified and never hurried.

## Swing

@pattern L3-10

**Swing time** on the hi-hat (in place of a ride cymbal): "ding, ding-a ding, ding-a". The hi-hat foot plays 2 and 4 and the kick is "feathered" — barely audible — on every beat. Swing feel takes years to mature; listen often to fine big-band and small-group recordings.

## Bossa nova

@pattern L3-11

A gentle Brazilian groove: eighth notes on the hi-hat, a two-bar pattern on the snare (choose a rim or side-stick sound if one of your kits has it), and a "heartbeat" kick on 1, the "&" of 2, 3 and the "&" of 4.

## Funk and R&B

@pattern L3-12

A sixteenth-note groove with **ghost notes** and syncopated kick. The feel comes from contrast between strong backbeats and the softest possible ghost notes.

## Celebration

@pattern L3-13

The snare on all four beats (with slightly stronger 2 and 4) drives joyful choir songs and gospel celebrations.

@key Styles are not only patterns; they are ways of playing. For each style, find two or three excellent recordings, play along with them through the AUX input, and imitate the **feel**, not just the notes.
` });

  C({ id: 'c16', part: 'Part V — Level 3: Intermediate', level: 3, title: 'Charts, Cues and Following the Leader',
    summary: 'Reading chord charts and roadmaps, writing your own drum charts, the number system, hand signals, and how to follow a worship leader, pianist, organist or choir director.',
    checks: ['Read L3-17 at 100 BPM', 'Write a one-page drum chart for a song from a recording', 'Learn the hand signals in Appendix D', 'Rehearse a song where the leader changes the plan with signals'],
    md: `
Much church and concert music is played not from full drum parts but from **chord charts**, **lead sheets** or simply from the hymnal. A Level 3 drummer can read the road map of a song and follow the leader in the moment.

## Reading syncopation

@pattern L3-17

## Chord charts and road maps

A **chord chart** shows the words and chords; a **road map** shows the order of sections. A typical road map: *Intro – V1 – C – V2 – C – B – B – C – C – Tag – Outro.* Mark your own copy with:

- **Feel** for each section (e.g. "half-time", "3/4 flowing", "tacet").
- **Dynamic** (pp – ff) or your energy number (1–10).
- **Hits and stops**, with the counts.
- **Fills**: where, and how big.
- **Endings**: "rit., hold last chord", "cold stop on 1", "fade".

## The number system

Many worship teams use the **Nashville Number System**, where chords are written as numbers (1, 4, 5, 6m) relative to the key. You do not play chords, but you should understand the charts the band uses: numbers show the bars, and symbols such as a diamond (◇, hold the chord), a "push" mark (^, anticipate the beat) and repeat signs tell you exactly where the band stops, holds or anticipates.

## Writing a drum chart

For songs you serve often, write a one-page drum chart: tempo and meter at the top, then each section as a line with its bar count, groove, dynamic and fill. Keep it large enough to read at a glance. The app's service planner can hold these for you and print a clean set list.

## Following the leader

In church the music is led — by a worship leader, pianist, organist or choir director. Your job is to **follow**, not to lead the tempo by preference.

- **Watch** the leader constantly, especially at the ends of verses.
- **Listen to the breath.** Singers and leaders breathe before an entry; the breath shows the tempo.
- **Fermatas.** When the leader holds a note, stop the groove (or hold a soft cymbal or tom swell), watch for the cut-off, and re-enter together.
- **Ritardando.** Slow down *with* the leader; never before.
- **Organ and piano.** In a large room the organ may sound late; follow the leader's hands and the congregation, not the delayed sound. A pianist may play with flexible time (rubato) in introductions; wait for the steady tempo to begin.
- **Choir directors** conduct with their hands. Beat 1 is the downward motion. Learn the patterns for 2, 3 and 4 beats so you can follow any conductor.

## Hand signals

Teams often agree simple visual signals for live changes. Appendix D gives a set you may adopt. Agree them with your team in rehearsal — never invent a signal in a service.

@church When something goes wrong — a missed entry, a wrong verse, a sudden change — keep calm, keep the time steady and follow the leader. A steady drummer can rescue almost any moment. A panicked one makes it worse.
` });

  C({ id: 'c17', part: 'Part V — Level 3: Intermediate', level: 3, title: 'Playing With Others',
    summary: 'Listening, locking with the bass, balancing volume, playing with piano, organ, choir and tracks, and rehearsal etiquette.',
    checks: ['Play along with five different recordings, matching dynamics', 'Rehearse with at least one other musician', 'Play a full song with a click in headphones while others play', 'Pass the Level 3 exam (Appendix H)'],
    md: `
Practice alone builds skill. Playing with others turns skill into music.

## Listen more than you play

A good ensemble drummer listens to everything: the singer's phrasing, the bass player's kick-drum rhythm, the piano's left hand, the room. When you are unsure what to play, play less and listen more.

## Locking with the bass

The kick drum and the bass line together form the foundation of the band. When they agree, the music feels solid. Listen for the bass rhythm and place your kick with it — especially on 1 and at the ends of phrases.

## Balance and volume

The drums should support the band, not cover it. A practical test: **you should always hear the singer clearly.** If you cannot, you are too loud. Because your kit runs through a speaker or the PA, volume is controlled by the sound operator *and* by how you play. Play with real dynamics; never rely on the sound desk to make you soft.

## With piano and organ

Piano-led worship often breathes and flexes. Watch the pianist's left hand for the pulse; enter after the introduction has settled. Organ-led worship is more stately; in large buildings, play to the organist's hands and to the congregation, not to the sound arriving late from the pipes.

## With choirs

Choirs need clear time and plenty of space. Follow the director. Keep the snare light under choral entries, and let cut-offs be clean. In anthems, toms often play the role of timpani — swells, rolls and strong single notes at climactic moments.

## With tracks and click

Some churches and concerts use backing tracks or a click in the musicians' in-ear monitors. With a click:

- Count the click-in aloud (silently) and enter exactly.
- Play *with* the click, never chasing it.
- If you lose the click, stop filling, simplify and listen until you find it again.

## Rehearsal etiquette

- Arrive early, set up quietly and be ready on time.
- Do not play while the leader is speaking.
- Mark changes on your chart immediately.
- Ask questions briefly and at the right moment.
- Thank the sound team and the other musicians.

## Level 3 complete

Take the Level 3 exam in Appendix H. You are now ready to serve a congregation with confidence — and you have only begun.
` });

  C({ id: 'c18', part: 'Part VI — Level 4: Advanced', level: 4, title: 'Odd Meters and Groupings',
    summary: 'Grooves in 5/4 and 7/8, counting asymmetric meters, and groupings of three across 4/4.',
    checks: ['L4-01 in 5/4 at 120 BPM', 'L4-02 in 7/8 at eighth = 200', 'L4-13 groups of three at 100 BPM, accents exact', 'Count 5/4 and 7/8 aloud over a recording'],
    md: `
Advanced concert music — and some modern sacred music — uses meters with five, seven or more beats, and phrases that cross the bar line. The key is always to feel the groupings.

## 5/4

@pattern L4-01

Five beats per bar, felt here as **3 + 2**: "**1** 2 3 **4** 5". Count aloud and place the kick on the start of each group.

## 7/8

@pattern L4-02

Seven eighth notes, grouped **2 + 2 + 3**: "**1** 2 **1** 2 **1** 2 3" — or "quick, quick, slow". In this course the tempo for 7/8 is given per eighth note. Practise other groupings too: 3 + 2 + 2 and 2 + 3 + 2.

## Groupings across the bar

@pattern L4-13

Accents in groups of three sixteenths across 4/4 line up with beat 1 only every three bars. This builds rock-solid internal counting and is the basis of many modern fills.

@key In any odd meter, learn the **count**, then the **grouping**, then the **groove**. Speak the grouping aloud before you play it.
` });

  C({ id: 'c19', part: 'Part VI — Level 4: Advanced', level: 4, title: 'Linear Playing and Advanced Fills',
    summary: 'Linear fills and grooves, sextuplet R-L-K fills and principles for building your own fills.',
    checks: ['L4-03 linear fill at 100 BPM', 'L4-04 linear groove at 90 BPM', 'L4-10 sextuplet fill at 80 BPM', 'Compose and notate three fills of your own'],
    md: `
In **linear** playing no two limbs strike at the same time. The result is a flowing, conversational sound — and a powerful coordination exercise.

## The R–L–K family

@pattern L4-03

Right hand, left hand, kick, repeated in groups of three across the bar. Because three does not divide evenly into sixteen, the pattern rolls across the beat until it resolves.

@pattern L4-10

The same idea in **sextuplets** (six notes per beat): two groups of R–L–K in each beat, moving around the toms. This is the shape of many modern gospel fills. Keep it relaxed, even and *musical* — power and speed without taste distract from worship.

## A linear groove

@pattern L4-04

Hi-hat, snare and kick interlock so that no two land together. Play it softly with crisp ghost notes.

## Building your own fills

Use these principles:

1. **Rhythm first.** Choose the rhythm (eighths, triplets, sixteenths, a mixture), then the orchestration.
2. **Direction.** High to low (snare → Tom 1 → Tom 2) feels like arrival; low to high feels like a question.
3. **Space.** Rests inside a fill make it clearer and more musical.
4. **Resolution.** End where the music goes next — usually crash and kick on 1, sometimes nothing at all.
5. **Size.** The size of a fill should match the size of the change in the music.

Notate your fills in your journal. A drummer who writes things down improves faster.
` });

  C({ id: 'c20', part: 'Part VI — Level 4: Advanced', level: 4, title: 'Polyrhythm, Hemiola and Displacement',
    summary: 'Three against two, four against three, the hemiola common in hymn and choral writing, and displaced grooves.',
    checks: ['L4-05 3:2 at 90 BPM, both limbs even', 'L4-06 4:3 at 72 BPM', 'L4-07 hemiola at 66 BPM', 'L4-12 displaced groove at 90 BPM with the click on the beat'],
    md: `
## Three against two

@pattern L4-05

The hands play quarter-note triplets (three evenly spaced notes across two beats) while the kick plays quarter notes. A phrase helps: "**Pass** the **gol**-den **but**-ter". Practise each part alone with the click, then together very slowly.

## Four against three

@pattern L4-06

In 3/4, the hands play the three beats while the kick plays four evenly spaced dotted eighths.

## Hemiola

@pattern L4-07

**Hemiola** — three beats in the time of two — is common in choral and hymn writing, especially at cadences in 3/4 or 6/8, where the music briefly feels as if it is in a broader meter. Recognising it in the score or by ear will keep you from fighting the music.

## Displacement

@pattern L4-12

The basic rock beat moved one sixteenth late, against a click that stays on the beat. Displacement is a superb test of your internal clock and helps you hear syncopation as a choice rather than an accident.
` });

  C({ id: 'c21', part: 'Part VI — Level 4: Advanced', level: 4, title: 'Advanced Hands and Feet: Speed and Endurance',
    summary: 'Rudimental grooves, flam accents around the kit, single-pedal doubles, the full rudiment set, and a safe method for speed and endurance.',
    checks: ['L4-08 paradiddle groove at 96 BPM', 'L4-09 flam accents around the toms at 90 BPM', 'L4-11 single-pedal doubles at 90 BPM', 'All rudiments in the app at their goal tempos', 'Single strokes: 2 minutes of 16ths at 130 BPM, relaxed'],
    md: `
## Rudimental grooves

@pattern L4-08

The paradiddle as a groove: right hand on the hi-hat, left hand on the snare. The accents on 2 and 4 fall naturally from the sticking.

@pattern L4-09

Flam accents moving around the pads, one triplet per pad.

## Single-pedal doubles

@pattern L4-11

Two quick kick notes ("1 e" or "a 1") on a single pedal. Use either **heel–toe** (heel presses then toe presses) or the **slide** (the foot slides up the pedal). Both notes must be even.

## Remaining rudiments

Work through all the rudiments in the app's rudiment trainer, including the six-, seven-, ten-, eleven-, thirteen- and fifteen-stroke rolls, the triple paradiddle, the Swiss Army triplet, the flamacue, the double drag tap and Lesson 25. The complete list of 40 is in Appendix B.

## A safe method for speed

Speed is the result of relaxation and accuracy, never of force.

1. Find your **clean, relaxed maximum** tempo for an exercise.
2. Practise most of the time at **80 percent** of that tempo — perfectly.
3. Spend short bursts (30 seconds) at **105 percent**, accepting small mistakes, then return to 80 percent.
4. Raise your base tempo by **2–4 BPM per week**.
5. Rest. Muscles and nerves consolidate skill during rest and sleep.

## Endurance

Endurance is built by long, relaxed, moderate playing — not by straining. Play a groove for five unbroken minutes at a moderate tempo, then ten. Keep breathing; drop your shoulders every few bars.

@warn Speed work is where injuries happen. Warm up, keep the grip loose and stop at the first sign of pain or tingling.
` });

  C({ id: 'c22', part: 'Part VI — Level 4: Advanced', level: 4, title: 'Time Feel, Tempo Mastery and Soloing',
    summary: 'Very slow tempos, playing on top, centred and behind the beat, metric modulation, the internal clock and tasteful solos.',
    checks: ['Play a ballad groove at 50 BPM for 3 minutes with the gap click', 'Play the same groove on top, centred and behind the beat and describe the difference', 'Move between eighths, triplets and sixteenths at 70 BPM without changing tempo', 'Perform a structured 32-bar solo', 'Pass the Level 4 exam (Appendix H)'],
    md: `
## The slow-tempo test

Slow tempos are the hardest test of time. At 50 BPM there is more than a second between beats — a long space to fill with your own sense of the pulse. Practise ballad grooves at 50–60 BPM with the gap click, subdividing in sixteenths in your mind. When you can play slowly with confidence, every congregation will feel the difference.

## Where in the beat?

At the same tempo, a groove can sit:

- **On top** of the beat — very slightly early; urgent, bright.
- **Centred** — exactly with the click.
- **Behind** the beat — very slightly late; relaxed, broad.

These are tiny differences — a few milliseconds — and the tempo itself never changes. Practise each with the click and listen back. In most church music, a centred or very slightly relaxed feel helps congregations sing comfortably.

## The subdivision pyramid

With the metronome at 70 BPM, play four bars each of quarter notes, eighths, triplets, sixteenths, sextuplets, and back down — without stopping and without the tempo moving. This is the basis of **metric modulation**, where a subdivision of the old tempo becomes the beat of the new one (for example, a triplet in the old tempo becoming the eighth note in the new).

## The internal clock

Use the gap click with longer silences (4 bars on, 4 off; then 2 on, 6 off). Use the app's timing lab weekly and log your average offset and consistency. A Level 4 drummer stays within a few milliseconds of the click on average, with low spread.

## Soloing with taste

Drum solos are rare in worship and should be rare in sacred concerts too. When one is called for, make it musical:

1. **Keep the form.** Count the bars (e.g. 32 bars) and keep the time underneath.
2. **Theme and variation.** State a simple rhythmic idea, then develop it.
3. **Call and response.** Answer a phrase on the snare with one on the toms.
4. **Dynamics.** Start softly; build; leave space.
5. **End clearly** so the band knows exactly where to come back in.

@scripture Proverbs 22:29 | Seest thou a man diligent in his business? he shall stand before kings; he shall not stand before mean men.
` });
})(typeof window !== 'undefined' ? window : globalThis);
