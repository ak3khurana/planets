(window.SH = window.SH || { levels: [], songs: [] }).levels.push({
  level: 1,
  title: 'Keyboard geography',
  subtitle: 'Finding every key by its neighbours',
  verse: { ref: 'Psalm 16:6 (KJV)', text: "The lines are fallen unto me in pleasant places; yea, I have a goodly heritage." },
  intro: `<p>Sixty-one keys can look like a long wall of identical teeth. In this level they become a map you can read at a glance, and soon even with your eyes closed. You will learn which way is high and low, how the black keys fall into groups of two and three, the names of all seven white keys, where middle C lives on your 61-key keyboard, what an octave is, and how sharps, flats, half steps and whole steps work.</p>
<p>Great pianists do not count keys. They find them instantly by landmarks, the way you find your own front door without counting houses. That is the skill you will build here, with short, playful daily drills.</p>
<p><strong>By the end of this level you will be able to:</strong></p>
<ul>
<li>hear whether a note is higher or lower;</li>
<li>find any white key, in any octave, in about two seconds;</li>
<li>find middle C and name every C from C2 to C7;</li>
<li>name black keys as sharps and flats, and play half steps and whole steps.</li>
</ul>`,
  lessons: [

    // ───────────────────────────── L1-1 ─────────────────────────────
    {
      id: 'L1-1',
      title: 'High and low',
      minutes: 12,
      goals: [
        'Know that keys to the right sound higher and keys to the left lower',
        'Tell pitch (high or low) apart from volume (loud or soft)',
        'Hear whether a second note is higher or lower than the first'
      ],
      read: `<h3>What is pitch?</h3>
<p>Every sound is a vibration: a guitar string trembling, the air inside a flute, your own vocal cords, and inside a digital keyboard, a recording of real piano strings. Fast vibrations sound <strong>high</strong>; slow vibrations sound <strong>low</strong>. This highness or lowness is called <strong>pitch</strong>.</p>
<p>The lowest key on your keyboard, <span class="key">C2</span>, vibrates about 65 times every second. The highest, <span class="key">C7</span>, vibrates about 2,093 times a second. Big, heavy things usually make low sounds: a lion’s roar, a church bell, a man’s voice, a tuba. Small, light things make high sounds: a sparrow, a tiny bell, a child’s voice, a piccolo.</p>
<h3>Which way is up?</h3>
<p>On every keyboard and piano in the world, <strong>to the right is higher and to the left is lower</strong>. Musicians say “go up” when they mean move to the right, and “go down” when they mean move to the left, even though your hand moves sideways. When you learn to read music, you will see that higher notes are written higher on the page.</p>
<div class="warn"><strong>Watch out.</strong> Many beginners mix up <em>high</em> with <em>loud</em> and <em>low</em> with <em>soft</em>, because people say “turn it up” when they mean louder. These are completely different. A low note can be very loud, like thunder, and a high note can be very soft, like a distant bird. <strong>Pitch</strong> is high or low. <strong>Volume</strong> is loud or soft. Keep the two words separate from today.</div>
<h3>The three regions of your keyboard</h3>
<table>
<tr><th>Region</th><th>Where</th><th>Sounds like</th><th>Used for</th></tr>
<tr><td>Low (bass)</td><td>the left third</td><td>deep, rumbling, like a bear</td><td>bass notes in the left hand, the floor of the music</td></tr>
<tr><td>Middle</td><td>around middle C</td><td>like singing voices</td><td>melodies; most hymns live here</td></tr>
<tr><td>High (treble)</td><td>the right third</td><td>bright and sparkling, like birds</td><td>decorations, descants, bell sounds</td></tr>
</table>
<p>Most congregations sing roughly between middle C and the D or E about an octave above it. That is why hymn melodies sit in the middle of the keyboard, while the left hand plays deeper bass notes below them.</p>
<div class="why"><strong>Why it works.</strong> Hearing “higher or lower” is the very first step towards playing by ear, singing in tune and reading music, because every melody is a journey of ups and downs. A few minutes of ear games each day grow surprisingly quickly: the brain’s hearing areas love patterns and sharpen with use.</div>
<div class="kid"><strong>For young players.</strong> Play Animal Parade. With your left hand, make a big bear stomp slowly on the low keys. With your right hand, make a little bird hop quickly on the high keys. Then try an elephant (very low), a cat (middle) and a mouse (very high). Can a helper with closed eyes guess which animal you are?</div>
<div class="tip"><strong>Tip.</strong> Sing! Hum a low “hmm” and slide your voice up to a high “ooh,” like a siren. Feel the low sound buzz in your chest and the high sound in your head. Musicians who connect their voice to the keyboard learn melodies far faster; you will use your voice constantly in this course, even if you think you cannot sing.</div>
<div class="parent"><strong>For parents and helpers.</strong> Play the ear game at odd moments: play two keys, and your child says “higher” or “lower,” first with eyes open, then closed. Some children need weeks before this is reliable, especially when the two notes are close together. That is normal; keep it light and fun.</div>`,
      steps: [
        { say: "Every sound is a vibration. Slow vibrations sound low, and fast vibrations sound high. Musicians call this pitch. Listen to the lowest key on your keyboard, and then the highest.",
          kb: { show: ['C2', 'C7'], labels: 'letter' },
          task: { type: 'listen', notes: 'C2h C7h' } },
        { say: "On every keyboard, to the right is higher and to the left is lower. Going right, we say up. Going left, we say down. Listen to a big bear walking slowly on the low keys.",
          task: { type: 'listen', notes: 'C2q D2q E2q F2q | G2w' } },
        { say: "And now a little bird hopping on the high keys.",
          task: { type: 'listen', notes: 'C6e D6e E6e F6e G6e F6e E6e D6e | C6w' } },
        { say: "A quick question.",
          task: { type: 'quiz', q: 'Which direction on the keyboard goes higher?',
            options: ['To the left', 'To the right', 'Towards you', 'Away from you'], answer: 1,
            explain: 'To the right is higher, or up. To the left is lower, or down.' } },
        { say: "Now find the edges of your instrument. Press the lowest key, at the far left, and then the highest key, at the far right.",
          kb: { show: ['C2', 'C7'], labels: 'letter' },
          task: { type: 'press', notes: ['C2', 'C7'], together: false } },
        { say: "Time for Animal Parade. With your left hand, make a bear stomp on the low keys. With your right hand, make a bird hop on the high keys. Then a mouse, very high, and an elephant, very low.",
          task: { type: 'free', prompt: 'Animal Parade: bear (low, slow), bird (high, quick), mouse (very high), elephant (very low).', seconds: 45 } },
        { say: "Now a tricky one. Be careful not to mix up high with loud.",
          task: { type: 'quiz', q: 'A thunderclap is very loud and very deep. Is its pitch high or low?',
            options: ['High, because it is loud', 'Low, because it is deep', 'It has no pitch', 'High and low at the same time'], answer: 1,
            explain: 'Thunder is loud, but its pitch is low. Pitch is high or low; volume is loud or soft. They are different things.' } },
        { say: "Let us train your ears. I will play two notes. Tell me whether the second note is higher or lower than the first. Listen carefully, and sing the two notes quietly if it helps.",
          task: { type: 'ear', mode: 'highlow', count: 6 } },
        { say: "Well done. Another round. This time, close your eyes while you listen, then open them to answer.",
          task: { type: 'ear', mode: 'highlow', count: 8 } },
        { say: "Wherever you go, high or low, God is with you. Paul wrote that neither height nor depth can separate us from the love of God in Christ Jesus. Every note on this keyboard, from the lowest to the highest, can praise Him." }
      ],
      practice: [
        'Daily: play Animal Parade for one minute, using the whole keyboard.',
        'Daily: one round of the high and low ear drill in the Ear trainer.',
        'Sing a siren from your lowest to your highest note, then play a siren from C2 to C7.',
        'Ask a helper to play two keys while your eyes are closed; say “higher” or “lower” ten times.'
      ],
      check: [
        'I can show which direction is higher and which is lower',
        'I can find the lowest and highest keys',
        'I can explain the difference between pitch and volume',
        'I can tell whether a second note is higher or lower, most of the time'
      ],
      devotion: { ref: 'Romans 8:39 (KJV)', text: "Nor height, nor depth, nor any other creature, shall be able to separate us from the love of God, which is in Christ Jesus our Lord.", thought: 'From the deepest bass note to the highest sparkle, the whole keyboard is one instrument. In the same way, there is no high place or low place in life where God’s love cannot reach you.' }
    },

    // ───────────────────────────── L1-2 ─────────────────────────────
    {
      id: 'L1-2',
      title: 'Black keys in twos and threes',
      minutes: 15,
      goals: [
        'See and feel the groups of two and three black keys',
        'Play the groups with the right fingers in both hands',
        'Know there are 25 black keys on a 61-key keyboard'
      ],
      read: `<h3>The pattern that makes the map</h3>
<p>Look at your keyboard. The white keys sit side by side in one long row. The black keys are raised, narrower and set further back, and, most importantly, they come in <strong>groups of two and groups of three</strong>, one after another, all the way along: two, three, two, three. Between each group there is a gap where two white keys touch with no black key between them.</p>
<p>Your 61-key keyboard has five groups of two and five groups of three: 25 black keys in all. This pattern is your map. Without it, every white key would look the same and you would have to count from the end. With it, you can find any key instantly, and soon without even looking.</p>
<div class="kid"><strong>For young players.</strong> The groups of two are the <strong>twins</strong>, and the groups of three are the <strong>triplets</strong>. Twins, triplets, twins, triplets: they live along one long street, and every twin house looks exactly like every other twin house. When you know one, you know them all!</div>
<h3>Playing the groups</h3>
<ul>
<li><strong>Twins:</strong> right hand fingers 2 and 3; left hand fingers 3 and 2.</li>
<li><strong>Triplets:</strong> right hand fingers 2, 3 and 4; left hand fingers 4, 3 and 2.</li>
<li>Play on the flat top of each black key, a little in from its front tip, with curved fingers.</li>
<li>To move from group to group, let the arm carry the hand. The fingers keep their shape, like a little bridge being carried along.</li>
<li>When you play a whole group together, every finger lands at the same moment with the same gentle weight.</li>
</ul>
<h3>Feel the map</h3>
<p>Expert pianists rarely look at their hands. They find keys by touch: their fingertips feel the raised black keys and the gaps between the groups. Begin now. Close your eyes, lay fingers 2 and 3 lightly on the black keys and slide along. Can you feel when you are on twins and when on triplets?</p>
<div class="why"><strong>Why it works.</strong> The brain recognises patterns far faster than it counts. Grouping things into twos and threes is the same trick that makes a telephone number easy to remember. When you explore with closed eyes, your brain builds a touch map of the keyboard. Later, when your eyes are busy reading music, that touch map will guide your hands.</div>
<div class="warn"><strong>Watch out.</strong> Do not flatten your fingers to reach the black keys, and do not poke them with one stiff finger. Keep the hand shape from Level 0 and move the whole arm from group to group. If one finger of a group sounds late, prepare all the fingers on the keys first, then let them go down together.</div>
<div class="tip"><strong>Tip.</strong> On many old harpsichords the colours were the other way round: black natural keys and white sharps. Colour does not matter; the pattern of twos and threes is what every keyboard in history has shared. Learn the pattern, and you can sit at any keyboard in the world, even an unfamiliar church organ, and find your way.</div>
<h3>Why are some keys black?</h3>
<p>The white keys carry the seven letter names you will learn in the next lessons. The black keys are the in-between notes. They sit only where two white keys are a whole step apart, which is why the gaps fall where they do. You will understand this fully in Lesson 6. For now, enjoy the twins and triplets.</p>
<h3>Self-test</h3>
<p>Can you play every set of twins from the bottom to the top of the keyboard with right-hand fingers 2 and 3? Every set of triplets with left-hand fingers 4, 3 and 2? With your eyes closed, can you tell twins from triplets by touch alone?</p>`,
      steps: [
        { say: "Look at the black keys. They are not spread out evenly. They come in groups of two and groups of three: twins and triplets, twins and triplets, all the way along the keyboard.",
          kb: { show: ['C#4', 'D#4', 'F#4', 'G#4', 'A#4'], labels: 'none' } },
        { say: "Put right-hand fingers two and three on the glowing twins near the middle of the keyboard. Prepare both fingers on the keys, then play them together, gently.",
          kb: { show: ['C#4', 'D#4'], fingers: { 'C#4': 2, 'D#4': 3 }, hand: 'R', labels: 'finger' },
          play: '[C#4D#4]h',
          task: { type: 'press', notes: ['C#4', 'D#4'], together: true } },
        { say: "Now the triplets, just to the right. Right-hand fingers two, three and four. Prepare, then play all three together.",
          kb: { show: ['F#4', 'G#4', 'A#4'], fingers: { 'F#4': 2, 'G#4': 3, 'A#4': 4 }, hand: 'R', labels: 'finger' },
          play: '[F#4G#4A#4]h',
          task: { type: 'press', notes: ['F#4', 'G#4', 'A#4'], together: true } },
        { say: "Let us climb the twins. Play each pair, finger two then finger three, and move your whole hand up to the next twins. Keep the hand shape as the arm carries it.",
          play: 'C#4q/2 D#4q/3 C#5q/2 D#5q/3 C#6q/2 D#6h/3',
          task: { type: 'sequence', notes: 'C#4 D#4 C#5 D#5 C#6 D#6', fingers: '2 3 2 3 2 3', hand: 'R', reps: 1 } },
        { say: "Now the left hand. Put left-hand finger three on the left twin and finger two on the right twin, below the middle of the keyboard. Play them together.",
          kb: { show: ['C#3', 'D#3'], fingers: { 'C#3': 3, 'D#3': 2 }, hand: 'L', labels: 'finger' },
          play: '[C#3D#3]h',
          task: { type: 'press', notes: ['C#3', 'D#3'], together: true } },
        { say: "And the left-hand triplets: fingers four, three and two. Together.",
          kb: { show: ['F#3', 'G#3', 'A#3'], fingers: { 'F#3': 4, 'G#3': 3, 'A#3': 2 }, hand: 'L', labels: 'finger' },
          play: '[F#3G#3A#3]h',
          task: { type: 'press', notes: ['F#3', 'G#3', 'A#3'], together: true } },
        { say: "Let the left hand walk down the triplets. Play two, three, four on each group, from the right, and move down to the next triplets.",
          play: 'A#3q/2 G#3q/3 F#3q/4 A#2q/2 G#2q/3 F#2h/4',
          task: { type: 'sequence', notes: 'A#3 G#3 F#3 A#2 G#2 F#2', fingers: '2 3 4 2 3 4', hand: 'L', reps: 1 } },
        { say: "Count with me.",
          task: { type: 'quiz', q: 'How many groups of two black keys (twins) are on a 61-key keyboard?',
            options: ['Three', 'Five', 'Seven', 'Ten'], answer: 1,
            explain: 'Five twins and five triplets. Count them from left to right to check.' } },
        { say: "And now the total.",
          task: { type: 'quiz', q: 'How many black keys are there altogether?',
            options: ['20', '25', '36', '61'], answer: 1,
            explain: 'Five twins make ten keys, and five triplets make fifteen. Ten plus fifteen is twenty-five. The other thirty-six keys are white.' } },
        { say: "Now find the map by touch. Close your eyes. Slide fingers two and three gently along the black keys. Say twins or triplets each time you feel a group. Try both hands.",
          task: { type: 'free', prompt: 'Eyes closed: feel along the black keys and say “twins” or “triplets” for each group.', seconds: 45 } },
        { say: "Twos and threes are everywhere on your keyboard. Jesus promised that where two or three are gathered together in His name, He is there in the midst of them. Every time you see the twins and triplets, remember you are never practising alone." }
      ],
      practice: [
        'Daily: play every set of twins, bottom to top, with right-hand fingers 2 and 3, then with left-hand fingers 3 and 2.',
        'Daily: play every set of triplets with right-hand 2-3-4 and left-hand 4-3-2.',
        'Daily: one minute with eyes closed, naming twins and triplets by touch.',
        'Play the twins and triplets as chords, softly, then strongly, listening that all notes start together.'
      ],
      check: [
        'I can point to every group of two and every group of three',
        'I can play twins and triplets with the correct fingers in both hands',
        'I can tell twins from triplets with my eyes closed',
        'I know my keyboard has 25 black keys and 36 white keys'
      ],
      devotion: { ref: 'Matthew 18:20 (KJV)', text: "For where two or three are gathered together in my name, there am I in the midst of them.", thought: 'Twos and threes give the whole keyboard its shape. Small gatherings of two or three believers have given shape to the church for two thousand years. God delights to meet with small groups, and with one child at one keyboard.' }
    },

    // ───────────────────────────── L1-3 ─────────────────────────────
    {
      id: 'L1-3',
      title: 'Finding C and D',
      minutes: 15,
      goals: [
        'Find every C: the white key just left of the twins',
        'Find every D: the white key between the twins',
        'Find keys by landmark, never by counting'
      ],
      read: `<h3>C: the doorway on the left of the twins</h3>
<p>Find any group of two black keys. The white key <strong>just to the left</strong> of the twins is called <span class="key">C</span>. Think of the twins as a little house and C as the doorway on its left side. Every C on the keyboard stands in exactly the same place, beside its own pair of twins. Your keyboard has six Cs, because it begins and ends on C.</p>
<h3>D: Daniel between the lions</h3>
<p>The white key <strong>between</strong> the two black twins is <span class="key">D</span>. Picture Daniel standing calmly between two lions. The lions could not touch him, because God “shut the lions’ mouths” (Daniel 6:22). D is always held safely between the twins. Your keyboard has five Ds.</p>
<div class="kid"><strong>For young players.</strong> Doorway and Daniel: “C is the doorway, D is Daniel in the den.” Touch a set of twins and say “doorway, Daniel” as you play C, then D. Do it on every set of twins from the bottom to the top of the keyboard, then race a helper.</div>
<h3>Why start with C?</h3>
<p>C is the home note of the most familiar scale in music, C major, which uses only the white keys from one C to the next. Each octave number also begins on C, as you will see in Lesson 5. Most beginner music starts around the C in the middle of the keyboard. In Indian music, many keyboard players call C <em>safed ek</em>, “white one,” and when C is chosen as <em>Sa</em>, the white keys give the familiar Sa, Re, Ga, Ma. Find C instantly and you can find anything.</p>
<h3>How to find a key fast</h3>
<ol>
<li>Look, or feel, for the black-key group first: twins or triplets?</li>
<li>Then the side: to the left, between, or to the right?</li>
<li>Then press with a curved finger, in the middle of the white key’s width.</li>
</ol>
<p>Never find a key by counting white keys from the end of the keyboard. It is slow, and it breaks down as soon as you are in a different part of the keyboard.</p>
<div class="warn"><strong>Watch out.</strong> The most common mistake is to choose the white key to the left of the <em>triplets</em> instead of the twins. That key is F, not C. Always check: C has <strong>two</strong> black keys on its right; F has <strong>three</strong>.</div>
<div class="why"><strong>Why it works.</strong> Using a landmark, “next to the twins,” instead of counting is how your brain finds any place quickly. You know your house by the tree beside it, not by counting houses from the end of the street. Landmarks become automatic; counting never does. Saying the name aloud as you press adds sound to sight and touch, and memories stored three ways last longer.</div>
<div class="tip"><strong>Tip.</strong> Find Cs by touch. With your eyes closed, slide a finger along the black keys. When you feel a pair of twins, drop to the white key just left of them. Pianists use this “feel and drop” trick to find notes while their eyes stay on the music.</div>
<div class="parent"><strong>For parents and helpers.</strong> Make it a game: call out “C!” or “D!” and point to a region, low, middle or high. Time how many seconds it takes. Celebrate when the time goes down, not only when the answer is right.</div>
<h3>Self-test</h3>
<p>Can you play all six Cs, left to right, in under ten seconds? All five Ds? With eyes closed, can you find any C by feeling for the twins?</p>`,
      steps: [
        { say: "Every C lives just to the left of a pair of twins. C is the doorway on the left of the twins. Listen to the C in the middle of your keyboard.",
          kb: { show: ['C4', 'C#4', 'D#4'], labels: 'letter' },
          play: 'C4h' },
        { say: "Press that C, beside the twins in the middle of the keyboard. Use finger three, curved, in the middle of the key.",
          kb: { show: ['C4'], labels: 'letter' },
          task: { type: 'press', notes: ['C4'] } },
        { say: "Now find every C on your keyboard. There are six. Start at the bottom and work your way up. Look for each pair of twins, then step to the doorway on the left.",
          task: { type: 'find', pc: 'C' } },
        { say: "Now D. D is the white key between the twins, like Daniel standing safely between two lions. Listen.",
          kb: { show: ['D4', 'C#4', 'D#4'], labels: 'letter' },
          play: 'D4h' },
        { say: "Press the D in the middle of the keyboard.",
          kb: { show: ['D4'], labels: 'letter' },
          task: { type: 'press', notes: ['D4'] } },
        { say: "Now find every D. There are five, one inside every pair of twins.",
          task: { type: 'find', pc: 'D' } },
        { say: "Doorway and Daniel! With your left hand, play C then D on the two lowest pairs of twins. Say C, D, aloud as you go.",
          play: 'C2q D2q C3q D3h',
          task: { type: 'sequence', notes: 'C2 D2 C3 D3', hand: 'L', reps: 1 } },
        { say: "Now the right hand, on the three higher pairs of twins: C, D, moving up.",
          play: 'C4q D4q C5q D5q C6q D6h',
          task: { type: 'sequence', notes: 'C4 D4 C5 D5 C6 D6', hand: 'R', reps: 1 } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'C is the white key just to the ___ of the two black keys.',
            options: ['right', 'left', 'middle', 'top'], answer: 1,
            explain: 'C is the doorway on the left of the twins.' } },
        { say: "And watch out for this one.",
          task: { type: 'quiz', q: 'You found a white key with three black keys just to its right. Which key is it?',
            options: ['C', 'D', 'F', 'B'], answer: 2,
            explain: 'That is F, left of the triplets. C always has two black keys, the twins, on its right.' } },
        { say: "Now feel and drop. Close your eyes. Slide your finger along the black keys. When you feel twins, drop to the white key on their left and play it. Find as many Cs as you can.",
          task: { type: 'free', prompt: 'Eyes closed: feel for twins, drop to the left, play C. Repeat all over the keyboard.', seconds: 40 } },
        { say: "Speed round! Find every C again, as quickly as you can, without counting.",
          task: { type: 'find', pc: 'C' } },
        { say: "Jesus said, I am the door. C is the doorway into every octave, and Jesus is the doorway into life with God. Every time you find C, remember who opened the door for you." }
      ],
      practice: [
        'Daily: play all six Cs and all five Ds, left to right and right to left, saying the names aloud.',
        'Daily: “feel and drop” with eyes closed, ten Cs.',
        'Ask a helper to call “C” or “D” with a region (low, middle, high) and time yourself.',
        'Play “doorway, Daniel” on every set of twins with each hand.'
      ],
      check: [
        'I can find every C, left of the twins, without counting',
        'I can find every D, between the twins',
        'I never confuse C with F',
        'I can find C with my eyes closed'
      ],
      devotion: { ref: 'John 10:9 (KJV)', text: "I am the door: by me if any man enter in, he shall be saved, and shall go in and out, and find pasture.", thought: 'C is the doorway through which we enter every octave of the keyboard. Jesus calls Himself the door: through Him we enter God’s house, and find rest and pasture. Learn your Cs, and remember your Door.' }
    },

    // ───────────────────────────── L1-4 ─────────────────────────────
    {
      id: 'L1-4',
      title: 'E, F, G, A and B: the musical alphabet',
      minutes: 18,
      goals: [
        'Name all seven white keys by their black-key landmarks',
        'Say the musical alphabet forwards and backwards quickly',
        'Know that E–F and B–C have no black key between them'
      ],
      read: `<h3>Only seven letters</h3>
<p>Music uses only the first seven letters of the alphabet: <strong>A B C D E F G</strong>. After G, the pattern starts again with A. So the white keys, from left to right, read: … C D E F G A B C D E F G A B C … Going up, to the right, you say the alphabet forwards. Going down, to the left, you say it backwards: G F E D C B A G…</p>
<p>Why do pianists start at C if the alphabet starts at A? Long ago, the lowest note in common use was called A. Centuries later, the scale starting on C became the most important “home,” so the keyboard is now usually learned from C.</p>
<h3>The whole family</h3>
<table>
<tr><th>Key</th><th>Where it lives</th><th>Picture</th></tr>
<tr><td>C</td><td>left of the twins</td><td>the Doorway</td></tr>
<tr><td>D</td><td>between the twins</td><td>Daniel between the lions</td></tr>
<tr><td>E</td><td>right of the twins</td><td>the Exit on the other side</td></tr>
<tr><td>F</td><td>left of the triplets</td><td>the Front gate of the triplets</td></tr>
<tr><td>G</td><td>between the first and second black keys of the triplets</td><td>the first Guest inside</td></tr>
<tr><td>A</td><td>between the second and third black keys of the triplets</td><td>the second guest</td></tr>
<tr><td>B</td><td>right of the triplets</td><td>the Back gate</td></tr>
</table>
<div class="kid"><strong>For young players.</strong> Walk down the street: knock at the Doorway (C), greet Daniel (D), leave by the Exit (E). At the next house, open the Front gate (F), meet the two Guests (G and A), and leave by the Back gate (B), and you are at the next Doorway (C)! Tell the story out loud as you play.</div>
<h3>Two pairs with no black key</h3>
<p>Between <span class="key">E</span> and <span class="key">F</span>, and between <span class="key">B</span> and <span class="key">C</span>, there is no black key. These white keys touch directly. Remember “<strong>E–F and B–C</strong>.” You will meet these two pairs again and again, in scales, chords and key signatures.</p>
<h3>Letters, solfège and sargam</h3>
<p>Different traditions name the same notes in different ways. With C as the home note:</p>
<table>
<tr><th>Letter</th><td>C</td><td>D</td><td>E</td><td>F</td><td>G</td><td>A</td><td>B</td></tr>
<tr><th>Solfège</th><td>Do</td><td>Re</td><td>Mi</td><td>Fa</td><td>Sol</td><td>La</td><td>Ti</td></tr>
<tr><th>Sargam</th><td>Sa</td><td>Re</td><td>Ga</td><td>Ma</td><td>Pa</td><td>Dha</td><td>Ni</td></tr>
</table>
<p>Letter names are fixed: C is always the doorway beside the twins. Do and Sa can move to whichever key you choose as home, which you will use later for Indian songs and playing by ear. In this app you can switch the key labels between letters, solfège and sargam.</p>
<div class="warn"><strong>Watch out.</strong> Most people know the alphabet forwards but freeze going backwards: “C, B… um…” Melodies go down as often as up, so practise the backwards alphabet until it is as quick as forwards: G F E D C B A. And keep F and C apart: F is by the triplets, C by the twins.</div>
<div class="why"><strong>Why it works.</strong> Saying the letter aloud as you play links three things in the brain: the sound, the place and the name. Memories stored in several ways at once are stronger and quicker to recall. The little stories help too: the brain remembers pictures and stories far better than lists.</div>
<div class="tip"><strong>Tip.</strong> In Germany, B is called H, and B♭ is called B. That is how Johann Sebastian Bach could spell his own name in music: B♭, A, C, B (B–A–C–H). If you ever play from German music, remember the H!</div>
<div class="parent"><strong>For parents and helpers.</strong> Spell short words on the keyboard together: CAB, BAG, BED, FACE, CAGE, ABBA. Your child finds each letter in order, in any octave.</div>`,
      steps: [
        { say: "Music uses only seven letters: A, B, C, D, E, F, G. After G, we start again with A. Here are the seven white keys from C, with their names.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'], labels: 'letter' } },
        { say: "E is the exit on the right of the twins. Now find every E on your keyboard. There are five.",
          kb: { show: ['E4', 'C#4', 'D#4'], labels: 'letter' },
          play: 'E4h',
          task: { type: 'find', pc: 'E' } },
        { say: "F is the front gate of the triplets: the white key just to the left of the three black keys. Find every F.",
          kb: { show: ['F4', 'F#4', 'G#4', 'A#4'], labels: 'letter' },
          play: 'F4h',
          task: { type: 'find', pc: 'F' } },
        { say: "G and A are the two guests inside the triplets. G comes first, between the first and second black keys. Find every G.",
          kb: { show: ['G4', 'A4', 'F#4', 'G#4', 'A#4'], labels: 'letter' },
          play: 'G4h',
          task: { type: 'find', pc: 'G' } },
        { say: "A is the second guest, between the second and third black keys of the triplets. Find every A.",
          kb: { show: ['A4', 'G#4', 'A#4'], labels: 'letter' },
          play: 'A4h',
          task: { type: 'find', pc: 'A' } },
        { say: "B is the back gate, just to the right of the triplets. Find every B.",
          kb: { show: ['B4', 'A#4'], labels: 'letter' },
          play: 'B4h',
          task: { type: 'find', pc: 'B' } },
        { say: "Now walk up the alphabet from middle C to the next C, using finger three for every key, hopping gently. Say each letter aloud: C, D, E, F, G, A, B, C.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], labels: 'letter' },
          play: 'C4q D4q E4q F4q G4q A4q B4q C5q',
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4 A4 B4 C5', fingers: '3 3 3 3 3 3 3 3', hand: 'R', reps: 1 } },
        { say: "And now backwards, from the high C down to middle C. This is the hard direction, so say the letters slowly: C, B, A, G, F, E, D, C.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], labels: 'letter' },
          play: 'C5q B4q A4q G4q F4q E4q D4q C4q',
          task: { type: 'sequence', notes: 'C5 B4 A4 G4 F4 E4 D4 C4', fingers: '3 3 3 3 3 3 3 3', hand: 'R', reps: 1 } },
        { say: "A question.",
          task: { type: 'quiz', q: 'What comes after G in the musical alphabet?',
            options: ['H', 'A', 'C', 'F'], answer: 1,
            explain: 'After G, the musical alphabet starts again at A.' } },
        { say: "And another.",
          task: { type: 'quiz', q: 'Which two pairs of white keys have NO black key between them?',
            options: ['C–D and F–G', 'E–F and B–C', 'D–E and A–B', 'G–A and C–D'], answer: 1,
            explain: 'E and F, and B and C, touch with no black key between them. Remember: E–F and B–C.' } },
        { say: "Now spell a word with your keys. The Bible tells us that God's children cry, Abba, Father. Spell Abba: A, B, B, A. Use the A and B just above middle C.",
          kb: { show: ['A4', 'B4'], labels: 'letter' },
          play: 'A4q B4q B4q A4h',
          task: { type: 'sequence', notes: 'A4 B4 B4 A4', hand: 'R', reps: 1 } },
        { say: "Here are the same keys with solfège names, do, re, mi, fa, sol, la, ti, and in sargam, sa, re, ga, ma, pa, dha, ni. You can switch the labels any time in the app.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'], labels: 'sargam' } },
        { say: "Jesus said, I am Alpha and Omega, the beginning and the end. The musical alphabet goes round and round, but He was there before the first note, and He will be there after the last." }
      ],
      practice: [
        'Daily: find every E, F, G, A and B, saying each name aloud.',
        'Daily: say the musical alphabet backwards from G three times, then play it backwards from C5 to C4.',
        'Spell CAB, BAG, BED, FACE and ABBA on the keyboard, in three different octaves.',
        'Tell the Doorway–Daniel–Exit–Front gate–Guests–Back gate story to someone while you play.'
      ],
      check: [
        'I can name any white key from its black-key landmark',
        'I can say the musical alphabet forwards and backwards quickly',
        'I know that E–F and B–C have no black key between them',
        'I can spell a short word on the keyboard'
      ],
      devotion: { ref: 'Revelation 22:13 (KJV)', text: "I am Alpha and Omega, the beginning and the end, the first and the last.", thought: 'Alpha and Omega are the first and last letters of the Greek alphabet. The musical alphabet goes round and round like the days of our lives, but Christ is the beginning and the end of every song. Let Him be first in your practice and last in your praise.' }
    },

    // ───────────────────────────── L1-5 ─────────────────────────────
    {
      id: 'L1-5',
      title: 'Octaves and middle C on 61 keys',
      minutes: 18,
      goals: [
        'Find middle C (C4), the third C from the left',
        'Understand what an octave is and why octaves sound alike',
        'Name every C from C2 to C7 and give any key its octave number'
      ],
      read: `<h3>What is an octave?</h3>
<p>Play any C, then the next C to the right. Count the white keys from the first C to the second, counting both ends: eight. <em>Octo</em> is Latin for eight (an octopus has eight arms), so this distance is called an <strong>octave</strong>. Two notes an octave apart share the same letter name and sound wonderfully alike: the same note, only higher. The reason is beautiful in its simplicity: the higher note vibrates exactly <strong>twice</strong> as fast. Middle C vibrates about 262 times a second, and the C above it about 523.</p>
<p>When men and women sing a hymn “together,” they are usually singing an octave apart without noticing. The two voices blend so perfectly that they seem to be one.</p>
<h3>Octave numbers</h3>
<p>To say exactly which C we mean, each note gets a number. The number goes up by one at every C.</p>
<table>
<tr><th>Key</th><th>Common name</th><th>Where on your keyboard</th></tr>
<tr><td>C2</td><td>low C</td><td>the lowest key, far left</td></tr>
<tr><td>C3</td><td>bass C</td><td>the second C; left-hand C position starts here</td></tr>
<tr><td>C4</td><td><strong>middle C</strong></td><td>the third C from the left</td></tr>
<tr><td>C5</td><td>treble C</td><td>the fourth C</td></tr>
<tr><td>C6</td><td>high C</td><td>the fifth C</td></tr>
<tr><td>C7</td><td>top C</td><td>the highest key, far right</td></tr>
</table>
<p>Every key between one C and the next shares that C’s number: C4, D4, E4, F4, G4, A4, B4, then C5. So the white key just <em>below</em> middle C is <strong>B3</strong>, not B4, because the number changes at C.</p>
<h3>Middle C</h3>
<p>Middle C is the most important landmark in music. Written music is built around it, the two hands often divide there, and both hands’ first positions are measured from it. On a 61-key keyboard, middle C is the <strong>third C from the left</strong>. It is often near the brand name, but do not trust the logo: count the Cs. Middle C is not the exact centre of a 61-key keyboard; the centre key is the F♯ just above it.</p>
<div class="warn"><strong>Watch out.</strong> Some manufacturers number octaves differently. Yamaha, for example, often calls middle C “C3” in its manuals and screens. It is the same key with a different label. In Skillful Hands, middle C is always C4, the international standard. Also make sure your keyboard’s Octave setting reads 0; otherwise the app will hear every note an octave too high or too low.</div>
<div class="kid"><strong>For young players.</strong> Middle C is home base. Every day, put your right thumb on middle C and say “Home!” Then visit the family: Grandpa Bass C below (deep voice) and Little Sister Treble C above (tiny voice). Same family name, different sizes!</div>
<div class="why"><strong>Why it works.</strong> Human ears in every culture hear octaves as “the same note,” one of the few things all the world’s music shares. Indian music has the same idea in its three registers, or <em>saptaks</em>: <em>mandra</em> (low), <em>madhya</em> (middle) and <em>taar</em> (high). Learning the octave numbers now gives you an exact address for every key, which note reading will depend on.</div>
<div class="tip"><strong>Tip.</strong> To jump an octave quickly, do not count eight keys. Let your eye jump to the next group of the same shape: from these twins to the next twins. Move the whole arm, and land with the finger already shaped. Experts move by groups, never by single keys.</div>
<h3>Self-test</h3>
<p>Find middle C in under two seconds. Play B3, the key just below it. Play C3, C4 and C5 and name each one. Find E4, then G3. Which number does the A just above middle C have? (A4.)</p>`,
      steps: [
        { say: "Here are all six Cs on your keyboard. Each one has a number. The lowest is C two, then C three, C four, C five, C six, and the highest is C seven.",
          text: 'The six Cs: C2, C3, C4, C5, C6, C7.',
          kb: { show: ['C2', 'C3', 'C4', 'C5', 'C6', 'C7'], labels: 'letter' } },
        { say: "Middle C is C four, the third C from the left. It is the most important landmark in music. Press middle C.",
          kb: { show: ['C4'], labels: 'letter' },
          task: { type: 'press', notes: ['C4'] } },
        { say: "Listen to middle C, then the C one octave higher, then both together. The higher one vibrates exactly twice as fast. They sound like the same note in two sizes.",
          task: { type: 'listen', notes: 'C4h C5h | [C4C5]w' } },
        { say: "Now play all six Cs from the bottom to the top, saying their names: C two, C three, C four, C five, C six, C seven. Move the whole arm, and let your eye jump from twins to twins.",
          play: 'C2q C3q C4q C5q C6q C7q',
          task: { type: 'sequence', notes: 'C2 C3 C4 C5 C6 C7', reps: 1 } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'On a 61-key keyboard, which C is middle C?',
            options: ['The first C on the left', 'The third C from the left', 'The key exactly in the middle', 'The last C on the right'], answer: 1,
            explain: 'Middle C, C four, is the third C from the left. The key exactly in the middle of sixty-one keys is actually the F sharp just above it.' } },
        { say: "Now find bass C, one octave below middle C, with your left hand. That is C three.",
          kb: { show: ['C3'], labels: 'letter' },
          task: { type: 'press', notes: ['C3'] } },
        { say: "And treble C, one octave above middle C, with your right hand. That is C five.",
          kb: { show: ['C5'], labels: 'letter' },
          task: { type: 'press', notes: ['C5'] } },
        { say: "A thinking question. Remember, the number changes at every C.",
          task: { type: 'quiz', q: 'What is the name of the white key just to the LEFT of middle C?',
            options: ['B4', 'B3', 'C3', 'A4'], answer: 1,
            explain: 'B three. The octave number changes at C, so the B just below C four belongs to octave three.' } },
        { say: "Octave jumps on F. Play every F from the bottom to the top: F two, F three, F four, F five, F six. Look for the front gate of each set of triplets.",
          play: 'F2q F3q F4q F5q F6h',
          task: { type: 'sequence', notes: 'F2 F3 F4 F5 F6', reps: 1 } },
        { say: "Now find two keys by their full names. First G three, the G just below middle C. Then E four, the E just above middle C.",
          text: 'Find G3, then E4.',
          task: { type: 'press', notes: ['G3', 'E4'], together: false } },
        { say: "One more question.",
          task: { type: 'quiz', q: 'Compared with a note, how fast does the same note one octave higher vibrate?',
            options: ['The same speed', 'Twice as fast', 'Eight times as fast', 'Half as fast'], answer: 1,
            explain: 'Twice as fast. That perfect two-to-one relationship is why octaves sound like the same note.' } },
        { say: "God is in the midst of His people; they shall not be moved. Middle C is the steady centre you can always return to. Let God be the centre of your life, the home you always come back to." }
      ],
      practice: [
        'Daily: find middle C in under two seconds, eyes open, then with eyes closed by feeling the twins.',
        'Daily: play all six Cs up and down, naming them C2 to C7.',
        'Daily: pick a letter (for example G) and play it in every octave, naming each one (G2, G3, G4…).',
        'Ask a helper to call keys with octave numbers, such as “A3,” “E4,” “C5,” and find them.'
      ],
      check: [
        'I can find middle C (C4) instantly',
        'I can explain what an octave is',
        'I can name every C from C2 to C7',
        'I know the key just below middle C is B3'
      ],
      devotion: { ref: 'Psalm 46:5 (KJV)', text: "God is in the midst of her; she shall not be moved: God shall help her, and that right early.", thought: 'Middle C is the steady centre every pianist returns to. God promises to be in the midst of His people, steady when everything else moves. When your playing or your day feels confusing, come back home to Him.' }
    },

    // ───────────────────────────── L1-6 ─────────────────────────────
    {
      id: 'L1-6',
      title: 'Half steps, whole steps, sharps and flats',
      minutes: 20,
      goals: [
        'Play half steps and whole steps anywhere on the keyboard',
        'Name black keys as sharps and flats',
        'Understand enharmonic names such as C♯ = D♭ and E♯ = F'
      ],
      read: `<h3>The smallest step: the half step</h3>
<p>A <strong>half step</strong> (also called a semitone) is the distance from one key to the very next key, black or white, with no key in between. From <span class="key">C</span> up to the black key just to its right is a half step. From <span class="key">E</span> up to <span class="key">F</span> is also a half step, because there is no black key between them: they are next-door neighbours.</p>
<h3>Whole steps</h3>
<p>A <strong>whole step</strong> (also called a tone) is two half steps: you skip exactly one key. C to D is a whole step, with the black key between them skipped. E to F♯ is a whole step too. Among the white keys, C–D, D–E, F–G, G–A and A–B are whole steps, while E–F and B–C are half steps.</p>
<h3>Sharps, flats and naturals</h3>
<ul>
<li><strong>Sharp ♯</strong> raises a note by a half step: go to the very next key on the right. F♯ is the black key just right of F.</li>
<li><strong>Flat ♭</strong> lowers a note by a half step: go to the very next key on the left. B♭ is the black key just left of B.</li>
<li><strong>Natural ♮</strong> cancels a sharp or flat and returns to the plain white key.</li>
</ul>
<p>So every black key has two names. The black key between C and D is C♯ (C raised) and also D♭ (D lowered). Notes that sound the same but are spelled differently are called <strong>enharmonic</strong>, like the English words “sun” and “son.”</p>
<table>
<tr><th>Black key between</th><th>Sharp name</th><th>Flat name</th></tr>
<tr><td>C and D</td><td>C♯</td><td>D♭</td></tr>
<tr><td>D and E</td><td>D♯</td><td>E♭</td></tr>
<tr><td>F and G</td><td>F♯</td><td>G♭</td></tr>
<tr><td>G and A</td><td>G♯</td><td>A♭</td></tr>
<tr><td>A and B</td><td>A♯</td><td>B♭</td></tr>
</table>
<div class="warn"><strong>Watch out.</strong> “Sharp” does not mean “black.” E♯ is a white key (it is F), and B♯ is C; F♭ is E, and C♭ is B. Composers use these names when a scale’s spelling requires them. And “flat” has nothing to do with volume or with sounding out of tune: it simply means one half step lower.</div>
<h3>Twelve keys make the whole pattern</h3>
<p>From one C to the next there are 12 different keys: 7 white and 5 black. Twelve half steps make one octave. Every scale and chord you will ever learn is built from this pattern. The major scale, for example, is the recipe <em>whole, whole, half, whole, whole, whole, half</em>, which is exactly what you get playing the white keys from C to C.</p>
<div class="tip"><strong>Tip.</strong> If you know Indian music, you already know this idea. <em>Komal</em> (soft) Re, Ga, Dha and Ni are lowered a half step, like flats, and <em>tivra</em> (sharp) Ma is raised a half step. With C as Sa: komal Re is D♭, komal Ga is E♭, tivra Ma is F♯, komal Dha is A♭ and komal Ni is B♭.</div>
<div class="kid"><strong>For young players.</strong> A half step is a tiny tiptoe to the very next door. A whole step is a giant step over one door. Play “Tiptoe or Giant?”: a helper names a starting key and says “tiptoe up!” or “giant down!” and you play it.</div>
<div class="why"><strong>Why it works.</strong> In this app’s note names, a sharp is typed with # and a flat with a small b, such as F#4 or Bb3. Learning to see half and whole steps on the keyboard now, while you can still look slowly, builds the picture your hands will rely on when scales and chords arrive. Students who skip this stage usually have to come back to it.</div>
<h3>Self-test</h3>
<p>Play a half step up from E (F). A half step down from C (B). A whole step up from E (F♯). Give two names for the black key just right of G (G♯, A♭). Which white key is E♯ (F)?</p>`,
      steps: [
        { say: "A half step is the distance to the very next key, with no key in between. E to F is a half step, because no black key sits between them. Listen.",
          kb: { show: ['E4', 'F4'], labels: 'letter' },
          play: 'E4h F4h' },
        { say: "C to the black key just right of it is also a half step. That black key is called C sharp. Play C, then C sharp.",
          text: 'C to C♯: a half step.',
          kb: { show: ['C4', 'C#4'], labels: 'letter' },
          play: 'C4h C#4h',
          task: { type: 'press', notes: ['C4', 'C#4'], together: false } },
        { say: "Now play every key, white and black, from middle C up to the next C. Each move is a half step. Use finger two or three, one key at a time, and count the half steps. There are twelve.",
          play: 'C4q C#4q D4q D#4q E4q F4q F#4q G4q G#4q A4q A#4q B4q C5h',
          task: { type: 'sequence', notes: 'C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4 C5', hand: 'R', reps: 1 } },
        { say: "A whole step is two half steps: skip exactly one key. C to D is a whole step, because we skip the black key between them. Play C, then D.",
          kb: { show: ['C4', 'D4'], labels: 'letter' },
          play: 'C4h D4h',
          task: { type: 'press', notes: ['C4', 'D4'], together: false } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'Which of these is a HALF step?',
            options: ['C up to D', 'E up to F', 'F up to G', 'A up to B'], answer: 1,
            explain: 'E to F has no key in between, so it is a half step. The others skip a black key, so they are whole steps.' } },
        { say: "A sharp raises a note by a half step: go to the very next key on the right. F sharp is the black key just right of F. Find every F sharp.",
          text: 'Sharp ♯ = one half step higher. Find every F♯.',
          kb: { show: ['F4', 'F#4'], labels: 'letter' },
          task: { type: 'find', pc: 'F#' } },
        { say: "A flat lowers a note by a half step: go to the very next key on the left. B flat is the black key just left of B. Find every B flat.",
          text: 'Flat ♭ = one half step lower. Find every B♭.',
          kb: { show: ['B4', 'Bb4'], labels: 'letter' },
          task: { type: 'find', pc: 'Bb' } },
        { say: "Every black key has two names.",
          task: { type: 'quiz', q: 'C♯ and D♭ are…',
            options: ['two different keys', 'the same key with two names', 'both white keys', 'an octave apart'], answer: 1,
            explain: 'C sharp and D flat are the same black key. Same sound, different spelling: we call them enharmonic.' } },
        { say: "Start on E above middle C. Go up a whole step: skip one key. Press the key you land on.",
          text: 'Start on E4. Go up a whole step. Press the key you land on.',
          kb: { show: ['E4'], labels: 'letter' },
          task: { type: 'press', notes: ['F#4'] } },
        { say: "Did you skip F and land on F sharp? E to F is only a half step, so a whole step from E is F sharp. Now a tricky question.",
          task: { type: 'quiz', q: 'Which key is E♯?',
            options: ['The black key after E', 'F', 'D', 'There is no such note'], answer: 1,
            explain: 'There is no black key after E, so E sharp is the very next key: F. Sharp does not always mean black.' } },
        { say: "And the last one.",
          task: { type: 'quiz', q: 'What is a half step DOWN from C?',
            options: ['B', 'B♭', 'D', 'C♯'], answer: 0,
            explain: 'B and C touch with no black key between them, so a half step down from C is B.' } },
        { say: "The Bible says the steps of a good man are ordered by the Lord. Every scale and song is built from these small, ordered steps. God orders our steps too, one half step at a time." }
      ],
      practice: [
        'Daily: play the twelve half steps from C4 to C5 and back, naming each key with its sharp name going up and its flat name coming down.',
        'Daily: “Tiptoe or Giant?” with a helper for two minutes.',
        'Find every F♯, every B♭, every E♭ and every C♯.',
        'Write the two names of each black key from memory, then check with the table.'
      ],
      check: [
        'I can play a half step and a whole step up or down from any key',
        'I can find any sharp or flat key',
        'I can give two names for every black key',
        'I know that E♯ = F, B♯ = C, F♭ = E and C♭ = B'
      ],
      devotion: { ref: 'Psalm 37:23 (KJV)', text: "The steps of a good man are ordered by the LORD: and he delighteth in his way.", thought: 'Every melody is a chain of half steps and whole steps, each one carefully placed. Our lives are like that too. God does not only care about the big leaps; He orders the small steps, and He delights in the way of those who walk with Him.' }
    },

    // ───────────────────────────── L1-7 ─────────────────────────────
    {
      id: 'L1-7',
      title: 'Geography review and speed game',
      minutes: 15,
      goals: [
        'Find any white key in about two seconds and any black key in about three',
        'Use the three landmark Cs: bass C, middle C and treble C',
        'Review the whole keyboard map by testing yourself'
      ],
      read: `<h3>Your complete map</h3>
<table>
<tr><th>Landmark</th><th>Keys</th></tr>
<tr><td>Twins</td><td>C on the left, D between, E on the right</td></tr>
<tr><td>Triplets</td><td>F on the left, G and A between, B on the right</td></tr>
<tr><td>No black key</td><td>E–F and B–C (half steps)</td></tr>
<tr><td>Black keys</td><td>the sharp of the white key on the left, the flat of the white key on the right</td></tr>
<tr><td>Octave numbers</td><td>change at every C; C2 lowest, C4 middle C, C7 highest</td></tr>
</table>
<h3>The speed method</h3>
<ol>
<li><strong>Group:</strong> twins or triplets?</li>
<li><strong>Side:</strong> left, between or right?</li>
<li><strong>Octave:</strong> low, middle or high? Which number?</li>
<li><strong>Play</strong> with a curved finger, and say the name.</li>
</ol>
<p>Your goal by the end of this lesson: name any white key and play it in about two seconds; any black key in about three. With daily practice, it soon becomes instant.</p>
<h3>Three landmark Cs</h3>
<p>Fix three Cs firmly in your mind: <strong>bass C</strong> (C3), <strong>middle C</strong> (C4) and <strong>treble C</strong> (C5). When you learn to read music in a later level, these three are the anchors from which every other note is found. As a preview: the treble clef sign curls around the line for the G above middle C, and the two dots of the bass clef sit either side of the line for the F below middle C. Clefs are simply landmarks too.</p>
<div class="why"><strong>Why it works.</strong> Testing yourself is one of the most powerful ways to learn. Every time you pull an answer out of your memory, the memory becomes stronger, much more than by re-reading the same chart. Mixing up the questions, rather than practising all the Cs, then all the Ds, makes it feel harder, but your learning lasts far longer. Psychologists call this retrieval practice and interleaving. Today’s speed game uses both.</div>
<div class="kid"><strong>For young players.</strong> Treasure hunt! A helper hides a small sticker on a key while you close your eyes. You open your eyes, name the key, and say its octave number. Then swap roles. Or play Beat the Clock: how many Fs can you find in ten seconds?</div>
<div class="parent"><strong>For parents and helpers.</strong> Write the letters A to G and the five black-key names on cards. Shuffle them. Your child draws a card and plays that key in three octaves. Keep a weekly record of the fastest time; children love beating their own record.</div>
<div class="tip"><strong>Tip.</strong> For the next month, begin every practice with a one-minute <em>Key Sprint</em>: find all the Fs, then all the Bs, then all the E♭s, changing the letters each day. Sixty seconds a day keeps the whole map sharp for the rest of your life.</div>
<div class="warn"><strong>Watch out.</strong> If you still count keys from the end, stop yourself. Even if counting is faster today, landmarks will be faster tomorrow and every day after that. The two classic mix-ups are C and F (twins or triplets?) and B and E (right of the triplets or right of the twins?). If you make one of these, slow down and say the group aloud before you play.</div>
<h3>Self-test</h3>
<ol>
<li>Find all six Cs in under six seconds.</li>
<li>Play every F with your eyes closed.</li>
<li>Name the key just left of middle C (B3).</li>
<li>Find the F♯ above middle C (F♯4).</li>
<li>Say the alphabet backwards from G in three seconds.</li>
<li>Name both names of the black key between G and A (G♯ and A♭).</li>
</ol>`,
      steps: [
        { say: "Welcome to the speed game. Remember the speed method: first the group, twins or triplets. Then the side: left, between or right. Then the octave. Then play, and say the name. Let us begin." },
        { say: "Find every F, as quickly as you can. Front gate of the triplets.",
          task: { type: 'find', pc: 'F' } },
        { say: "Find every B. Back gate of the triplets.",
          task: { type: 'find', pc: 'B' } },
        { say: "Find every E. The exit on the right of the twins.",
          task: { type: 'find', pc: 'E' } },
        { say: "A black key now. Find every E flat. That is the black key just left of E.",
          text: 'Find every E♭.',
          task: { type: 'find', pc: 'Eb' } },
        { say: "Now the three landmark Cs: bass C, middle C and treble C. Play them from low to high.",
          text: 'Play C3, C4, C5.',
          task: { type: 'press', notes: ['C3', 'C4', 'C5'], together: false } },
        { say: "Quick questions.",
          task: { type: 'quiz', q: 'Which key is just to the right of the triplets?',
            options: ['A', 'B', 'C', 'F'], answer: 1,
            explain: 'B is the back gate of the triplets.' } },
        { say: "Next.",
          task: { type: 'quiz', q: 'Which black key lies between F and G?',
            options: ['F♯, also called G♭', 'E♭', 'A♭', 'B♭'], answer: 0,
            explain: 'The black key between F and G is F sharp, also called G flat.' } },
        { say: "Now I will name keys, and you play them in order. No counting! D four, A four, F four, C five, E four, and B three.",
          text: 'Play: D4, A4, F4, C5, E4, B3.',
          task: { type: 'sequence', notes: 'D4 A4 F4 C5 E4 B3', reps: 1 } },
        { say: "Find every G sharp. That is the black key in the middle of the triplets.",
          text: 'Find every G♯.',
          task: { type: 'find', pc: 'G#' } },
        { say: "Last question.",
          task: { type: 'quiz', q: 'What is the lowest key on your 61-key keyboard?',
            options: ['A0', 'C2', 'C4', 'C7'], answer: 1,
            explain: 'C two. On a sixty-one key keyboard the lowest key is C two and the highest is C seven.' } },
        { say: "Now the expert challenge. Close your eyes. Find every F by touch, then every B. Feel for the triplets, then slide to the left side or the right side.",
          task: { type: 'free', prompt: 'Eyes closed: find every F by touch, then every B.', seconds: 60 } },
        { say: "You have learned the whole map of the keyboard. Hide it in your heart the way the psalmist hid God's word in his heart. A map you know by heart is always with you. In Level two, we learn the heartbeat of music: rhythm." }
      ],
      practice: [
        'Daily for a month: a one-minute Key Sprint with three different letters each day.',
        'Daily: find bass C, middle C and treble C with eyes closed.',
        'Play the card game with a helper: draw a card, play that key in three octaves.',
        'Review the whole level: twins, triplets, octave numbers, half and whole steps, sharps and flats.'
      ],
      check: [
        'I can find any white key in about two seconds',
        'I can find any black key, by either name, in about three seconds',
        'I can find bass C, middle C and treble C instantly',
        'I can find F and B with my eyes closed',
        'I never count keys from the end'
      ],
      devotion: { ref: 'Psalm 119:11 (KJV)', text: "Thy word have I hid in mine heart, that I might not sin against thee.", thought: 'A pianist who knows the keyboard by heart does not need to search; the map is inside. The psalmist did the same with God’s word, learning it so well that it guided him without a book in his hand. What we review faithfully becomes part of us.' }
    }

  ]
});
