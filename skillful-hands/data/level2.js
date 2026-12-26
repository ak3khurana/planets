(window.SH = window.SH || { levels: [], songs: [] }).levels.push({
  level: 2,
  title: 'Steady beat and rhythm',
  subtitle: 'Pulse, note values, time and tempo',
  verse: { ref: 'Ecclesiastes 3:1 (KJV)', text: "To every thing there is a season, and a time to every purpose under the heaven:" },
  intro: `<p>A melody played with the right keys but the wrong rhythm is hardly recognisable; a melody tapped with the right rhythm on one single key often is. Rhythm is the skeleton of music, and the steady beat is its heartbeat. In church, the pianist’s beat is what a whole congregation leans on to sing together.</p>
<p>In this level you will learn to keep a steady beat with and without the metronome, to count aloud, and to read the lengths of notes and rests: whole, half, quarter and eighth notes, dots and ties. You will learn bar lines and time signatures, strong and weak beats, the Indian taals Keherwa and Dadra, and the Italian tempo words, and how to build speed safely. Most of this level is done by tapping, so your whole attention can go to time.</p>
<p><strong>By the end of this level you will be able to:</strong></p>
<ul>
<li>tap a steady beat with the metronome at different speeds, and keep it going when the click stops;</li>
<li>count aloud and tap rhythms with quarter, half, whole and eighth notes, dotted notes and rests;</li>
<li>explain 4/4 and 3/4 time and feel their strong beats;</li>
<li>choose a sensible tempo, and raise it safely.</li>
</ul>`,
  lessons: [

    // ───────────────────────────── L2-1 ─────────────────────────────
    {
      id: 'L2-1',
      title: 'The steady beat',
      minutes: 15,
      goals: [
        'Feel and tap a steady beat',
        'Tap in time with the metronome at several speeds',
        'Keep the beat going through mistakes'
      ],
      read: `<p>Put two fingers on your wrist or the side of your neck and feel your heartbeat: thump… thump… thump, evenly spaced, never stopping, whether you think about it or not. Music has a heartbeat too, called the <strong>beat</strong> or <strong>pulse</strong>. Every hymn, every song and every march has one, and everything else in music is measured against it.</p>
<h3>What “steady” means</h3>
<p>A steady beat is evenly spaced, like the tick of a clock or the footsteps of a soldier marching. It does not hurry when the music is easy or exciting (<em>rushing</em>), and it does not slow down when the music is hard (<em>dragging</em>). Above all, it never stops to wait while you find a note.</p>
<div class="warn"><strong>Watch out.</strong> The most common habit of self-taught players is stopping or slowing the beat to find the next key. Listeners feel it at once, and a congregation trying to sing along stumbles. The cure is not to try harder but to choose a tempo slow enough that you never need to stop. Slow and steady always beats fast and broken.</div>
<h3>Feel it in your body</h3>
<ul>
<li>Tap your toes with the heel resting on the floor.</li>
<li>Clap, march around the room, sway, or nod.</li>
<li>Count aloud: “one, two, three, four, one, two, three, four.”</li>
</ul>
<div class="why"><strong>Why it works.</strong> Humans have a remarkable ability called beat induction: once we hear a few beats, the brain predicts when the next will come and prepares to move with it. The brain areas that plan movement are deeply involved in feeling rhythm, so moving your body makes the beat stronger inside you. Counting aloud adds your voice as a second clock you can hear.</div>
<h3>The metronome</h3>
<p>A <strong>metronome</strong> is a clock for musicians: it clicks at an exactly even speed. Its speed is measured in <strong>beats per minute</strong> (BPM). At 60 BPM it clicks once every second; at 120, twice every second. The mechanical metronome was patented by Johann Maelzel in 1815, and Beethoven was one of the first composers to write metronome speeds into his music. In some hymnals you may still see “M.M. ♩ = 72”: Maelzel’s Metronome, 72 quarter-note beats per minute.</p>
<div class="tip"><strong>Tip.</strong> <em>Bury the click.</em> When you tap exactly with the metronome, your sound covers the click and it seems to disappear. If you can hear the click clearly, you are early or late. Listen for the moment the click vanishes: that is perfect time.</div>
<div class="tip"><strong>Tip.</strong> Train your inner clock. Once you can stay with the click, turn the metronome’s volume down for a bar or two, then up again. Are you still together? Professionals practise with a click on only some beats so that their own pulse grows strong.</div>
<div class="kid"><strong>For young players.</strong> March like Joshua’s army around Jericho: every step a beat, everybody together. Clap while you march, then whisper-count while you march. Can you keep marching at the same speed while a helper sings a fast song?</div>
<div class="parent"><strong>For parents and helpers.</strong> Clap and count along with your child; make it physical and fun. Many children rush when they are excited, which is normal. Praise “steady” more than “fast.”</div>
<h3>The pianist as shepherd of the beat</h3>
<p>In church, the pianist sets and holds the beat for everyone. If the beat wobbles, hundreds of voices wobble. Remember that Asaph, David’s chief musician, played the cymbals (1 Chronicles 16:5): the leader of the music kept time. A steady beat is a quiet act of service.</p>`,
      steps: [
        { say: "Put two fingers on your wrist and feel your heartbeat. Even, steady, never stopping. Music has a heartbeat too, called the beat. Listen to a steady beat on middle C.",
          task: { type: 'listen', notes: 'C4q C4q C4q C4q | C4q C4q C4q C4q' } },
        { say: "Now it is your turn. When the metronome clicks, tap with it: one tap for every click. You can use any key or the space bar. Start slowly, at sixty beats per minute, one click every second.",
          text: 'Tap with the click at 60 BPM.',
          task: { type: 'metronome', bpm: 60, time: '4/4', bars: 4 } },
        { say: "Good. Now we add your voice. Count aloud as you tap: one, two, three, four, one, two, three, four. Your voice becomes a second clock.",
          text: 'Tap and count aloud: 1, 2, 3, 4.',
          task: { type: 'metronome', bpm: 60, time: '4/4', bars: 4 } },
        { say: "A quick question.",
          task: { type: 'quiz', q: 'What does BPM stand for?',
            options: ['Big piano music', 'Beats per minute', 'Bars per measure', 'Beats per melody'], answer: 1,
            explain: 'Beats per minute. Sixty beats per minute is one beat every second; one hundred and twenty is two every second.' } },
        { say: "Here is a secret of great musicians: bury the click. When you tap exactly with the metronome, the click seems to disappear under your sound. If you can hear it clearly, you are a little early or late. Try it now at a walking speed.",
          text: 'Bury the click: tap at 80 BPM.',
          task: { type: 'metronome', bpm: 80, time: '4/4', bars: 4 } },
        { say: "Faster now, but just as steady. Keep counting aloud. Do not let the taps hurry ahead of the click.",
          text: 'Tap at 100 BPM, counting aloud.',
          task: { type: 'metronome', bpm: 100, time: '4/4', bars: 4 } },
        { say: "Now a very important question.",
          task: { type: 'quiz', q: 'You make a mistake while playing. What happens to the beat?',
            options: ['It stops and waits for me', 'It keeps going; I join in again on the next beat', 'It speeds up', 'It starts again from the beginning'], answer: 1,
            explain: 'The beat waits for nobody. Keep it going and join in again on the next beat. In church, the singers depend on it.' } },
        { say: "Slow tempos are harder than they sound, because there is more time between clicks to drift. Try fifty beats per minute. Feel each beat coming, and arrive exactly with it.",
          text: 'Slow and steady: 50 BPM.',
          task: { type: 'metronome', bpm: 50, time: '4/4', bars: 4 } },
        { say: "Final challenge: eight bars at seventy-two, counting aloud the whole time. Stay relaxed, breathe, and bury the click.",
          text: 'Eight bars at 72 BPM, counting aloud.',
          task: { type: 'metronome', bpm: 72, time: '4/4', bars: 8 } },
        { say: "Jesus Christ is the same yesterday, and today, and for ever. A steady beat is a small picture of His faithfulness: always there, never hurrying, never failing. When you keep a steady beat for others, you reflect a little of that faithfulness." }
      ],
      practice: [
        'Daily: tap with the metronome for two minutes at 60, 80 and 100 BPM, counting aloud.',
        'Daily: practise “bury the click” until the click disappears for four bars in a row.',
        'March around the room clapping and counting to a hymn you know.',
        'Inner-clock test: tap with the click, then turn it off for four beats and back on. Are you still together?'
      ],
      check: [
        'I can tap a steady beat with the metronome at 60, 80 and 100 BPM',
        'I can count aloud while tapping',
        'I can hear when I am early or late against the click',
        'I keep the beat going when I make a mistake'
      ],
      devotion: { ref: 'Hebrews 13:8 (KJV)', text: "Jesus Christ the same yesterday, and to day, and for ever.", thought: 'A steady beat does not change with our moods; it carries everyone along. Christ does not change either. On days when everything feels hurried or slow, He is the steady pulse we can lean on, and we can be steady for others too.' }
    },

    // ───────────────────────────── L2-2 ─────────────────────────────
    {
      id: 'L2-2',
      title: 'Quarter, half and whole notes',
      minutes: 18,
      goals: [
        'Know how many beats quarter, half and whole notes receive',
        'Count aloud through long notes without clipping them',
        'Tap rhythms that mix these notes, in time'
      ],
      read: `<p>The beat is the ruler; notes are measured with it. Each kind of note tells you how many beats to hold the key down.</p>
<table>
<tr><th>American name</th><th>British name</th><th>Looks like</th><th>Beats</th><th>Count aloud</th></tr>
<tr><td>Quarter note ♩</td><td>crotchet</td><td>a filled-in oval with a stem</td><td>1</td><td>“one”</td></tr>
<tr><td>Half note</td><td>minim</td><td>a hollow oval with a stem</td><td>2</td><td>“one, two”</td></tr>
<tr><td>Whole note</td><td>semibreve</td><td>a hollow oval with no stem</td><td>4</td><td>“one, two, three, four”</td></tr>
</table>
<p>The names describe the relationship. Think of a chapati: one whole, or cut into two halves, or four quarters. <strong>One whole note = two half notes = four quarter notes.</strong> (These beat values are for music where the quarter note gets the beat, which is nearly all the music in this level.)</p>
<div class="tip"><strong>Tip.</strong> Indian music exams from Trinity College London and ABRSM, and many hymnals printed in India and Britain, use the British names: crotchet, minim, semibreve, and later quaver. American books say quarter, half, whole and eighth. Learn both pairs of names now and no book will ever confuse you.</div>
<h3>How to count aloud</h3>
<p>Count the beats of the bar out loud, steadily, like the metronome: “one, two, three, four.” Your voice keeps going through long notes. For a half note on beats one and two, play on “one” and keep holding through “two.” Release exactly as you say “three,” at the same moment the next note is played. For a whole note, play on “one” and hold through “two, three, four.”</p>
<p>Some teachers use rhythm syllables instead: “ta” for a quarter note, “ta-a” for a half note, “ta-a-a-a” for a whole note. Both ways work. In this course we mostly count beat numbers, because they also tell you <em>where</em> in the bar you are.</p>
<div class="warn"><strong>Watch out.</strong> Two classic errors: <em>clipping</em> long notes, letting go of a half or whole note early and leaving a small hole in the music; and <em>losing count</em> during a long note, so the next note comes too early. Both are cured by counting aloud and keeping the key down until the next count arrives. Silent counting fails at first, because the mind wanders; your voice is a clock you can hear.</div>
<div class="why"><strong>Why it works.</strong> Speaking and moving share timing systems in the brain. When you count aloud, your hands lock onto your voice, and any slip becomes audible straight away, so you can correct it. Every good teacher insists on counting aloud, and it is the habit self-taught players most often skip, and most often regret.</div>
<h3>Stems up, stems down</h3>
<p>Stems sometimes point up, on the right side of the note, and sometimes down, on the left side. This does not change the length at all; it only keeps the music tidy on the page. Low notes usually have stems up, and high notes stems down.</p>
<div class="kid"><strong>For young players.</strong> Walk the notes around the room. A quarter note is one step: “walk.” A half note is a step and a pause: “wa-ait.” A whole note is one step and a long statue: “sta-a-a-tue.” A helper calls out a pattern like “walk, walk, wa-ait” and you walk it.</div>
<div class="parent"><strong>For parents and helpers.</strong> Echo-clap: clap a short pattern of quarter and half notes while counting aloud, and your child claps it back while counting. Then swap. Keep patterns to one or two bars.</div>
<h3>Self-test</h3>
<p>How many quarter notes fill a whole note? (Four.) How many half notes? (Two.) If a half note starts on beat 3, on which count do you release it? (On the next “one.”)</p>`,
      steps: [
        { say: "Each kind of note tells you how long to hold it. A quarter note lasts one beat. Listen to four quarter notes, one on every beat.",
          task: { type: 'listen', notes: 'C4q C4q C4q C4q' } },
        { say: "Now tap quarter notes after the count-in. One tap on every beat, counting aloud: one, two, three, four.",
          text: 'Quarter notes: tap on every beat. Count 1, 2, 3, 4.',
          task: { type: 'rhythm', pattern: 'q q q q | q q q q', bpm: 72, time: '4/4' } },
        { say: "A half note lasts two beats. Listen: each note is played on one and held through two, then played on three and held through four.",
          task: { type: 'listen', notes: 'C4h C4h | C4h C4h' } },
        { say: "Tap the half notes. Tap on one, and hold the key down while you say two. Tap on three, and hold through four.",
          text: 'Half notes: tap on 1 and 3, hold through 2 and 4.',
          task: { type: 'rhythm', pattern: 'h h | h h', bpm: 72, time: '4/4' } },
        { say: "A whole note lasts four beats. Play on one, and hold while you count two, three, four. Listen, then tap.",
          play: 'C4w | C4w',
          task: { type: 'rhythm', pattern: 'w | w', bpm: 72, time: '4/4' } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'How many beats does a half note get in this music?',
            options: ['One', 'Two', 'Three', 'Four'], answer: 1,
            explain: 'A half note gets two beats: half of a whole note.' } },
        { say: "And another.",
          task: { type: 'quiz', q: 'How many quarter notes fill the same time as one whole note?',
            options: ['Two', 'Three', 'Four', 'Eight'], answer: 2,
            explain: 'Four. One whole equals two halves equals four quarters, like a chapati cut into four.' } },
        { say: "Do you know the British names?",
          task: { type: 'quiz', q: 'In British books and Indian music exams, what is a half note called?',
            options: ['Crotchet', 'Minim', 'Semibreve', 'Quaver'], answer: 1,
            explain: 'A minim. A quarter note is a crotchet, and a whole note is a semibreve.' } },
        { say: "Now mix them. Two quarters and a half, then a whole note. Count aloud all the way through, and do not let go of the long notes early.",
          task: { type: 'rhythm', pattern: 'q q h | w', bpm: 72, time: '4/4' } },
        { say: "A longer pattern. Read it before you start, and count aloud.",
          task: { type: 'rhythm', pattern: 'h q q | q q h | q q q q | w', bpm: 72, time: '4/4' } },
        { say: "One more, a little faster. Keep the long notes full.",
          task: { type: 'rhythm', pattern: 'q q q q | h h | q q h | w', bpm: 80, time: '4/4' } },
        { say: "Moses prayed, so teach us to number our days, that we may apply our hearts unto wisdom. Musicians number beats; wise people number their days. Each beat, like each day, is a gift to be used fully, not cut short." }
      ],
      practice: [
        'Daily: tap and count each rhythm from this lesson three times correctly in a row.',
        'Daily: echo-clap with a helper for two minutes.',
        'Write four bars of your own rhythm using quarter, half and whole notes (each bar must add up to four beats), then tap and count it.',
        'Walk the notes: walk, wa-ait, sta-a-a-tue, around the room.'
      ],
      check: [
        'I can say how many beats quarter, half and whole notes get',
        'I know the British names crotchet, minim and semibreve',
        'I can tap rhythms mixing these notes while counting aloud',
        'I hold long notes for their full value'
      ],
      devotion: { ref: 'Psalm 90:12 (KJV)', text: "So teach us to number our days, that we may apply our hearts unto wisdom.", thought: 'Counting beats teaches us to give every moment its full value, not rushing ahead or cutting short. Moses asked God to teach us to count our days the same way, so that each one is lived wisely and given back to Him.' }
    },

    // ───────────────────────────── L2-3 ─────────────────────────────
    {
      id: 'L2-3',
      title: 'Rests: the music of silence',
      minutes: 15,
      goals: [
        'Recognise quarter, half and whole rests and know their lengths',
        'Keep counting through rests and release the key exactly',
        'Understand why rests help singers breathe'
      ],
      read: `<p>Music is made of sound <em>and</em> silence. A <strong>rest</strong> is a measured silence: it lasts an exact number of beats, just like a note. The beat does not stop during a rest. You keep counting.</p>
<table>
<tr><th>Rest</th><th>British name</th><th>Looks like</th><th>Beats</th></tr>
<tr><td>Quarter rest</td><td>crotchet rest</td><td>a squiggly zigzag, like a little lightning flash</td><td>1</td></tr>
<tr><td>Half rest</td><td>minim rest</td><td>a small black block sitting <em>on top</em> of the middle line, like a hat</td><td>2</td></tr>
<tr><td>Whole rest</td><td>semibreve rest</td><td>a small black block hanging <em>below</em> the fourth line, like a hole</td><td>4, and also a whole empty bar in any time signature</td></tr>
<tr><td>Eighth rest (later)</td><td>quaver rest</td><td>like a small 7 with a dot</td><td>½</td></tr>
</table>
<div class="kid"><strong>For young players.</strong> The <strong>half</strong> rest wears a <strong>hat</strong>: it sits on top of the line. The <strong>whole</strong> rest falls in a <strong>hole</strong>: it hangs down. The whole rest is heavier, so it hangs! Play Freeze: a helper plays or sings and you dance; when the helper says “rest!” you freeze for exactly the number of beats they count.</div>
<h3>What your hands do during a rest</h3>
<ol>
<li><strong>Release.</strong> Let the key rise completely so the sound stops at exactly the right moment. A rest that keeps sounding is not a rest.</li>
<li><strong>Stay ready.</strong> Keep your hand lightly on or just above the keys, in shape. Do not drop it into your lap.</li>
<li><strong>Prepare.</strong> Use the silence to move to the next note and look ahead.</li>
<li><strong>Count.</strong> Whisper the counts, or say “rest” on each silent beat.</li>
</ol>
<div class="warn"><strong>Watch out.</strong> Beginners often treat rests as time off and cut them short, rushing into the next note. Others hold the key down right through the rest. Both destroy the rhythm. Count a rest exactly like a note. Later, when you use the sustain pedal, remember that the pedal must come up too, or the “silence” keeps ringing.</div>
<h3>Silence in Scripture and in worship</h3>
<p>Seventy-one times in the Psalms, and three times in Habakkuk, we meet the word <strong>Selah</strong>. Nobody is completely sure what it meant; many scholars think it marked a pause or interlude, a moment to stop and reflect. Even the Bible’s hymnbook makes room for silence. “Be still, and know that I am God” (Psalm 46:10).</p>
<p>In a congregation, the rests between phrases are where people <em>breathe</em>. A pianist who rushes through rests leaves the whole church breathless. Give people time to breathe, and they will sing with full hearts.</p>
<div class="why"><strong>Why it works.</strong> The brain notices change. A well-timed silence makes the next sound feel stronger, which is why great speakers pause before their most important words. Counting through rests also keeps your inner clock running, so that when you play with singers or other instruments, everyone stays together.</div>
<div class="tip"><strong>Tip.</strong> Practise “visible rests.” Tap a rhythm, and on every rest lift your hand clearly into the air, like a conductor, and bring it back exactly in time. When rests become actions instead of gaps, they stop disappearing.</div>
<div class="parent"><strong>For parents and helpers.</strong> Listen for rushing after rests; it is very common. A simple question such as “Did you count the rest out loud?” fixes most of it.</div>
<h3>Self-test</h3>
<p>Which rest sits on the line like a hat? (The half rest.) In a bar of four-four time, how many beats does a whole rest last? (Four, the whole bar.) What happens to the beat during a rest? (It keeps going.)</p>`,
      steps: [
        { say: "A rest is a measured silence. The beat keeps going, but you do not play. Listen: note, rest, note, rest, then three notes.",
          task: { type: 'listen', notes: 'C4q Rq C4q Rq | C4q C4q C4h' } },
        { say: "Now you. Tap on the notes, and on each quarter rest say rest out loud, without tapping. One, rest, three, rest. Then one, two, three, hold.",
          text: 'Tap the notes. Say “rest” on the silent beats.',
          task: { type: 'rhythm', pattern: 'q Rq q Rq | q q h', bpm: 72, time: '4/4' } },
        { say: "A half rest lasts two beats. It sits on the line like a hat. Listen: a half note, then a half rest, then a bar of notes.",
          task: { type: 'listen', notes: 'C4h Rh | C4q C4q C4h' } },
        { say: "Tap it. Tap on one and hold through two. Then say rest, rest for beats three and four. Keep counting.",
          task: { type: 'rhythm', pattern: 'h Rh | q q h', bpm: 72, time: '4/4' } },
        { say: "A whole rest is silent for the whole bar. It hangs below the line like a hole. Listen: one bar of notes, one whole bar of silence, then a whole note.",
          task: { type: 'listen', notes: 'C4q C4q C4h | Rw | C4w' } },
        { say: "Tap it, counting aloud through the silent bar: one, two, three, four.",
          task: { type: 'rhythm', pattern: 'q q h | Rw | w', bpm: 72, time: '4/4' } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'What happens to the beat during a rest?',
            options: ['It stops', 'It keeps going while I count silently or aloud', 'It gets faster', 'It starts again from one'], answer: 1,
            explain: 'The beat keeps going. A rest is silence that is counted exactly, like a note.' } },
        { say: "And one about how rests look.",
          task: { type: 'quiz', q: 'Which rest sits on top of the line, like a hat?',
            options: ['The whole rest', 'The half rest', 'The quarter rest', 'The eighth rest'], answer: 1,
            explain: 'The half rest wears a hat. The whole rest hangs down like a hole.' } },
        { say: "Now a mixed pattern with rests in different places. Read it first. Lift your hand clearly on each rest, like a conductor.",
          task: { type: 'rhythm', pattern: 'q Rq h | Rh q q | q q Rq q | w', bpm: 72, time: '4/4' } },
        { say: "Be still, and know that I am God. Rest your hands in your lap, close your eyes, and be completely still and quiet for twenty seconds. Listen to the silence, and to God.",
          task: { type: 'free', prompt: 'Be still: hands in your lap, eyes closed, twenty seconds of silence.', seconds: 20 } },
        { say: "In the Psalms, the word Selah may have meant a pause to reflect. Rests give singers room to breathe, and silence gives our hearts room to hear God. A good musician, and a good disciple, does not fear the silence." }
      ],
      practice: [
        'Daily: tap each rhythm from this lesson three times in a row, saying “rest” on silent beats.',
        'Daily: one minute of “visible rests”: lift your hand on every rest, like a conductor.',
        'Play Freeze with a helper, counting the frozen beats aloud.',
        'Begin one practice this week with thirty seconds of complete stillness before you pray.'
      ],
      check: [
        'I can name and draw quarter, half and whole rests',
        'I can count through rests without rushing',
        'I release the key exactly when a rest begins',
        'I can explain why rests help a congregation sing'
      ],
      devotion: { ref: 'Psalm 46:10 (KJV)', text: "Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.", thought: 'A rest is not empty; it is part of the music. Stillness before God is not wasted time either; it is where we come to know Him. Leave room for silence in your music and in your day.' }
    },

    // ───────────────────────────── L2-4 ─────────────────────────────
    {
      id: 'L2-4',
      title: 'Bar lines and time signatures',
      minutes: 20,
      goals: [
        'Understand bars, bar lines and time signatures',
        'Feel the strong and weak beats of four-four and three-four time',
        'Tap sam in the Indian taals Keherwa and Dadra'
      ],
      read: `<h3>Bars and bar lines</h3>
<p>Beats are grouped into small, equal boxes called <strong>bars</strong> (Americans say <em>measures</em>). A <strong>bar line</strong>, a thin vertical line, separates one bar from the next. A <strong>double bar line</strong> (two thin lines) marks the end of a section, and a <strong>final bar line</strong> (a thin line and a thick one) marks the end of the piece.</p>
<h3>Time signatures</h3>
<p>At the start of the music, two numbers are stacked one above the other: the <strong>time signature</strong>. It looks like a fraction, but it is not one.</p>
<ul>
<li>The <strong>top number</strong> tells how many beats are in each bar.</li>
<li>The <strong>bottom number</strong> tells which kind of note gets one beat. A 4 means the quarter note.</li>
</ul>
<table>
<tr><th>Time</th><th>Beats in a bar</th><th>Feel</th><th>Examples</th></tr>
<tr><td>4/4</td><td>4</td><td><strong>STRONG</strong>, weak, medium, weak</td><td>Joyful, Joyful; the Doxology</td></tr>
<tr><td>3/4</td><td>3</td><td><strong>STRONG</strong>, weak, weak (the waltz)</td><td>Amazing Grace</td></tr>
<tr><td>2/4</td><td>2</td><td><strong>STRONG</strong>, weak (the march)</td><td>Joy to the World, in many hymnals</td></tr>
</table>
<p>Four-four time is so common that it is called <em>common time</em> and is sometimes written as a large C. That C is not really a letter: it comes from medieval notation, where a full circle meant triple time and a broken circle meant duple time.</p>
<h3>Strong and weak beats</h3>
<p>The beats of a bar are not equal. Beat one, right after the bar line, is the strongest; it is called the <strong>downbeat</strong>. Language works the same way: we say “hal-le-<strong>LU</strong>-jah,” not “HAL-le-lu-jah.” Good hymn writers place stressed syllables on strong beats. That is why “Amazing Grace” begins <em>before</em> beat one: “A-” is a <strong>pick-up</strong> note (anacrusis), so that “-<strong>MA</strong>-” lands on the strong first beat.</p>
<div class="tip"><strong>Tip.</strong> Hymnals print numbers such as 8.7.8.7 D or abbreviations such as C.M. beside the tune name. That is the <strong>metre of the words</strong>, the number of syllables in each line, not the time signature! “Joyful, Joyful” is 8.7.8.7 D (lines of 8 and 7 syllables, doubled). C.M., Common Metre, is 8.6.8.6, like “Amazing Grace.” L.M., Long Metre, is 8.8.8.8, like the Doxology. Hymns with the same metre can share tunes, a secret that lets organists and pianists swap tunes when a congregation does not know one.</div>
<h3>Taal: rhythm cycles in Indian music</h3>
<p>Indian music organises beats in cycles called <strong>taals</strong>. Each beat is a <em>matra</em>. The first beat, the most important, is <strong>sam</strong>, marked X; the “empty” beat, shown with a wave of the hand instead of a clap, is <strong>khali</strong>, marked 0.</p>
<table>
<tr><th>Taal</th><th>Matras</th><th>Bols (drum syllables)</th><th>Sam / khali</th><th>Feels like</th></tr>
<tr><td>Keherwa</td><td>8</td><td>Dha Ge Na Ti | Na Ka Dhi Na</td><td>1 / 5</td><td>two bars of 4/4</td></tr>
<tr><td>Dadra</td><td>6</td><td>Dha Dhi Na | Dha Ti Na</td><td>1 / 4</td><td>two bars of 3/4, or one bar of 6/8</td></tr>
</table>
<p>Keherwa and Dadra carry a great many Christian songs in Hindi, Punjabi, Telugu and Kannada. Later levels use them fully; today, simply feel where sam falls.</p>
<div class="why"><strong>Why it works.</strong> The brain naturally groups even beats: a clock’s identical ticks are heard as “tick-tock.” Strong beats give the ear landmarks, so you always know where you are. Feeling the downbeat, or sam, is what keeps musicians together, and it is what a congregation follows when you play.</div>
<div class="kid"><strong>For young players.</strong> Pat and clap. In four-four, pat your knees on beat one and clap on two, three and four: pat, clap, clap, clap. In three-four: pat, clap, clap, like a waltz. Can you switch between them without stopping?</div>
<div class="warn"><strong>Watch out.</strong> Do not thump beat one. “Strong” means it carries the weight of the bar, felt more than banged. In hymns, a gentle lean on the downbeat is enough to guide the singers.</div>`,
      steps: [
        { say: "Beats are grouped into bars. In four-four time, each bar has four beats, and beat one is the strongest. Listen: the low note marks beat one of each bar.",
          text: '4/4 time: four beats in each bar. The low note marks beat 1.',
          task: { type: 'listen', notes: 'C3q C4q C4q C4q | C3q C4q C4q C4q' } },
        { say: "Tap with the click in four-four time and count aloud. Say one a little louder than the other beats: one, two, three, four.",
          text: 'Tap and count: ONE, two, three, four.',
          task: { type: 'metronome', bpm: 72, time: '4/4', bars: 4 } },
        { say: "In three-four time, each bar has three beats: strong, weak, weak. This is the feel of a waltz. Listen.",
          text: '3/4 time: three beats in each bar.',
          task: { type: 'listen', notes: 'C3q C4q C4q | C3q C4q C4q | C3q C4q C4q' } },
        { say: "Tap with the click in three-four time. Count one, two, three, one, two, three, with a little more weight on every beat one.",
          text: 'Tap and count: ONE, two, three.',
          task: { type: 'metronome', bpm: 84, time: '3/4', bars: 4 } },
        { say: "Now a rhythm in three-four time. Count one, two, three in every bar, and hold the half notes for two beats.",
          task: { type: 'rhythm', pattern: 'q q q | h q | q q q | h q', bpm: 84, time: '3/4' } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'In a time signature, what does the TOP number tell you?',
            options: ['How fast to play', 'How many beats are in each bar', 'Which hymn it is', 'How loud to play'], answer: 1,
            explain: 'The top number gives the beats in each bar. The bottom number tells which note gets one beat; a four means the quarter note.' } },
        { say: "Next.",
          task: { type: 'quiz', q: 'In four-four time, which beat is the strongest?',
            options: ['Beat 1', 'Beat 2', 'Beat 3', 'Beat 4'], answer: 0,
            explain: 'Beat one, the downbeat, right after the bar line. Beat three is medium strong; two and four are weak.' } },
        { say: "And a hymnal question.",
          task: { type: 'quiz', q: 'A hymnal prints “8.7.8.7 D” next to the tune name. What does it describe?',
            options: ['The time signature', 'The number of syllables in each line of the words', 'The page number', 'The tempo'], answer: 1,
            explain: 'It is the metre of the words: lines of eight and seven syllables, doubled. It has nothing to do with the time signature.' } },
        { say: "Now Indian rhythm. Keherwa has eight beats. Its first beat, the most important, is called sam. Listen to the cycle, and tap only on sam, each time the cycle comes round.",
          text: 'Keherwa (8 matras): tap on sam, beat 1.',
          task: { type: 'taal', name: 'keherwa', bpm: 100 } },
        { say: "Dadra has six beats: dha dhi na, dha ti na. Again, tap only on sam, the first beat.",
          text: 'Dadra (6 matras): tap on sam, beat 1.',
          task: { type: 'taal', name: 'dadra', bpm: 120 } },
        { say: "Pat and clap. In four-four, pat your knees on one and clap on two, three and four. Then switch to three-four: pat, clap, clap. Keep a steady beat as you switch.",
          task: { type: 'free', prompt: 'Pat-clap-clap-clap (4/4), then pat-clap-clap (3/4). Switch without stopping.', seconds: 45 } },
        { say: "My times are in thy hand, prayed David. Bars and time signatures give music its order, and every beat has its place. Our lives, too, are held in God's hand, every hour of them." }
      ],
      practice: [
        'Daily: pat-clap in 4/4 and 3/4 for one minute, switching every four bars.',
        'Daily: tap the 3/4 rhythm from this lesson three times correctly in a row.',
        'Open a hymnal (or look one up) and find three tunes: note the time signature and the metre of each.',
        'Use the taal machine for two minutes each of Keherwa and Dadra, tapping sam.'
      ],
      check: [
        'I can explain both numbers of a time signature',
        'I can feel and tap the strong beats in 4/4 and 3/4',
        'I know that hymn metre (such as 8.7.8.7) counts syllables, not beats',
        'I can tap sam in Keherwa and Dadra'
      ],
      devotion: { ref: 'Psalm 31:15 (KJV)', text: "My times are in thy hand: deliver me from the hand of mine enemies, and from them that persecute me.", thought: 'A time signature tells every beat where it belongs. David, surrounded by trouble, rested in knowing that his times were in God’s hand. Whatever this week holds, every bar of it belongs to Him.' }
    },

    // ───────────────────────────── L2-5 ─────────────────────────────
    {
      id: 'L2-5',
      title: 'Eighth notes: one and two and',
      minutes: 18,
      goals: [
        'Know that two eighth notes share one beat',
        'Count “one and two and” with the foot down on numbers and up on “and”',
        'Tap even eighth notes without rushing'
      ],
      read: `<p>An <strong>eighth note</strong> (British: <em>quaver</em>) lasts half a beat. Two eighth notes fill the same time as one quarter note, and eight of them fill a whole note, which is where the name comes from. A single eighth note looks like a quarter note with a small flag on its stem (♪). Two or more eighth notes are usually joined by a thick line called a <strong>beam</strong> (♫).</p>
<h3>Counting “one and two and”</h3>
<p>Because eighth notes split the beat in two, we give the second half of each beat a name: “and,” often written +. Count “one and two and three and four and” (1 + 2 + 3 + 4 +). The numbers fall on the beat; these are the <em>downbeats</em>. The “ands” fall exactly halfway between; these are the <em>upbeats</em> or <em>offbeats</em>.</p>
<p>Tap your foot: the toe goes <strong>down on the number</strong> and comes <strong>up on the “and.”</strong> Now your foot shows both halves of every beat.</p>
<table>
<tr><th>Rhythm</th><th>Count</th></tr>
<tr><td>♩ ♩ ♫ ♩</td><td>1, 2, 3 +, 4</td></tr>
<tr><td>♫ ♫ ♩ ♩</td><td>1 +, 2 +, 3, 4</td></tr>
<tr><td>♩ ♫ ♩ ♫</td><td>1, 2 +, 3, 4 +</td></tr>
</table>
<div class="warn"><strong>Watch out.</strong> Two common faults: <em>rushing the eighths</em>, playing them too quickly and then waiting; and <em>uneven pairs</em>, long-short instead of exactly equal. In hymns, eighth notes are normally even. Gospel and jazz sometimes “swing” them long-short, a style you will learn much later, on purpose. The cure: keep counting the “ands” even during quarter notes (“one and two and”), so the half-beat grid is always running.</div>
<div class="tip"><strong>Tip.</strong> To check evenness, set the metronome to twice your speed, for example 120 instead of 60. Now every click is an eighth note: a quarter note gets two clicks and an eighth note gets one. Musicians call this <em>subdividing</em>. In Indian rhythm, playing two notes in each matra is called <em>dugun</em>, double speed.</div>
<h3>The eighth rest</h3>
<p>An eighth rest lasts half a beat. It looks like a small 7 with a dot at the top. Count it like an eighth note, but silently: “one (and)” with the hand lifted.</p>
<div class="kid"><strong>For young players.</strong> Rhythm words: a quarter note is “praise” (one beat), two eighth notes are “glo-ry” (one beat shared), and four eighth notes are “hal-le-lu-jah” (two beats). Clap and say: “praise, praise, glo-ry, praise,” then “hal-le-lu-jah, praise, praise.” Now make up your own patterns from the three words.</div>
<div class="why"><strong>Why it works.</strong> Experiments on timing show that people who feel the smaller subdivisions inside each beat keep steadier time than people who only feel the main beat. The extra “ands” are like the millimetre marks on a ruler: they let you place every note precisely, not just roughly. That is why the best musicians are always subdividing silently.</div>
<div class="parent"><strong>For parents and helpers.</strong> Say the rhythm words together while walking: each step is one beat. “Praise” takes one step; “glo-ry” fits two syllables into one step. It is surprisingly effective, and fun on the way to church or school.</div>
<h3>Self-test</h3>
<p>How many eighth notes fit into a half note? (Four.) Where does your foot come up? (On the “and.”) Clap and count: ♫ ♩ ♫ ♩, “one and, two, three and, four.”</p>`,
      steps: [
        { say: "An eighth note lasts half a beat. Two eighth notes share one beat. Listen: two quarter notes, then two eighth notes on beat three, then a quarter note.",
          text: 'Two eighth notes share one beat.',
          task: { type: 'listen', notes: 'C4q C4q C4e C4e C4q' } },
        { say: "Tap it. Count one, two, three and, four. The two quick taps both fit inside beat three.",
          text: 'Count: 1, 2, 3 +, 4.',
          task: { type: 'rhythm', pattern: 'q q e e q | q q h', bpm: 66, time: '4/4' } },
        { say: "Here is a great habit: tap your foot down on each number and let it come up on each and. Down, up, down, up. Try it now while you say one and two and three and four and.",
          task: { type: 'free', prompt: 'Foot down on the numbers, up on the “and.” Count 1 + 2 + 3 + 4 +.', seconds: 30 } },
        { say: "Now four eighth notes, then two quarters. Count one and two and three four. Keep the eighth notes exactly even.",
          task: { type: 'rhythm', pattern: 'e e e e q q | e e e e h', bpm: 66, time: '4/4' } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'How many eighth notes fill the same time as one quarter note?',
            options: ['One', 'Two', 'Four', 'Eight'], answer: 1,
            explain: 'Two. Each eighth note is half a beat.' } },
        { say: "And another.",
          task: { type: 'quiz', q: 'When you count “one and two and,” where does your foot come UP?',
            options: ['On the numbers', 'On the “and”', 'Never', 'Only on beat four'], answer: 1,
            explain: 'The foot goes down on the numbers and comes up on the “and,” showing both halves of each beat.' } },
        { say: "Now eighth notes in different places. Count aloud: one, two and, three, four and. Then one and, two and, three, hold.",
          task: { type: 'rhythm', pattern: 'q e e q e e | e e e e h', bpm: 72, time: '4/4' } },
        { say: "A whole bar of eighth notes. This is where people rush. Stay exactly with the count-in speed: one and two and three and four and.",
          task: { type: 'rhythm', pattern: 'e e e e e e e e | q q h', bpm: 66, time: '4/4' } },
        { say: "Last, with a rest. Count the rest on beat three, then carry on.",
          task: { type: 'rhythm', pattern: 'q e e Rq q | e e e e h', bpm: 72, time: '4/4' } },
        { say: "Two eighth notes share one beat, perfectly balanced. Two are better than one, says the Preacher, because they have a good reward for their labour. God made us to share the load with one another." }
      ],
      practice: [
        'Daily: tap each rhythm in this lesson three times correctly in a row, with the foot going down and up.',
        'Daily: one minute of rhythm words: “praise,” “glo-ry,” “hal-le-lu-jah,” making new patterns.',
        'Subdivide: tap quarter notes with the metronome set to twice the speed, so you hear the “ands.”',
        'Write two bars using quarter and eighth notes, then count and tap them.'
      ],
      check: [
        'I can explain that two eighth notes share one beat',
        'I can count “one and two and” with my foot going down and up',
        'I can tap a bar of eighth notes evenly without rushing',
        'I know the British name quaver'
      ],
      devotion: { ref: 'Ecclesiastes 4:9 (KJV)', text: "Two are better than one; because they have a good reward for their labour.", thought: 'Two eighth notes share one beat: neither carries it alone. God designed us to share work and burdens too. Look for someone this week whose load you can share, and let someone share yours.' }
    },

    // ───────────────────────────── L2-6 ─────────────────────────────
    {
      id: 'L2-6',
      title: 'Dotted notes and ties',
      minutes: 18,
      goals: [
        'Know that a tie joins two notes of the same pitch into one sound',
        'Know that a dot adds half the note’s value',
        'Count and tap dotted halves and the dotted quarter and eighth'
      ],
      read: `<h3>The tie</h3>
<p>A <strong>tie</strong> is a curved line joining two notes of the <em>same pitch</em>. Play the first note and hold it for both values added together; do not play the second note again. Ties are often used across a bar line, where one long note will not fit inside a single bar.</p>
<div class="warn"><strong>Watch out.</strong> A curved line joining two <em>different</em> notes is a <strong>slur</strong>, not a tie: it means play the notes smoothly connected. Always check: same note means tie (hold, do not replay); different notes means slur (play both, smoothly). Re-striking the second note of a tie is one of the most common reading slips.</div>
<h3>The dot</h3>
<p>A <strong>dot</strong> after a note adds <strong>half</strong> of that note’s own value.</p>
<table>
<tr><th>Note</th><th>Value</th><th>Plus half</th><th>Total</th></tr>
<tr><td>Dotted half note</td><td>2</td><td>+ 1</td><td>3 beats</td></tr>
<tr><td>Dotted quarter note</td><td>1</td><td>+ ½</td><td>1½ beats</td></tr>
<tr><td>Dotted whole note (later)</td><td>4</td><td>+ 2</td><td>6 beats</td></tr>
</table>
<p>A dot is really a shortcut for a tie. A dotted half note sounds exactly like a half note tied to a quarter note; a dotted quarter note sounds exactly like a quarter note tied to an eighth note.</p>
<h3>The dotted half in three-four time</h3>
<p>In three-four time, a dotted half note fills a whole bar. Many hymns in three-four end their lines with one, giving singers a long note and a moment to breathe before the next line.</p>
<h3>The dotted quarter and eighth: long, short</h3>
<p>A dotted quarter note almost always comes with an eighth note. Together they make two beats in a long-short pattern. Count in eighths, with “ands”: the dotted quarter begins on “one” and holds through “and” and “two”; the eighth note falls on the “and” of two.</p>
<p>Count it like this: “<strong>ONE</strong> (and two) <strong>AND</strong>.” Say the brackets silently while you hold.</p>
<p>You will soon play this in “Joyful, Joyful, We Adore Thee.” In bar 4, “Lord of love,” the word “Lord” is a dotted quarter note, “of” is an eighth note on the “and” of two, and “love” is a half note on beats three and four.</p>
<div class="why"><strong>Why it works.</strong> A dotted rhythm is hard only when you count in big beats, because the short note falls between them. Count in the smaller unit, eighths, and it becomes simple counting: play on 1, hold through +, 2, play on +. Professionals handle every difficult rhythm this way: find the smallest note value and count in that unit.</div>
<div class="tip"><strong>Tip.</strong> Learn a dotted rhythm first as plain eighth notes: tap the dotted quarter as three quick taps (one, and, two) and the eighth as one tap (and). Then join the first three into one long note in your mind. This step-by-step method fixes the rhythm far better than guessing.</div>
<div class="kid"><strong>For young players.</strong> A dotted quarter and eighth feels like a skip or a gallop: long-short, long-short, like a pony trotting. Gallop around the room saying “gal-lop, gal-lop,” then clap it.</div>
<div class="parent"><strong>For parents and helpers.</strong> The most common error is turning long-short into two equal notes. Ask your child to say the counts aloud as they tap; if the “and” is in the right place, the rhythm will be right.</div>
<h3>Self-test</h3>
<p>How many beats is a dotted half note? (Three.) A dotted quarter? (One and a half.) A curved line joins two notes on the same key: what do you do? (Play once, hold for both.)</p>`,
      steps: [
        { say: "A tie is a curved line joining two notes on the same key. Play once, and hold for both values added together. Listen: first two separate half notes, then the same time as one tied sound.",
          task: { type: 'listen', notes: 'C4h C4h | C4w' } },
        { say: "A dot after a note adds half of its value. A half note is two beats, so a dotted half note is three beats. In three-four time it fills a whole bar. Listen.",
          task: { type: 'listen', notes: 'C4h. | C4q C4q C4q | C4h.' } },
        { say: "Tap it in three-four time. Count one, two, three for each dotted half note, holding the key down the whole time.",
          task: { type: 'rhythm', pattern: 'h. | q q q | h q | h.', bpm: 80, time: '3/4' } },
        { say: "A dotted quarter note lasts one and a half beats. It is usually followed by an eighth note, making a long, short pattern. Listen to the first four bars of Joyful, Joyful. The last bar has it: Lord of love.",
          task: { type: 'listen', notes: 'E4q E4q F4q G4q | G4q F4q E4q D4q | C4q C4q D4q E4q | E4q. D4e D4h' } },
        { say: "Tap that rhythm. In the last bar, count one, and, two, and. Play on one, hold through and, two, then tap on the and. Then hold the half note through three and four.",
          text: 'Last bar: tap on 1, hold, tap on the “and” of 2, then hold 3–4.',
          task: { type: 'rhythm', pattern: 'q q q q | q q q q | q q q q | q. e h', bpm: 60, time: '4/4' } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'How many beats does a dotted half note get?',
            options: ['Two', 'Three', 'Four', 'One and a half'], answer: 1,
            explain: 'A half note is two beats; the dot adds half of that, one more beat. Two plus one is three.' } },
        { say: "And this important one.",
          task: { type: 'quiz', q: 'A curved line joins two notes on the SAME key. What do you do?',
            options: ['Play both notes', 'Play the first and hold it for both values', 'Play them loudly', 'Skip the second note’s beats'], answer: 1,
            explain: 'That is a tie: play once and hold for both values together. If the notes were different, it would be a slur.' } },
        { say: "Now two dotted rhythms in a row. Count in eighths: one and two and three, four. Keep the long notes long and the short notes short.",
          task: { type: 'rhythm', pattern: 'q. e q q | q. e h', bpm: 60, time: '4/4' } },
        { say: "Last question.",
          task: { type: 'quiz', q: 'A dotted quarter note followed by an eighth note lasts how many beats in total?',
            options: ['One', 'One and a half', 'Two', 'Three'], answer: 2,
            explain: 'One and a half plus a half makes two beats.' } },
        { say: "A slightly faster gallop. Trust your counting.",
          task: { type: 'rhythm', pattern: 'q. e q. e | q q h', bpm: 66, time: '4/4' } },
        { say: "A tie binds two notes into one long sound. Paul calls love the bond of perfectness: the tie that holds all the other virtues together. Let love join everything you do, including your music." }
      ],
      practice: [
        'Daily: tap each rhythm in this lesson three times in a row, counting in eighths.',
        'Daily: clap the rhythm of “Joyful, Joyful” bars 1 to 4 while saying the words “Joyful, joyful, we adore Thee, God of glory, Lord of love.”',
        'Gallop around the room, then clap the gallop: long-short, long-short.',
        'In any printed music you can find, look for ties and slurs and decide which is which.'
      ],
      check: [
        'I can explain the difference between a tie and a slur',
        'I can say how long dotted half and dotted quarter notes last',
        'I can tap the dotted quarter and eighth rhythm accurately',
        'I can tap the rhythm of “Joyful, Joyful” bars 1 to 4'
      ],
      devotion: { ref: 'Colossians 3:14 (KJV)', text: "And above all these things put on charity, which is the bond of perfectness.", thought: 'A tie turns two notes into one unbroken sound. Paul says love is the bond that ties every other virtue together into something whole. Skill without love is just noise; with love, even simple music becomes a gift.' }
    },

    // ───────────────────────────── L2-7 ─────────────────────────────
    {
      id: 'L2-7',
      title: 'Tempo, Italian words and the metronome',
      minutes: 20,
      goals: [
        'Know the main Italian tempo words and tempo changes',
        'Build speed safely with the tempo ladder',
        'Choose a good tempo for congregational singing'
      ],
      read: `<h3>Tempo words</h3>
<p><strong>Tempo</strong>, Italian for “time,” is the speed of the beat. Italian became the language of music in the 1600s, when Italy led Europe in music, and its words are still used worldwide. Many hymnals use English instead: “Joyfully,” “With dignity,” “Prayerfully,” “Not too slow.”</p>
<table>
<tr><th>Word</th><th>Meaning</th><th>About (BPM)</th></tr>
<tr><td>Largo</td><td>broad, very slow</td><td>40–60</td></tr>
<tr><td>Adagio</td><td>slow, “at ease”</td><td>66–76</td></tr>
<tr><td>Andante</td><td>at a walking pace</td><td>76–108</td></tr>
<tr><td>Moderato</td><td>moderate</td><td>108–120</td></tr>
<tr><td>Allegro</td><td>quick and cheerful</td><td>120–156</td></tr>
<tr><td>Presto</td><td>very fast</td><td>168–200</td></tr>
</table>
<p><strong>Changes of tempo:</strong> <em>rit.</em> (ritardando) or <em>rall.</em> (rallentando): gradually slower, often at the end of a hymn’s last verse. <em>accel.</em> (accelerando): gradually faster. <em>a tempo</em>: return to the original speed. A <strong>fermata</strong>, a curve over a dot like an eye with an eyebrow, means hold this note longer than its value, then go on.</p>
<h3>Building speed safely: the tempo ladder</h3>
<ol>
<li>Find your “can’t-miss” tempo: slow enough to play correctly, relaxed and in time, with no stopping.</li>
<li>Play three times correctly in a row at that speed.</li>
<li>Raise the metronome by about 4 BPM, one small notch, and repeat.</li>
<li>When mistakes appear, go back down two notches and rebuild. That spot is your current edge.</li>
<li>Next day, start a few notches below yesterday’s best. You will often climb higher than yesterday, because sleep has done its work.</li>
<li>Your goal tempo may take days or weeks. That is normal and healthy.</li>
</ol>
<div class="warn"><strong>Watch out.</strong> “He that hasteth with his feet sinneth” (Proverbs 19:2). The Hebrew word for <em>sin</em> there means to <em>miss the mark</em>, exactly what happens in rushed practice. Speed built on mistakes collapses under pressure. Beware the opposite too: a piece practised only slowly never becomes usable. Climb the ladder all the way.</div>
<div class="why"><strong>Why it works.</strong> Small increases keep the movement almost the same while it gets faster, so the brain refines one good pattern instead of building a new, sloppy one. Big jumps bring tension and fresh errors. Returning to a slightly lower tempo each day uses the consolidation that happens during sleep.</div>
<h3>Tempo for congregational singing</h3>
<ul>
<li><strong>Singers must breathe.</strong> Too fast and the words blur; too slow and people run out of breath in the middle of a line.</li>
<li><strong>Let the words choose.</strong> A joyful Easter hymn moves; a hymn about the cross may be more reflective. Read the words before you choose.</li>
<li><strong>Consider the room.</strong> A large, echoing church or a big congregation needs a slightly steadier tempo than a small group in a living room.</li>
<li><strong>Your introduction sets the tempo.</strong> Play the introduction at exactly the speed you want sung, then hold it. The congregation follows you; if you drift, they drift.</li>
<li>Many hymns are sung somewhere around 80 to 110 beats per minute, but there is no single right number. Listen, and serve.</li>
</ul>
<div class="kid"><strong>For young players.</strong> Tempo animals: Largo is a tortoise, Andante is a family walking to church, Allegro is a happy dog running in the park, and Presto is a hummingbird’s wings. Act each one out while a helper sets the metronome.</div>
<div class="parent"><strong>For parents and helpers.</strong> Do not ask for “faster.” Ask for “steady,” and celebrate each notch on the ladder. Writing the day’s best tempo in the practice journal turns patience into a visible game.</div>`,
      steps: [
        { say: "Tempo is the speed of the beat. Musicians use Italian words for it. Largo means broad and very slow. Tap with this largo click, and feel how much time there is between beats.",
          text: 'Largo: very slow (50 BPM).',
          task: { type: 'metronome', bpm: 50, time: '4/4', bars: 2 } },
        { say: "Andante means at a walking pace. Imagine walking calmly to church. Tap with the click.",
          text: 'Andante: walking pace (92 BPM).',
          task: { type: 'metronome', bpm: 92, time: '4/4', bars: 4 } },
        { say: "Allegro means quick and cheerful. Stay relaxed, and do not let the taps run ahead.",
          text: 'Allegro: quick and cheerful (132 BPM).',
          task: { type: 'metronome', bpm: 132, time: '4/4', bars: 4 } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'What does Andante mean?',
            options: ['Very fast', 'At a walking pace', 'Very slow and broad', 'Gradually slower'], answer: 1,
            explain: 'Andante means at a walking pace. Largo is very slow, Allegro is quick, Presto is very fast.' } },
        { say: "And the end of a hymn.",
          task: { type: 'quiz', q: 'You see “rit.” above the last line of a hymn. What do you do?',
            options: ['Speed up', 'Gradually slow down', 'Stop completely', 'Play much louder'], answer: 1,
            explain: 'Rit. is short for ritardando: gradually slower. It is often used at the end of the last verse.' } },
        { say: "Now the tempo ladder: the safe way to build speed. We start slowly, play it correctly, then raise the speed by one small notch. First rung: sixty.",
          text: 'Tempo ladder, rung 1: 60 BPM.',
          task: { type: 'rhythm', pattern: 'q q h | q q q q | h h | w', bpm: 60, time: '4/4' } },
        { say: "Correct? Then up one notch to sixty-six. Same rhythm, same calm.",
          text: 'Rung 2: 66 BPM.',
          task: { type: 'rhythm', pattern: 'q q h | q q q q | h h | w', bpm: 66, time: '4/4' } },
        { say: "Up one more notch, to seventy-two. If it falls apart, that is your edge for today. Go back down and rebuild tomorrow.",
          text: 'Rung 3: 72 BPM.',
          task: { type: 'rhythm', pattern: 'q q h | q q q q | h h | w', bpm: 72, time: '4/4' } },
        { say: "A question about the ladder.",
          task: { type: 'quiz', q: 'You raise the tempo, and mistakes start to appear. What should you do?',
            options: ['Keep going faster', 'Go back down two notches and rebuild', 'Give up for the day', 'Play louder'], answer: 1,
            explain: 'Go back to where it was correct and climb again slowly. Speed built on mistakes collapses.' } },
        { say: "And a question about serving the congregation.",
          task: { type: 'quiz', q: 'What should a hymn’s introduction do?',
            options: ['Show off what I can play', 'Set the exact tempo the people will sing', 'Be as fast as possible', 'Be in a different key from the hymn'], answer: 1,
            explain: 'The introduction tells the congregation the tempo. Play it exactly as you want them to sing, then hold it steady.' } },
        { say: "Last, the waltz-time ladder. Three-four time at seventy-six. Count one, two, three.",
          task: { type: 'rhythm', pattern: 'h q | q q q | h. | h q', bpm: 76, time: '3/4' } },
        { say: "Isaiah promises that those who wait upon the Lord shall run, and not be weary, and walk, and not faint. Walking tempo, running tempo, every speed has its time. Wait patiently, climb the ladder, and God will renew your strength. You have finished Level two!" }
      ],
      practice: [
        'Daily: tap with the metronome at Largo, Andante and Allegro speeds for one minute each.',
        'Use the tempo ladder on one rhythm from this level, raising 4 BPM at a time. Write your best tempo in the journal.',
        'Next day, start a few notches below yesterday’s best and see how high you can climb.',
        'Listen to a hymn being sung in church or a recording. Tap along and estimate its tempo with the metronome.'
      ],
      check: [
        'I can explain Largo, Adagio, Andante, Moderato, Allegro and Presto',
        'I know rit., accel., a tempo and the fermata',
        'I can use the tempo ladder to build speed safely',
        'I can explain how to choose a tempo for congregational singing'
      ],
      devotion: { ref: 'Isaiah 40:31 (KJV)', text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.", thought: 'Some seasons are for walking and some for running. Musicians learn not to rush, but to let speed grow out of patience. Those who wait on the Lord are not left behind; He gives strength for every tempo of life.' }
    }

  ]
});
