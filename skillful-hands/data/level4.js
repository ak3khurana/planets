(window.SH = window.SH || { levels: [], songs: [] }).levels.push({
  level: 4,
  title: 'Reading music',
  subtitle: 'Staff, clefs, landmarks, intervals and signs',
  verse: { ref: 'Habakkuk 2:2 (KJV)', text: 'And the LORD answered me, and said, Write the vision, and make it plain upon tables, that he may run that readeth it.' },
  intro: `<p>Until now you have learned melodies by ear, by finger numbers and by letter names. In this level you learn to <strong>read music</strong>: the written language in which nearly every hymnal in the world is printed. A hymnal in English, Hindi, Telugu, Kannada or Punjabi has different words, but the notes on the staff mean exactly the same thing in every country. Learn to read once, and every hymn ever written is open to you.</p>
<p>We will <em>not</em> learn the slow way, naming every note letter by letter like spelling out c-a-t. We use the method of the best readers: a handful of <strong>landmark notes</strong> you know instantly, plus <strong>intervals</strong>, seeing the distance from one note to the next and moving your fingers that distance without needing to name anything. This landmark-and-interval approach is how fluent sight-readers actually think.</p>
<p>By the end of this level you will read the treble and bass staves, understand how a hymnal page is laid out, find notes above and below the staff, use a six-step sight-reading routine, and understand the signs printed in hymns: dynamics, slurs, ties, fermatas and repeats.</p>
<p>Reading grows like a plant: a little water every day. <strong>Five minutes a day</strong> in the Note-reading trainer will do far more than one hour once a week.</p>`,
  lessons: [
    {
      id: 'L4-1',
      title: 'The staff: lines, spaces, up and down',
      minutes: 15,
      goals: ['Count the five lines and four spaces from the bottom', 'Tell a line note from a space note at a glance', 'Know that higher on the staff means further right on the keyboard', 'Recognise steps, skips and repeats on the staff'],
      read: `<h3>Five lines, four spaces</h3>
<p>Music is written on a <strong>staff</strong> (British books say <em>stave</em>): five straight, evenly spaced lines with four spaces between them. We <strong>always count from the bottom</strong>. The lowest line is line 1 and the top line is line 5; the lowest space is space 1 and the highest is space 4. Why from the bottom? Because the staff is a picture of pitch, and low sounds live at the bottom of the picture.</p>
<h3>Up on the page = up in sound = right on the keyboard</h3>
<p>The staff works like a graph. Time runs from left to right, just like reading words. Pitch runs from bottom to top: the higher a note sits, the higher it sounds, and on the keyboard higher always means <strong>further to the right</strong>. Lower on the staff means further to the left. So before you know a single note name you can already read the <em>shape</em> of a melody: does it climb, fall, or stay on the same note?</p>
<h4>Line notes and space notes</h4>
<p>A <strong>line note</strong> has a line running straight through its middle, like a bead threaded on a string. A <strong>space note</strong> sits in the gap between two lines; it touches the line above and the line below, but no line cuts through it. That small difference decides which key you play, so train your eye to check it every time.</p>
<h4>Every line and every space is the next letter</h4>
<p>Going up the staff, line, space, line, space, each position is the <strong>next letter</strong> of the musical alphabet (A B C D E F G, then A again), which means the next <strong>white key</strong> to the right. Black keys are shown later with sharp and flat signs. This gives three simple movements:</p>
<table>
<tr><th>On the staff</th><th>On the keyboard</th><th>Name</th></tr>
<tr><td>Line to the very next space, or space to the very next line</td><td>The next-door white key</td><td><strong>Step</strong></td></tr>
<tr><td>Line to the next line, or space to the next space</td><td>Skip over one white key</td><td><strong>Skip</strong></td></tr>
<tr><td>Same line or same space again</td><td>The same key again</td><td><strong>Repeat</strong></td></tr>
</table>
<div class="kid"><strong>For young players.</strong> You carry a staff with you everywhere! Hold your left hand sideways in front of you with the fingers spread and the little finger at the bottom. Your five fingers are the five lines (little finger = line 1, thumb = line 5) and the four gaps between your fingers are the four spaces. Ask someone to touch a finger or a gap, and call out "line 3!" or "space 2!" as fast as you can.</div>
<div class="warn"><strong>Watch out.</strong> Two mistakes are very common. First, counting from the top. Always start from the bottom line, every time, until it is automatic. Second, guessing line or space when the note is small or printed close to a line. Look at the very centre of the note head: if a line passes through it, it is a line note. If you are unsure, follow the line with your eye from the left edge of the staff.</div>
<div class="tip"><strong>Tip.</strong> Stems give you a free clue. Notes in the lower half of the staff have stems going <em>up</em> on the right side of the note head; notes on or above the middle line usually have stems going <em>down</em> on the left side. So a quick glance at stem direction tells you which half of the staff you are in. (In hymnals, where two voices share a staff, this rule changes; you will learn why in lesson 4.)</div>
<h4>Bars and barlines, a reminder</h4>
<p>The thin vertical lines across the staff are <strong>barlines</strong>. They divide the music into <strong>bars</strong> (also called measures), each holding the number of beats the time signature promises. A thin-thick <strong>double barline</strong> marks the very end.</p>
<div class="why"><strong>Why it works.</strong> Your brain reads words by their shape, not letter by letter; that is why you can read quickly. Music reading works the same way. Beginners who first learn to see <em>direction</em> (up, down, same) and <em>distance</em> (step or skip) learn to read faster than those who only memorise names, because they are training the visual pattern recognition that fluent readers use.</div>
<div class="parent"><strong>For parents and helpers.</strong> Draw a large staff on paper (five lines, a finger-width apart) and use a coin as the note. Place it on a line or in a space and let your child say "line 2" or "space 3", then move it a step or a skip and let them say which. Two minutes at the dinner table is enough.</div>
<h4>Self-test</h4>
<ol><li>How many lines and spaces does a staff have, and where do you start counting?</li><li>A note moves from line 2 to space 2. Is that a step or a skip? Which way on the keyboard?</li><li>A note moves from space 1 to space 2. Step or skip?</li></ol>`,
      steps: [
        { say: "Welcome to level four! Today you begin to read music. Music is written on a staff: five lines and four spaces. Once you can read it, every hymnal in the world opens up to you, in any language." },
        { say: "We always count the lines from the bottom, just like climbing a ladder. Line one is at the bottom, line five is at the top.",
          task: { type: 'quiz', q: 'How many lines does a staff have?', options: ['Four', 'Five', 'Six', 'Eleven'], answer: 1, explain: 'Five lines, with four spaces between them. We count both lines and spaces from the bottom up.' } },
        { say: "Quick check. Which line is line one?",
          task: { type: 'quiz', q: 'Which line of the staff is line 1?', options: ['The top line', 'The middle line', 'The bottom line'], answer: 2, explain: 'Line 1 is the bottom line, because low sounds are written low on the staff.' } },
        { say: "Listen. I will play five notes climbing up. On the staff they climb like a ladder: line, space, line, space, line. Higher on the page always means higher in sound, which means further to the right on the keyboard.",
          kb: { show: ['E4', 'F4', 'G4', 'A4', 'B4'], labels: 'letter' },
          task: { type: 'listen', notes: 'E4q F4q G4q A4q B4h' } },
        { say: "Now your ears. I play two notes. Tell me whether the second one is higher or lower. Picture it: a higher note sits higher on the staff.",
          task: { type: 'ear', mode: 'highlow', count: 6 } },
        { say: "Look at a note carefully. If a line runs straight through its middle, like a bead on a string, it is a line note. If it sits in the gap and no line cuts it, it is a space note.",
          task: { type: 'quiz', q: 'A note has a line running right through its middle. What kind of note is it?', options: ['A line note', 'A space note', 'A rest'], answer: 0, explain: 'A line through the middle means a line note. A space note sits between two lines and only touches them.' } },
        { say: "Every next position on the staff is the next white key. Line to the very next space is a step.",
          task: { type: 'quiz', q: 'A note moves from line 2 up to the space just above it. On the keyboard this is…', options: ['A step up to the next white key', 'A skip up', 'A step down', 'The same key again'], answer: 0, explain: 'Line to the very next space is a step: the next-door white key, to the right because it goes up.' } },
        { say: "And line to the next line is a skip: one white key is jumped over.",
          task: { type: 'quiz', q: 'A note moves from line 2 up to line 3. What is it?', options: ['A step', 'A skip, jumping over one white key', 'A repeat', 'A jump of eight keys'], answer: 1, explain: 'Line to line (or space to space) is a skip. The space between them is the key you skip over.' } },
        { say: "Let your ears tell steps from skips. A step sounds like walking, a skip sounds like a little hop.",
          task: { type: 'ear', mode: 'stepskip', count: 6 } },
        { say: "Play it back: up, up, down, down. Picture the notes stepping on the staff as you play.",
          kb: { show: ['C4', 'D4', 'E4'], fingers: { C4: 1, D4: 2, E4: 3 }, hand: 'R', labels: 'letter' },
          task: { type: 'echo', notes: 'C4q D4q E4q D4q C4h' } },
        { say: "Last, make a staff with your hand. Hold your left hand sideways, fingers spread, little finger at the bottom. Your fingers are the five lines and the gaps are the four spaces. Tick each item when you can do it.",
          task: { type: 'check', items: ['I can show the five lines and four spaces on my left hand', 'I always count lines and spaces from the bottom', 'I can tell a line note from a space note', 'I know that higher on the staff means further right on the keyboard'] } }
      ],
      practice: ['Daily for 5 days: two minutes of "hand staff" (point to a finger or gap and name it as fast as you can).', 'Draw a staff on paper and write ten notes, half on lines and half in spaces; say "line" or "space" for each one.', 'Open any song in the Studio, switch on the staff view, and just say "up", "down" or "same" for each note while you listen.'],
      check: ['I can name lines 1–5 and spaces 1–4 from the bottom', 'I can tell line notes from space notes without guessing', 'I can say whether a melody goes up, down or stays the same just by looking', 'I can tell a step from a skip on the staff and on the keyboard'],
      devotion: { ref: 'Genesis 28:12 (KJV)', text: 'And he dreamed, and behold a ladder set up on the earth, and the top of it reached to heaven: and behold the angels of God ascending and descending on it.', thought: 'Jacob saw a ladder joining earth and heaven. Every staff is a little ladder of sound, with notes climbing and coming down. Jesus told Nathanael that He Himself is the way heaven and earth meet (John 1:51). As you read the ladder of music, let your praise climb up to Him.' }
    },
    {
      id: 'L4-2',
      title: 'The treble clef and its landmark notes',
      minutes: 20,
      goals: ['Explain what the treble (G) clef tells you', 'Find four landmarks instantly: middle C, treble G, treble C and top-line F', 'Read any note on the treble staff by stepping or skipping from a landmark'],
      read: `<h3>A clef is a key</h3>
<p>The five lines on their own do not tell you which notes they are. The sign at the start of the staff, the <strong>clef</strong> (from the French word for "key"), unlocks them. The <strong>treble clef</strong> grew, over hundreds of years, out of a fancy handwritten letter G. Its inner curl wraps around <strong>line 2</strong> and says: "this line is G", the G just above middle C. That is why the treble clef is also called the <strong>G clef</strong>. Once one line is fixed, every other line and space follows in alphabet order.</p>
<p>The treble staff is usually played by the <strong>right hand</strong> and holds the higher sounds: the melody of most hymns, and the soprano and alto voices.</p>
<h3>Four landmarks</h3>
<table>
<tr><th>Landmark</th><th>Where on the staff</th><th>Where on the keyboard</th></tr>
<tr><td><strong>Middle C</strong></td><td>On its own short line (a ledger line) just <em>below</em> the staff</td><td>The C in the middle of your keyboard; right-hand thumb in C position</td></tr>
<tr><td><strong>Treble G</strong></td><td>Line 2, the line the clef curls around</td><td>Five white keys above middle C; right-hand finger 5 in C position</td></tr>
<tr><td><strong>Treble C</strong></td><td>Space 3, the middle space</td><td>One octave above middle C</td></tr>
<tr><td><strong>Top-line F</strong></td><td>Line 5, the top line</td><td>The F above treble C</td></tr>
</table>
<p>From these four lighthouses you can reach every note by a step or a skip. One step above treble G is <span class="key">A</span> (space 2). One skip below treble G is <span class="key">E</span> (line 1). One step below treble C is <span class="key">B</span> (line 3), one step above is <span class="key">D</span> (line 4). Directly below line 1, sitting under the staff, is <span class="key">D</span>, the D just above middle C; directly above line 5, sitting on top of the staff, is <span class="key">G</span>.</p>
<h4>The sayings, and why we only use them as a check</h4>
<p>Many people learn the lines (E G B D F) as <em>"Every Good Believer Delights Faithfully"</em> and the four spaces as the word <strong>FACE</strong>, as in "Seek his face evermore" (Psalm 105:4). These are fine for <em>checking</em> an answer, but if you recite a sentence every time you see a note, you will read like someone spelling out every word. Use landmarks and distances first; use the sayings only to double-check.</p>
<div class="tip"><strong>Tip.</strong> Look at where the three Cs sit: middle C on a ledger line below, treble C in a space (space 3), high C on a line again (two ledger lines above). That is a rule hidden inside every staff: a note and the same note one octave higher are <strong>always one on a line and one in a space</strong>. Treble G is on a line, so the G an octave higher sits in a space, on top of the staff. Knowing this, you can never be fooled by octaves.</div>
<div class="warn"><strong>Watch out.</strong> Students often confuse treble G (line 2) with the space just above it, or play middle C when they see the D that hangs just below the staff. Middle C has a little line through it; the D just below the staff has <em>no</em> line through it, it simply hangs under line 1. Check for the ledger line.</div>
<div class="kid"><strong>For young players.</strong> Play "Lighthouse". The four landmarks are lighthouses on a dark sea. When the app shows a landmark, shout its name and press it in under two seconds: that is a ship safely home! Try to get ten ships home in a row.</div>
<div class="why"><strong>Why it works.</strong> Fluent readers do not calculate familiar notes; they recognise them instantly, the way you recognise a friend's face. Psychologists call this <em>chunking</em>. By making just four notes instant first, and then reaching others by a single step or skip, you build a small, strong network of instant knowledge that grows outward, instead of a long chain of slow calculations.</div>
<div class="parent"><strong>For parents and helpers.</strong> Make four cards, one for each landmark, with the note on the staff on one side and the key name on the back. Show a card; your child points to the key on the keyboard. When all four are instant, add the neighbours (A, E, B, D).</div>
<h4>Self-test</h4>
<ol><li>Which line does the treble clef curl around, and what note is it?</li><li>Which landmark sits in the middle space?</li><li>What note is one step above treble G? One skip below it?</li></ol>`,
      steps: [
        { say: "Today you meet the treble clef and four landmark notes. Here they are: middle C, treble G, treble C, and top line F. Like lighthouses, they help you find every other note quickly.",
          kb: { show: ['C4', 'G4', 'C5', 'F5'], labels: 'letter' },
          task: { type: 'listen', notes: 'C4h G4h C5h F5h' } },
        { say: "The treble clef grew from a handwritten letter G. Its curl wraps around line two and says: this line is G.",
          task: { type: 'quiz', q: 'Why is the treble clef also called the G clef?', options: ['Because it is the clef for guitar', 'Because its curl wraps around line 2, which is G', 'Because it starts on the G key', 'Because G is the first note of every song'], answer: 1, explain: 'The treble clef curls around line 2 and fixes that line as the G above middle C. All the other notes follow from it.' } },
        { say: "Find treble G: five white keys above middle C. In C position it is right hand finger five.",
          kb: { show: ['C4', 'G4'], fingers: { C4: 1, G4: 5 }, hand: 'R', labels: 'letter' },
          task: { type: 'press', notes: ['G4'] } },
        { say: "Your first reading drill. A note appears. Is it middle C, on its own little line below the staff, or treble G, on line two? Press the right key.",
          task: { type: 'read', clef: 'treble', pool: ['C4', 'G4'], count: 6 } },
        { say: "Treble C lives in space three, the middle space of the staff. It is exactly one octave above middle C. Press it.",
          kb: { show: ['C4', 'C5'], labels: 'letter' },
          task: { type: 'press', notes: ['C5'] } },
        { say: "Now three landmarks. Middle C, treble G, or treble C?",
          task: { type: 'read', clef: 'treble', pool: ['C4', 'G4', 'C5'], count: 8 } },
        { say: "The last landmark is top line F, sitting on line five. It is the F just above treble C. Press it.",
          kb: { show: ['C5', 'F5'], labels: 'letter' },
          task: { type: 'press', notes: ['F5'] } },
        { say: "All four landmarks. Try to answer in under two seconds each. Speed comes from recognising, not counting.",
          task: { type: 'read', clef: 'treble', pool: ['C4', 'G4', 'C5', 'F5'], count: 10 } },
        { say: "Now use a landmark to find a neighbour.",
          task: { type: 'quiz', q: 'A note sits in the space just above treble G (line 2). What is it?', options: ['F', 'A', 'B', 'C'], answer: 1, explain: 'One step up from G is A. Space 2 is A, the A above middle C.' } },
        { say: "Here come the neighbours of the landmarks. For each note, find the nearest landmark, then step or skip from it.",
          task: { type: 'read', clef: 'treble', pool: ['C4', 'D4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'], count: 10 } },
        { say: "A saying can help you check your answer. The four spaces, from the bottom, spell a word. Seek his face!",
          task: { type: 'quiz', q: 'What do the four treble spaces spell, from the bottom up?', options: ['FACE', 'EGBD', 'ACEG', 'GBDF'], answer: 0, explain: 'F, A, C, E: FACE. As Psalm 105:4 says, "seek his face evermore". Use it to check, but read by landmarks first.' } },
        { say: "Final challenge: every note from middle C up to the G sitting on top of the staff. Landmark first, then step or skip.",
          task: { type: 'read', clef: 'treble', pool: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'], count: 12 } }
      ],
      practice: ['Daily for a week: 3 minutes in the Note-reading trainer, treble clef, landmarks only, until you score 10 out of 10 in under 20 seconds.', 'Then add the neighbours (D, F, A, B, D, E) and keep going until every treble note is under 2 seconds.', 'Draw the treble clef five times, starting each one with a dot on line 2 and curling around it.'],
      check: ['I can explain why the treble clef is called the G clef', 'I can name the four landmarks and press each one instantly', 'I can find any treble-staff note by stepping or skipping from a landmark', 'I know that a note and its octave are always one on a line and one in a space'],
      devotion: { ref: 'Proverbs 22:28 (KJV)', text: 'Remove not the ancient landmark, which thy fathers have set.', thought: 'A landmark does not move, and that is what makes it useful: travellers can always find their way back to it. Your four landmark notes never change, and so you can always find your way on the staff. God gives us fixed landmarks too, His Word and His promises, so that whatever happens we can find our way home.' }
    },
    {
      id: 'L4-3',
      title: 'The bass clef and its landmark notes',
      minutes: 20,
      goals: ['Explain what the bass (F) clef tells you', 'Find four landmarks instantly: low G, bass C, bass F and middle C', 'Read any note on the bass staff by stepping or skipping from a landmark', 'See the mirror between the treble and bass landmarks'],
      read: `<h3>The bass clef is an F clef</h3>
<p>The <strong>bass clef</strong> grew from an old handwritten letter F. Look at its two dots: they sit on either side of <strong>line 4</strong>, and they say: "this line is F", the F just below middle C. That is why it is also called the <strong>F clef</strong>. To draw it, start with a dot on line 4, curl up and around to the right and down like a backwards C, then add the two dots above and below line 4.</p>
<p>The bass staff is usually played by the <strong>left hand</strong>. It holds the low sounds: in hymns, the tenor and bass voices. The bass line is the <strong>foundation</strong> of the music: the congregation may not notice it, but they feel it under their feet. If the bass is wrong, everything sounds wrong.</p>
<h3>Four landmarks</h3>
<table>
<tr><th>Landmark</th><th>Where on the staff</th><th>Where on the keyboard</th></tr>
<tr><td><strong>Low G</strong></td><td>Line 1, the bottom line</td><td>The G an octave and a fourth below middle C</td></tr>
<tr><td><strong>Bass C</strong></td><td>Space 2</td><td>One octave below middle C; left-hand finger 5 in C position</td></tr>
<tr><td><strong>Bass F</strong></td><td>Line 4, between the two dots</td><td>The F just below middle C</td></tr>
<tr><td><strong>Middle C</strong></td><td>On a short ledger line just <em>above</em> the staff</td><td>The same middle C you know</td></tr>
</table>
<h3>The beautiful mirror</h3>
<p>Here is something many pianists never notice. The landmarks of the two clefs are a <strong>mirror image around middle C</strong>:</p>
<ul>
<li>Treble G is five notes <em>above</em> middle C; bass F is five notes <em>below</em> it.</li>
<li>Treble C is one octave <em>above</em> middle C; bass C is one octave <em>below</em> it.</li>
<li>Top-line F is at the top of the treble staff; low G is at the bottom of the bass staff, the same distance from middle C on the other side.</li>
</ul>
<p>So the treble clef marks line 2 counted from the <em>bottom</em>, and the bass clef marks line 2 counted from the <em>top</em>. The whole system is built symmetrically around middle C.</p>
<h4>Sayings for checking</h4>
<p>Bass lines from the bottom: G B D F A, <em>"God's Blessings Don't Fail, Amen."</em> Bass spaces: A C E G, <em>"All Creation Exalts God."</em> Again: use them to <em>check</em>, not to read.</p>
<div class="warn"><strong>Watch out.</strong> The most common reading error in the world is the "treble habit": reading a bass-clef note as if it were treble. A note on the bottom line is E in treble but <strong>G</strong> in bass. Every bass note is two letters higher than the treble name for the same position, so a treble-habit mistake is always a third out. Some books teach you to "add two letters"; do not. Translating is slow. Build bass landmarks of their own, and <em>always look at the clef before the first note</em>.</div>
<div class="tip"><strong>Tip.</strong> Bass C and low G are a perfect fourth apart: low G is on line 1, bass C is in space 2. Many hymn bass lines move between the keynote and the note a fourth or fifth below it, so these two landmarks will be your daily bread in hymn playing.</div>
<div class="kid"><strong>For young players.</strong> The bass clef looks like a big ear listening to F! The two dots are where it is listening: line 4. Draw a funny face around your bass clef and give it a name. Then play "Rumbling Thunder": press low G, bass C and bass F with your left hand, slowly and strongly, like distant thunder getting closer to middle C.</div>
<div class="why"><strong>Why it works.</strong> Learning the landmarks of the two clefs as a mirror pair means your brain stores one pattern instead of two separate lists. Patterns with a structure are remembered far longer than random facts. And because you anchor each clef to its own landmarks, you avoid the slow habit of translating bass into treble.</div>
<div class="parent"><strong>For parents and helpers.</strong> Ask your child to show you the mirror: "Show me treble G. Now its mirror." They should point to bass F. Then treble C and bass C. If they can explain it to you, they have understood it.</div>
<h4>Self-test</h4>
<ol><li>Which line do the two dots of the bass clef surround? What note is it?</li><li>Where is bass C on the staff and on the keyboard?</li><li>A note sits on the bottom line of the bass staff. What is it? (Not E!)</li></ol>`,
      steps: [
        { say: "Today you meet the bass clef, the home of the left hand and of the low, foundation notes. Here are its landmarks: low G, bass C, bass F, and our old friend middle C.",
          kb: { show: ['G2', 'C3', 'F3', 'C4'], labels: 'letter' },
          task: { type: 'listen', notes: 'G2h C3h F3h C4h' } },
        { say: "The bass clef grew from a letter F. Its two dots sit either side of line four, and they say: this line is F.",
          task: { type: 'quiz', q: 'Which line do the two dots of the bass clef surround?', options: ['Line 2', 'Line 3', 'Line 4', 'Line 5'], answer: 2, explain: 'The dots surround line 4, which is the F just below middle C. That is why the bass clef is called the F clef.' } },
        { say: "Find bass F with your left hand: the F just below middle C.",
          kb: { show: ['F3', 'C4'], labels: 'letter', hand: 'L' },
          task: { type: 'press', notes: ['F3'] } },
        { say: "Reading drill. Is the note bass F, on line four, or middle C, on its little line above the staff?",
          task: { type: 'read', clef: 'bass', pool: ['F3', 'C4'], count: 6 } },
        { say: "Bass C lives in space two. It is one octave below middle C, where your left hand little finger sits in C position. Press it.",
          kb: { show: ['C3', 'C4'], fingers: { C3: 5 }, hand: 'L', labels: 'letter' },
          task: { type: 'press', notes: ['C3'] } },
        { say: "Three landmarks now: bass C, bass F, or middle C?",
          task: { type: 'read', clef: 'bass', pool: ['C3', 'F3', 'C4'], count: 8 } },
        { say: "Low G sits on line one, the bottom line of the bass staff. It is the G below bass C. Press it.",
          kb: { show: ['G2', 'C3'], labels: 'letter', hand: 'L' },
          task: { type: 'press', notes: ['G2'] } },
        { say: "All four bass landmarks. Recognise, do not count!",
          task: { type: 'read', clef: 'bass', pool: ['G2', 'C3', 'F3', 'C4'], count: 10 } },
        { say: "Here is a secret most pianists never notice: the two clefs are a mirror around middle C.",
          task: { type: 'quiz', q: 'Treble G is five notes above middle C. Which bass landmark is five notes below middle C?', options: ['Low G', 'Bass C', 'Bass F', 'Middle C'], answer: 2, explain: 'Bass F is five notes below middle C, a perfect mirror of treble G. Treble C and bass C mirror each other by an octave.' } },
        { say: "Beware the treble habit! Think in bass clef now.",
          task: { type: 'quiz', q: 'A note sits on the bottom line of the bass staff. Which note is it?', options: ['E', 'F', 'G', 'A'], answer: 2, explain: 'Bottom line of the bass staff is G, our landmark low G. E is the bottom line of the treble staff; mixing them up is the treble habit.' } },
        { say: "The saying for the bass lines, from the bottom, is God's Blessings Don't Fail, Amen.",
          task: { type: 'quiz', q: 'What are the bass-staff lines, from the bottom up?', options: ['E G B D F', 'G B D F A', 'A C E G B', 'F A C E G'], answer: 1, explain: 'G B D F A: "God\'s Blessings Don\'t Fail, Amen." The spaces are A C E G: "All Creation Exalts God."' } },
        { say: "Final challenge: every note on the bass staff, from low G up to middle C. Find the nearest landmark, then step or skip.",
          task: { type: 'read', clef: 'bass', pool: ['G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'], count: 12 } }
      ],
      practice: ['Daily for a week: 3 minutes in the Note-reading trainer, bass clef, landmarks first, then all notes.', 'Each day, before playing, say the mirror out loud: "treble G and bass F, treble C and bass C, top F and low G".', 'Draw the bass clef five times, starting with a dot on line 4.'],
      check: ['I can explain why the bass clef is called the F clef', 'I can press low G, bass C, bass F and middle C instantly from the staff', 'I can read every bass-staff note by stepping or skipping from a landmark', 'I never read a bass note as if it were treble'],
      devotion: { ref: '1 Corinthians 3:11 (KJV)', text: 'For other foundation can no man lay than that is laid, which is Jesus Christ.', thought: 'The bass line is the foundation of the music. People rarely notice it, yet everything rests on it. Our lives also need one sure foundation, and Scripture says it is Jesus Christ. Build on Him, and the melody of your life will stand firm.' }
    },
    {
      id: 'L4-4',
      title: 'The grand staff: how hymnals are printed',
      minutes: 20,
      goals: ['Read notes on the grand staff in both clefs', 'Understand that middle C is shared by both staves', 'Find your way around a hymnal page: systems, voices, stanzas and words'],
      read: `<h3>Two staves, one instrument</h3>
<p>The piano needs both high and low notes at the same time, so piano music uses two staves joined together: the treble staff on top, the bass staff below, linked by a curly <strong>brace</strong> and a line at the left edge. This is the <strong>grand staff</strong>. Generally the right hand reads the top staff and the left hand the bottom one.</p>
<h4>Middle C, the shared note</h4>
<p>Middle C sits exactly halfway between the two staves. It can be written on a ledger line just <em>below</em> the treble staff or just <em>above</em> the bass staff. Both are the very same key. Which one the composer chooses usually tells you which hand should play it: written in the treble, the right hand; written in the bass, the left hand.</p>
<p>The whole grand staff is one continuous ladder: bass lines and spaces climb up, middle C sits on its ledger line in the gap, and the treble staff continues upward. From low G at the bottom of the bass staff to top-line F at the top of the treble staff you have almost three octaves, and you already know landmarks in every part of it.</p>
<h3>Reading a hymnal page</h3>
<p>Most hymnals are printed in <strong>four parts</strong>, called SATB:</p>
<table>
<tr><th>Voice</th><th>Staff</th><th>Stems</th></tr>
<tr><td><strong>Soprano</strong> (the melody)</td><td>Treble, upper notes</td><td>Up</td></tr>
<tr><td><strong>Alto</strong></td><td>Treble, lower notes</td><td>Down</td></tr>
<tr><td><strong>Tenor</strong></td><td>Bass, upper notes</td><td>Up</td></tr>
<tr><td><strong>Bass</strong></td><td>Bass, lower notes</td><td>Down</td></tr>
</table>
<p>When two voices share one stem, or two note heads sit one above the other, they are sung at the same time. The <strong>melody is the top note</strong> of the treble staff. For now, play only that top note with your right hand; full four-part hymn playing comes later in your journey, step by step.</p>
<ul>
<li><strong>Words</strong> are printed <em>between</em> the two staves, with each stanza (verse) on its own numbered line. Follow stanza 1 to the end of the page, then come back to the top for stanza 2.</li>
<li>Each grand staff across the page is called a <strong>system</strong>. At the end of a system, your eyes jump down to the next system, just like reading the next line of a book.</li>
<li>Above the music you will find the hymn's title, the author of the words, the composer, and the <strong>tune name</strong> in capitals (for example OLD HUNDREDTH). Often there are numbers like 8.8.8.8: this is the <strong>metre</strong>, the number of syllables in each line. Any two hymns with the same metre can share a tune!</li>
</ul>
<div class="tip"><strong>Tip.</strong> Read <em>vertically</em> as well as horizontally. Any notes lined up exactly above each other on the grand staff are played at the same moment, whatever staff they are on. Expert hymn players see each vertical slice as one picture, a chord, rather than four separate notes. Also note: in hymnals the tenor is written in the bass clef at its real pitch, so what you read is exactly what you play.</div>
<div class="warn"><strong>Watch out.</strong> When reading a hymn, many beginners read the <em>words</em> and lose the notes, or read stanza 2's words while playing stanza 1's line. Keep your eyes on the top line of notes, and let the words sit in your side vision. Also, always check the clef of each staff before you begin: some pieces put both hands in the treble clef, or both in the bass.</div>
<div class="kid"><strong>For young players.</strong> The grand staff is a two-storey house. The right hand lives upstairs (treble), the left hand lives downstairs (bass), and middle C is the front door in between that both of them can use. When you see a note, first ask: "upstairs or downstairs?"</div>
<div class="why"><strong>Why it works.</strong> Seeing the grand staff as one continuous ladder, rather than two unrelated staves, stops the "which clef am I in?" confusion that slows many readers for years. And learning the layout of a real hymnal page now means that when you are ready to play in church, the page will already feel familiar.</div>
<div class="parent"><strong>For parents and helpers.</strong> Open a real hymnal together. Ask your child to point to: the treble staff, the bass staff, the brace, the melody line, the words of stanza 2, the tune name, and the composer. No playing needed. It is a treasure hunt.</div>
<h4>Self-test</h4>
<ol><li>Which note is shared by the two staves?</li><li>In a hymnal, which voice has the melody, and where is it printed?</li><li>What is a system?</li></ol>`,
      steps: [
        { say: "Today the two staves join together into the grand staff: treble on top, bass below, held together by a curly brace. This is how piano music and almost every hymnal are printed." },
        { say: "Quick check of the parts.",
          task: { type: 'quiz', q: 'What joins the treble and bass staves into a grand staff?', options: ['A double barline', 'A brace and a line at the left edge', 'A repeat sign', 'Middle C'], answer: 1, explain: 'A curly brace and a line at the left edge join the two staves. Then they are read together as one grand staff.' } },
        { say: "Middle C is shared. It can be written just below the treble staff or just above the bass staff. Both are the same key.",
          kb: { show: ['C4'], labels: 'letter' },
          task: { type: 'quiz', q: 'Middle C written just above the bass staff and middle C written just below the treble staff are…', options: ['Two different keys an octave apart', 'The very same key', 'C and C sharp', 'Not possible on the grand staff'], answer: 1, explain: 'They are the same key. The choice usually shows which hand plays it: treble for the right hand, bass for the left.' } },
        { say: "Now every landmark from both clefs: low G, bass C, bass F, middle C, treble G, treble C and top line F. First ask yourself: upstairs or downstairs?",
          task: { type: 'read', clef: 'grand', pool: ['G2', 'C3', 'F3', 'C4', 'G4', 'C5', 'F5'], count: 10 } },
        { say: "Most hymnals print four voices: soprano and alto on the treble staff, tenor and bass on the bass staff.",
          task: { type: 'quiz', q: 'In a four-part hymnal, which voices are printed on the treble staff?', options: ['Tenor and bass', 'Soprano and alto', 'Soprano and tenor', 'Only the melody'], answer: 1, explain: 'Soprano and alto share the treble staff; tenor and bass share the bass staff. The soprano has the melody.' } },
        { say: "When two notes sit on top of each other on the treble staff of a hymn, which one is the melody?",
          task: { type: 'quiz', q: 'Two notes are stacked on the treble staff of a hymn. Which is the melody?', options: ['The top note (soprano, stem up)', 'The bottom note (alto, stem down)', 'Neither, the melody is in the bass staff'], answer: 0, explain: 'The melody is the top note of the treble staff, the soprano part, with its stem going up.' } },
        { say: "Listen to Jesus Loves Me and follow the notes on the grand staff with your eyes. Watch how the melody moves up and down on the treble staff.",
          task: { type: 'listen', id: 'jesus-loves-me' } },
        { say: "And where do the words go?",
          task: { type: 'quiz', q: 'Where are the words printed in a hymnal?', options: ['Above the treble staff', 'Between the two staves, one line per stanza', 'Below the bass staff', 'On a separate page'], answer: 1, explain: 'Words sit between the staves, each stanza on its own numbered line. Follow stanza 1 to the end, then come back for stanza 2.' } },
        { say: "Last challenge: any note on the whole grand staff, from low G to top line F. Landmark, then step or skip.",
          task: { type: 'read', clef: 'grand', pool: ['G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'], count: 14 } },
        { say: "If you have a hymnal at home, open it and do this treasure hunt. Tick each item as you find it.",
          task: { type: 'check', items: ['I found the treble staff, the bass staff and the brace', 'I found the melody (top notes of the treble staff)', 'I found the words of stanza 2', 'I found the tune name and the composer', 'I followed one system to the next with my finger'] } }
      ],
      practice: ['Daily: 4 minutes in the Note-reading trainer on the grand staff.', 'Open Jesus Loves Me in the Studio with the staff view and point to each melody note while it plays; then play it yourself, reading only.', 'Open a hymnal and find three hymns with the same metre numbers (for example 8.7.8.7).'],
      check: ['I can read landmarks in both clefs on the grand staff', 'I know that middle C is shared by both staves', 'I can find the melody, the words and the tune name on a hymn page', 'I can follow the music from one system to the next'],
      devotion: { ref: '1 Corinthians 12:12 (KJV)', text: 'For as the body is one, and hath many members, and all the members of that one body, being many, are one body: so also is Christ.', thought: 'A hymn has four voices, high and low, but it is one song. The grand staff has two staves, but it is one instrument. The church is like that: many different people, one body in Christ. The low voices are as needed as the melody.' }
    },
    {
      id: 'L4-5',
      title: 'Reading by intervals: seconds to fifths',
      minutes: 20,
      goals: ['Count intervals correctly (seconds, thirds, fourths, fifths)', 'Recognise each interval on the staff by its shape: line-space or line-line', 'Move your fingers by the interval without naming every note'],
      read: `<h3>Read the distance, not just the name</h3>
<p>An <strong>interval</strong> is the distance between two notes. To name it, count the letters from the first note to the second, <strong>counting both</strong>. C to D: C (1), D (2), so it is a <strong>second</strong>. C to E: C, D, E, a <strong>third</strong>. C to F is a <strong>fourth</strong>, C to G a <strong>fifth</strong>. A note to itself is a <em>unison</em> (a repeat), and C to the next C is an <em>octave</em> (eight letters).</p>
<p>Here is why this matters. A beginner who sees a new note thinks: "What is it? It's on line 3... that's B... where's B? ... there." Three slow thoughts for every note. A good reader thinks: "Up a third", and the hand moves. One quick thought, and no name needed. This is <strong>intervallic reading</strong>, and it is the single biggest secret of fluent sight-reading.</p>
<h3>What each interval looks like</h3>
<table>
<tr><th>Interval</th><th>On the staff</th><th>On the keyboard</th><th>In a five-finger position</th></tr>
<tr><td>2nd (step)</td><td>Line to the next space, or space to the next line</td><td>Next white key</td><td>Next finger (1-2, 2-3, 3-4, 4-5)</td></tr>
<tr><td>3rd (skip)</td><td>Line to the next line, or space to the next space</td><td>Skip one white key</td><td>Skip one finger (1-3, 2-4, 3-5)</td></tr>
<tr><td>4th</td><td>Line to space, or space to line, with one line and one space between</td><td>Skip two white keys</td><td>1-4 or 2-5</td></tr>
<tr><td>5th</td><td>Line to line with one line in between, or space to space with one space in between</td><td>Skip three white keys</td><td>Thumb to little finger (1-5)</td></tr>
</table>
<h4>The odd and even rule</h4>
<p>Notice the hidden pattern. <strong>Odd</strong> intervals (3rd, 5th, 7th) keep the same kind of position: line to line, or space to space. <strong>Even</strong> intervals (2nd, 4th, 6th, octave) always switch: line to space, or space to line. So if a note is on a line and the next one is also on a line, it must be a 3rd or a 5th (or a 7th): look at how far apart they are. If one is on a line and the other in a space, it is a 2nd, 4th or octave.</p>
<h4>Beautiful examples you already know</h4>
<p>Middle C (ledger line), E (line 1) and G (line 2) are all line notes, each a third apart: a stack of thirds. Play them with right-hand fingers 1, 3 and 5. In the bass clef, bass C (space 2), E (space 3) and G (space 4) are all space notes, again thirds: left-hand fingers 5, 3 and 1. Stacks of thirds like these are called <strong>chords</strong>, and you will meet them often from now on.</p>
<div class="tip"><strong>Tip.</strong> In a five-finger position, the interval number minus one tells you how many fingers apart you move. A 3rd is two fingers apart (1 to 3), a 5th is four fingers apart (1 to 5). So as soon as you see the interval, you already know the finger. Reading, interval and finger become one single action.</div>
<div class="warn"><strong>Watch out.</strong> The classic counting mistake is forgetting to count the first note. C to E is <em>not</em> a "two" because there are two steps; it is a third, because three letters are involved (C, D, E). Always count both ends. A second mistake: reading a 4th as a 5th. Check the odd and even rule: a 5th is line-to-line or space-to-space; a 4th always switches.</div>
<div class="kid"><strong>For young players.</strong> Play "Frog jumps". A 2nd is a little hop to the next lily pad. A 3rd jumps over one lily pad. A 4th jumps over two. A 5th is the giant leap, thumb to pinky! Ask someone to call out "hop, jump, big jump, giant leap" while you play them from middle C.</div>
<div class="why"><strong>Why it works.</strong> Name-by-name reading forces your brain through a chain: see, name, find, play. Interval reading creates a direct link from what the eye sees to what the hand does. Studies of expert sight-readers show that they take in groups of notes and patterns at once, which is only possible if you read shapes and distances. Every interval you learn to see instantly makes all future reading faster.</div>
<div class="parent"><strong>For parents and helpers.</strong> Play "Same or switch?" Point to two notes in any song. Your child says "same" (both lines or both spaces, so an odd interval) or "switch" (an even interval), then names the interval. It takes a minute and builds the most valuable reading skill there is.</div>
<h4>Self-test</h4>
<ol><li>Count it: D up to A. Which interval?</li><li>One note is on a line, the next one is in a space. Could it be a fifth?</li><li>Which fingers play a fourth in a five-finger position?</li></ol>`,
      steps: [
        { say: "Today you learn the biggest secret of fast reading: read the distance between notes, not just their names. That distance is called an interval." },
        { say: "Listen to four intervals from middle C. A second, a third, a fourth and a fifth. Each one reaches one key further.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'letter' },
          task: { type: 'listen', notes: 'C4q D4h Rq | C4q E4h Rq | C4q F4h Rq | C4q G4h Rq' } },
        { say: "To name an interval, count the letters, and count both notes. C, D, E: three letters, so C to E is a third.",
          task: { type: 'quiz', q: 'What interval is D up to A?', options: ['A third', 'A fourth', 'A fifth', 'A sixth'], answer: 2, explain: 'D, E, F, G, A: five letters, so it is a fifth. Always count both the starting and the ending note.' } },
        { say: "On the staff, line to the next line, or space to the next space, is a third.",
          task: { type: 'quiz', q: 'A note on a line moves to the very next line up. What interval is that?', options: ['A second', 'A third', 'A fourth', 'A fifth'], answer: 1, explain: 'Line to the next line is a third: you skip over the space between them, and one white key on the keyboard.' } },
        { say: "Here is the odd and even rule. Odd intervals, like thirds and fifths, stay line to line or space to space. Even intervals, like seconds and fourths, always switch.",
          task: { type: 'quiz', q: 'A note is on a line and the next note is in a space. Which interval can it NOT be?', options: ['A second', 'A fourth', 'A fifth', 'An octave'], answer: 2, explain: 'A fifth is an odd interval, so it stays line-to-line or space-to-space. Line to space must be an even interval: a second, fourth, sixth or octave.' } },
        { say: "Play a stack of thirds with your right hand: middle C, E and G, fingers one, three, five. On the staff, these are three line notes in a row: ledger line, line one, line two.",
          kb: { show: ['C4', 'E4', 'G4'], fingers: { C4: 1, E4: 3, G4: 5 }, hand: 'R', labels: 'letter' },
          task: { type: 'sequence', notes: 'C4 E4 G4 E4 C4', fingers: '1 3 5 3 1', hand: 'R', reps: 2 } },
        { say: "Now the left hand. Bass C, E and G are three space notes in a row: space two, space three, space four. Fingers five, three, one.",
          kb: { show: ['C3', 'E3', 'G3'], fingers: { C3: 5, E3: 3, G3: 1 }, hand: 'L', labels: 'letter' },
          task: { type: 'sequence', notes: 'C3 E3 G3 E3 C3', fingers: '5 3 1 3 5', hand: 'L', reps: 2 } },
        { say: "In a five-finger position, thumb to little finger is always a fifth.",
          task: { type: 'quiz', q: 'In C position, your right hand plays finger 1 and then finger 5. What interval did you play?', options: ['A fourth', 'A fifth', 'A sixth', 'An octave'], answer: 1, explain: 'Thumb to little finger spans five keys: a fifth. The interval number minus one tells you how many fingers apart you move.' } },
        { say: "Ears now. Step or skip?",
          task: { type: 'ear', mode: 'stepskip', count: 8 } },
        { say: "Play back what you hear. Listen for the distances: is it a step, a skip, or a big leap?",
          task: { type: 'echo', notes: 'C4q E4q G4q E4q | C4q D4q E4h' } },
        { say: "Reading drill in C position. Read the first note by its name. After that, try to read each new note only by its distance from the one before: up a step, down a third, and so on.",
          task: { type: 'read', clef: 'treble', pool: ['C4', 'D4', 'E4', 'F4', 'G4'], count: 10 } },
        { say: "Same in the bass clef with the left hand.",
          task: { type: 'read', clef: 'bass', pool: ['C3', 'D3', 'E3', 'F3', 'G3'], count: 10 } }
      ],
      practice: ['Daily: in any song you know, point to each pair of notes and say the interval before playing ("up a 2nd, down a 3rd...").', 'Play "Frog jumps" from middle C with both hands: 2nd, 3rd, 4th, 5th up, then down.', 'Note-reading trainer, 4 minutes: say the interval from the previous note before pressing the key.'],
      check: ['I can name seconds, thirds, fourths and fifths by counting both notes', 'I can tell an odd interval (same kind of position) from an even one (switches)', 'I can move my fingers by an interval without naming the new note', 'I know which fingers play each interval in a five-finger position'],
      devotion: { ref: 'Psalm 37:23 (KJV)', text: 'The steps of a good man are ordered by the LORD: and he delighteth in his way.', thought: 'A good reader does not panic at every new note; they trust the next step. You do not need to see the whole road of your life either. God orders your steps one interval at a time, and He delights to walk with you.' }
    },
    {
      id: 'L4-6',
      title: 'Ledger lines and octave signs',
      minutes: 20,
      goals: ['Read notes above and below the staff on ledger lines', 'Find high C and low C on two ledger lines', 'Read the middle zone where both clefs meet', 'Understand 8va, 8vb, 15ma and loco'],
      read: `<h3>When the staff runs out</h3>
<p>The staff has only five lines, but the keyboard is much wider. When a note goes beyond the staff, the composer draws short extra lines just for that note. These are called <strong>ledger lines</strong> (sometimes spelled <em>leger</em>). They continue the staff's pattern: each ledger line is the next line, with a space between each pair of ledger lines, as if the staff carried on invisibly.</p>
<p>You already know one ledger-line note: <strong>middle C</strong>. Now we go further.</p>
<h4>Above the treble staff</h4>
<p>Top-line F is line 5. The G just above sits on top of the staff. Then come <span class="key">A</span> on the first ledger line, <span class="key">B</span> above it, and <strong>high C</strong> (two octaves above middle C) on the <strong>second ledger line</strong>. Landmark: <em>high C has two ledger lines</em>.</p>
<h4>Below the bass staff</h4>
<p>Low G is line 1. The F just below hangs under the staff. Then <span class="key">E</span> on the first ledger line below, <span class="key">D</span> under it, and <strong>low C</strong> (two octaves below middle C) on the <strong>second ledger line</strong> below. On a 61-key keyboard this low C is your very lowest key. Landmark: <em>low C has two ledger lines below</em>.</p>
<p>Look at the beautiful symmetry: high C two ledger lines above treble, middle C one ledger line between the staves, low C two ledger lines below bass. Three Cs: middle C in the centre, and high C and low C each exactly two octaves away from it on either side. A mirror image again.</p>
<h4>The middle zone</h4>
<p>Between the staves, the same keys can be written in either clef:</p>
<table>
<tr><th>Key</th><th>In the treble clef</th><th>In the bass clef</th></tr>
<tr><td>A below middle C</td><td>Two ledger lines below (second ledger line)</td><td>Line 5, top line</td></tr>
<tr><td>B below middle C</td><td>Space just below middle C's ledger line</td><td>Space above the top line</td></tr>
<tr><td>Middle C</td><td>One ledger line below</td><td>One ledger line above</td></tr>
<tr><td>D above middle C</td><td>Space below line 1</td><td>Space above middle C's ledger line</td></tr>
<tr><td>E above middle C</td><td>Line 1</td><td>Second ledger line above</td></tr>
</table>
<p>In hymns, the alto and tenor voices often live in this zone, so it is worth knowing well.</p>
<h3>Octave signs</h3>
<p>Too many ledger lines are hard to read, so composers use shortcuts:</p>
<ul>
<li><strong>8va</strong> (<em>ottava</em>, "octave") written <em>above</em> notes with a dotted line: play them <strong>one octave higher</strong> than written.</li>
<li><strong>8vb</strong> (<em>ottava bassa</em>) written <em>below</em> notes: play <strong>one octave lower</strong>.</li>
<li><strong>15ma</strong>: two octaves higher (fifteen letters up).</li>
<li><strong>loco</strong> ("in place") or the end of the dotted line: back to normal.</li>
</ul>
<div class="tip"><strong>Tip.</strong> Count ledger lines, not spaces. Each new ledger line is a third further away, so: first ledger line above treble = A, second = C, third = E. First below bass = E, second = C, third = A. Memorise "A, C" above and "E, C" below, and you can read any ledger note in a second. Notice it is the same pattern in reverse.</div>
<div class="warn"><strong>Watch out.</strong> Your keyboard may have <em>octave</em> or <em>transpose</em> buttons. If one is pressed by accident, every key sounds in the wrong place and the app may not hear what you expect. Before you practise, check that the keyboard display shows octave 0 and transpose 0. Also, never ignore an 8va line: playing a passage in the wrong octave is one of the most common reading mistakes in church.</div>
<div class="kid"><strong>For young players.</strong> Ledger lines are like the extra rungs on a ladder that a builder adds when the ladder is too short. Climb up: F on the roof (top line), G sitting on the roof, A on the first extra rung, B in the air, C on the second rung: that is high C, waving at the birds!</div>
<div class="why"><strong>Why it works.</strong> Ledger notes are hard because the eye has no long lines to follow. Landmarks (A and C above, E and C below) give the eye an anchor, and counting lines rather than lines-and-spaces halves the counting. This is exactly how professional pianists read high and low passages quickly.</div>
<div class="parent"><strong>For parents and helpers.</strong> Ask your child to show you high C, middle C and low C on the keyboard and on a page of music. If they can find all three in both places, they have mastered this lesson.</div>
<h4>Self-test</h4>
<ol><li>How many ledger lines does high C have? And low C?</li><li>What does 8va above some notes tell you to do?</li><li>Write middle C in both clefs.</li></ol>`,
      steps: [
        { say: "When notes go above or below the staff, we add short extra lines called ledger lines. Listen to the notes climbing above the treble staff: G on top, A on the first ledger line, B, and high C on the second ledger line.",
          kb: { show: ['F5', 'G5', 'A5', 'B5', 'C6'], labels: 'letter' },
          task: { type: 'listen', notes: 'F5q G5q A5q B5q C6h' } },
        { say: "Remember this landmark: high C, two octaves above middle C, has two ledger lines.",
          task: { type: 'quiz', q: 'How many ledger lines does high C (two octaves above middle C) have above the treble staff?', options: ['One', 'Two', 'Three', 'None'], answer: 1, explain: 'Two ledger lines. The first ledger line above the treble staff is A, the second is C.' } },
        { say: "Reading drill: the high notes. Count ledger lines: first line is A, second line is C.",
          task: { type: 'read', clef: 'treble', pool: ['F5', 'G5', 'A5', 'B5', 'C6'], count: 8 } },
        { say: "Now down below the bass staff. Low G on the bottom line, F hanging below, E on the first ledger line, D, and low C on the second ledger line. That low C is the lowest key on your keyboard.",
          kb: { show: ['C2', 'D2', 'E2', 'F2', 'G2'], labels: 'letter' },
          task: { type: 'listen', notes: 'G2q F2q E2q D2q C2h' } },
        { say: "Reading drill: the low notes. First ledger line below is E, second is C.",
          task: { type: 'read', clef: 'bass', pool: ['C2', 'D2', 'E2', 'F2', 'G2'], count: 8 } },
        { say: "Between the staves is the middle zone, where the same key can be written in either clef.",
          task: { type: 'quiz', q: 'In the treble clef, a note sits in the space just below middle C\'s ledger line. Which key is it?', options: ['The D above middle C', 'The B below middle C', 'The A below middle C', 'Middle C'], answer: 1, explain: 'Just below middle C is B, the B below middle C. In the bass clef the same key sits in the space above the top line.' } },
        { say: "Reading drill: the middle zone, with notes from both clefs. These are the notes where alto and tenor voices often sing.",
          task: { type: 'read', clef: 'grand', pool: ['A3', 'B3', 'C4', 'D4', 'E4'], count: 10 } },
        { say: "Now the octave signs. When you see eight V A with a dotted line over the notes, play them one octave higher than written. Listen: first as written, then with the octave sign.",
          task: { type: 'listen', notes: 'C5q D5q E5h | C6q D6q E6h' } },
        { say: "Check yourself.",
          task: { type: 'quiz', q: 'What does "8va" with a dotted line above some notes mean?', options: ['Play them eight times', 'Play them one octave higher', 'Play them one octave lower', 'Play them with finger 8'], answer: 1, explain: '8va (ottava) above the notes means one octave higher. 8vb below the notes means one octave lower; 15ma means two octaves higher.' } },
        { say: "And when the dotted line ends, or you see the word loco, you go back to normal.",
          task: { type: 'quiz', q: 'What does "loco" mean?', options: ['Play crazily fast', 'Go back to playing at the written pitch', 'Play very softly', 'Repeat the line'], answer: 1, explain: 'Loco means "in place": the octave sign is over, so play the notes where they are written again.' } },
        { say: "Final challenge: the whole range of your keyboard on the grand staff, including the ledger lines.",
          task: { type: 'read', clef: 'grand', pool: ['C2', 'E2', 'G2', 'C3', 'F3', 'A3', 'B3', 'C4', 'D4', 'E4', 'G4', 'C5', 'F5', 'A5', 'C6'], count: 14 } }
      ],
      practice: ['Daily: 3 minutes of ledger-line notes in the Note-reading trainer (high notes, low notes, then the middle zone).', 'Find high C, middle C and low C with your eyes closed, then open them and check.', 'Write middle C, the B below it and the D above it in both clefs on paper.'],
      check: ['I can read A, B and high C above the treble staff', 'I can read F, E, D and low C below the bass staff', 'I can read the middle zone in both clefs', 'I know what 8va, 8vb, 15ma and loco mean'],
      devotion: { ref: 'Ephesians 3:20 (KJV)', text: 'Now unto him that is able to do exceeding abundantly above all that we ask or think, according to the power that worketh in us,', thought: 'Ledger lines show that music does not stop where the staff stops. God\'s goodness does not stop at the edge of what we can imagine either. He is able to do exceeding abundantly above all that we ask or think. Practise with that hope.' }
    },
    {
      id: 'L4-7',
      title: 'Pitch and rhythm together: a sight-reading routine',
      minutes: 25,
      goals: ['Use a six-step routine before playing any new piece', 'Keep a steady beat and never stop while sight-reading', 'Read ahead of where you are playing'],
      read: `<h3>Sight-reading is a skill of its own</h3>
<p><strong>Sight-reading</strong> means playing a piece of music you have never seen before, at first sight. It is a different skill from practising a piece, and the best church musicians are very good at it: a visiting preacher asks for a hymn you have never played, and you play it. It is learned by a routine and by doing a little every day.</p>
<h3>The six-step routine</h3>
<p>Remember it with the sentence <strong>"Kind Teachers Patiently Show Children Grace"</strong>:</p>
<ol>
<li><strong>K</strong>ey. Look at the key signature (sharps or flats after the clef). For now your pieces have none, so you are in C. Later this tells you which black keys to use all the way through.</li>
<li><strong>T</strong>ime. Read the time signature: how many beats in a bar? Four-four, three-four? Count one bar in your head.</li>
<li><strong>P</strong>osition. Find the first note of each hand and choose a hand position. Which finger starts? Put your hands on the keys now, before the music begins.</li>
<li><strong>S</strong>can. In about thirty seconds, look through the whole piece. Where is the highest note? The lowest? Are there repeated patterns, steps, skips? Tricky rhythms? Any signs (repeats, ties, rests)? Spot the hardest bar.</li>
<li><strong>C</strong>ount in. Choose a <em>slow</em> tempo, slow enough for the hardest bar, and count one full bar out loud: "one, two, three, four".</li>
<li><strong>G</strong>o, and keep going. Play from beginning to end <em>without stopping</em>, whatever happens.</li>
</ol>
<h3>The golden rules of "Go"</h3>
<ul>
<li><strong>Never stop, never go back.</strong> In church, the congregation cannot wait while you fix a note. If you miss a note, leave it and catch the next beat. A steady beat with a few wrong notes sounds like music; correct notes with stops do not.</li>
<li><strong>Rhythm first.</strong> If you must leave something out, leave out notes, never beats. Drop the left hand if needed and keep the melody going.</li>
<li><strong>Eyes on the page, not on your hands.</strong> Find keys by feel: your hand position, the groups of two and three black keys under your fingers. A quick glance down is fine; staring at your hands loses your place.</li>
<li><strong>Look ahead.</strong> Good readers look about one second ahead of what they are playing. While your fingers play this beat, your eyes are already on the next one.</li>
</ul>
<div class="tip"><strong>Tip.</strong> Before playing, <em>tap and count</em> the rhythm of the hardest bar. Most sight-reading breakdowns are rhythm breakdowns, not note breakdowns. Also, choose sight-reading pieces that are <em>easier</em> than what you can practise, about two levels below. Reading lots of easy music builds the skill much faster than struggling through hard music.</div>
<div class="warn"><strong>Watch out.</strong> The habit that ruins sight-reading is "stutter-fixing": play, wrong note, stop, fix, continue. It trains your brain to stop. Even when you practise alone, play through mistakes when you are sight-reading. Fix things later, in practice mode, as a separate job.</div>
<div class="kid"><strong>For young players.</strong> Be a train driver! Before the train leaves, the driver checks the route (Key, Time, Position, Scan). Then "all aboard: one, two, three, four!" and the train never stops in the middle of a field. If a little stone is on the track (a wrong note), the train rolls right over it and keeps going to the station.</div>
<div class="why"><strong>Why it works.</strong> Researchers who studied pianists (for example Reinhard Kopiez and Ji In Lee) found that one of the strongest predictors of good sight-reading is simply <em>how much</em> sight-reading a person has done over the years. The routine gives your brain the key information before you start, and keeping going trains the "look ahead" skill that only develops when you refuse to stop.</div>
<div class="parent"><strong>For parents and helpers.</strong> Be the audience for one new short piece each day. Your only job is to say "keep going!" if they stop, and to clap at the end. Do not point out wrong notes during sight-reading; praise the steady beat.</div>
<h4>Self-test</h4>
<ol><li>Say the six steps from memory.</li><li>You play a wrong note in bar 3. What do you do?</li><li>Why should sight-reading pieces be easier than your practice pieces?</li></ol>`,
      steps: [
        { say: "Sight-reading means playing music you have never seen before. Great church musicians do it every week. Today you learn a six-step routine: Kind Teachers Patiently Show Children Grace. Key, Time, Position, Scan, Count in, Go." },
        { say: "Let's check you remember the steps.",
          task: { type: 'quiz', q: 'In "Kind Teachers Patiently Show Children Grace", what does P stand for?', options: ['Pedal', 'Position: find the first notes and put your hands ready', 'Pause', 'Practise the hard bar ten times'], answer: 1, explain: 'P is Position: find the first note of each hand, choose your fingers, and place your hands before you start.' } },
        { say: "Step four is Scan: look through the whole piece for about thirty seconds before you play.",
          task: { type: 'quiz', q: 'What do you look for while scanning?', options: ['Only the first bar', 'The highest and lowest notes, patterns, tricky rhythms and signs', 'The page number', 'Nothing, just start'], answer: 1, explain: 'Scan for the highest and lowest notes, repeated patterns, tricky rhythms and signs such as repeats, ties and rests. Spot the hardest bar.' } },
        { say: "Rhythm first! Before playing a new piece, tap its rhythm. Tap this one on any key after the count in.",
          task: { type: 'rhythm', pattern: 'q q h | q q h | q q q q | w', bpm: 72, time: '4/4' } },
        { say: "Step five is Count in. Choose a slow tempo and count one full bar before you start. Tap steady beats with the click and count out loud: one, two, three, four.",
          task: { type: 'metronome', bpm: 66, time: '4/4', bars: 4 } },
        { say: "And the golden rule of step six.",
          task: { type: 'quiz', q: 'While sight-reading, you play a wrong note in the middle. What should you do?', options: ['Stop and fix it', 'Go back to the beginning', 'Keep going and catch the next beat', 'Play it louder'], answer: 2, explain: 'Keep going! A steady beat with a few wrong notes is music. Fix mistakes later, as a separate practice job.' } },
        { say: "Where should your eyes be?",
          task: { type: 'quiz', q: 'Where should your eyes be while you sight-read?', options: ['On your hands', 'On the note you are playing right now', 'On the page, a little ahead of what you are playing', 'Closed'], answer: 2, explain: 'Eyes on the page, about one second ahead of your fingers. Find keys by feel, using your hand position and the black-key groups.' } },
        { say: "Speed-reading warm up in C position. Keep your eyes on the screen and find each key by feel.",
          task: { type: 'read', clef: 'treble', pool: ['C4', 'D4', 'E4', 'F4', 'G4'], count: 16 } },
        { say: "Now use the whole routine on Hallelujah Steps. Even if you have played it before, read it only from the staff. Key, time, position, scan, count in, and go.",
          task: { type: 'song', id: 'hallelujah-steps', hand: 'R' } },
        { say: "And the left hand: Praise Him Low, in the bass clef. Same routine.",
          task: { type: 'song', id: 'praise-him-low', hand: 'L' } },
        { say: "Open any song in the Studio that you have not played yet. Do the thirty second scan out loud: say the key, the time, the first notes, the highest and lowest notes, and the hardest bar.",
          task: { type: 'free', prompt: 'Scan a new song out loud: key, time, starting position, highest and lowest note, patterns, hardest bar.', seconds: 60 } },
        { say: "Tick the routine you will use from now on, every time you meet new music.",
          task: { type: 'check', items: ['Key: I look at the key signature', 'Time: I read the time signature', 'Position: I place my hands before starting', 'Scan: I look through the whole piece', 'Count in: I count one bar at a slow tempo', 'Go: I keep going without stopping'] } }
      ],
      practice: ['Every day: sight-read one short new piece (from the Studio or a beginner book) using the six steps. Play it once only, without stopping.', 'Daily: 2 minutes of the Note-reading trainer with your eyes never leaving the screen.', 'Keep a list in your practice journal of every piece you sight-read. Aim for 30 pieces this month.'],
      check: ['I can say the six-step routine from memory', 'I can play a new easy piece from start to finish without stopping', 'I keep the beat steady even when I miss a note', 'I can find keys by feel while looking at the music'],
      devotion: { ref: 'Philippians 3:13–14 (KJV)', text: 'Brethren, I count not myself to have apprehended: but this one thing I do, forgetting those things which are behind, and reaching forth unto those things which are before, I press toward the mark for the prize of the high calling of God in Christ Jesus.', thought: 'A sight-reader forgets the wrong note behind and reaches forward to the next beat. Paul lived like that: not stuck on past failures, but pressing on toward Christ. When you miss a note, or make a mistake in life, do not stop the music. Receive grace and keep going.' }
    },
    {
      id: 'L4-8',
      title: 'Musical signs: dynamics, slurs, ties, fermatas and repeats',
      minutes: 25,
      goals: ['Know the dynamic signs from very soft to very loud', 'Tell a tie from a slur and play each correctly', 'Understand fermatas, repeats, endings, D.C. al Fine and accidentals', 'Recognise staccato, accent and the key signature'],
      read: `<h3>Signs tell you how, not just what</h3>
<p>Notes tell you <em>what</em> to play. Signs tell you <em>how</em>: loud or soft, smooth or short, where to pause and where to go back. A hymn played with the right signs sounds like worship; without them, it sounds like a typing exercise.</p>
<h4>Dynamics (loudness)</h4>
<table>
<tr><th>Sign</th><th>Italian</th><th>Meaning</th></tr>
<tr><td><strong>pp</strong></td><td>pianissimo</td><td>very soft</td></tr>
<tr><td><strong>p</strong></td><td>piano</td><td>soft</td></tr>
<tr><td><strong>mp</strong></td><td>mezzo piano</td><td>moderately soft</td></tr>
<tr><td><strong>mf</strong></td><td>mezzo forte</td><td>moderately loud</td></tr>
<tr><td><strong>f</strong></td><td>forte</td><td>loud</td></tr>
<tr><td><strong>ff</strong></td><td>fortissimo</td><td>very loud</td></tr>
</table>
<p>A long opening "hairpin" (&lt;) or <em>cresc.</em> means <strong>crescendo</strong>, gradually louder; a closing hairpin (&gt;) or <em>dim.</em> / <em>decresc.</em> means gradually softer. Loudness on the piano comes from the <strong>speed</strong> of the key going down, not from pressing harder after it is down.</p>
<h4>Tie or slur? The most confused pair</h4>
<ul>
<li>A <strong>tie</strong> is a curved line joining two notes of the <strong>same pitch</strong>. Play the first note and <strong>hold it</strong> for both values together; do not play the second note again. In hymns, ties often join a note across a barline when one syllable is sung for a long time.</li>
<li>A <strong>slur</strong> is a curved line over or under notes of <strong>different pitches</strong>. Play them <strong>legato</strong> (smoothly connected), and lift gently after the last note, like a singer taking a breath. A slur shows a musical phrase, like a sentence.</li>
</ul>
<h4>Short, strong and held</h4>
<ul>
<li><strong>Staccato</strong> (a dot above or below the note head): short and detached; bounce off the key.</li>
<li><strong>Accent</strong> (&gt; above the note): play this note with extra emphasis.</li>
<li><strong>Tenuto</strong> (a short line): hold the note for its full value, gently leaning on it.</li>
<li><strong>Fermata</strong> (an eye shape with a dot, often called a "bird's eye"): hold the note longer than its value, until it feels right, then continue. Fermatas are very common in hymns at the end of a line. In old chorales such as those of J. S. Bach, a fermata often simply marks the end of a line of text, a place to breathe, rather than a very long hold. Follow your congregation and your pastor.</li>
</ul>
<h4>Road signs: repeats and jumps</h4>
<ul>
<li><strong>Repeat signs</strong>: a double barline with two dots. Go back to the facing repeat sign (or to the beginning) and play that section again.</li>
<li><strong>First and second endings</strong> (brackets numbered 1 and 2): play the first ending the first time; on the repeat, skip it and play the second ending.</li>
<li><strong>D.C. al Fine</strong> (<em>da capo</em>, "from the head"): go back to the beginning and play until the word <em>Fine</em> (the end).</li>
<li><strong>D.S. al Coda</strong>: go back to the <em>segno</em> sign (a slanted S with a line and two dots), play to "To Coda", then jump to the coda (ending section) marked with a circled cross. You will meet this in longer pieces.</li>
</ul>
<h4>Sharps, flats and naturals inside the music</h4>
<p>A sharp, flat or natural written in front of a note is an <strong>accidental</strong>. It lasts <strong>until the end of that bar</strong>, for that same note in that octave; the barline cancels it. A <strong>natural</strong> sign (♮) cancels a sharp or flat. Sharps or flats written right after the clef at the start of every line are the <strong>key signature</strong>: they apply to <em>every</em> note of that name, in every octave, for the whole piece. You will learn the key signatures properly in level 6.</p>
<div class="tip"><strong>Tip.</strong> When a hymn is <em>forte</em>, do not hit the keys; drop the weight of your arm into the keys from a small height, with firm fingertips. You get a big, round, singing tone instead of a harsh one. And at the end of each line, lift both hands slightly together, so the congregation feels where to breathe. This is how experienced church pianists lead singing without a word.</div>
<div class="warn"><strong>Watch out.</strong> Mixing up ties and slurs is very common. Before you play a curved line, check the two ends: <em>same</em> pitch is a tie (hold), <em>different</em> pitches is a slur (connect). And remember: an accidental still applies to a repeated note later in the same bar, even if the sign is not written again.</div>
<div class="kid"><strong>For young players.</strong> Signs are like the voice of a storyteller. <strong>p</strong> is a whisper, <strong>f</strong> is a happy shout, a fermata is "and then... (pause)... ", staccato is raindrops on a roof, legato is honey pouring. Play middle C as a whisper, then as a shout, then like raindrops, then like honey!</div>
<div class="why"><strong>Why it works.</strong> Learning signs in pairs of opposites (soft and loud, short and smooth, tie and slur) helps the brain store them as contrasts, which are remembered far better than isolated facts. And connecting each sign to a <em>feeling</em> or picture makes you notice it when it appears in music.</div>
<div class="parent"><strong>For parents and helpers.</strong> Call out a sign ("forte!", "staccato!", "fermata!") while your child plays a simple tune, and let them change their playing at once. It is a fun game and builds quick reactions to the page.</div>
<h4>Self-test</h4>
<ol><li>Put in order from soft to loud: mf, pp, f, p.</li><li>A curved line joins two Gs. What do you do?</li><li>What does D.C. al Fine tell you?</li></ol>`,
      steps: [
        { say: "Notes tell you what to play. Signs tell you how: loud or soft, smooth or short, where to wait and where to go back. Today you learn the signs you will meet in hymns." },
        { say: "Dynamics are about loudness. P means piano, soft. F means forte, loud. M means mezzo, moderately.",
          task: { type: 'quiz', q: 'Which order goes from softest to loudest?', options: ['pp, p, mp, mf, f, ff', 'p, pp, mf, mp, f, ff', 'ff, f, mf, mp, p, pp', 'mp, p, pp, f, mf, ff'], answer: 0, explain: 'pp (very soft), p (soft), mp (moderately soft), mf (moderately loud), f (loud), ff (very loud).' } },
        { say: "Play middle C five times: very softly, then a little louder each time, until it is loud. Loudness comes from the speed of the key going down, not from pressing hard after it is down. Then play it back.",
          kb: { show: ['C4'], fingers: { C4: 3 }, hand: 'R', labels: 'letter' },
          task: { type: 'echo', notes: 'C4q C4q C4q C4q C4w' } },
        { say: "Staccato notes have a dot. They are short and bouncy, like raindrops. Listen, then play them back, bouncing off each key.",
          task: { type: 'echo', notes: 'C4e Re E4e Re G4e Re E4e Re | C4h' } },
        { say: "Now the most confused pair: tie and slur. A tie joins two notes of the same pitch: play once and hold. Listen to two separate notes, then the same two notes tied.",
          task: { type: 'listen', notes: 'G4h G4h | G4w' } },
        { say: "Check your understanding.",
          task: { type: 'quiz', q: 'A curved line joins two notes. Both are G on line 2. What do you do?', options: ['Play G twice, smoothly', 'Play G once and hold it for both values', 'Play the two notes staccato', 'Skip the second note and rest'], answer: 1, explain: 'Same pitch means it is a tie: play once and hold for the total length. Different pitches would be a slur: play them smoothly connected.' } },
        { say: "The fermata looks like a bird's eye. It means hold this note longer, until it feels right. In hymns it often marks the end of a line, a place to breathe.",
          task: { type: 'quiz', q: 'What does a fermata mean?', options: ['Play very fast', 'Hold the note longer than its value, then continue', 'Play an octave higher', 'Repeat the bar'], answer: 1, explain: 'A fermata means pause and hold. In hymns and chorales it often marks the end of a line of words, where everyone breathes together.' } },
        { say: "Repeat signs are double barlines with two dots. They send you back to play a section again.",
          task: { type: 'quiz', q: 'A piece has a first ending and a second ending. What do you play?', options: ['Both endings every time', 'The first ending the first time; on the repeat, skip it and play the second ending', 'Only the second ending', 'The second ending first'], answer: 1, explain: 'First time through, play ending 1 and repeat. Second time, jump over ending 1 and play ending 2.' } },
        { say: "D C al Fine is Italian: go back to the beginning, and play until the word Fine.",
          task: { type: 'quiz', q: 'What does "D.C. al Fine" mean?', options: ['Play louder until the end', 'Go back to the beginning and play until "Fine"', 'Go to the coda', 'Play the last line twice'], answer: 1, explain: 'Da capo means "from the head", the beginning. Play from the start until you reach the word Fine, which means the end.' } },
        { say: "A sharp, flat or natural written inside the music is called an accidental. How long does it last?",
          task: { type: 'quiz', q: 'An F sharp is written at the start of a bar. Later in the same bar there is another F (same line) with no sign. What do you play?', options: ['F natural', 'F sharp', 'It depends on the hand', 'F flat'], answer: 1, explain: 'An accidental lasts until the end of the bar for that note. The barline cancels it, and a natural sign cancels it too.' } },
        { say: "And sharps or flats right after the clef, on every line, are the key signature. They apply to every note of that name, in every octave, for the whole piece.",
          task: { type: 'quiz', q: 'There is one sharp on the F line right after the clef on every line. What does it mean?', options: ['Only the first F is sharp', 'Every F in the piece, in every octave, is F sharp', 'Play the whole piece louder', 'The piece is in F'], answer: 1, explain: 'That is a key signature: every F is F sharp throughout the piece, unless a natural sign cancels it for a bar. You will learn key signatures in level 6.' } },
        { say: "Level four review! Read notes anywhere on the grand staff. You have come so far: from five plain lines to reading the whole keyboard.",
          task: { type: 'read', clef: 'grand', pool: ['C2', 'G2', 'B2', 'C3', 'E3', 'F3', 'A3', 'C4', 'D4', 'E4', 'G4', 'B4', 'C5', 'D5', 'F5', 'A5', 'C6'], count: 16 } }
      ],
      practice: ['Daily for 5 days: play any song you know four ways: p, f, staccato and legato.', 'Open a hymnal and hunt for signs: find a fermata, a tie, a slur, a repeat sign, a dynamic marking and a key signature.', 'Note-reading trainer: grand staff, all notes, 5 minutes. Keep a note of your best score in your practice journal.'],
      check: ['I can order the dynamics from pp to ff and play them', 'I can tell a tie from a slur and play each correctly', 'I know what a fermata, staccato and accent mean', 'I can follow repeat signs, first and second endings, and D.C. al Fine', 'I know how long an accidental lasts'],
      devotion: { ref: 'Psalm 46:10 (KJV)', text: 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.', thought: 'The fermata is music\'s way of saying "be still". The whole congregation waits, breathes and listens together. Our lives need fermatas too: moments when we stop rushing and simply know that He is God. Let every fermata remind you to pause and worship.' }
    }
  ]
});
