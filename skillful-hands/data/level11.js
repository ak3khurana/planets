(window.SH = window.SH || { levels: [], songs: [] }).levels.push({
  level: 11,
  title: 'Worship accompaniment and playing by ear',
  subtitle: 'Keys, progressions, patterns, colours, modulation and the worship team',
  verse: { ref: '1 Chronicles 25:7 (KJV)', text: 'So the number of them, with their brethren that were instructed in the songs of the LORD, even all that were cunning, was two hundred fourscore and eight.' },
  intro: `<p>In David&rsquo;s temple there were 288 musicians &ldquo;instructed in the songs of the LORD&rdquo; and &ldquo;cunning&rdquo; &mdash; that is, skilful. This level makes you that kind of musician: one who can sit down with a worship leader, hear a song once, find its key, work out its chords, accompany it in a style that fits, move smoothly from song to song, change key when the singers need it, and play as one member of a team.</p>
<p>Much of church music, especially in India and in many growing churches around the world, is never written down in four parts. It lives in people&rsquo;s ears and hearts, in songbooks with only words, and in chord charts. So this level trains your <strong>ear</strong> as seriously as your fingers. You will learn to think in <strong>numbers</strong> (1, 4, 5, 6m&hellip;), which makes every key the same, and you will learn the patterns, voicings, colours, introductions, endings and modulations that experienced church musicians use every week.</p>
<p>Work through it slowly and use every idea on real songs: hymns from your hymnal, songs in Hindi, Telugu, Kannada and Punjabi, and the songs in your Studio. Ear training grows like a tree: a little every day, and one day you notice it is strong.</p>`,
  lessons: [
    {
      id: 'L11-1',
      title: 'Finding the key of a song by ear',
      minutes: 30,
      goals: ['Find the home note (tonic) of a melody by ear', 'Decide whether a song is major or minor', 'Confirm a key with the drone test and the final bass note'],
      read: `<h3>Every song has a home</h3>
<p>Almost every song we sing in church has a <strong>home note</strong>, the tonic, where the melody feels at rest. In Western terms it gives the key its name (G major, A minor); in Indian music it is <strong>Sa</strong>. Finding the key by ear is the first step to playing any song you hear, and it is a skill anyone can learn.</p>
<h3>The method</h3>
<ol>
<li><strong>Listen to the end.</strong> Most songs end on the home note, especially at the end of a verse or chorus. Hum or sing that final note and hold it.</li>
<li><strong>Find it on the keyboard.</strong> Keep humming and play notes until one matches your voice. When the note and your voice are the same, the sound becomes smooth; when they are close but not the same, you hear a wobble (&ldquo;beats&rdquo;). Move up or down by half steps until the wobble disappears. (You may be an octave away from your voice; that is fine.)</li>
<li><strong>Test it as home.</strong> Play that note low in the left hand and hold it (or repeat it) while you sing the whole song. This is the <strong>drone test</strong>. If the note feels like the floor of the whole song and the song ends at rest on it, you have found the tonic. If the song keeps &ldquo;fighting&rdquo; the drone, try the notes a fourth or a fifth away; you may have found the fifth of the key instead.</li>
<li><strong>Major or minor?</strong> Play the major chord on the tonic, then the minor chord, under the singing. Usually one fits and one clashes. Listen especially to the third note of the scale in the melody.</li>
<li><strong>Confirm with the cadence.</strong> Just before the end, play the V chord (or V7) and then I. If it sounds like a natural &ldquo;amen&rdquo;, you are right.</li>
</ol>
<div class="tip"><strong>Tip.</strong> The <strong>last bass note</strong> of a song is even more reliable than the last melody note. Melodies sometimes end on the third or fifth of the scale, but the bass at the very end almost always lands on the tonic. When listening to a recording, listen for the lowest note of the final chord.</div>
<h3>Major and minor, more precisely</h3>
<p>Children are often told &ldquo;major is happy, minor is sad&rdquo;. It is a start, but it is not always true: many joyful Indian and Jewish songs are minor, and some tender hymns are major. The real difference is the <strong>third note of the scale</strong>: a major third above the tonic (C to E) in major, a minor third (C to E&flat;) in minor. Sing the tonic, then sing the third note you hear in the melody: a bright, wide third is major; a darker, narrower one is minor.</p>
<h3>Keys you will meet most often</h3>
<ul>
<li><strong>Hymnals:</strong> often F, G, E&flat;, B&flat;, D, C and A&flat;, keys that suit voices singing four parts.</li>
<li><strong>Worship bands:</strong> often G, C, D, E and A, keys that suit guitars.</li>
<li><strong>Indian songs:</strong> the singer chooses Sa to suit their voice. Harmonium players and many keyboard players name keys as &ldquo;safed&rdquo; (white) and &ldquo;kali&rdquo; (black): safed 1 is C, kali 1 is C&sharp;, safed 2 is D, and so on. The Transposer in this app shows these names.</li>
</ul>
<div class="warn"><strong>Watch out.</strong> A common mistake is to choose the <em>first</em> note of the song as the tonic. Many songs begin on the fifth note of the scale (Amazing Grace begins on 5, low D in the key of G). Always check the end, not the beginning.</div>
<div class="why"><strong>Why it works.</strong> Music in a key creates expectation: certain notes (the tonic and its chord) feel stable, others pull toward them. Your brain learns this &ldquo;tonal hierarchy&rdquo; from all the music you have ever heard. Ear training simply makes that hidden knowledge conscious, so your hands can use it.</div>
<div class="kid"><strong>For young players.</strong> Play &ldquo;Find the home&rdquo;: someone sings a song you know and stops just before the last note. Can you sing the last note? That note is home. Now find it on the keyboard!</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing any familiar song to your child and let them find its home note on the keyboard. It does not matter if you sing in a strange key: that is actually better practice.</div>
<p><strong>Self-test:</strong> Choose three songs you know well. Sing each, find its home note, decide major or minor, and confirm with V to I.</p>`,
      steps: [
        { say: "Welcome to level eleven. Today you learn to find the key of any song by ear. Listen to this melody, and hum its last note.",
          task: { type: 'listen', notes: 'F4q A4q C5q Bb4q | A4q G4q F4h' } },
        { say: "Which note felt like home?",
          task: { type: 'quiz', q: 'The melody ended on its home note. Which note was it?', options: ['F', 'A', 'C', 'G'], answer: 0, explain: 'It ended on F and felt at rest there. With the B flat in the melody, it is in F major.' } },
        { say: "Now find that home note yourself. I will play the ending again; play it back.",
          task: { type: 'echo', notes: 'A4q G4q F4h' } },
        { say: "Another melody. Listen to the end.",
          task: { type: 'listen', notes: 'A4q F#4q G4q E4q | F#4q D4q E4q C#4q | D4h' } },
        { say: "Where is home?",
          task: { type: 'quiz', q: 'What is the home note (tonic) of that melody?', options: ['A', 'E', 'D', 'C sharp'], answer: 2, explain: 'The melody comes to rest on D, and the C sharp just before it is the leading note pulling up to D. It is in D major.' } },
        { say: "Now listen to this one, and decide: major or minor?",
          task: { type: 'listen', notes: 'A4q C5q B4q A4q | G#4q B4q A4h' } },
        { say: "Major or minor?",
          task: { type: 'quiz', q: 'Was that melody in a major or a minor key?', options: ['Major', 'Minor'], answer: 1, explain: 'It centres on A with C natural, a minor third above A, so it is A minor. The G sharp is the raised leading note of the harmonic minor scale.' } },
        { say: "Train your ear to hear major and minor chords. Listen to each chord and choose.",
          task: { type: 'ear', mode: 'chord', count: 8, pool: ['major', 'minor'] } },
        { say: "The drone test. Hold low G in your left hand, and sing or play the melody of Amazing Grace over it. Does G feel like the floor of the whole song?",
          kb: { show: ['G2', 'G3'], fingers: { G2: 5, G3: 1 }, hand: 'L', labels: 'letter' },
          task: { type: 'free', prompt: 'Drone test: hold or repeat G in the left hand while you sing or play Amazing Grace. Then try D as a drone. Which feels like home?', seconds: 90 } },
        { say: "A question about beginnings.",
          task: { type: 'quiz', q: 'Amazing Grace in G begins on low D. Is D the key?', options: ['Yes, the first note is always the key', 'No; it begins on the fifth of the scale. The ending, on G, shows the key', 'Only on Sundays', 'It has no key'], answer: 1, explain: 'Many songs begin on 5. Always check the end of the song, and especially the last bass note.' } },
        { say: "Now do it with a real song. Play a recording or ask someone to sing. Find the home note, decide major or minor, and confirm with five to one.",
          task: { type: 'free', prompt: 'Find the key of a song you hear: hum the last note, find it, drone-test it, choose major or minor, confirm with V–I.', seconds: 180 } },
        { say: "Check yourself.",
          task: { type: 'check', items: ['I can hum the last note of a song and find it on the keyboard', 'I can use the drone test', 'I can tell major from minor by the third', 'I know the last bass note is the most reliable clue'] } }
      ],
      practice: ['Every day: find the key of two songs (from church, radio or family singing) and write them down.', 'Daily ear trainer: 5 minutes of major/minor chord recognition.', 'Sing five hymns you know and find their home notes; check your answers in the hymnal.', 'For one Indian song, find Sa and name it both as a letter and in safed/kali form using the Transposer.'],
      check: ['I can find the tonic of a melody by ear', 'I can tell whether a song is major or minor', 'I use the drone test and the final bass note to confirm', 'I know that a song’s first note is often not the tonic', 'I know the common keys of hymnals, worship bands and Indian singers'],
      devotion: { ref: 'Isaiah 30:21 (KJV)', text: 'And thine ears shall hear a word behind thee, saying, This is the way, walk ye in it, when ye turn to the right hand, and when ye turn to the left.', thought: 'A melody may wander far, but it always knows its way home. God promises that our ears will hear His direction when we wander too. Training your ear to hear home in music is a small picture of a greater listening: always turning back toward the One who is our rest.' }
    },
    {
      id: 'L11-2',
      title: 'Picking out a melody by ear',
      minutes: 35,
      goals: ['Hear melodies as scale degrees and sing them in numbers', 'Use the six-step method to find any melody on the keyboard', 'Recognize common intervals using hymn reference points'],
      read: `<h3>Melodies are made of numbers</h3>
<p>Once you know a song&rsquo;s key, every note of its melody is a <strong>scale degree</strong>: 1, 2, 3, 4, 5, 6 or 7 (and 8 for the upper 1). The same melody has the same numbers in every key. That is why skilled musicians can play a song in any key: they do not remember letters, they remember numbers.</p>
<table>
<tr><th>Number</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td></tr>
<tr><th>Solfa</th><td>do</td><td>re</td><td>mi</td><td>fa</td><td>sol</td><td>la</td><td>ti</td><td>do</td></tr>
<tr><th>Sargam</th><td>Sa</td><td>Re</td><td>Ga</td><td>Ma</td><td>Pa</td><td>Dha</td><td>Ni</td><td>Sa</td></tr>
<tr><th>In C</th><td>C</td><td>D</td><td>E</td><td>F</td><td>G</td><td>A</td><td>B</td><td>C</td></tr>
<tr><th>In G</th><td>G</td><td>A</td><td>B</td><td>C</td><td>D</td><td>E</td><td>F&sharp;</td><td>G</td></tr>
</table>
<h3>Each degree has a personality</h3>
<ul>
<li><strong>1, 3 and 5</strong> are stable: they belong to the home chord. Melodies often rest on them.</li>
<li><strong>7</strong> (the leading note) pulls strongly up to 8.</li>
<li><strong>4</strong> leans down to 3.</li>
<li><strong>2</strong> wants to move to 1 or 3.</li>
<li><strong>6</strong> often falls to 5.</li>
</ul>
<p>Learning to <em>feel</em> these pulls is the heart of ear training. When you hear a note that wants to move, you can often guess where it will go.</p>
<h3>Famous openings in numbers</h3>
<table>
<tr><th>Song</th><th>Opening in numbers</th><th>In the key of C</th></tr>
<tr><td>Old Hundredth (Doxology)</td><td>1 1 7 6 5 1 2 3</td><td>C C B A G C D E (the 7 6 5 below 1)</td></tr>
<tr><td>Amazing Grace</td><td>5 1 3 1 3 2 1 6 5</td><td>G C E C E D C A G (starting on the low 5)</td></tr>
<tr><td>Joy to the World</td><td>8 7 6 5 4 3 2 1</td><td>C B A G F E D C</td></tr>
<tr><td>Jesus Loves Me</td><td>5 3 3 2 3 5 5</td><td>G E E D E G G</td></tr>
<tr><td>Silent Night</td><td>5 6 5 3</td><td>G A G E</td></tr>
</table>
<h3>The six-step method</h3>
<ol>
<li><strong>Find the key</strong> (lesson one).</li>
<li><strong>Sing the first phrase in numbers</strong>, or in sargam or solfa. If you are unsure, sing it to &ldquo;la&rdquo; and guess the numbers, then check.</li>
<li><strong>Find the first note</strong> by relating it to 1: is it 1, 3, 5, or the low 5?</li>
<li><strong>Follow the contour:</strong> up or down? By step (next note) or by skip?</li>
<li><strong>Work in small chunks:</strong> three or four notes at a time. Play, sing, compare, correct.</li>
<li><strong>Add rhythm last.</strong> Once the notes are right, sing the words and fit the rhythm.</li>
</ol>
<h3>Interval landmarks</h3>
<p>An <strong>interval</strong> is the distance between two notes. Linking each interval to a song you know makes it easy to recognize:</p>
<ul>
<li>Minor 2nd down: &ldquo;Praise <em>God from</em>&rdquo; (Doxology, 1 to 7).</li>
<li>Major 2nd up: &ldquo;<em>Si-lent</em>&rdquo; (5 to 6).</li>
<li>Minor 3rd down: &ldquo;<em>Je-sus</em> loves me&rdquo; (5 to 3).</li>
<li>Major 3rd up: &ldquo;Oh <em>when the</em> saints&rdquo; (1 to 3).</li>
<li>Perfect 4th up: &ldquo;<em>A-maz</em>-ing grace&rdquo; (5 to 1).</li>
<li>Perfect 5th up: &ldquo;<em>Twin-kle, twin</em>-kle&rdquo; (1 to 5).</li>
<li>Major 6th up: &ldquo;<em>My Bon</em>-nie lies over the ocean&rdquo; (5 to 3).</li>
<li>Octave: the first and last notes of &ldquo;Joy to the World&rdquo;&rsquo;s opening line.</li>
</ul>
<div class="tip"><strong>Tip.</strong> Sing, do not only listen. If you can sing a melody in numbers, you can play it in any key. Many great church musicians practise by singing hymns in numbers while driving or walking.</div>
<div class="warn"><strong>Watch out.</strong> Beginners often search randomly, pressing key after key. Stop and think: <em>did the melody go up or down? By a step or a skip?</em> One thoughtful guess beats ten random ones.</div>
<div class="why"><strong>Why it works.</strong> Most people have <strong>relative pitch</strong>: they hear notes in relation to each other and to home, not as fixed letters. Thinking in numbers uses exactly this natural ability, which is why it is the fastest road to playing by ear.</div>
<div class="kid"><strong>For young players.</strong> Hold up fingers for numbers as you sing: one finger for 1, three for 3, five for 5. Then play the numbers on the keyboard.</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing a simple song and let your child find it on the keyboard. Wait patiently; do not give the answer. The struggle is where the ear grows.</div>`,
      steps: [
        { say: "Melodies are made of numbers. In C, one is C, three is E, five is G. Let us train your ear. Echo these short melodies, starting with steps.",
          task: { type: 'echo', notes: 'C4q D4q E4h' } },
        { say: "Another one. Listen for up or down, step or skip.",
          task: { type: 'echo', notes: 'E4q D4q C4h' } },
        { say: "Now with a skip.",
          task: { type: 'echo', notes: 'C4q E4q G4q E4q C4h' } },
        { say: "This is the Doxology in C, in numbers: one, one, seven, six, five, one, two, three. The seven, six, five are below one. Play it.",
          text: '1 1 7 6 5 1 2 3 in C: C4 C4 B3 A3 G3 C4 D4 E4',
          task: { type: 'sequence', notes: 'C4 C4 B3 A3 G3 C4 D4 E4', hand: 'R', reps: 2 } },
        { say: "Now Amazing Grace in C, by ear: five, one, three one, three, two, one, six, five. Listen, then play it back.",
          task: { type: 'echo', notes: 'G3q C4h E4e C4e E4h D4q C4h A3q G3h' } },
        { say: "Think in numbers.",
          task: { type: 'quiz', q: 'Jesus Loves Me begins 5 3 3 2 3 5 5. What are those notes in the key of G?', options: ['G E E D E G G', 'D B B A B D D', 'C A A G A C C', 'D C C B C D D'], answer: 1, explain: 'In G, 5 is D, 3 is B, and 2 is A. So D B B A B D D. In C it would be G E E D E G G.' } },
        { say: "Now train intervals. Listen to two notes and name the distance.",
          task: { type: 'ear', mode: 'interval', count: 8, pool: ['M2', 'm3', 'M3', 'P4', 'P5', 'P8'] } },
        { say: "Echo a longer phrase. Remember the method: up or down, step or skip, small chunks.",
          task: { type: 'echo', notes: 'G4q E4q E4q D4q | E4q G4q G4h | A4q A4q C5q A4q | G4w' } },
        { say: "Which note pulls hardest?",
          task: { type: 'quiz', q: 'Which scale degree pulls most strongly upward to the tonic?', options: ['3', '5', '7, the leading note', '4'], answer: 2, explain: '7 is a half step below 8 and pulls strongly up to it. That pull is what makes cadences sound finished.' } },
        { say: "Now a melody you know but have never played: choose a simple hymn or chorus from your church. Find its key, sing it in numbers, and pick it out in small chunks.",
          task: { type: 'free', prompt: 'Pick out a known hymn or chorus by ear: key, numbers, first note, contour, small chunks, then rhythm.', seconds: 240 } },
        { say: "Check yourself.",
          task: { type: 'check', items: ['I can sing a simple melody in numbers', 'I can find the first note by relating it to 1', 'I listened for up or down and step or skip before pressing keys', 'I picked out at least one phrase of a new song by ear'] } }
      ],
      practice: ['Every day: sing one hymn in numbers, then play it in C and in G.', 'Daily ear trainer: 5 minutes of intervals, adding m2, M6 and m7 when the others are easy.', 'Pick out one new melody by ear each day (hymns, choruses, Indian songs), writing its numbers in a notebook.', 'Sing the openings in the table using solfa or sargam as well as numbers.'],
      check: ['I can name and sing scale degrees 1 to 8', 'I can describe the pull of 7, 4 and 2', 'I can play a known melody in two keys from its numbers', 'I use the six-step method instead of random searching', 'I recognize common intervals using song landmarks'],
      devotion: { ref: 'Romans 10:17 (KJV)', text: 'So then faith cometh by hearing, and hearing by the word of God.', thought: 'Faith grows by hearing God’s word, just as musical skill grows by hearing music carefully. The more you listen, the more you understand. Make room in your day for both kinds of listening: to the Scriptures, and to the songs that carry them.' }
    },
    {
      id: 'L11-3',
      title: 'Progressions every church musician knows',
      minutes: 40,
      goals: ['Play the five essential progressions with smooth voice leading', 'Recognize them by ear and name them in Roman numerals and Nashville numbers', 'Play them in C, G, D and F'],
      read: `<h3>The common language of church music</h3>
<p>Thousands of hymns, choruses and worship songs are built from a handful of chord progressions. If you know these deeply &mdash; in your hands, in your ears and in numbers &mdash; you can accompany most songs after hearing them once. Here they are with exact right-hand voicings in C. Each voicing keeps <strong>common tones</strong> still and moves the other notes by the shortest path; the left hand plays the root an octave or two below.</p>
<h3>1. I&ndash;IV&ndash;V&ndash;I (1 4 5 1)</h3>
<p>The foundation of hymns, gospel and folk songs. C (C4 E4 G4) &rarr; F (C4 F4 A4) &rarr; G (B3 D4 G4) &rarr; C (C4 E4 G4). Left hand: C3, F2, G2, C3.</p>
<h3>2. I&ndash;vi&ndash;IV&ndash;V (1 6m 4 5)</h3>
<p>Warm and familiar, found in many gospel songs and choruses. C (C4 E4 G4) &rarr; Am (C4 E4 A4) &rarr; F (C4 F4 A4) &rarr; G (B3 D4 G4). Notice how C4 stays still for three chords.</p>
<h3>3. I&ndash;V&ndash;vi&ndash;IV (1 5 6m 4)</h3>
<p>The progression of countless modern worship songs. C (C4 E4 G4) &rarr; G (B3 D4 G4) &rarr; Am (C4 E4 A4) &rarr; F (C4 F4 A4).</p>
<h3>4. ii&ndash;V&ndash;I (2m 5 1)</h3>
<p>The strongest approach to home, used at almost every cadence in gospel and jazz-influenced music. Dm7 (right hand C4 F4 A4 over D3) &rarr; G7 (B3 F4 G4 over G2) &rarr; C (C4 E4 G4 over C3). The seventh of each chord falls by step: C to B, F to E.</p>
<h3>5. The circle progression</h3>
<p>Roots falling by fifths: <strong>iii&ndash;vi&ndash;ii&ndash;V&ndash;I</strong> (3m 6m 2m 5 1): Em (G3 B3 E4) &rarr; Am (A3 C4 E4) &rarr; Dm (A3 D4 F4) &rarr; G7 (G3 B3 F4) &rarr; C (G3 C4 E4). The full diatonic circle goes I&ndash;IV&ndash;vii&deg;&ndash;iii&ndash;vi&ndash;ii&ndash;V&ndash;I (C F B&deg; Em Am Dm G C). It sounds like a staircase leading home.</p>
<h3>The same progressions in other keys</h3>
<table>
<tr><th>Numbers</th><th>C</th><th>G</th><th>D</th><th>F</th></tr>
<tr><td>1 4 5 1</td><td>C F G C</td><td>G C D G</td><td>D G A D</td><td>F B&flat; C F</td></tr>
<tr><td>1 6m 4 5</td><td>C Am F G</td><td>G Em C D</td><td>D Bm G A</td><td>F Dm B&flat; C</td></tr>
<tr><td>1 5 6m 4</td><td>C G Am F</td><td>G D Em C</td><td>D A Bm G</td><td>F C Dm B&flat;</td></tr>
<tr><td>2m 5 1</td><td>Dm7 G7 C</td><td>Am7 D7 G</td><td>Em7 A7 D</td><td>Gm7 C7 F</td></tr>
<tr><td>3m 6m 2m 5 1</td><td>Em Am Dm G C</td><td>Bm Em Am D G</td><td>F&sharp;m Bm Em A D</td><td>Am Dm Gm C F</td></tr>
</table>
<p>Roman numerals (I, ii, V) are used in theory books; <strong>Nashville numbers</strong> (1, 2m, 5) are used on chord charts by worship teams. They mean the same thing: the chord&rsquo;s position in the key.</p>
<h3>A gospel favourite</h3>
<p><strong>I&ndash;I7&ndash;IV&ndash;iv&ndash;I</strong>: C &rarr; C7 (add B&flat;) &rarr; F &rarr; Fm (A becomes A&flat;) &rarr; C. The B&flat; in C7 points to F; the A&flat; in Fm melts back to G. It is the sound of a heartfelt &ldquo;Amen&rdquo;.</p>
<h3>Hearing them</h3>
<ul>
<li><strong>I</strong> sounds like home. <strong>IV</strong> sounds like opening a door or lifting your eyes. <strong>V</strong> sounds like a question waiting for an answer. <strong>vi</strong> sounds like home in a tender, shadowed mood. <strong>ii</strong> sounds like a gentle step toward V.</li>
<li>Follow the <strong>bass</strong>: in I&ndash;IV the bass rises a fourth; in V&ndash;I it rises a fourth (or falls a fifth); in I&ndash;vi it falls a third.</li>
</ul>
<div class="tip"><strong>Tip.</strong> Practise each progression in a loop with your eyes closed, saying the numbers aloud: &ldquo;one, six, four, five&rdquo;. When you can do it without looking in C, G, D and F, you will be able to follow most worship leaders on the spot.</div>
<div class="warn"><strong>Watch out.</strong> Do not jump every chord into root position (C E G, F A C, G B D): the hand leaps around and the sound is blocky. Use the voicings above, where most notes stay still or move one step. It is easier and sounds far better.</div>
<div class="why"><strong>Why it works.</strong> Root movement by fourths and fifths (like V to I or ii to V) is the strongest in tonal music because the chords share notes and the leading note resolves. Your ear has heard these patterns thousands of times; naming them turns familiar sounds into tools you can choose.</div>
<div class="kid"><strong>For young players.</strong> Give each chord a hand sign: 1 = hand on your heart (home), 4 = hand reaching up (lifting), 5 = hand open like asking a question, 6 = hand on your cheek (tender). Sign along as you play!</div>
<div class="parent"><strong>For parents and helpers.</strong> Ask your child to play &ldquo;one, six, four, five&rdquo; in a loop while you hum any tune that fits. Making music together, even simply, builds confidence and joy.</div>`,
      steps: [
        { say: "Thousands of songs use a few progressions. Let us put them into your hands. First, one, four, five, one in C: C, F, G, C. Keep C still from the first chord to the second.",
          text: 'I–IV–V–I: C4 E4 G4 → C4 F4 A4 → B3 D4 G4 → C4 E4 G4',
          kb: { show: ['B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'], labels: 'letter' },
          play: '[C3C4E4G4]h [F2C4F4A4]h [G2B3D4G4]h [C3C4E4G4]h',
          task: { type: 'progression', chords: 'C F G C', hand: 'R' } },
        { say: "One, six minor, four, five: C, A minor, F, G. The C stays still for three chords.",
          play: '[C3C4E4G4]h [A2C4E4A4]h [F2C4F4A4]h [G2B3D4G4]h',
          task: { type: 'progression', chords: 'C Am F G', hand: 'R' } },
        { say: "One, five, six minor, four: C, G, A minor, F. The sound of many modern worship songs.",
          play: '[C3C4E4G4]h [G2B3D4G4]h [A2C4E4A4]h [F2C4F4A4]h',
          task: { type: 'progression', chords: 'C G Am F', hand: 'R' } },
        { say: "Two five one: D minor seven, G seven, C. The seventh of each chord falls by one step.",
          text: 'Dm7: C4 F4 A4 (+ D3) → G7: B3 F4 G4 (+ G2) → C: C4 E4 G4 (+ C3)',
          play: '[D3C4F4A4]h [G2B3F4G4]h [C3C4E4G4]w',
          task: { type: 'progression', chords: 'Dm7 G7 C', hand: 'R' } },
        { say: "The circle progression: E minor, A minor, D minor, G seven, C. A staircase leading home.",
          text: 'Em G3 B3 E4 → Am A3 C4 E4 → Dm A3 D4 F4 → G7 G3 B3 F4 → C G3 C4 E4',
          play: '[E2G3B3E4]h [A2A3C4E4]h [D3A3D4F4]h [G2G3B3F4]h [C3G3C4E4]w',
          task: { type: 'progression', chords: 'Em Am Dm G7 C', hand: 'R' } },
        { say: "Now your ears. Listen to this progression.",
          task: { type: 'listen', notes: '[C3C4E4G4]h [A2C4E4A4]h [F2C4F4A4]h [G2B3D4G4]h [C3C4E4G4]w' } },
        { say: "Which was it?",
          task: { type: 'quiz', q: 'Which progression did you hear?', options: ['1 4 5 1', '1 6m 4 5', '1 5 6m 4', '2m 5 1'], answer: 1, explain: 'Home, then the tender minor six, then the lifting four, then the questioning five, back to one: 1 6m 4 5.' } },
        { say: "One more. Listen.",
          task: { type: 'listen', notes: '[C3C4E4G4]h [G2B3D4G4]h [A2C4E4A4]h [F2C4F4A4]h [C3C4E4G4]w' } },
        { say: "Which was this one?",
          task: { type: 'quiz', q: 'Which progression did you hear?', options: ['1 4 5 1', '1 6m 4 5', '1 5 6m 4', '3m 6m 2m 5 1'], answer: 2, explain: 'Home, then the five, then the minor six, then the four: 1 5 6m 4.' } },
        { say: "Now in G: one, six minor, four, five is G, E minor, C, D.",
          task: { type: 'progression', chords: 'G Em C D', hand: 'R' } },
        { say: "In F: F, D minor, B flat, C.",
          task: { type: 'progression', chords: 'F Dm Bb C', hand: 'R' } },
        { say: "And the gospel favourite: C, C seven, F, F minor, C. Listen to the B flat in C seven and the A flat in F minor.",
          task: { type: 'progression', chords: 'C C7 F Fm C', hand: 'R' } },
        { say: "Numbers in a new key.",
          task: { type: 'quiz', q: 'In D major, what are the chords 1 6m 4 5?', options: ['D Bm G A', 'D Em G A', 'D Bm G E', 'D F#m G A'], answer: 0, explain: 'In D: 1 is D, 6m is B minor, 4 is G, 5 is A.' } }
      ],
      practice: ['Every day: loop each of the five progressions in C, saying the numbers aloud, until smooth with eyes closed.', 'Then add one key per day: G, then D, then F, using the table.', 'Play “I–I7–IV–iv–I” in C, G and F as an ending to a hymn.', 'Listen to three songs from church and try to name their progression in numbers.'],
      check: ['I can play I–IV–V–I, I–vi–IV–V, I–V–vi–IV, ii–V–I and the circle progression in C with smooth voicings', 'I can play them in G, D and F', 'I can name chords in Roman numerals and Nashville numbers', 'I can recognize 1 6m 4 5 and 1 5 6m 4 by ear', 'I can play the gospel I–I7–IV–iv–I'],
      devotion: { ref: 'Jeremiah 6:16 (KJV)', text: 'Thus saith the LORD, Stand ye in the ways, and see, and ask for the old paths, where is the good way, and walk therein, and ye shall find rest for your souls.', thought: 'These progressions are old paths: generations of believers have sung their faith along them. There is nothing wrong with well-worn ways when they lead home. God invites us to walk in the good old paths of His word, where our souls find rest.' }
    },
    {
      id: 'L11-4',
      title: 'Left-hand patterns',
      minutes: 40,
      goals: ['Play eight essential left-hand accompaniment patterns', 'Choose a pattern that fits the metre, tempo and mood of a song', 'Keep the left hand out of the muddy low register and out of the melody’s way'],
      read: `<h3>The left hand is the engine</h3>
<p>In accompaniment, the left hand gives the song its <strong>foundation</strong> (the bass), its <strong>rhythm</strong> and much of its <strong>style</strong>. The same chords can sound like a slow hymn, a march, a waltz or a gentle lullaby, depending only on the left-hand pattern. Here are eight patterns, written over the chords C, Am, F and G (one bar each, four beats unless noted).</p>
<table>
<tr><th>Pattern</th><th>Over C (one bar)</th><th>Fingers</th><th>Use</th></tr>
<tr><td>1. Whole-note roots</td><td>C3 (whole note)</td><td>5 or 1</td><td>Slow, reverent hymns; beginners; under prayer</td></tr>
<tr><td>2. Octaves</td><td>C2 + C3 together</td><td>5 + 1</td><td>Strong final stanzas, big rooms</td></tr>
<tr><td>3. Root&ndash;fifth</td><td>C3 then G3 (half notes)</td><td>5, 1</td><td>Steady hymns, marches; very clear</td></tr>
<tr><td>4. 1&ndash;5&ndash;8&ndash;5</td><td>C3 G3 C4 G3 (quarters)</td><td>5 2 1 2</td><td>Moving songs; fills the space</td></tr>
<tr><td>5. Broken chord</td><td>C3 E3 G3 C4 (quarters)</td><td>5 3 2 1</td><td>Gentle songs, flowing hymns</td></tr>
<tr><td>6. Alberti</td><td>C3 G3 E3 G3, twice (eighths)</td><td>5 1 3 1</td><td>Light, classical, cheerful</td></tr>
<tr><td>7. Waltz (3/4)</td><td>C3, then E3 G3 C4, E3 G3 C4</td><td>5, then 3 2 1</td><td>Songs in three: bass&ndash;chord&ndash;chord</td></tr>
<tr><td>8. Six-eight rolling</td><td>C3 G3 C4 G3 E3 G3 (eighths)</td><td>5 2 1 2 3 2</td><td>Lullabies, carols, gentle 6/8 songs</td></tr>
</table>
<p>For the other chords, move the same shape: Am uses A2 as the bass (A2 E3 A3 E3 for pattern 4); F uses F2; G uses G2. For the waltz, smooth chord shapes keep the hand still: C: E3 G3 C4; Am: E3 A3 C4; F: F3 A3 C4; G: D3 G3 B3.</p>
<h3>Choosing a pattern</h3>
<ul>
<li><strong>Metre first:</strong> 4/4 songs use patterns 1&ndash;6; 3/4 songs use the waltz or a three-note broken chord (1&ndash;5&ndash;8); 6/8 songs use the rolling pattern.</li>
<li><strong>Tempo:</strong> the faster the song, the simpler the pattern. A fast song with busy eighth notes sounds frantic.</li>
<li><strong>Mood and words:</strong> a prayerful stanza may drop back to whole notes; a triumphant one may use octaves.</li>
<li><strong>Change the pattern at section boundaries</strong> (a new stanza or the chorus), not in the middle of a line.</li>
</ul>
<h3>Where the left hand should live</h3>
<p>Below about C3, notes close together (thirds and seconds) sound <strong>muddy</strong>, because low strings produce strong overtones that clash. So in the low register use only single notes, octaves and fifths; put thirds and full chords higher, from about C3 upward. At the same time, keep the left hand <strong>below the melody</strong>: if the left hand climbs into the range of the right hand, the two hands fight and the melody gets lost. On a 61-key keyboard your lowest note is C2, so roots between C2 and C3 make a full, clean bass.</p>
<div class="tip"><strong>Tip.</strong> When the chord changes, let the <strong>bass note land exactly on the beat</strong>, even if the rest of the pattern is simplified. Singers feel harmony through the bass. A wrong pattern note is hardly noticed; a late bass note is felt by everyone.</div>
<div class="warn"><strong>Watch out.</strong> A common habit is to play the same busy pattern for every song. Ask: does this song need movement, or space? Many beautiful accompaniments use pattern 1 or 3 most of the time and save busier patterns for one stanza.</div>
<div class="why"><strong>Why it works.</strong> A pattern is a small motor program: once learned, your brain runs it automatically, freeing your attention for the melody, the singers and the leader. That is why the patterns must be practised until they need no thought, over every common chord.</div>
<div class="kid"><strong>For young players.</strong> Give the patterns animal names: whole notes are an elephant (slow and strong), root&ndash;fifth is a horse walking, Alberti is a rabbit hopping, and six-eight is a boat rocking on the water.</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing a familiar song while your child tries different left-hand patterns under it. Ask, &ldquo;Which one fits the song best?&rdquo; There is no single right answer, which makes it a lovely conversation.</div>`,
      steps: [
        { say: "The left hand is the engine of accompaniment. Pattern one: whole-note roots. C, A, F, G. Simple and strong.",
          play: 'C3w | A2w | F2w | G2w',
          task: { type: 'sequence', notes: 'C3 A2 F2 G2', hand: 'L', reps: 2 } },
        { say: "Pattern two: octaves. Fingers five and one, low C and the C above it together. Keep the hand firm but loose.",
          kb: { show: ['C2', 'C3'], fingers: { C2: 5, C3: 1 }, hand: 'L', labels: 'letter' },
          task: { type: 'press', notes: ['C2', 'C3'], together: true } },
        { say: "Pattern three: root and fifth as half notes. C then G, A then E, F then C, G then D.",
          play: 'C3h G3h | A2h E3h | F2h C3h | G2h D3h',
          task: { type: 'sequence', notes: 'C3 G3 A2 E3 F2 C3 G2 D3', fingers: '5 1 5 1 5 1 5 1', hand: 'L', reps: 2 } },
        { say: "Pattern four: one, five, eight, five, in quarter notes. Fingers five, two, one, two.",
          play: 'C3q G3q C4q G3q | A2q E3q A3q E3q | F2q C3q F3q C3q | G2q D3q G3q D3q',
          task: { type: 'sequence', notes: 'C3 G3 C4 G3 A2 E3 A3 E3 F2 C3 F3 C3 G2 D3 G3 D3', fingers: '5 2 1 2 5 2 1 2 5 2 1 2 5 2 1 2', hand: 'L', reps: 1 } },
        { say: "Pattern six: Alberti bass. Low, high, middle, high, in eighth notes. Use a little forearm rotation, like turning a door handle.",
          play: 'C3e G3e E3e G3e C3e G3e E3e G3e | A2e E3e C3e E3e A2e E3e C3e E3e | F2e C3e A2e C3e F2e C3e A2e C3e | G2e D3e B2e D3e G2e D3e B2e D3e',
          task: { type: 'sequence', notes: 'C3 G3 E3 G3 C3 G3 E3 G3', fingers: '5 1 3 1 5 1 3 1', hand: 'L', reps: 2 } },
        { say: "Pattern seven: the waltz, for songs in three. Bass, chord, chord. Listen first.",
          task: { type: 'listen', notes: 'C3q [E3G3C4]q [E3G3C4]q | A2q [E3A3C4]q [E3A3C4]q | F2q [F3A3C4]q [F3A3C4]q | G2q [D3G3B3]q [D3G3B3]q' } },
        { say: "Now use the waltz pattern in a real song in three-four time.",
          task: { type: 'song', id: 'glory-waltz', hand: 'L' } },
        { say: "Pattern eight: six-eight rolling. Feel two big beats, each with three eighth notes. Tap the rhythm first.",
          task: { type: 'rhythm', pattern: 'e e e e e e | e e e e e e', bpm: 120, time: '6/8' } },
        { say: "Now play it: C, G, high C, G, E, G. Fingers five, two, one, two, three, two. It rocks like a boat.",
          play: 'C3e G3e C4e G3e E3e G3e | C3e G3e C4e G3e E3e G3e',
          task: { type: 'sequence', notes: 'C3 G3 C4 G3 E3 G3', fingers: '5 2 1 2 3 2', hand: 'L', reps: 3 } },
        { say: "Use it under Silent Night, which is in six-eight. The chords are C for Silent night, holy night; G seven for All is calm; C for all is bright; F and C for the next lines; and G seven to C at the end.",
          task: { type: 'song', id: 'silent-night', hand: 'R' } },
        { say: "Where should the left hand live?",
          task: { type: 'quiz', q: 'Why should you avoid close chords (thirds) far below C3?', options: ['They are too quiet', 'Low notes close together sound muddy', 'The keyboard cannot play them', 'They are always out of tune'], answer: 1, explain: 'Low notes have strong overtones that clash when notes are close. Use single notes, octaves and fifths down low, and chords from about C3 upward.' } },
        { say: "Choosing a pattern.",
          task: { type: 'quiz', q: 'A gentle hymn in three-four time. Which left-hand pattern fits best?', options: ['Alberti in eighth notes', 'Waltz: bass, chord, chord, played softly', 'Octaves on every beat', 'Six-eight rolling'], answer: 1, explain: 'Three-four needs a pattern in three. Bass, chord, chord fits the metre; play it softly for a gentle hymn.' } },
        { say: "Check yourself.",
          task: { type: 'check', items: ['I can play all eight patterns over C, Am, F and G', 'My bass note lands exactly on the beat when chords change', 'I keep close chords above about C3', 'I choose patterns by metre, tempo and mood'] } }
      ],
      practice: ['Daily: each pattern over C–Am–F–G, then over G–Em–C–D, four bars each without stopping.', 'Play the Doxology melody with patterns 1, 3 and 4 in turn; decide which serves congregational singing best.', 'Play Silent Night melody in the right hand with the six-eight rolling pattern in the left (C, G7, C, F, C, F, C, G7, C).', 'Play Glory Waltz with the waltz pattern, keeping the chords soft.'],
      check: ['I can play eight left-hand patterns in time', 'I can move each pattern to any chord in C and G', 'I choose patterns that fit metre, tempo and mood', 'I avoid muddy low chords and keep the left hand below the melody', 'I change patterns only at section boundaries'],
      devotion: { ref: '1 Corinthians 3:11 (KJV)', text: 'For other foundation can no man lay than that is laid, which is Jesus Christ.', thought: 'The left hand lays the foundation that everything else stands on. If the bass is unsteady, the whole song wobbles. Our lives need a foundation too, and Scripture names only one that will hold: Jesus Christ. Build on Him, and the rest of life can be built with confidence.' }
    },
    {
      id: 'L11-5',
      title: 'Right-hand voicings and fills',
      minutes: 40,
      goals: ['Voice chords with the melody always on top', 'Add tasteful fills when the melody rests or holds', 'Use the sus4 to 3 resolution and melody octaves'],
      read: `<h3>Melody on top, always</h3>
<p>When you accompany singers from a chord chart, the right hand usually plays the <strong>melody as the top note</strong> with two chord notes underneath. This supports the singers far better than plain chords, because they hear their tune. The method: find the melody note, then add the nearest notes of the chord <em>below</em> it, within an octave.</p>
<table>
<tr><th>Melody</th><th>Chord</th><th>Right hand (bottom to top)</th></tr>
<tr><td>C5</td><td>C / F / Am</td><td>E4 G4 C5 / F4 A4 C5 / E4 A4 C5</td></tr>
<tr><td>D5</td><td>G / Dm / G7</td><td>G4 B4 D5 / F4 A4 D5 / F4 B4 D5</td></tr>
<tr><td>E5</td><td>C / Am / Em</td><td>G4 C5 E5 / A4 C5 E5 / G4 B4 E5</td></tr>
<tr><td>F5</td><td>F / Dm / G7</td><td>A4 C5 F5 / A4 D5 F5 / G4 B4 F5</td></tr>
<tr><td>G4</td><td>C / G / Em</td><td>C4 E4 G4 / B3 D4 G4 / B3 E4 G4</td></tr>
<tr><td>A4</td><td>F / Am / Dm</td><td>C4 F4 A4 / C4 E4 A4 / D4 F4 A4</td></tr>
<tr><td>B4</td><td>G / G7 / Em</td><td>D4 G4 B4 / D4 F4 B4 / E4 G4 B4</td></tr>
</table>
<p>The left hand plays the root (or one of the patterns from lesson four). For passing melody notes that are not in the chord, play the melody note alone; do not change the chord for every note.</p>
<h3>Fills: filling the spaces</h3>
<p>At the end of a line the melody often holds a long note while the singers breathe. That is where a <strong>fill</strong> belongs: a short melodic idea that keeps the music alive and leads to the next line. Good fills:</p>
<ul>
<li><strong>Pentatonic runs:</strong> use notes 1 2 3 5 6 of the key (C D E G A in C), which fit almost every chord. Example over C: E5 D5 C5 A4 G4.</li>
<li><strong>Neighbour turns:</strong> circle around a chord note: D5 C5 B4 C5, then E5 C5.</li>
<li><strong>Arpeggios:</strong> a broken chord, often higher than the melody (E5 G5 C6).</li>
<li><strong>Echoes:</strong> repeat the last few melody notes an octave higher, softly.</li>
<li><strong>Suspensions:</strong> sus4 to 3 (see below).</li>
</ul>
<p>The rules of a servant fill: play it only <strong>when the melody rests or holds</strong>; keep it <strong>softer</strong> than the singing; <strong>stop before the next line begins</strong>, ideally landing on or leading to the singers&rsquo; first note; and never play a fill while the people are singing words.</p>
<h3>The sus4 to 3 resolution</h3>
<p>A <strong>sus4</strong> chord replaces the third with the fourth: Gsus4 is G C D; Csus4 is C F G. The fourth &ldquo;hangs&rdquo; and wants to fall to the third: Gsus4 (G4 C5 D5) &rarr; G (G4 B4 D5). This little sigh is one of the most useful sounds in church music, especially on the V chord before a cadence: <strong>Gsus4 &rarr; G &rarr; C</strong>. It is ideal under a long note at a line end &mdash; but only if the melody is not on the third (B), which would clash with the C.</p>
<h3>Melody in octaves</h3>
<p>For a strong final stanza, play the melody in <strong>octaves</strong> with the thumb doubling it an octave lower and chord notes between: melody C5 over F becomes C4 F4 A4 C5. This makes the tune ring out for a large congregation. Keep the top finger (5) strongest.</p>
<div class="tip"><strong>Tip.</strong> Before adding fills, ask: <em>is anyone else filling?</em> If a guitarist or another instrument is playing fills, stay out of their way. One fill at a time; silence is also an answer.</div>
<div class="warn"><strong>Watch out.</strong> Two common errors: playing the chord in root position so the melody is buried in the middle, and filling every gap until the music never breathes. Check that the top note is the tune, and that at least half the line ends are left simple.</div>
<div class="why"><strong>Why it works.</strong> Listeners follow the highest voice. When the melody is on top, singers hear their pitch clearly; when fills happen only in gaps, they function like a conversation (call and response) instead of interrupting.</div>
<div class="kid"><strong>For young players.</strong> A fill is like saying &ldquo;Amen!&rdquo; after the pastor finishes a sentence, not in the middle of it. Wait for the gap, then answer.</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing a hymn slowly with your child accompanying. Pause at the end of each line so they can try a fill. Then tell them whether the fill helped you know when to start the next line.</div>`,
      steps: [
        { say: "When you accompany from chords, the right hand plays the melody on top with chord notes below. Here the melody is high C over a C chord: E, G, C.",
          kb: { show: ['E4', 'G4', 'C5'], fingers: { E4: 1, G4: 2, C5: 5 }, hand: 'R', labels: 'letter' },
          task: { type: 'press', notes: ['E4', 'G4', 'C5'], together: true } },
        { say: "Same melody note, high C, over an F chord: F, A, C.",
          kb: { show: ['F4', 'A4', 'C5'], fingers: { F4: 1, A4: 3, C5: 5 }, hand: 'R', labels: 'letter' },
          task: { type: 'press', notes: ['F4', 'A4', 'C5'], together: true } },
        { say: "And over A minor: E, A, C.",
          kb: { show: ['E4', 'A4', 'C5'], fingers: { E4: 1, A4: 3, C5: 5 }, hand: 'R', labels: 'letter' },
          task: { type: 'press', notes: ['E4', 'A4', 'C5'], together: true } },
        { say: "Listen to a descending melody, high C down to middle C, with the melody always on top and a root in the left hand.",
          task: { type: 'listen', notes: '[C3E4G4C5]q [G2D4G4B4]q [F2C4F4A4]q [C3C4E4G4]q [D3A3D4F4]q [A2A3C4E4]q [G2G3B3D4]q [C3E3G3C4]h' } },
        { say: "The golden rule.",
          task: { type: 'quiz', q: 'When accompanying singers from chord symbols, where should the melody be in your right hand?', options: ['In the middle of the chord', 'On top, the highest note you play', 'At the bottom', 'It does not matter'], answer: 1, explain: 'Singers follow the highest voice. Find the melody note first, then add chord notes below it.' } },
        { say: "Sus four to three. G suspended four is G, C, D. The C wants to fall to B. Then resolve to C major.",
          text: 'Gsus4 (G4 C5 D5) → G (G4 B4 D5) → C',
          play: '[G2G4C5D5]h [G2G4B4D5]h [C3G4C5E5]w',
          task: { type: 'progression', chords: 'Gsus4 G C', hand: 'R' } },
        { say: "And C suspended four to C: C, F, G, then C, E, G.",
          task: { type: 'progression', chords: 'Csus4 C', hand: 'R' } },
        { say: "Now fills. Listen: the melody holds a long C, and a pentatonic fill leads to the next line.",
          task: { type: 'listen', notes: 'G4q A4q B4q C5q | C5h E5e D5e C5e A4e | G4w' } },
        { say: "Echo this pentatonic fill: E, D, C, A, G.",
          task: { type: 'echo', notes: 'E5e D5e C5e A4e G4h' } },
        { say: "Echo a neighbour-turn fill.",
          task: { type: 'echo', notes: 'D5e C5e B4e C5e E5q C5q' } },
        { say: "When is a fill right?",
          task: { type: 'quiz', q: 'When should you play a fill?', options: ['Whenever you can, as much as possible', 'Only when the melody rests or holds, stopping before the next line begins', 'While the congregation sings the words', 'Only in the introduction'], answer: 1, explain: 'Fills answer the singers in the gaps, like an Amen after a sentence. They must never cover the words.' } },
        { say: "Now put it together on Jesus Loves Me. Play the melody on top with chord notes below, a simple left hand, and one or two fills at line ends.",
          task: { type: 'song', id: 'jesus-loves-me', hand: 'R' } },
        { say: "Free practice: accompany a hymn or chorus from a chord chart, melody on top, with a sus four to three at a cadence and a fill where the singers breathe.",
          task: { type: 'free', prompt: 'Accompany a song from chords: melody on top, simple left hand, one sus4→3 at a cadence, fills only at line ends.', seconds: 180 } },
        { say: "Check yourself.",
          task: { type: 'check', items: ['The melody was always my top note', 'My fills were soft and stopped before the next line', 'I used sus four to three at a cadence', 'I left at least half the line ends simple'] } }
      ],
      practice: ['Daily: voice the melody of one hymn with chords below it, using the table for each melody note.', 'Learn three fills in C (pentatonic run, neighbour turn, high arpeggio) and transpose them to G.', 'Play Gsus4–G–C, Csus4–C–F and Dsus4–D–G in the right hand until smooth.', 'Play a final stanza with the melody in octaves (thumb doubling the tune) and chord notes between.'],
      check: ['I can voice any melody note with chord notes below it', 'I can play fills that serve the singers', 'I can play sus4 to 3 resolutions on I and V', 'I can play the melody in octaves for strong stanzas', 'I know when not to fill'],
      devotion: { ref: 'Philippians 2:3 (KJV)', text: 'Let nothing be done through strife or vainglory; but in lowliness of mind let each esteem other better than themselves.', thought: 'A fill can be a gift to the singers or a way to show off. The difference is not in the notes but in the heart. Play fills that make others sound better, and you will be living this verse at the keyboard.' }
    },
    {
      id: 'L11-6',
      title: 'Colour chords, slash chords and pedal points',
      minutes: 40,
      goals: ['Build and use sus2, sus4, add9, 6 and maj7 chords', 'Read and play slash chords and create walking bass lines', 'Use pedal points, and check every colour against the melody'],
      read: `<h3>Adding colour without losing the song</h3>
<p>Plain triads are like primary colours: strong and clear. <strong>Colour chords</strong> add one note, or swap one note, to give a softer, richer or more open sound. Used with taste they can make a familiar hymn feel fresh; used carelessly they can make the congregation unsure of the tune.</p>
<table>
<tr><th>Symbol</th><th>Formula</th><th>On C</th><th>Character</th></tr>
<tr><td>Csus2</td><td>1 2 5</td><td>C D G</td><td>Open, airy, unresolved</td></tr>
<tr><td>Csus4</td><td>1 4 5</td><td>C F G</td><td>Hanging, wants to fall to the third</td></tr>
<tr><td>Cadd9</td><td>1 3 5 + 9</td><td>C E G D</td><td>Bright and warm; very common in worship</td></tr>
<tr><td>C6</td><td>1 3 5 6</td><td>C E G A</td><td>Sweet, gentle, a little old-fashioned</td></tr>
<tr><td>Cmaj7</td><td>1 3 5 7</td><td>C E G B</td><td>Soft, dreamy, peaceful</td></tr>
<tr><td>C7</td><td>1 3 5 &flat;7</td><td>C E G B&flat;</td><td>Dominant seventh: wants to move to F</td></tr>
<tr><td>Am7</td><td>1 &flat;3 5 &flat;7</td><td>A C E G</td><td>Mellow, gentle minor</td></tr>
</table>
<p>Play add9 with the D close to E (C4 D4 E4 G4, or C4 E4 G4 D5) for a modern, open sound. Many worship pianists voice Cadd9 with the right hand as G4 C5 D5 E5 over C3 in the left.</p>
<h3>The melody clash test</h3>
<p>Before using any colour, check it against the <strong>melody note</strong>:</p>
<ul>
<li>If the melody is on the root (C), avoid <strong>Cmaj7</strong>: its B lies a half step (or a minor ninth) below the melody and grinds against it.</li>
<li>If the melody is on the third (E), avoid <strong>Csus4</strong>: its F clashes with E. Use sus4 only when the melody is on 1, 4 or 5.</li>
<li><strong>add9</strong> and <strong>sus2</strong> are safest; they fit with the melody on 1, 3 or 5.</li>
</ul>
<h3>Slash chords</h3>
<p>A <strong>slash chord</strong> tells you the chord and, after the slash, the bass note: <strong>C/E</strong> means a C chord with E in the bass (first inversion). <strong>G/B</strong>, <strong>F/A</strong> and <strong>D/F&sharp;</strong> are the same idea. Some slash chords use a bass that is not in the chord at all: <strong>Am/G</strong> (A minor over G, which is really Am7) or <strong>F/G</strong> (an F chord over G, a soft, gospel-style dominant). Play the chord in the right hand and the bass note in the left.</p>
<h3>Walking bass lines</h3>
<p>Slash chords let the bass move by <strong>step</strong>, like a melody, instead of jumping from root to root. The most famous descending line in C:</p>
<table>
<tr><th>Chord</th><td>C</td><td>G/B</td><td>Am</td><td>Am/G</td><td>F</td><td>C/E</td><td>Dm7</td><td>G7</td><td>C</td></tr>
<tr><th>Bass</th><td>C</td><td>B</td><td>A</td><td>G</td><td>F</td><td>E</td><td>D</td><td>G</td><td>C</td></tr>
</table>
<p>It works beautifully under long melody notes, in introductions and in quiet stanzas. An ascending line is also common: C &ndash; C/E &ndash; F &ndash; G &ndash; Am (bass C E F G A).</p>
<h3>Pedal points</h3>
<p>A <strong>pedal point</strong> is one bass note held (or repeated) while the chords above it change. A <strong>tonic pedal</strong> (C in the bass under C &ndash; F/C &ndash; Dm/C &ndash; C) feels peaceful and grounded, perfect under prayer or at the end of a song. A <strong>dominant pedal</strong> (G in the bass under C/G &ndash; G &ndash; F/G &ndash; G7) builds expectation before the tonic. You already know a pedal point from Indian music: the <strong>drone</strong> of Sa (and Pa) that sounds through a whole raga. A soft drone of C and G under a Telugu or Hindi song is a pedal point.</p>
<div class="tip"><strong>Tip.</strong> Colour belongs on <strong>long notes and slow moments</strong>: the last chord of a line, an introduction, a quiet stanza. On quick notes in a lively hymn, colour chords pass too fast to be heard and only blur the harmony.</div>
<div class="warn"><strong>Watch out.</strong> When the congregation sings four-part harmony from the hymnal, your colour chords may clash with their alto and tenor notes. Use colours freely in introductions, interludes and unison stanzas, and play what is printed when the people sing in parts.</div>
<div class="why"><strong>Why it works.</strong> Added notes such as the 9th, 6th and major 7th are gentle dissonances: they add tension without demanding resolution. Our ears hear them as &ldquo;colour&rdquo; on top of a clear basic chord, as long as the root and the melody remain clear.</div>
<div class="kid"><strong>For young players.</strong> Triads are crayons in red, blue and yellow. Colour chords are the special crayons: sky blue, gold and rose. You do not colour a whole picture with gold; you add it where it shines.</div>
<div class="parent"><strong>For parents and helpers.</strong> Ask your child to play a hymn line twice, once with plain chords and once with one colour chord added. Tell them which you liked and why; there is no wrong answer, and talking about taste develops it.</div>`,
      steps: [
        { say: "Colour chords add one note, or swap one note, to a triad. First, C suspended two: C, D, G. Open and airy.",
          task: { type: 'chord', chord: 'Csus2', octave: 4, hand: 'R' } },
        { say: "C suspended four: C, F, G. It hangs, and wants to fall to E.",
          task: { type: 'chord', chord: 'Csus4', octave: 4, hand: 'R' } },
        { say: "C add nine: C, E, G, plus D. Bright and warm.",
          task: { type: 'chord', chord: 'Cadd9', octave: 4, hand: 'R' } },
        { say: "C major seven: C, E, G, B. Soft and peaceful.",
          task: { type: 'chord', chord: 'Cmaj7', octave: 4, hand: 'R' } },
        { say: "C six: C, E, G, A. Sweet and gentle.",
          task: { type: 'chord', chord: 'C6', octave: 4, hand: 'R' } },
        { say: "The clash test.",
          task: { type: 'quiz', q: 'The melody note is C and the chord is C. Which colour chord would clash with the melody?', options: ['Cadd9', 'Csus2', 'Cmaj7', 'C6'], answer: 2, explain: 'Cmaj7 adds B, a half step below the melody C. Add9, sus2 and 6 sit comfortably under a melody on the root.' } },
        { say: "And another.",
          task: { type: 'quiz', q: 'The melody note is E over a C chord. Should you use Csus4?', options: ['Yes, always', 'No; the F in Csus4 clashes with the melody E', 'Only if loud', 'Only in the left hand'], answer: 1, explain: 'Sus4 replaces the third with the fourth. If the melody is on the third, the two clash. Use sus4 when the melody is on 1, 4 or 5.' } },
        { say: "Slash chords. C over E: a C chord with E in the bass. Play it.",
          task: { type: 'chord', chord: 'C/E', octave: 4, hand: 'R' } },
        { say: "Now the famous walking bass line. The bass walks down C, B, A, G, F, E, D, then G to C. Listen first.",
          task: { type: 'listen', notes: '[C3C4E4G4]h [B2B3D4G4]h [A2A3C4E4]h [G2A3C4E4]h [F2A3C4F4]h [E2G3C4E4]h [D3A3C4F4]h [G2G3B3F4]h [C3G3C4E4]w' } },
        { say: "Play it: C, G over B, A minor, A minor over G, F, C over E, D minor seven, G seven, C.",
          text: 'C – G/B – Am – Am/G – F – C/E – Dm7 – G7 – C',
          task: { type: 'progression', chords: 'C G/B Am Am/G F C/E Dm7 G7 C', hand: 'R' } },
        { say: "A tonic pedal point. Hold low C in the left hand while the right hand plays C, F, D minor, C above it. Peaceful, like a drone.",
          play: '[C2C3E4G4]h [C2C4F4A4]h [C2D4F4A4]h [C2C4E4G4]h',
          task: { type: 'progression', chords: 'C F/C Dm/C C', hand: 'R' } },
        { say: "Now play Still Waters, and add one colour chord on a long note and one walking bass line in the left hand. Check every colour against the melody.",
          task: { type: 'song', id: 'still-waters', hand: 'both' } },
        { say: "Check yourself.",
          task: { type: 'check', items: ['I can build sus2, sus4, add9, 6 and maj7 on any root', 'I check colour chords against the melody note', 'I can play the descending walking bass in C', 'I can use a tonic pedal point'] } }
      ],
      practice: ['Daily: build sus2, sus4, add9, 6 and maj7 on C, G, F and D.', 'Play the walking bass progression in C and then in G (G – D/F♯ – Em – Em/D – C – G/B – Am7 – D7 – G).', 'Play a hymn introduction over a tonic pedal (C – F/C – Dm/C – C).', 'Choose one hymn and add exactly three colour chords on long notes; check each against the melody.'],
      check: ['I can build and name colour chords', 'I apply the melody clash test before using a colour', 'I can read and play slash chords', 'I can create walking bass lines with inversions', 'I use pedal points and drones tastefully'],
      devotion: { ref: 'James 1:17 (KJV)', text: 'Every good gift and every perfect gift is from above, and cometh down from the Father of lights, with whom is no variableness, neither shadow of turning.', thought: 'Every beautiful colour in music, every rich chord that makes the heart lift, is a good gift from the Father of lights. Enjoy them and use them gratefully. But remember: the colours change, while He does not. The melody we sing is about the God who never shifts.' }
    },
    {
      id: 'L11-7',
      title: 'Introductions, endings, turnarounds and transitions',
      minutes: 40,
      goals: ['Play several kinds of introductions that prepare singers clearly', 'End songs in six different ways, choosing by mood', 'Use turnarounds and smooth transitions between songs'],
      read: `<h3>Beginnings and endings are leadership moments</h3>
<p>The congregation listens most carefully at the beginning (&ldquo;When do we start? How fast?&rdquo;) and at the end (&ldquo;Is it over?&rdquo;). Skilled church musicians have a small toolbox of introductions, endings and connecting passages, so that every song begins clearly and ends gracefully.</p>
<h3>Introductions</h3>
<ol>
<li><strong>The last line</strong> of the song &mdash; the standard for hymns. It gives the tune, the key and the tempo, and its ending leads naturally back to the beginning.</li>
<li><strong>First line + last line</strong> for a less familiar hymn.</li>
<li><strong>A chord vamp:</strong> two chords repeated over a steady pattern, such as C &ndash; F/C &ndash; C &ndash; F/C, ending on G or G7. Common for choruses and worship songs.</li>
<li><strong>A progression intro:</strong> 1 6m 4 5 (C Am F G) once or twice.</li>
<li><strong>A pad intro:</strong> sustained chords with a fragment of the melody on top, for a reflective song.</li>
</ol>
<p>Whatever you choose, the introduction must end so that people know <strong>exactly when to come in</strong>: usually on the V (or V7) chord, with a clear breath before the first sung note. If the song starts on a pickup, play the pickup note clearly on top as a cue.</p>
<h3>Turnarounds</h3>
<p>A <strong>turnaround</strong> is a short progression at the end of a section that &ldquo;turns&rdquo; the music back to the beginning, keeping the pulse alive between stanzas. The most common in C: <strong>C &ndash; Am &ndash; Dm7 &ndash; G7</strong> (1 6m 2m 5), one or two beats per chord. Others: C &ndash; F &ndash; G (1 4 5), or C &ndash; C/E &ndash; F &ndash; G (a rising bass).</p>
<h3>Six ways to end</h3>
<table>
<tr><th>Ending</th><th>In C</th><th>Mood</th></tr>
<tr><td>Ritardando + held tonic</td><td>&hellip; G7 &ndash; C (held)</td><td>The standard; dignified</td></tr>
<tr><td>Plagal &ldquo;Amen&rdquo;</td><td>F &ndash; C</td><td>Peaceful, prayerful</td></tr>
<tr><td>Minor plagal</td><td>F &ndash; Fm &ndash; C</td><td>Tender, moving; A falls to A&flat; then to G</td></tr>
<tr><td>Repeat the last line (tag)</td><td>sing the last line again</td><td>Emphasis on the final words</td></tr>
<tr><td>Deceptive tag</td><td>G7 &ndash; Am (surprise!) &ndash; F &ndash; G7 &ndash; C</td><td>Builds a final repetition naturally</td></tr>
<tr><td>&flat;VI &ndash; &flat;VII &ndash; I</td><td>A&flat; &ndash; B&flat; &ndash; C</td><td>Triumphant, heroic</td></tr>
</table>
<p>Right-hand voicings: minor plagal C4 F4 A4 &rarr; C4 F4 A&flat;4 &rarr; C4 E4 G4. Heroic ending A&flat;3 C4 E&flat;4 &rarr; B&flat;3 D4 F4 &rarr; C4 E4 G4 (all three move up together by step).</p>
<div class="tip"><strong>Tip.</strong> In the <strong>deceptive tag</strong>, the congregation expects the last chord to be C, but you play A minor under the final melody note. Everyone feels &ldquo;not finished yet&rdquo;, so the leader can naturally repeat the last line, this time ending with G7 to C. Agree on it with the leader first, or watch for their signal.</div>
<h3>Transitions between songs</h3>
<ul>
<li><strong>Same key, similar tempo:</strong> hold the last chord or a pad, and begin the next introduction without a gap.</li>
<li><strong>Same key, different tempo:</strong> hold a pad, then set the new tempo clearly with the left hand before the singers enter.</li>
<li><strong>Different key:</strong> use the next lesson&rsquo;s modulation tools, especially the V7 of the new key.</li>
<li><strong>Silence</strong> can also be a transition, but let it be <em>intentional</em>: hands still, eyes on the leader, then begin with confidence. Accidental silence sounds like a mistake; chosen silence sounds like reverence.</li>
</ul>
<div class="warn"><strong>Watch out.</strong> Two common faults: an introduction in a different tempo from the song (people will follow the introduction!), and an ending so long and decorated that the congregation does not know when to sit down. Keep endings purposeful and clear.</div>
<div class="why"><strong>Why it works.</strong> Cadences are the punctuation of music: V&ndash;I is a full stop, I&ndash;V a comma or question mark, V&ndash;vi a surprising &ldquo;but&hellip;&rdquo;. Introductions and endings use this punctuation to tell listeners where they are in the story.</div>
<div class="kid"><strong>For young players.</strong> An introduction is like opening the door and saying &ldquo;Come in!&rdquo;. An ending is like closing the door gently. Practise opening and closing the door many different ways.</div>
<div class="parent"><strong>For parents and helpers.</strong> At family worship, let your child play an introduction and an ending for every song. Ask: &ldquo;Did we know when to start? Did we know when it ended?&rdquo;</div>`,
      steps: [
        { say: "Beginnings and endings are leadership moments. Listen to a chord-vamp introduction: C and F over C, twice, then G and G seven, so the singers know to come in.",
          task: { type: 'listen', notes: '[C3E4G4C5]h [C3F4A4C5]h | [C3E4G4C5]h [C3F4A4C5]h | [G2D4G4B4]h [G2F4G4B4]h | [C3E4G4C5]w' } },
        { say: "Play the vamp yourself: C, F over C, G seven, C.",
          task: { type: 'progression', chords: 'C F/C G7 C', hand: 'R' } },
        { say: "Why do introductions usually end on the five chord?",
          task: { type: 'quiz', q: 'Why do many introductions end on V or V7?', options: ['Because it is the loudest chord', 'Because V sounds like a question that the singers answer by beginning on home', 'Because it is easiest to play', 'They never do'], answer: 1, explain: 'V creates expectation. The first sung chord, usually I, answers it, so the people feel exactly when to begin.' } },
        { say: "A turnaround: C, A minor, D minor seven, G seven. It turns the music back to the beginning.",
          play: '[C3E4G4C5]h [A2E4A4C5]h | [D3F4A4C5]h [G2F4G4B4]h | [C3E4G4C5]w',
          task: { type: 'progression', chords: 'C Am Dm7 G7 C', hand: 'R' } },
        { say: "Endings. The minor plagal: F, F minor, C. Listen to the A falling to A flat and then to G.",
          text: 'F (C4 F4 A4) → Fm (C4 F4 A♭4) → C (C4 E4 G4)',
          play: '[F2C4F4A4]h [F2C4F4Ab4]h [C3C4E4G4]w',
          task: { type: 'progression', chords: 'F Fm C', hand: 'R' } },
        { say: "The heroic ending: A flat, B flat, C. All three notes move up together.",
          text: 'A♭ (A♭3 C4 E♭4) → B♭ (B♭3 D4 F4) → C (C4 E4 G4)',
          play: '[Ab2Ab3C4Eb4]h [Bb2Bb3D4F4]h [C3C4E4G4]w',
          task: { type: 'progression', chords: 'Ab Bb C', hand: 'R' } },
        { say: "The deceptive tag. Listen: we expect C, but hear A minor. Then the last line repeats and ends properly.",
          task: { type: 'listen', notes: '[G2F4G4B4]h [A2E4A4C5]h | [F2F4A4C5]h [G2F4G4B4]h | [C3E4G4C5]w' } },
        { say: "Play it: G seven, A minor, F, G seven, C.",
          task: { type: 'progression', chords: 'G7 Am F G7 C', hand: 'R' } },
        { say: "Choosing an ending.",
          task: { type: 'quiz', q: 'A tender song at a funeral or communion. Which ending fits best?', options: ['A flat, B flat, C (heroic)', 'F, F minor, C (minor plagal)', 'A loud fast run', 'Stopping suddenly'], answer: 1, explain: 'The minor plagal is soft and moving. Save the heroic ending for triumphant songs.' } },
        { say: "Transitions.",
          task: { type: 'quiz', q: 'Two songs are in the same key but the second is faster. What is a good transition?', options: ['Start the second song at once at the old tempo', 'Hold a soft pad, then set the new tempo clearly with the left hand before the singers enter', 'Stop for a long silence without looking at the leader', 'Play a long solo'], answer: 1, explain: 'A held pad keeps the atmosphere; a clear left-hand pattern then sets the new tempo before anyone sings.' } },
        { say: "Now create your own: an introduction and an ending for the Doxology, in G. Try the last-line introduction, then a vamp introduction. Try a plagal ending and a minor plagal ending.",
          task: { type: 'free', prompt: 'Doxology in G: two different introductions and two different endings. Which suits your church best?', seconds: 180 } },
        { say: "Check yourself.",
          task: { type: 'check', items: ['My introductions were at the singing tempo and ended clearly', 'I can play a turnaround in C', 'I can play at least four kinds of ending', 'I can plan a transition between two songs'] } }
      ],
      practice: ['Daily: play the turnaround C–Am–Dm7–G7 in C, G and F.', 'Learn the six endings in C, then in G (in G the minor plagal is C–Cm–G and the heroic ending is E♭–F–G).', 'For three songs your church sings, write a plan: introduction type, ending type, and transition to the next song.', 'Lead a family worship time with smooth transitions between two songs.'],
      check: ['I can play last-line, vamp and progression introductions', 'My introductions end so people know exactly when to sing', 'I can use turnarounds between stanzas', 'I can play six kinds of ending and choose by mood', 'I can transition between songs with a pad, a tempo change or intentional silence'],
      devotion: { ref: 'Revelation 22:13 (KJV)', text: 'I am Alpha and Omega, the beginning and the end, the first and the last.', thought: 'Every song you play has a beginning and an end, and you are learning to shape both with care. Christ holds the beginning and the end of all things, including your life. You can begin each day and end it in His hands, trusting the One who is the first and the last.' }
    },
    {
      id: 'L11-8',
      title: 'Modulation: changing key with grace',
      minutes: 40,
      goals: ['Modulate directly, through the new key’s V7, through a pivot chord, and by a common tone', 'Choose the right method and target key for the singers', 'Give singers a clear path into the new key'],
      read: `<h3>Why change key?</h3>
<p>To <strong>modulate</strong> is to move from one key (one tonic) to another. In church we modulate to lift the energy of a final stanza, to connect two songs in different keys, or to move a song into a better range for the singers. A good modulation feels like walking up a staircase; a bad one feels like tripping on a step.</p>
<h3>Method 1: direct modulation</h3>
<p>Finish a section in the old key, then simply begin in the new key. It works best at a strong break (after a full cadence and a breath) and is common for raising a last chorus by a whole step. It is dramatic, but singers may not find the new first note unless the melody begins on an obvious note. Use it with confident singers and a clear first chord.</p>
<h3>Method 2: through the new key&rsquo;s V7</h3>
<p>The most reliable method, which you already used in level eight. Before the new key, play its <strong>V7</strong>: the chord built on its fifth note, containing its leading note.</p>
<table>
<tr><th>From C to&hellip;</th><th>Play</th><th>Notes of that chord</th></tr>
<tr><td>D&flat; (half step up)</td><td>A&flat;7</td><td>A&flat; C E&flat; G&flat;</td></tr>
<tr><td>D (whole step up)</td><td>A7 (or Em7 &ndash; A7)</td><td>A C&sharp; E G</td></tr>
<tr><td>E&flat; (minor third up)</td><td>B&flat;7</td><td>B&flat; D F A&flat;</td></tr>
<tr><td>F (fourth up)</td><td>C7</td><td>C E G B&flat;</td></tr>
<tr><td>G (fifth up)</td><td>D7</td><td>D F&sharp; A C</td></tr>
</table>
<p>For a smoother approach, put the <strong>ii</strong> of the new key before its V7: to D, play Em7 &ndash; A7 &ndash; D.</p>
<h3>Method 3: the pivot chord</h3>
<p>Find a chord that belongs to <strong>both</strong> keys and use it as a hinge. C major and G major share C, Em, G and Am. So <strong>Am</strong> is vi in C and ii in G: <strong>C &ndash; Am &ndash; D7 &ndash; G</strong>. To F: Dm is ii in C and vi in F: <strong>C &ndash; Dm &ndash; C7 &ndash; F</strong>. To D: Em is iii in C and ii in D: <strong>C &ndash; Em &ndash; A7 &ndash; D</strong>. The pivot makes the change feel natural, as if the music had been heading there all along.</p>
<h3>Method 4: the common tone</h3>
<p>Hold a single note that belongs to both the old tonic chord and the new chord, and let the harmony shift around it. From C major (C E G), hold <strong>G</strong> and move to <strong>E&flat;</strong> (E&flat; G B&flat;); then confirm the new key with B&flat;7 &ndash; E&flat;. Or hold <strong>C</strong> and move to <strong>A&flat;</strong> (A&flat; C E&flat;), then E&flat;7 &ndash; A&flat;. These shifts sound radiant, like light changing in a room. Keep the held note on top so everyone can hear the thread.</p>
<div class="tip"><strong>Tip.</strong> A favourite worship-team move for going <strong>up a whole step</strong>: the old key&rsquo;s V is the new key&rsquo;s IV. From C to D: end on G (V in C), play A or A7 (V in D), then D. In numbers it feels like 5 &rarr; new 5 &rarr; new 1, and the bass rises G, A, D. It is smooth, strong and easy for singers.</div>
<h3>Choosing the target key</h3>
<ul>
<li><strong>Up a half step or a whole step:</strong> the usual lift for a last stanza or chorus. Check the highest melody note (comfortable up to about D5, E&flat;5 or E5 at most).</li>
<li><strong>Up a fourth</strong> (C to F): warm and natural, because C7 is just the old tonic with an added B&flat;.</li>
<li><strong>Up a minor third</strong> (C to E&flat;): a big, bright lift; check the range carefully.</li>
<li><strong>Between songs:</strong> go to the key of the next song, using V7 or a pivot.</li>
</ul>
<div class="warn"><strong>Watch out.</strong> Modulating too often turns a lift into a gimmick (sometimes called the &ldquo;truck driver&rsquo;s gear change&rdquo;). Once per song is plenty, and many songs need none. And never modulate without telling the band: in rehearsal, agree on where and to which key.</div>
<div class="why"><strong>Why it works.</strong> The V7 chord contains the new key&rsquo;s leading note and a tritone that pulls strongly toward the new tonic. The ear accepts the new key because it has been <em>prepared</em>. Pivot chords and common tones work by keeping something familiar while the rest changes.</div>
<div class="kid"><strong>For young players.</strong> Modulation is like moving to a new house. You can jump straight in (direct), ring the doorbell first (V7), walk through a shared garden (pivot chord), or hold someone&rsquo;s hand the whole way (common tone).</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing a chorus with your child and let them raise the key for the last time through. Did you find your first note easily? Your honest answer helps them choose the best method.</div>`,
      steps: [
        { say: "Modulation means changing key. The most reliable way is through the new key's five-seven chord. From C to D, play A seven: A, C sharp, E, G. Then D.",
          task: { type: 'progression', chords: 'C A7 D', hand: 'R' } },
        { say: "Smoother still, add the two chord of the new key first: C, E minor seven, A seven, D.",
          task: { type: 'progression', chords: 'C Em7 A7 D', hand: 'R' } },
        { say: "From C to F, the five-seven of F is C seven. Just add B flat to your C chord.",
          task: { type: 'progression', chords: 'C C7 F', hand: 'R' } },
        { say: "The pivot chord. A minor belongs to both C and G. In C it is six minor; in G it is two minor. So: C, A minor, D seven, G.",
          task: { type: 'progression', chords: 'C Am D7 G', hand: 'R' } },
        { say: "Which chord is the pivot?",
          task: { type: 'quiz', q: 'To modulate from C to F with a pivot chord, which chord belongs to both keys and works as the hinge?', options: ['E major', 'D minor (ii in C, vi in F)', 'B flat major', 'A major'], answer: 1, explain: 'D minor is ii in C and vi in F. So C – Dm – C7 – F moves naturally into F.' } },
        { say: "Play that pivot modulation: C, D minor, C seven, F.",
          task: { type: 'progression', chords: 'C Dm C7 F', hand: 'R' } },
        { say: "The common tone. Hold G on top. Move from C major to E flat major around it, then confirm with B flat seven and E flat. Listen first.",
          text: 'G stays on top: C (C4 E4 G4) → E♭ (B♭3 E♭4 G4) → B♭7 (A♭3 D4 F4) → E♭ (B♭3 E♭4 G4)',
          play: '[C3C4E4G4]h [Eb3Bb3Eb4G4]h [Bb2Ab3D4F4]h [Eb3Bb3Eb4G4]w',
          task: { type: 'progression', chords: 'C Eb Bb7 Eb', hand: 'R' } },
        { say: "Another common tone: hold C, and move from C major to A flat major. Then E flat seven to A flat.",
          task: { type: 'progression', chords: 'C Ab Eb7 Ab', hand: 'R' } },
        { say: "The worship-team move for up a whole step: the old five becomes the new four. From C: G, then A, then D.",
          play: '[G2B3D4G4]h [A2C#4E4A4]h [D3D4F#4A4]w',
          task: { type: 'progression', chords: 'C G A D', hand: 'R' } },
        { say: "Choosing wisely.",
          task: { type: 'quiz', q: 'A hymn’s highest note is already E5. Should you raise the last stanza a whole step?', options: ['Yes, always raise the last stanza', 'No; it would reach F sharp, too high for most congregations', 'Yes, but play louder', 'Only by a fifth'], answer: 1, explain: 'Most congregations are comfortable up to about D5, with E flat or E as the limit. Raising an E5 melody puts it out of reach.' } },
        { say: "Now plan and play: the Doxology in G, then a final time in A, using E seven. Then try moving from G to C with G seven, the five-seven of C. Listen to how each change feels.",
          task: { type: 'free', prompt: 'Doxology in G, then modulate to A with E7 for a final time. Then try modulating from G to C using G – G7 – C. Which sounds best?', seconds: 180 } },
        { say: "Check yourself.",
          task: { type: 'check', items: ['I can modulate through the new key’s V7', 'I can find and use a pivot chord', 'I can modulate by holding a common tone', 'I check the melody’s range before raising a key'] } }
      ],
      practice: ['Daily: from C, modulate to D♭, D, E♭, F and G using the V7 of each new key.', 'Practise the pivot routes C–Am–D7–G, C–Dm–C7–F and C–Em–A7–D.', 'Practise the common-tone moves C → E♭ (hold G) and C → A♭ (hold C), each confirmed with its V7.', 'In one song this week, plan a single, well-placed modulation and agree it with the leader.'],
      check: ['I can modulate directly, by V7, by pivot chord and by common tone', 'I can name the V7 of any major key', 'I can find a pivot chord shared by two keys', 'I choose target keys with the singers’ range in mind', 'I modulate rarely and with purpose'],
      devotion: { ref: '2 Corinthians 3:18 (KJV)', text: 'But we all, with open face beholding as in a glass the glory of the Lord, are changed into the same image from glory to glory, even as by the Spirit of the Lord.', thought: 'A good modulation lifts a song from one key to a higher one without losing the melody. God’s work in us is like that: He changes us from glory to glory, step by step, while we remain truly ourselves. Change in the Christian life is not chaos; it is a guided ascent.' }
    },
    {
      id: 'L11-9',
      title: 'Transposing on the fly',
      minutes: 35,
      goals: ['Know the diatonic chords of the eight most common keys', 'Choose a key that fits the congregation’s range', 'Transpose chords and melodies by numbers, and use the transpose button wisely'],
      read: `<h3>Why transposing matters</h3>
<p>A song written in one key often needs to be sung in another: the hymnal&rsquo;s key is too high for an early morning service, a soloist needs it lower, the guitarist plays in G, an Indian singer has chosen their own Sa. A church musician who can <strong>transpose on the spot</strong> is free to serve the singers instead of forcing them to fit the page.</p>
<h3>Think in numbers</h3>
<p>The secret is the Nashville numbers you learned in lesson three. A song that goes 1 &ndash; 4 &ndash; 5 &ndash; 1 goes 1 &ndash; 4 &ndash; 5 &ndash; 1 in every key. You only need to know which chord is which number in each key:</p>
<table>
<tr><th>Key</th><th>1</th><th>2m</th><th>3m</th><th>4</th><th>5</th><th>6m</th><th>7&deg;</th></tr>
<tr><td>C</td><td>C</td><td>Dm</td><td>Em</td><td>F</td><td>G</td><td>Am</td><td>B&deg;</td></tr>
<tr><td>G</td><td>G</td><td>Am</td><td>Bm</td><td>C</td><td>D</td><td>Em</td><td>F&sharp;&deg;</td></tr>
<tr><td>D</td><td>D</td><td>Em</td><td>F&sharp;m</td><td>G</td><td>A</td><td>Bm</td><td>C&sharp;&deg;</td></tr>
<tr><td>A</td><td>A</td><td>Bm</td><td>C&sharp;m</td><td>D</td><td>E</td><td>F&sharp;m</td><td>G&sharp;&deg;</td></tr>
<tr><td>E</td><td>E</td><td>F&sharp;m</td><td>G&sharp;m</td><td>A</td><td>B</td><td>C&sharp;m</td><td>D&sharp;&deg;</td></tr>
<tr><td>F</td><td>F</td><td>Gm</td><td>Am</td><td>B&flat;</td><td>C</td><td>Dm</td><td>E&deg;</td></tr>
<tr><td>B&flat;</td><td>B&flat;</td><td>Cm</td><td>Dm</td><td>E&flat;</td><td>F</td><td>Gm</td><td>A&deg;</td></tr>
<tr><td>E&flat;</td><td>E&flat;</td><td>Fm</td><td>Gm</td><td>A&flat;</td><td>B&flat;</td><td>Cm</td><td>D&deg;</td></tr>
</table>
<p>Learn one row at a time, by playing the chords and saying the numbers aloud. Notice the pattern: 1, 4 and 5 are always major; 2, 3 and 6 are always minor; 7 is diminished.</p>
<h3>Choosing a key for the people</h3>
<p>A congregation (men singing an octave lower than women and children) sings most comfortably with the melody between about <strong>B&flat;3 or C4 and D5</strong>. E&flat;5, or E5 at the very most, is the ceiling. To choose a key:</p>
<ol>
<li>Find the <strong>highest</strong> and <strong>lowest</strong> notes of the melody.</li>
<li>Move the whole song until the highest note is around C5 to D5 and the lowest is not below about A3.</li>
<li>Example: a song in F reaches F5. Moving it down a minor third to <strong>D</strong> puts the top note on D5. Good.</li>
</ol>
<h3>Transposing a melody</h3>
<p>Either think in numbers (the Doxology is 1 1 7 6 5 1 2 3 in every key: in D it is D D C&sharp; B A D E F&sharp;), or shift every note by the same interval. Always check the new key signature: in D, every F and C becomes sharp.</p>
<h3>The transpose button</h3>
<p>Most keyboards have a <strong>Transpose</strong> function: you press the same keys, but the sound comes out higher or lower. Set it to +2 and when you play C major, D major sounds. It can be a rescue: a soloist asks for a different key five minutes before the service, and you have no time to prepare. But it has real dangers:</p>
<ul>
<li><strong>You forget it is on.</strong> The next song starts in the wrong key in front of everyone. Always check the display reads 0 before every song.</li>
<li><strong>Your eyes and ears disagree.</strong> You see C but hear D, which confuses your ear training and any sense of pitch you are developing.</li>
<li><strong>The band is confused.</strong> If you call out &ldquo;C&rdquo; while sounding D, the guitarist plays the wrong chords.</li>
<li><strong>It stops you learning keys.</strong> Players who depend on it never become free in E&flat; or A.</li>
</ul>
<p>Use it as a <strong>crutch while healing</strong>, not as legs. Over time, learn to play in every key with your own hands.</p>
<div class="tip"><strong>Tip.</strong> Indian keyboard and harmonium players often name keys by their keys&rsquo; colours: safed 1 (C), kali 1 (C&sharp;), safed 2 (D), kali 2 (D&sharp;/E&flat;), safed 3 (E), safed 4 (F), kali 3 (F&sharp;), safed 5 (G), kali 4 (G&sharp;/A&flat;), safed 6 (A), kali 5 (A&sharp;/B&flat;), safed 7 (B). When a singer says &ldquo;my scale is kali 2&rdquo;, they mean Sa is E&flat;. The Transposer in this app shows both systems.</div>
<div class="warn"><strong>Watch out.</strong> Transposing chords but forgetting to transpose the bass line (or vice versa) creates painful clashes. Think of the song as numbers from top to bottom: melody, chords and bass all move together.</div>
<div class="why"><strong>Why it works.</strong> Numbers describe relationships, and relationships are what your ear actually hears. Once a song lives in your memory as numbers, changing key is only changing the starting point, not relearning the song.</div>
<div class="kid"><strong>For young players.</strong> A song is like a family photo. You can stand the family on the first step or the third step of the stairs: everyone moves up together, and they still look like the same family!</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing a song in a comfortable key for you and let your child find which key you are in, then accompany you there. It is wonderful practice, and fun.</div>`,
      steps: [
        { say: "Transposing means playing a song in a different key. The secret is numbers. One, six minor, four, five in C is C, A minor, F, G.",
          task: { type: 'progression', chords: 'C Am F G', hand: 'R' } },
        { say: "The same numbers in G: G, E minor, C, D.",
          task: { type: 'progression', chords: 'G Em C D', hand: 'R' } },
        { say: "In D: D, B minor, G, A.",
          task: { type: 'progression', chords: 'D Bm G A', hand: 'R' } },
        { say: "In B flat: B flat, G minor, E flat, F.",
          task: { type: 'progression', chords: 'Bb Gm Eb F', hand: 'R' } },
        { say: "Numbers quiz.",
          task: { type: 'quiz', q: 'In the key of E flat, what is the 4 chord?', options: ['A flat', 'B flat', 'F minor', 'E flat'], answer: 0, explain: 'Count up the E flat major scale: E flat 1, F 2, G 3, A flat 4. The 4 chord is A flat major.' } },
        { say: "And another.",
          task: { type: 'quiz', q: 'In the key of A, what is the 6m chord?', options: ['D major', 'F sharp minor', 'E major', 'C sharp minor'], answer: 1, explain: 'A 1, B 2, C sharp 3, D 4, E 5, F sharp 6. The 6m chord is F sharp minor.' } },
        { say: "Now transpose a melody. The Doxology is one, one, seven, six, five, one, two, three. In D, that is D, D, C sharp, B, A, D, E, F sharp.",
          text: '1 1 7 6 5 1 2 3 in D: D4 D4 C♯4 B3 A3 D4 E4 F♯4',
          task: { type: 'sequence', notes: 'D4 D4 C#4 B3 A3 D4 E4 F#4', hand: 'R', reps: 2 } },
        { say: "Choosing a key for the people.",
          task: { type: 'quiz', q: 'A song in F reaches a high F5, too high for your congregation. Which key would put the top note on D5?', options: ['G', 'E flat', 'D', 'A'], answer: 2, explain: 'F down to D is a minor third. Moving the whole song down a minor third, into D major, puts the top note on D5.' } },
        { say: "The transpose button.",
          task: { type: 'quiz', q: 'What is the biggest everyday danger of the keyboard’s transpose button?', options: ['It breaks the keyboard', 'Forgetting it is on, so the next song starts in the wrong key', 'It makes the sound quieter', 'It only works on organ voices'], answer: 1, explain: 'Always check the display shows zero before each song. Also remember the band hears what sounds, not what you see.' } },
        { say: "Build the habit now.",
          task: { type: 'check', items: ['I found the transpose function on my keyboard', 'I set it to plus two, played C major, and heard D major', 'I set it back to zero', 'I will check transpose is zero before every song'] } },
        { say: "Now play a hymn you know in its usual key, then a whole step lower, using numbers. Chords first, then melody.",
          task: { type: 'free', prompt: 'Play a familiar hymn in its key, then a whole step lower, then a whole step higher, thinking in numbers.', seconds: 180 } }
      ],
      practice: ['Learn one row of the key table each day: play 1 2m 3m 4 5 6m in that key, saying the numbers.', 'Play 1–6m–4–5 and 1–4–5–1 in all eight keys of the table.', 'Play the Doxology melody in C, G, D, F and B♭ from its numbers.', 'For three hymns, find the highest note and decide whether the key suits your congregation.'],
      check: ['I know the diatonic chords of C, G, D, A, E, F, B♭ and E♭', 'I can play a progression in any of those keys from its numbers', 'I can transpose a melody by numbers', 'I can choose a key that fits a congregation’s range', 'I use the transpose button only wisely and always reset it'],
      devotion: { ref: '1 Corinthians 9:22 (KJV)', text: 'To the weak became I as weak, that I might gain the weak: I am made all things to all men, that I might by all means save some.', thought: 'Paul adapted himself so that the gospel could reach people where they were, without changing the gospel. Transposing is a small picture of that: the song stays the same, but you move it to where the people can sing it. Serving others often means changing ourselves, never the truth.' }
    },
    {
      id: 'L11-10',
      title: 'Playing with singers and a band',
      minutes: 40,
      goals: ['Follow a worship leader through cues, eye contact and an arrangement map', 'Leave space: avoid doubling the bass and choose a register that fits the band', 'Use the keyboard’s rhythm and accompaniment styles tastefully when there is no band'],
      read: `<h3>One body, many members</h3>
<p>Playing alone, you are the whole orchestra. Playing in a team, you are one member of a body. The skills change: <strong>listening</strong> becomes as important as playing, <strong>space</strong> becomes as important as notes, and your eyes must be on the leader as much as on the keys.</p>
<h3>Follow the leader</h3>
<ul>
<li><strong>Know the map.</strong> Before the service, write the arrangement: for example Intro &ndash; V1 &ndash; Chorus &ndash; V2 &ndash; Chorus &ndash; Bridge &ndash; Chorus &ndash; Tag &ndash; End. Mark the key, any modulation, and the ending.</li>
<li><strong>Know the music well enough to look up.</strong> Use a number chart (1 4 5 6m), or memorize, so your eyes are free to watch the leader.</li>
<li><strong>Learn the signals.</strong> Teams agree on their own, for example: a finger circling = repeat this section; a closed fist = this is the last time, then end; a hand pointing up = go up a key or build; a palm pressing down = softer or drop out; fingers held up = which verse or section. Conventions differ, so agree on them in rehearsal.</li>
<li><strong>When you miss a cue</strong>, keep playing the current section steadily and simply; the leader will guide you back. Never stop dead.</li>
</ul>
<h3>Leave space</h3>
<table>
<tr><th>Instrument</th><th>Usual role</th><th>Keyboard should&hellip;</th></tr>
<tr><td>Bass guitar</td><td>Low register, roots and groove</td><td>Not double the bass: keep the left hand lighter, higher, or out</td></tr>
<tr><td>Acoustic guitar</td><td>Middle register, strummed rhythm</td><td>Play sustained chords or higher voicings, not the same busy rhythm</td></tr>
<tr><td>Electric guitar / lead instrument</td><td>Fills and melodies, mid-high</td><td>Take turns with fills; never both at once</td></tr>
<tr><td>Drums / tabla / dholak</td><td>Time and groove</td><td>Lock rhythm with them; do not fight their pattern</td></tr>
<tr><td>Singers</td><td>The melody and the words</td><td>Keep fills out of their range and out of the words</td></tr>
</table>
<p>Two instruments in the same register blur each other. If there is a bass player, your left hand might play only gentle chords around C3&ndash;C4, or nothing at all. If the guitar strums busily, play long chords or a pad. In a small team with no bass, your left hand becomes the bass again.</p>
<div class="tip"><strong>Tip.</strong> Record a rehearsal and listen only to the keyboard. Then ask: <em>which of my notes could disappear without anyone missing them?</em> Remove them. Experienced players are famous more for what they leave out than for what they put in.</div>
<h3>Dynamics as a team</h3>
<p>A band builds and falls together. When the leader brings a chorus down to a whisper, drop out or play a soft pad; when the song builds, add octaves and rhythm gradually. Watch the drummer too: they often signal a build with a fill.</p>
<h3>Keyboard rhythm and accompaniment styles</h3>
<p>Many keyboards have <strong>styles</strong> (also called rhythms or auto-accompaniment): a built-in drummer and band that follow the chords your left hand plays. When there is no band, they can help, especially for upbeat choruses and, on keyboards sold in India, for Indian styles such as keherwa or dadra. Use them tastefully:</p>
<ul>
<li>Choose a <strong>simple</strong> style that matches the metre (an 8-beat or slow rock for 4/4, a 6/8 ballad for 6/8, a waltz for 3/4).</li>
<li>Use <strong>fingered</strong> chord mode (play full chords with the left hand below the split point), not single-finger modes, so you can play minor and seventh chords correctly.</li>
<li>Set the <strong>tempo</strong> before you start and use <strong>Sync Start</strong>, the Intro and Ending buttons, and Main A/B for verse and chorus.</li>
<li>Keep the style <strong>quiet</strong>: drums and bass well under the piano and the singers.</li>
</ul>
<p>But know their limits: a style cannot follow the singers&rsquo; breathing, cannot slow at a fermata and cannot feel the Spirit move in a room. Most hymns are better without them, and real tabla, dholak or drums are better than any machine.</p>
<div class="warn"><strong>Watch out.</strong> Never test sounds, styles or fills while someone is speaking, praying or doing a sound check for another instrument. Sound-check etiquette: play only when asked, play what you will really play, and then stay silent.</div>
<div class="why"><strong>Why it works.</strong> The ear separates instruments by register, rhythm and tone colour. When each instrument has its own space, the whole band sounds clear and big; when all play everything, the sound turns to mush and the congregation loses the melody.</div>
<div class="kid"><strong>For young players.</strong> A band is like a football team: if everyone runs after the ball, nobody guards the goal. Know your position and play it well.</div>
<div class="parent"><strong>For parents and helpers.</strong> Encourage your child to join a youth band or play alongside another musician at church, even simply. Team playing teaches humility and listening as much as music.</div>`,
      steps: [
        { say: "Playing in a team changes everything: listening becomes as important as playing. First, a common situation.",
          task: { type: 'quiz', q: 'There is a bass guitarist in the band. What should your left hand do?', options: ['Play the same bass line louder', 'Play lighter and higher, or drop out, so you do not double the bass', 'Play a different bass line', 'Play octaves in the lowest register'], answer: 1, explain: 'Two bass lines clash, and the same bass line doubled turns to mud. Leave the low register to the bass player.' } },
        { say: "Another one.",
          task: { type: 'quiz', q: 'The acoustic guitar is strumming a busy rhythm. What can the keyboard do?', options: ['Play the same busy rhythm', 'Play sustained chords, a pad, or higher voicings that leave space', 'Play as loudly as possible', 'Stop listening to the guitar'], answer: 1, explain: 'Complement, do not copy. Long chords or higher voicings sit beautifully over a strummed guitar.' } },
        { say: "Cues.",
          task: { type: 'quiz', q: 'The leader gives a signal you did not expect, and you are not sure what it means. What do you do?', options: ['Stop playing until you understand', 'Keep playing the current section steadily and simply, watch, and follow the leader’s lead', 'Play something dramatic', 'Leave the stage'], answer: 1, explain: 'Never stop dead. Keep a steady, simple foundation and watch; the leader will guide you. Talk about the signal after the service.' } },
        { say: "Lock in with a drummer's pulse. Tap with the metronome as if it were the drummer's hi-hat.",
          task: { type: 'metronome', bpm: 76, time: '4/4', bars: 8 } },
        { say: "Now explore your keyboard's styles. Choose a simple eight-beat or slow rock style, set fingered chord mode, a moderate tempo, and the style volume low.",
          task: { type: 'check', items: ['I found the Style or Rhythm button', 'I chose a simple style that matches four-four time', 'I set fingered chord mode and a moderate tempo', 'I set the style volume lower than my piano'] } },
        { say: "Play C, A minor, F, G with the style, chords in the left hand below the split point, and a simple melody or chord notes in the right hand. Use Sync Start, the Intro button, and the Ending button.",
          task: { type: 'free', prompt: 'Play a song or the progression C–Am–F–G with a quiet keyboard style: Intro, two times through, Ending.', seconds: 150 } },
        { say: "When are styles a poor choice?",
          task: { type: 'quiz', q: 'When is the keyboard’s automatic style usually a poor choice?', options: ['Practising alone', 'A traditional hymn sung by the congregation, with breaths and fermatas', 'An upbeat chorus with no band', 'Learning a new rhythm'], answer: 1, explain: 'A style cannot breathe with the singers or hold a fermata. Most hymns are better accompanied by your own hands.' } },
        { say: "Indian rhythms with the taal machine. Listen to keherwa and tap the first beat, sam, each time it comes around.",
          task: { type: 'taal', name: 'keherwa', bpm: 90 } },
        { say: "Now a Punjabi song in the chaal rhythm. Play the melody while the taal machine plays chaal, keeping your chords simple and your left hand light.",
          task: { type: 'song', id: 'yahowah-mera-ayali', hand: 'R' } },
        { say: "Accompanying a singer. Ask a family member to sing a hymn while you follow them: watch their breath, play softly under the words, and fill only when they rest.",
          task: { type: 'free', prompt: 'Accompany a singer: follow their tempo and breaths, melody support under the words, small fills only in the gaps.', seconds: 180 } },
        { say: "Your team habits.",
          task: { type: 'check', items: ['I write an arrangement map before playing with a team', 'I agree on signals, key changes and endings in rehearsal', 'I keep silent while others speak, pray or sound-check', 'I listen more than I play'] } }
      ],
      practice: ['For two songs your church sings, write an arrangement map with key, sections, modulation and ending.', 'Play along with a recording of a worship band, choosing a register and pattern that does not double the bass or the guitar.', 'Practise one song with a quiet keyboard style, using Intro, Main A/B, Fill and Ending.', 'Accompany a singer (family or friend) three times this week, following their breathing.'],
      check: ['I watch the leader and follow agreed signals', 'I can write and use an arrangement map', 'I avoid doubling the bass and leave space for other instruments', 'I can use keyboard styles tastefully and know their limits', 'I practise good rehearsal and sound-check etiquette'],
      devotion: { ref: '2 Chronicles 5:13 (KJV)', text: 'It came even to pass, as the trumpeters and singers were as one, to make one sound to be heard in praising and thanking the LORD;', thought: 'When the temple musicians played “as one”, the glory of the Lord filled the house. Unity in a band is not everyone playing everything; it is each person serving the one sound. When you leave space for others, you help make that one sound of praise.' }
    }
  ]
});
