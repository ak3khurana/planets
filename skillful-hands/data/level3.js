(window.SH = window.SH || { levels: [], songs: [] }).levels.push({
  level: 3,
  title: 'First melodies',
  subtitle: 'C position, both hands, first hymns',
  verse: { ref: 'Psalm 96:1 (KJV)', text: "O sing unto the LORD a new song: sing unto the LORD, all the earth." },
  intro: `<p>Now everything comes together. You know why you play, how to sit and shape your hand, where every key lives and how to count. In this level your fingers begin to sing. You will place each hand in <strong>C position</strong>, learn to make a beautiful, connected sound, recognise steps, skips and repeats, and play your first real hymns: Beethoven’s “Hymn to Joy” as “Joyful, Joyful, We Adore Thee,” and “Jesus Loves Me,” in which your hand learns to move to a new position. You will play your first chords, the “Amen,” and begin to play by ear.</p>
<p>Take your time. These first melodies are where good or bad habits are fixed for years. Use every rule you have learned: slow practice, small chunks, three correct in a row, counting aloud, a relaxed arm and firm fingertips.</p>
<p><strong>By the end of this level you will be able to:</strong></p>
<ul>
<li>play melodies in right-hand and left-hand C position with correct fingers;</li>
<li>play legato, with a warm, singing sound;</li>
<li>hear and play steps, skips and repeats;</li>
<li>play “Joyful, Joyful” (bars 1 to 8) and “Jesus Loves Me,” shifting your hand smoothly;</li>
<li>play the Amen with both hands, and echo short melodies by ear.</li>
</ul>`,
  lessons: [

    // ───────────────────────────── L3-1 ─────────────────────────────
    {
      id: 'L3-1',
      title: 'Right-hand C position',
      minutes: 20,
      goals: [
        'Place the right hand in C position: thumb on middle C, one finger per key up to G',
        'Play steps up and down with correct fingers and an even sound',
        'Play “Hallelujah Steps” with the right hand'
      ],
      read: `<h3>Five fingers, five keys</h3>
<p>You can find any key, count any rhythm and shape your hand. Now it is time to make melodies. We begin in <strong>C position</strong>: each finger of the right hand rests on its own white key, starting from middle C.</p>
<table>
<tr><th>Finger</th><td>1 (thumb)</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
<tr><th>Key</th><td>C (middle C)</td><td>D</td><td>E</td><td>F</td><td>G</td></tr>
</table>
<p>One finger for each key: no stretching, no moving. This is called a <em>five-finger position</em>. Because every finger already sits on its key, your mind is free to think about sound and rhythm instead of searching.</p>
<h3>Setting the position, step by step</h3>
<ol>
<li>Sit centred, navel facing the gap between E and F, in the tall tree posture.</li>
<li>Find middle C, the third C from the left.</li>
<li>Place your right thumb on it, on the outer side tip of the thumb.</li>
<li>Let fingers 2, 3, 4 and 5 fall naturally onto D, E, F and G, curved as they were on your knees.</li>
<li>Check that the hand is in a straight line with the forearm, not bent sideways at the wrist.</li>
<li>Let the fingers rest on the key surfaces: touching, not pressing.</li>
</ol>
<h3>Where on the key?</h3>
<p>Play white keys in front of the black keys, roughly in the middle of the visible white part, not right at the front edge, where the key feels heavy and fingers slip off. The thumb is shorter, so it naturally sits a little nearer the front than finger 3. That is correct. For now, do not push the hand in between the black keys.</p>
<div class="warn"><strong>Watch out.</strong> Four common faults: the <em>thumb on the wrong C</em> (always check: the third C from the left); <em>flying fingers</em> that shoot into the air when not playing (let them rest on their keys); <em>the wrist bending sideways</em> to reach G (if finger 5 cannot reach comfortably, let the elbow move slightly outward instead); and <em>fingers 4 and 5 collapsing</em> at the nail joint (keep the tips firm).</div>
<div class="why"><strong>Why it works.</strong> Finger 4 feels clumsy for everyone, and that is anatomy, not lack of talent. On the back of the hand, its tendon is joined to the tendons of fingers 3 and 5 by small bands of tissue, so it cannot move completely on its own. Gentle daily practice teaches the brain to control it more precisely; forcing it never helps. Every pianist in history has worked with the same fourth finger.</div>
<h3>Playing</h3>
<p>Each finger plays from its big knuckle, the fingertip staying in contact with the key. Count aloud or say the finger numbers. Listen to every note: is it the same loudness as the last one? Is it exactly on the beat? Evenness is the first sign of control.</p>
<div class="tip"><strong>Tip.</strong> Say the finger numbers aloud as you play (“one, two, three, four, five”), then the note names (“C, D, E, F, G”), then sing them. Joining your voice to your fingers now prepares you for singing hymns while you play, and it makes mistakes impossible to miss.</div>
<div class="kid"><strong>For young players.</strong> Five friends sit on a bench, each in their own seat. Thumb sits on middle C, Pointer on D, Tall Man on E, Ring on F and Pinky on G. Nobody may change seats or stand up! When a helper calls a name, only that friend may play.</div>
<div class="parent"><strong>For parents and helpers.</strong> Ask your child to show you C position, then call out finger numbers (“three!”, “five!”, “two!”) and listen for the right key. Watch for the thumb on the right C and for fingers flying up.</div>`,
      steps: [
        { say: "Welcome to your first melodies! We begin with the right hand in C position. The thumb, finger one, sits on middle C. Fingers two, three, four and five rest on D, E, F and G. One finger for each key.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' } },
        { say: "Find middle C, the third C from the left. Place your right thumb on it, on the side tip of the thumb, and play it gently.",
          kb: { show: ['C4'], fingers: { C4: 1 }, hand: 'R', labels: 'letter' },
          task: { type: 'press', notes: ['C4'] } },
        { say: "Now let fingers two, three, four and five fall naturally onto D, E, F and G. Check your hand.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'letter' },
          task: { type: 'check', items: ['My thumb is on middle C, on its side tip', 'Fingers 2 to 5 rest on D, E, F and G', 'My fingers are curved and resting on the keys, not pressing', 'My wrist is level and straight, not bent sideways'] } },
        { say: "Play up from C to G, one finger at a time: one, two, three, four, five. Count aloud and make every note equally loud. Listen first.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'C4q/1 D4q/2 E4q/3 F4q/4 | G4w/5',
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4', fingers: '1 2 3 4 5', hand: 'R', reps: 3 } },
        { say: "Now come down from G to C: five, four, three, two, one. Keep the fingers that are not playing resting on their keys.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'G4q/5 F4q/4 E4q/3 D4q/2 | C4w/1',
          task: { type: 'sequence', notes: 'G4 F4 E4 D4 C4', fingers: '5 4 3 2 1', hand: 'R', reps: 3 } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'In right-hand C position, which finger plays E?',
            options: ['1', '2', '3', '5'], answer: 2,
            explain: 'Finger three, the middle finger, plays E. Thumb on C, two on D, three on E, four on F, five on G.' } },
        { say: "A finger puzzle. Listen, then play: one, three, two, four, three, five. Say the finger numbers as you play.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'C4q/1 E4q/3 D4q/2 F4q/4 | E4q/3 G4h./5',
          task: { type: 'sequence', notes: 'C4 E4 D4 F4 E4 G4', fingers: '1 3 2 4 3 5', hand: 'R', reps: 2 } },
        { say: "Fingers four and five need special care. Play three, four, three, four, five, four, five. Keep the tips firm and the wrist still. Slowly.",
          kb: { show: ['E4', 'F4', 'G4'], fingers: { E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'E4q/3 F4q/4 E4q/3 F4q/4 | G4q/5 F4q/4 G4h/5',
          task: { type: 'sequence', notes: 'E4 F4 E4 F4 G4 F4 G4', fingers: '3 4 3 4 5 4 5', hand: 'R', reps: 2 } },
        { say: "Now your first piece: Hallelujah Steps. It uses only these five keys, moving by step. Listen first, and follow the keys with your eyes.",
          task: { type: 'listen', id: 'hallelujah-steps' } },
        { say: "Now you play Hallelujah Steps with your right hand. The music waits for you, so take your time. Count aloud, keep your fingers on their keys, and play every note with care.",
          task: { type: 'song', id: 'hallelujah-steps', hand: 'R' } },
        { say: "The right hand of the Lord is exalted; the right hand of the Lord doeth valiantly. Today your right hand played its first song. Offer it to God, and ask Him to make it skilful for His glory." }
      ],
      practice: [
        'Daily for five days: set up C position in under five seconds, and check thumb, curve and wrist.',
        'Daily: play C to G and back three times correctly in a row, counting aloud.',
        'Daily: play “Hallelujah Steps” in the Studio, first slowly in wait mode, then with the tempo slider at a steady speed.',
        'Daily: the 3-4-5 exercise twice, slowly, with firm tips.'
      ],
      check: [
        'I can place my right hand in C position correctly, without looking at the screen',
        'I can play C to G and back with even sound and correct fingers',
        'I can name which finger plays each key in C position',
        'I can play “Hallelujah Steps” with the right hand, steadily'
      ],
      devotion: { ref: 'Psalm 118:16 (KJV)', text: "The right hand of the LORD is exalted: the right hand of the LORD doeth valiantly.", thought: 'In Scripture, God’s right hand stands for His strength and saving power. Your right hand has just begun its work as a musician. Let every melody it learns point beyond itself to the strong right hand that holds you.' }
    },

    // ───────────────────────────── L3-2 ─────────────────────────────
    {
      id: 'L3-2',
      title: 'Making a beautiful sound',
      minutes: 20,
      goals: [
        'Know that loudness comes from the speed of the key, not from pressure',
        'Play from the key surface with a firm fingertip',
        'Play legato, connected with no gaps and no smudges, and release notes beautifully'
      ],
      read: `<h3>How a key makes a sound</h3>
<p>On an acoustic piano, each key throws a felt hammer against the strings. The faster the key goes down, the faster the hammer flies and the louder the note. A touch-sensitive keyboard copies this: under each key are two sensors, and the keyboard measures how quickly the key travels from one to the other. Fast means loud; slow means soft. So <strong>loudness comes from the speed of the key, not from pressure.</strong> Once the key is down, pressing harder changes nothing.</p>
<p>The piano was invented in Italy around 1700 by Bartolomeo Cristofori. Its full name, <em>pianoforte</em>, means “soft-loud.” Earlier keyboards like the harpsichord could not change their volume through touch. Playing softly and strongly at will is the piano’s great gift, and the reason your touch setting must always be on.</p>
<h3>Four secrets of a beautiful tone</h3>
<ol>
<li><strong>Prepare: touch before you play.</strong> Begin with the fingertip resting on the key surface, then move the key down. A finger that strikes from high in the air makes a knock and loses control.</li>
<li><strong>A firm tip and a free arm.</strong> The relaxed weight of the arm flows through the hand into a firm fingertip. If the nail joint collapses, the energy is soaked up like a soft spring and the notes come out uneven.</li>
<li><strong>Legato: connect the notes.</strong> <em>Legato</em>, Italian for “tied together,” means no gap and no overlap. The next key goes down at exactly the moment the previous key comes up, like walking: one foot lifts as the other lands. Or like a relay race: the baton passes from hand to hand, never dropped and never held by both runners.</li>
<li><strong>The release.</strong> The end of a note matters as much as its beginning. Let the key rise smoothly, carrying your finger back up to the key surface. Do not snatch the finger away, and do not hold it down too long. Listen to the moment each sound stops.</li>
</ol>
<div class="warn"><strong>Watch out.</strong> There are two legato faults. <em>Gaps</em>: the first finger lifts too early, and the melody sounds choppy. <em>Smudges</em>: the first finger stays down after the next one plays, and the notes blur together. Listen for both. Practise very slowly, thinking “down … up-down … up-down,” where each “up-down” is one single movement shared by two fingers.</div>
<h3>Soft and loud</h3>
<p>Musicians mark volume in Italian too: <em>p</em> (piano) soft, <em>mp</em> (mezzo piano) medium soft, <em>mf</em> (mezzo forte) medium loud, <em>f</em> (forte) loud. For now, aim for a warm <em>mf</em>: a singing sound, never banging. Psalm 33:3 says, “play skilfully”: beauty, not force, is the goal.</p>
<div class="why"><strong>Why it works.</strong> When you listen closely to your own sound, and not only to whether the key was right, you train the loop between ear and hand. The brain adjusts each movement according to what it hears. Students who listen while they play improve their tone quickly; those who only watch their fingers do not.</div>
<div class="tip"><strong>Tip.</strong> Sing the melody, even very quietly, while you play it. Your hands will imitate the shape of your voice: smoother, with natural rises and falls. Great pianists are praised for making the piano “sing,” and most of them learned it by singing.</div>
<div class="kid"><strong>For young players.</strong> Walk like a cat across the keys: soft paws, and always one paw touching the ground. Never be a woodpecker pecking from high above! Can you walk up the five keys so smoothly that a helper with closed eyes hears one long, flowing line?</div>
<div class="parent"><strong>For parents and helpers.</strong> Ask listening questions instead of giving corrections: “Which of those two sounded more beautiful?” “Were the notes connected?” Children who are asked to listen become their own teachers.</div>`,
      steps: [
        { say: "Today we learn to make a beautiful sound. The secret: loudness comes from how fast the key goes down, not from how hard you press. Rest finger three on E. Feel the key's surface. Now, without lifting, move the key down.",
          kb: { show: ['E4'], fingers: { E4: 3 }, hand: 'R', labels: 'finger' },
          task: { type: 'press', notes: ['E4'] } },
        { say: "Just once, try the wrong way so you can hear the difference: lift finger three high in the air and drop it onto E. Hear the knock? From now on, we always touch before we play." },
        { say: "Now play E as softly as you can. Start from the surface, and move the key down slowly.",
          kb: { show: ['E4'], fingers: { E4: 3 }, hand: 'R', labels: 'finger' },
          task: { type: 'press', notes: ['E4'] } },
        { say: "Now a warm, strong sound. Still start from the surface, but move the key down more quickly, with the weight of your arm behind a firm fingertip. Not a hit, a faster movement.",
          kb: { show: ['E4'], fingers: { E4: 3 }, hand: 'R', labels: 'finger' },
          task: { type: 'press', notes: ['E4'] } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'What makes a note louder on a touch-sensitive keyboard?',
            options: ['Pressing harder after the key is down', 'The speed of the key going down', 'Holding the key longer', 'Using the thumb'], answer: 1,
            explain: 'The speed of the key going down. Once the key is down, extra pressure does nothing except add tension.' } },
        { say: "Now legato, which means smoothly connected. The next key goes down at the exact moment the last one comes up, like walking. Listen to a legato line.",
          task: { type: 'listen', notes: 'C4q D4q E4q F4q | G4q F4q E4q D4q | C4w' } },
        { say: "Play it legato in C position. No gaps, and no smudges where two notes sound together. Go slowly enough to listen to every join.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4 F4 E4 D4 C4', fingers: '1 2 3 4 5 4 3 2 1', hand: 'R', reps: 2 } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'What does legato mean?',
            options: ['Short and separate', 'Smoothly connected, with no gaps and no overlaps', 'Very loud', 'Very fast'], answer: 1,
            explain: 'Legato means tied together: each note joins the next with no gap and no smudge.' } },
        { say: "Now listen to the endings. Play three, two, one, and let each key rise smoothly, carrying your finger up. On the last note, hold it for its full length, then release it gently, as if putting down a cup of water.",
          kb: { show: ['C4', 'D4', 'E4'], fingers: { C4: 1, D4: 2, E4: 3 }, hand: 'R', labels: 'finger' },
          play: 'E4q/3 D4q/2 C4h/1',
          task: { type: 'sequence', notes: 'E4 D4 C4', fingers: '3 2 1', hand: 'R', reps: 3 } },
        { say: "Now play Hallelujah Steps again, with your most beautiful sound: from the surface, firm tips, legato, and gentle releases. Sing along quietly if you can.",
          task: { type: 'song', id: 'hallelujah-steps', hand: 'R' } },
        { say: "Sound experiment! For one minute, play up and down the five keys as softly as possible, then with the most singing sound you can make. Listen like a scientist.",
          task: { type: 'free', prompt: 'Play C to G and back: first as softly as possible, then as beautifully singing as possible. Listen.', seconds: 60 } },
        { say: "Worship the Lord in the beauty of holiness. We do not offer God noise and force, but our best and most beautiful sound. A beautiful tone comes from patience, listening and love. Those are the same things that make a beautiful life." }
      ],
      practice: [
        'Daily: play E with finger 3 ten times, alternating very soft and warm-strong, always from the key surface.',
        'Daily: the legato line C to G and back, slowly, three times without a gap or smudge.',
        'Daily: play “Hallelujah Steps” while singing quietly; then ask someone, “Was it connected?”',
        'Record yourself in the practice journal and listen back: is every note the same loudness?'
      ],
      check: [
        'I can explain why key speed, not pressure, makes the sound louder',
        'I always start a note from the key surface',
        'I can play a legato line with no gaps and no smudges',
        'I can release a note gently, on time'
      ],
      devotion: { ref: 'Psalm 29:2 (KJV)', text: "Give unto the LORD the glory due unto his name; worship the LORD in the beauty of holiness.", thought: 'God is not honoured by noise and force, but by beauty offered with care. Taking time to make a lovely sound is a small act of worship. The same patience and attention make our words and actions beautiful too.' }
    },

    // ───────────────────────────── L3-3 ─────────────────────────────
    {
      id: 'L3-3',
      title: 'Left-hand C position',
      minutes: 20,
      goals: [
        'Place the left hand in C position: finger 5 on the C below middle C, thumb on G',
        'Play steps up and down with the left hand, evenly',
        'Play “Praise Him Low” with the left hand'
      ],
      read: `<p>The left hand is the foundation of hymn playing. In most hymns, the bass, the lowest part, gives the music its floor, like the foundation of the house built on the rock (Matthew 7:24–25). Right-handed people usually find the left hand clumsy at first, and left-handed people sometimes find it easier. Either way, give it equal practice from today.</p>
<h3>Left-hand C position</h3>
<table>
<tr><th>Finger</th><td>5</td><td>4</td><td>3</td><td>2</td><td>1 (thumb)</td></tr>
<tr><th>Key</th><td>C (bass C, C3)</td><td>D</td><td>E</td><td>F</td><td>G</td></tr>
</table>
<p>The left little finger sits on <strong>bass C</strong> (C3), the C one octave below middle C, which is the <em>second</em> C from the left on your keyboard. The thumb sits on the G just below middle C. Between your left thumb (G3) and the place where your right thumb goes (C4) lie two white keys, A and B.</p>
<h3>The mirror</h3>
<p>Because the hands are mirror images, the left hand plays 5, 4, 3, 2, 1 going up, and 1, 2, 3, 4, 5 coming down. Notice one lovely symmetry: in both hands’ C positions, finger 3 plays E. The brain needs time to build these new pathways, so go slowly and say the finger numbers aloud.</p>
<h3>The left little finger</h3>
<p>For years to come, your left fifth finger will play the most important bass notes in every hymn. Let it stand on its tip, slightly on its outer corner, with a firm nail joint. The hand leans a little towards it, a gentle turn of the forearm like turning a door handle. Never let it collapse flat onto its side.</p>
<div class="warn"><strong>Watch out.</strong> Common left-hand faults: putting finger 5 on the wrong C (it belongs on the second C from the left, not the lowest key); the thumb tucked under the palm or stiffly stretched out; fingers 4 and 5 lying flat; and the wrist twisted outward so the hand points left. Keep the hand in line with the forearm, and the elbow free.</div>
<div class="why"><strong>Why it works.</strong> Each hand is controlled mainly by the opposite side of the brain, and the two sides learn somewhat separately, so the left hand needs its own practice. Brain scans have shown that in musicians who began young, the bridge connecting the two halves of the brain is larger than usual: years of two-handed playing truly reshape the brain.</div>
<div class="tip"><strong>Tip.</strong> Before playing a new left-hand pattern on the keys, tap it on your left thigh while counting and saying the finger numbers. Then try a mirror warm-up: put both hands in their C positions and play the same finger numbers together, 1 with 1, 2 with 2, and so on. The hands move in opposite directions, outward from the thumbs, which feels natural because they are mirror images. Musicians call this <em>contrary motion</em>.</div>
<div class="kid"><strong>For young players.</strong> Your left hand is the builder who lays the foundation stones; your right hand decorates the house. A house with a weak foundation falls down. So give Lefty plenty of practice, and let Pinky be a strong corner-stone on bass C!</div>
<div class="parent"><strong>For parents and helpers.</strong> Many children avoid the left hand because it feels harder. Ask for left-hand practice first, while your child is fresh. Watch the little finger: it should stand on its tip, not lie flat.</div>
<h3>Self-test</h3>
<p>Find bass C in under two seconds. Which left-hand finger plays F? (2.) Which plays G? (1, the thumb.) Play G down to C with fingers 1 to 5, evenly and legato.</p>`,
      steps: [
        { say: "Now the left hand, the foundation of hymn playing. In left-hand C position, the little finger, five, sits on the C below middle C. Then four on D, three on E, two on F, and the thumb on G.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1 }, hand: 'L', labels: 'finger' } },
        { say: "Find bass C: the C one octave below middle C, the second C from the left. Place your left little finger on it, standing on its tip, and play it.",
          kb: { show: ['C3'], fingers: { C3: 5 }, hand: 'L', labels: 'letter' },
          task: { type: 'press', notes: ['C3'] } },
        { say: "Let the other fingers fall onto D, E, F and G. Check your left hand.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1 }, hand: 'L', labels: 'letter' },
          task: { type: 'check', items: ['Finger 5 is on bass C, standing on its tip', 'Fingers 4, 3, 2 and the thumb rest on D, E, F and G', 'My thumb is relaxed, on its side tip', 'My wrist is straight, not twisted outward'] } },
        { say: "Play up from C to G: five, four, three, two, one. Count aloud and keep the sound even and connected. Listen first.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1 }, hand: 'L', labels: 'finger' },
          play: 'C3q/5 D3q/4 E3q/3 F3q/2 | G3w/1',
          task: { type: 'sequence', notes: 'C3 D3 E3 F3 G3', fingers: '5 4 3 2 1', hand: 'L', reps: 3 } },
        { say: "Now come down from G to C: one, two, three, four, five. Let the little finger land firmly on its tip at the end.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1 }, hand: 'L', labels: 'finger' },
          play: 'G3q/1 F3q/2 E3q/3 D3q/4 | C3w/5',
          task: { type: 'sequence', notes: 'G3 F3 E3 D3 C3', fingers: '1 2 3 4 5', hand: 'L', reps: 3 } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'In left-hand C position, which finger plays G?',
            options: ['5', '3', '2', '1, the thumb'], answer: 3,
            explain: 'The left thumb plays G. The little finger, five, plays C.' } },
        { say: "And here is a lovely symmetry.",
          task: { type: 'quiz', q: 'Which LEFT-hand finger plays E?',
            options: ['3', '2', '4', '1'], answer: 0,
            explain: 'Finger three. In both hands’ C positions, the middle finger plays E.' } },
        { say: "A left-hand finger puzzle: five, three, four, two, three, one. Say the numbers as you play.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1 }, hand: 'L', labels: 'finger' },
          play: 'C3q/5 E3q/3 D3q/4 F3q/2 | E3q/3 G3h./1',
          task: { type: 'sequence', notes: 'C3 E3 D3 F3 E3 G3', fingers: '5 3 4 2 3 1', hand: 'L', reps: 2 } },
        { say: "Here is your left-hand piece: Praise Him Low. Listen first.",
          task: { type: 'listen', id: 'praise-him-low' } },
        { say: "Now play Praise Him Low with your left hand. Count aloud, stay in C position, and let the bass notes sound warm and full.",
          task: { type: 'song', id: 'praise-him-low', hand: 'L' } },
        { say: "Now put both hands in C position at once: left little finger on bass C, right thumb on middle C. Play both thumbs together: left thumb on G, right thumb on middle C.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3', 'C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1, C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, labels: 'finger' },
          task: { type: 'press', notes: ['G3', 'C4'], together: true } },
        { say: "Now both little fingers together: left five on bass C, right five on G. The hands are mirror images.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3', 'C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1, C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, labels: 'finger' },
          task: { type: 'press', notes: ['C3', 'G4'], together: true } },
        { say: "The men of Benjamin could use both the right hand and the left. A skilled musician trains both hands too. Your left hand will carry the foundation of every hymn you play, so give it faithful, patient practice." }
      ],
      practice: [
        'Daily for five days: left hand first, while you are fresh. C to G and back, three times correctly in a row.',
        'Daily: “Praise Him Low” in the Studio, left hand, slowly, then a little faster.',
        'Daily: tap left-hand finger patterns on your thigh while counting.',
        'Mirror warm-up: both hands in C position, play the same finger numbers together (1 with 1, 2 with 2), outward and back.',
        'Bonus: listen to “Morning Prayer” in the Studio, where the two hands take turns. Try it if it feels easy.'
      ],
      check: [
        'I can place my left hand in C position, finger 5 on bass C',
        'I can play C to G and back with the left hand, evenly and legato',
        'My left little finger stands on its tip',
        'I can play “Praise Him Low” with the left hand'
      ],
      devotion: { ref: '1 Chronicles 12:2 (KJV)', text: "They were armed with bows, and could use both the right hand and the left in hurling stones and shooting arrows out of a bow, even of Saul's brethren of Benjamin.", thought: 'David’s mighty men had trained both hands until each was ready for service. Most of us have a stronger hand and a weaker one. Patient practice with the weaker hand is a picture of how God strengthens us exactly where we feel weakest.' }
    },

    // ───────────────────────────── L3-4 ─────────────────────────────
    {
      id: 'L3-4',
      title: 'Steps, skips and repeats',
      minutes: 15,
      goals: [
        'Recognise steps, skips and repeats on the keyboard and by ear',
        'Play skips with the right fingers in C position',
        'Play repeated notes cleanly'
      ],
      read: `<h3>Three ways a melody moves</h3>
<table>
<tr><th>Move</th><th>On the keyboard</th><th>In C position</th><th>Sounds like</th></tr>
<tr><td><strong>Repeat</strong></td><td>the same key again</td><td>the same finger</td><td>a knock, a heartbeat</td></tr>
<tr><td><strong>Step</strong></td><td>the next white key (the next letter)</td><td>the next finger</td><td>smooth, walking, singing</td></tr>
<tr><td><strong>Skip</strong></td><td>skip one white key (skip a letter)</td><td>skip a finger</td><td>a small leap, bright</td></tr>
</table>
<p>C to D is a step. C to E is a skip, jumping over D. E to G is a skip, and D to F is a skip. Most hymn melodies move mainly by step, with a few skips for interest, because singing voices move most easily by step. “Joyful, Joyful” is almost all steps, which is why it is such a good first hymn.</p>
<h3>The musician’s words: intervals</h3>
<p>The distance between two notes is called an <strong>interval</strong>. Intervals are counted by letter names, counting both ends: C to D is a <strong>2nd</strong> (a step), C to E is a <strong>3rd</strong> (a skip), and C to C on the same key is a <strong>unison</strong> (a repeat). You already know one more: C to the next C is an 8th, the octave. Later you will meet 4ths, 5ths and 6ths.</p>
<h3>On paper (coming soon)</h3>
<p>When you learn to read notes on the staff, you will see that a step moves from a line to the next space, or a space to the next line, and a skip moves from line to line or space to space. Learning to hear and feel steps and skips now will make reading much faster later.</p>
<h3>Playing repeated notes</h3>
<p>To repeat a note, the key must rise far enough to reset before it can sound again; on most keyboards that is at least halfway. Let the key carry your finger up, then play again from the surface. Do not lift the finger high, and do not leave the key down.</p>
<div class="warn"><strong>Watch out.</strong> In a skip, beginners often use the wrong finger. For C to E they use finger 2 instead of 3, and then the hand is out of position for everything that follows. In C position, a skip always skips a finger: 1 to 3, 2 to 4, 3 to 5. If your finger numbers do not skip, your hand has slipped.</div>
<div class="why"><strong>Why it works.</strong> Recognising patterns lets your brain process a melody in shapes instead of single notes, the way you read whole words instead of spelling every letter. This is the beginning of fluent reading, playing by ear and memorising music.</div>
<div class="kid"><strong>For young players.</strong> Frog game! A step is a hop to the next lily pad. A skip jumps over one lily pad. A repeat is a frog bouncing on the same pad. A helper calls “hop up!”, “jump down!” or “bounce!” and you play it. Isaiah says the lame man shall “leap as an hart”: when God heals, people skip for joy!</div>
<div class="tip"><strong>Tip.</strong> Whenever you learn a new tune, first ask: “Where are the skips?” Mistakes usually hide in the skips, not the steps. Find them, practise them alone, and the whole tune becomes easy.</div>
<h3>Self-test</h3>
<p>Is D to F a step or a skip? (Skip.) Is F to G? (Step.) In C position, which finger plays a skip up from finger 3? (5.) Play G, E, C with the right hand. Which kind of moves were those? (Two skips down.)</p>`,
      steps: [
        { say: "Melodies move in three ways: steps, skips and repeats. A step moves to the very next white key, the next finger. Listen to steps.",
          task: { type: 'listen', notes: 'C4q D4q E4q F4q | G4w' } },
        { say: "A skip jumps over one key, and skips a finger. C to E skips D. E to G skips F. Listen to skips: brighter, like small leaps.",
          task: { type: 'listen', notes: 'C4q E4q G4h | G4q E4q C4h' } },
        { say: "A repeat plays the same key again. Listen to repeats, like a heartbeat.",
          task: { type: 'listen', notes: 'E4q E4q E4q E4q | E4w' } },
        { say: "Play skips with your right hand: one, three, five, three, one. Each time you skip a finger, you skip a key.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'C4q/1 E4q/3 G4q/5 E4q/3 | C4w/1',
          task: { type: 'sequence', notes: 'C4 E4 G4 E4 C4', fingers: '1 3 5 3 1', hand: 'R', reps: 3 } },
        { say: "Now the same skips in the left hand: five, three, one, three, five.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1 }, hand: 'L', labels: 'finger' },
          play: 'C3q/5 E3q/3 G3q/1 E3q/3 | C3w/5',
          task: { type: 'sequence', notes: 'C3 E3 G3 E3 C3', fingers: '5 3 1 3 5', hand: 'L', reps: 3 } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'C to E is a…',
            options: ['Repeat', 'Step', 'Skip', 'Octave'], answer: 2,
            explain: 'C to E jumps over D, so it is a skip, also called a third.' } },
        { say: "And another.",
          task: { type: 'quiz', q: 'In C position, playing finger 2 and then finger 4 makes a…',
            options: ['Step', 'Skip', 'Repeat'], answer: 1,
            explain: 'Skipping a finger skips a key. Finger two to finger four is D to F: a skip.' } },
        { say: "Now train your ears. I will play two notes. Tell me whether they move by step or by skip. Sing them quietly if it helps.",
          task: { type: 'ear', mode: 'stepskip', count: 8 } },
        { say: "Repeated notes: play G, G, F, F, E, E, D, D, C. Let each key rise halfway and play again from the surface. No bouncing high.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'G4q/5 G4q/5 F4q/4 F4q/4 | E4q/3 E4q/3 D4q/2 D4q/2 | C4w/1',
          task: { type: 'sequence', notes: 'G4 G4 F4 F4 E4 E4 D4 D4 C4', fingers: '5 5 4 4 3 3 2 2 1', hand: 'R', reps: 2 } },
        { say: "All three together. Step, step, skip down, skip up, step, step, repeat. Say the moves as you play.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'C4q/1 D4q/2 E4q/3 C4q/1 | E4q/3 F4q/4 G4q/5 G4q/5',
          task: { type: 'sequence', notes: 'C4 D4 E4 C4 E4 F4 G4 G4', fingers: '1 2 3 1 3 4 5 5', hand: 'R', reps: 2 } },
        { say: "One more ear round, a little harder.",
          task: { type: 'ear', mode: 'stepskip', count: 10 } },
        { say: "Isaiah promised that when God comes to save, the lame man shall leap as a deer and the tongue of the dumb shall sing. Steps, skips and leaps of joy: every melody you play can celebrate what God has done." }
      ],
      practice: [
        'Daily: right hand 1-3-5-3-1 and left hand 5-3-1-3-5, three times correctly in a row.',
        'Daily: one round of the step and skip drill in the Ear trainer.',
        'Daily: the repeated-note pattern G G F F E E D D C, with no bouncing.',
        'Play the frog game with a helper for two minutes.'
      ],
      check: [
        'I can explain and play a step, a skip and a repeat',
        'In C position, I always skip a finger for a skip',
        'I can hear whether two notes move by step or by skip',
        'I can play repeated notes cleanly from the key surface'
      ],
      devotion: { ref: 'Isaiah 35:6 (KJV)', text: "Then shall the lame man leap as an hart, and the tongue of the dumb sing: for in the wilderness shall waters break out, and streams in the desert.", thought: 'Isaiah pictures God’s salvation as people leaping and singing. Music is full of steps and skips because joy is full of movement. Let your little leaps on the keyboard remind you of the great leap of joy that God’s rescue brings.' }
    },

    // ───────────────────────────── L3-5 ─────────────────────────────
    {
      id: 'L3-5',
      title: 'Your first hymn: Joyful, Joyful',
      minutes: 25,
      goals: [
        'Know the story of the “Hymn to Joy” melody and Henry van Dyke’s words',
        'Analyse a tune before playing: repeated bars, phrases and the tricky rhythm',
        'Play “Joyful, Joyful, We Adore Thee” bars 1 to 8 with the right hand'
      ],
      read: `<h3>A deaf man’s song of joy</h3>
<p>The melody you are about to play was written by Ludwig van Beethoven for the last movement of his Ninth Symphony, first performed in Vienna in 1824. By then Beethoven was almost completely deaf. At the premiere he stood on the stage beside the conductor, and when the music ended he could not hear the applause until one of the singers gently turned him round to see the audience on its feet. A man who could not hear gave the world one of its most joyful melodies.</p>
<p>Beethoven set the tune to a German poem, Schiller’s “Ode to Joy.” Later in the 1800s it was arranged as a hymn tune, called HYMN TO JOY. In 1907 the American pastor and writer Henry van Dyke, preaching at Williams College in Massachusetts and inspired by the Berkshire mountains, wrote new words for it, praising God the Creator: “Joyful, joyful, we adore Thee, God of glory, Lord of love; hearts unfold like flowers before Thee, opening to the sun above.”</p>
<h3>Map the tune before you play</h3>
<p>Right hand in C position. Every note is already under a finger.</p>
<table>
<tr><th>Bar</th><th>Notes</th><th>Fingers</th><th>Words</th></tr>
<tr><td>1</td><td>E E F G</td><td>3 3 4 5</td><td>Joy-ful, joy-ful,</td></tr>
<tr><td>2</td><td>G F E D</td><td>5 4 3 2</td><td>we a-dore Thee,</td></tr>
<tr><td>3</td><td>C C D E</td><td>1 1 2 3</td><td>God of glo-ry,</td></tr>
<tr><td>4</td><td>E. D D</td><td>3 2 2</td><td>Lord of love;</td></tr>
<tr><td>5</td><td>E E F G</td><td>3 3 4 5</td><td>Hearts un-fold like</td></tr>
<tr><td>6</td><td>G F E D</td><td>5 4 3 2</td><td>flowers be-fore Thee,</td></tr>
<tr><td>7</td><td>C C D E</td><td>1 1 2 3</td><td>Op-’ning to the</td></tr>
<tr><td>8</td><td>D. C C</td><td>2 1 1</td><td>sun a-bove.</td></tr>
</table>
<p>Look closely: bars 5, 6 and 7 are exactly the same as bars 1, 2 and 3. Only bar 8 differs from bar 4. Eight bars, but only five different bars to learn! Before learning any piece, look for repeated patterns like this.</p>
<h3>Question and answer</h3>
<p>Bar 4 ends on D. It sounds unfinished, like a question. Bar 8 ends on C, the home note, and sounds finished, like an answer. Each four-bar group is a <strong>phrase</strong>, a musical sentence. Shape each phrase like a sentence spoken in one breath, and at the end of bar 4 let your hand lift gently, just as a singer breathes.</p>
<h3>The rhythm of bars 4 and 8</h3>
<p>These bars use the dotted rhythm from Level 2. Count “one, and, two, AND, three, four”: the dotted quarter note on one, held through “and, two”; the eighth note on the “and” of two; the half note on three and four.</p>
<h3>How to learn it</h3>
<ol>
<li>Clap and count the rhythm of bars 1 to 4.</li>
<li>Say the finger numbers in rhythm, tapping them on your lap.</li>
<li>Play bars 1 and 2, three times correctly in a row. Then bars 3 and 4.</li>
<li>Join bars 1 to 4. Then learn bar 8 on its own, and play bars 1 to 8.</li>
<li>Finally, sing the words while you play.</li>
</ol>
<p>Start in the Studio at a slow tempo, about 60. A congregation usually sings this hymn at around 100.</p>
<div class="tip"><strong>Tip.</strong> For the repeated Es in bar 1 and the repeated Cs in bar 3, let the key rise only halfway and play again from the surface. In a hymn, repeated notes are like repeated syllables of speech: keep them gentle and even, never bumpy.</div>
<div class="warn"><strong>Watch out.</strong> In bar 4, many players shorten the dotted quarter, making “Lord of love” sound like three equal notes. Count it aloud. In bar 8, the hand stays still; do not let finger 1 slide off C.</div>
<div class="kid"><strong>For young players.</strong> You are playing a melody that great orchestras and choirs all over the world perform. Beethoven wrote it, and now it is yours to play for God! Play it for your family and ask them to sing the words with you.</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing along! Children love accompanying a real voice, and singing helps them feel the phrases and the breath at the end of bar 4.</div>`,
      steps: [
        { say: "Your first hymn! Beethoven wrote this melody in eighteen twenty-four, when he was almost completely deaf. In nineteen hundred and seven, Henry van Dyke gave it new words of praise: Joyful, joyful, we adore Thee, God of glory, Lord of love. Listen to bars one to eight.",
          text: 'Your first hymn! Melody: Beethoven, 1824. Words: Henry van Dyke, 1907. Listen to bars 1–8.',
          task: { type: 'listen', id: 'joyful-joyful', bars: [1, 8] } },
        { say: "First the rhythm. Clap or tap bars one to four, counting aloud. In bar four, count one and two and: play on one, hold, tap on the and of two, then hold for three and four.",
          task: { type: 'rhythm', pattern: 'q q q q | q q q q | q q q q | q. e h', bpm: 60, time: '4/4' } },
        { say: "Now the notes, in chunks. Right hand in C position. Bars one and two: three, three, four, five, five, four, three, two. Three times in a row.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'E4q/3 E4q/3 F4q/4 G4q/5 | G4q/5 F4q/4 E4q/3 D4q/2',
          task: { type: 'sequence', notes: 'E4 E4 F4 G4 G4 F4 E4 D4', fingers: '3 3 4 5 5 4 3 2', hand: 'R', reps: 3 } },
        { say: "Bars three and four: one, one, two, three, three, two, two. Remember the long, short rhythm on Lord of love.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'C4q/1 C4q/1 D4q/2 E4q/3 | E4q./3 D4e/2 D4h/2',
          task: { type: 'sequence', notes: 'C4 C4 D4 E4 E4 D4 D4', fingers: '1 1 2 3 3 2 2', hand: 'R', reps: 3 } },
        { say: "Now a detective question.",
          task: { type: 'quiz', q: 'Look at the tune map. Which bars are exactly the same?',
            options: ['Bars 1 and 8', 'Bars 1, 2, 3 are the same as bars 5, 6, 7', 'No bars repeat', 'Every bar is the same'], answer: 1,
            explain: 'Bars five, six and seven repeat bars one, two and three. Only bar eight is new, so there are just five different bars to learn.' } },
        { say: "So the only new bar is bar eight, which comes home to C. Play bars seven and eight: one, one, two, three, two, one, one.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'C4q/1 C4q/1 D4q/2 E4q/3 | D4q./2 C4e/1 C4h/1',
          task: { type: 'sequence', notes: 'C4 C4 D4 E4 D4 C4 C4', fingers: '1 1 2 3 2 1 1', hand: 'R', reps: 3 } },
        { say: "Listen to how the two phrases end.",
          task: { type: 'quiz', q: 'Bar 4 ends on D and bar 8 ends on C. Which ending sounds finished, like an answer?',
            options: ['Bar 4, ending on D', 'Bar 8, ending on C'], answer: 1,
            explain: 'Bar eight comes home to C and sounds finished. Bar four, on D, sounds like a question. Music often speaks in questions and answers.' } },
        { say: "Now play the first phrase, bars one to four, in the Studio's wait mode. Count aloud, and lift your hand gently at the end, like a singer taking a breath.",
          task: { type: 'song', id: 'joyful-joyful', hand: 'R', bars: [1, 4] } },
        { say: "And now the whole of bars one to eight. Take your time. Every note is under a finger.",
          task: { type: 'song', id: 'joyful-joyful', hand: 'R', bars: [1, 8] } },
        { say: "A history question.",
          task: { type: 'quiz', q: 'Who wrote the words “Joyful, joyful, we adore Thee”?',
            options: ['Ludwig van Beethoven', 'Henry van Dyke', 'King David', 'Friedrich Schiller'], answer: 1,
            explain: 'Henry van Dyke wrote the words in nineteen hundred and seven. Beethoven wrote the melody in eighteen twenty-four, for a poem by Schiller.' } },
        { say: "Now worship. Play bars one to eight and sing the words: Joyful, joyful, we adore Thee, God of glory, Lord of love; hearts unfold like flowers before Thee, opening to the sun above.",
          task: { type: 'free', prompt: 'Play bars 1–8 and sing: “Joyful, joyful, we adore Thee, God of glory, Lord of love; hearts unfold like flowers before Thee, op’ning to the sun above.”', seconds: 90 } },
        { say: "Make a joyful noise unto the Lord, all ye lands. Serve the Lord with gladness. Beethoven could not hear his own melody, yet he gave it to the world. You have just played a hymn of joy. Well done, good and faithful servant!" }
      ],
      practice: [
        'Day 1: clap and count bars 1–4; play bars 1–2 and 3–4, three in a row each.',
        'Day 2: join bars 1–4; learn bar 8; play bars 1–8 slowly in the Studio’s wait mode.',
        'Days 3–5: bars 1–8 at tempo 60, then 66, then 72 using the tempo ladder. Sing the words while playing.',
        'At the end of the week, play it for your family and invite them to sing.'
      ],
      check: [
        'I can tell the story of the melody and the words',
        'I can explain which bars repeat and why bar 8 sounds finished',
        'I can play the dotted rhythm in bars 4 and 8 correctly',
        'I can play bars 1–8 with the right hand, steadily, with correct fingers',
        'I can sing the words while I play'
      ],
      devotion: { ref: 'Psalm 100:1-2 (KJV)', text: "Make a joyful noise unto the LORD, all ye lands. Serve the LORD with gladness: come before his presence with singing.", thought: 'Beethoven wrote this tune of joy while deaf and often unwell; joy did not depend on easy circumstances. Christian joy rests on who God is, not on how our day is going. Let this hymn be your gladness offered to Him, even on hard days.' }
    },

    // ───────────────────────────── L3-6 ─────────────────────────────
    {
      id: 'L3-6',
      title: 'Jesus Loves Me: moving your hand',
      minutes: 25,
      goals: [
        'Know the story of “Jesus Loves Me”',
        'Shift the right hand smoothly between C position and a higher position',
        'Play “Jesus Loves Me” with the right hand'
      ],
      read: `<h3>A song from a story</h3>
<p>In 1860 two sisters in New York, Susan and Anna Warner, published a novel called <em>Say and Seal</em>. In one scene, a Sunday school teacher comforts a dying little boy with a simple poem: “Jesus loves me! this I know, for the Bible tells me so.” Anna wrote the poem. In 1862 the composer William Bradbury set it to music and added the chorus, “Yes, Jesus loves me.” It became one of the best-loved Christian songs in the world, carried by missionaries to every continent and sung in many Indian languages. A story is often told that the great theologian Karl Barth, asked to sum up his life’s work, answered with the words of this song.</p>
<h3>When five fingers are not enough</h3>
<p>This melody reaches from middle C up to the C above it, eight white keys. Five fingers cannot cover eight keys without stretching, so the hand must <strong>move to a new position</strong>. This is called a <em>shift</em>, and it is one of the most important skills in all piano playing.</p>
<h3>Two positions</h3>
<table>
<tr><th>Position</th><th>Thumb on</th><th>Keys under fingers 1 to 5</th></tr>
<tr><td>C position</td><td>middle C</td><td>C D E F G</td></tr>
<tr><td>High position</td><td>the F above middle C</td><td>F G A B C</td></tr>
</table>
<p><strong>Line 1</strong>, “Je-sus loves me! this I know,” lives in C position: G E E D E G G, fingers 5 3 3 2 3 5 5.</p>
<p><strong>Line 2</strong>, “For the Bi-ble tells me so,” climbs to A and the high C, so the hand moves up: thumb onto F, and A A C A A G G is played with fingers 3 3 5 3 3 2 2.</p>
<p>Then the hand returns home to C position, and the song keeps moving between positions like this. In the Studio, wait mode shows the finger number for every note of the arrangement, so you always know where the shifts are.</p>
<h3>How to shift beautifully</h3>
<ol>
<li><strong>Know where.</strong> Decide in advance: “after <em>know</em>, I move.”</li>
<li><strong>Look first.</strong> Your eyes go to the new place a moment before your hand. The eyes lead; the hand follows.</li>
<li><strong>Move the whole hand as one unit.</strong> The arm carries the hand sideways and the hand keeps its shape, like a cupped bowl being carried. Do not crawl or stretch finger by finger.</li>
<li><strong>Use the breath.</strong> The best moment is the end of a phrase, where a singer breathes. Hold the last note for its full value, release it, move, land.</li>
<li><strong>Land softly</strong>, fingers already shaped over the new keys: touch, then play.</li>
<li><strong>Drill the shift alone.</strong> Play the last notes before the shift and the first notes after it, slowly, until it is easy. This “bridge” is where most mistakes live.</li>
</ol>
<div class="warn"><strong>Watch out.</strong> Two common shift errors. First, stretching or crawling instead of moving: the hand becomes tense and the wrong fingers land. Second, stopping the beat to shift. In line 1, “know” is a half note: you have two whole beats. Hold it through both, release, and arrive on “For” exactly on the next beat. If you cannot shift in time, slow the tempo until you can.</div>
<div class="why"><strong>Why it works.</strong> When you practise the shift by itself, the brain stores the move as one chunk: release, move, land. Joined to the phrases on either side, it becomes automatic. Looking ahead trains anticipation, which experienced players rely on constantly: their eyes are always a little ahead of their hands.</div>
<div class="kid"><strong>For young players.</strong> Your hand is a little bus and your fingers are the passengers. When the bus drives to the next stop, the passengers stay in their seats! Nobody gets out and walks. Drive the whole bus to F, park it, and let the passengers play.</div>
<div class="parent"><strong>For parents and helpers.</strong> Your child probably already knows this song. Sing it together; knowing the tune helps the ear catch wrong notes. Watch for stretching instead of moving the whole hand.</div>`,
      steps: [
        { say: "Jesus loves me, this I know, for the Bible tells me so. Anna Warner wrote these words in eighteen sixty, and William Bradbury wrote the tune two years later. Listen to the song.",
          text: 'Jesus Loves Me. Words: Anna Warner, 1860. Music: William Bradbury, 1862. Listen.',
          task: { type: 'listen', id: 'jesus-loves-me' } },
        { say: "This song needs more than five keys, so your hand will move. Line one, Jesus loves me, this I know, lives in C position. Thumb on middle C.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' } },
        { say: "Play line one: five, three, three, two, three, five, five. Hold the last note for two beats. Three times in a row.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          play: 'G4q/5 E4q/3 E4q/3 D4q/2 | E4q/3 G4q/5 G4h/5',
          task: { type: 'sequence', notes: 'G4 E4 E4 D4 E4 G4 G4', fingers: '5 3 3 2 3 5 5', hand: 'R', reps: 3 } },
        { say: "Line two, For the Bible tells me so, climbs higher. Move your whole hand up so your thumb rests on the F above middle C. Now fingers one to five cover F, G, A, B and C. Touch each key of the new position.",
          kb: { show: ['F4', 'G4', 'A4', 'B4', 'C5'], fingers: { F4: 1, G4: 2, A4: 3, B4: 4, C5: 5 }, hand: 'R', labels: 'finger' },
          play: 'F4q/1 G4q/2 A4q/3 B4q/4 C5q/5',
          task: { type: 'sequence', notes: 'F4 G4 A4 B4 C5', fingers: '1 2 3 4 5', hand: 'R', reps: 1 } },
        { say: "Play line two in the high position: three, three, five, three, three, two, two. Three times in a row.",
          kb: { show: ['F4', 'G4', 'A4', 'B4', 'C5'], fingers: { F4: 1, G4: 2, A4: 3, B4: 4, C5: 5 }, hand: 'R', labels: 'finger' },
          play: 'A4q/3 A4q/3 C5q/5 A4q/3 | A4q/3 G4q/2 G4h/2',
          task: { type: 'sequence', notes: 'A4 A4 C5 A4 A4 G4 G4', fingers: '3 3 5 3 3 2 2', hand: 'R', reps: 3 } },
        { say: "Now the bridge: the shift itself. Play this I know in C position, then move the whole hand and play For the in the high position. Look first, move the hand as one unit, land softly. Slowly, three times.",
          text: 'The shift: E G G (fingers 3 5 5, C position) → A A (fingers 3 3, high position).',
          play: 'E4q/3 G4q/5 G4h/5 | A4q/3 A4q/3',
          task: { type: 'sequence', notes: 'E4 G4 G4 A4 A4', fingers: '3 5 5 3 3', hand: 'R', reps: 3 } },
        { say: "A question about shifting.",
          task: { type: 'quiz', q: 'When is the best moment to move your hand to a new position?',
            options: ['In the middle of a fast run', 'At the end of a phrase, where a singer would breathe', 'Never: stretch instead', 'Whenever you feel like it'], answer: 1,
            explain: 'At the end of a phrase, after the last note has had its full value. That is where a singer breathes, and where the shift is easiest.' } },
        { say: "And another.",
          task: { type: 'quiz', q: 'How should the hand move when it shifts?',
            options: ['Finger by finger, crawling', 'As one unit, keeping its shape, carried by the arm', 'By stretching the thumb', 'Jumping high in the air'], answer: 1,
            explain: 'Like a bus carrying its passengers: the whole hand moves together, keeping its shape.' } },
        { say: "Now join both lines with the shift in the middle. Hold know for two full beats, then move. Do not stop the beat.",
          play: 'G4q/5 E4q/3 E4q/3 D4q/2 | E4q/3 G4q/5 G4h/5 | A4q/3 A4q/3 C5q/5 A4q/3 | A4q/3 G4q/2 G4h/2',
          task: { type: 'sequence', notes: 'G4 E4 E4 D4 E4 G4 G4 A4 A4 C5 A4 A4 G4 G4', fingers: '5 3 3 2 3 5 5 3 3 5 3 3 2 2', hand: 'R', reps: 2 } },
        { say: "Now the whole song in the Studio's wait mode. Watch the finger numbers on the screen: they show you every shift. Prepare each move during the long note before it.",
          task: { type: 'song', id: 'jesus-loves-me', hand: 'R' } },
        { say: "Sing it as you play. Yes, Jesus loves me. The Bible tells me so.",
          task: { type: 'free', prompt: 'Play “Jesus Loves Me” and sing the words. Let the shifts happen in the breaths.', seconds: 90 } },
        { say: "Jesus said, Suffer the little children to come unto me, and forbid them not: for of such is the kingdom of God. This song has carried that welcome to children all over the world, and now you can play it for others." }
      ],
      practice: [
        'Daily: line 1 and line 2 separately, three times correctly in a row each.',
        'Daily: the shift drill (E G G → A A) five times slowly, eyes leading the hand.',
        'Daily: the whole song in the Studio’s wait mode, then with the tempo slider at a slow, steady speed.',
        'Play it for a younger child or a grandparent and sing it together.'
      ],
      check: [
        'I can tell the story of “Jesus Loves Me”',
        'I can find the high position, thumb on F above middle C',
        'I can shift the whole hand in time, without stretching or stopping the beat',
        'I can play “Jesus Loves Me” with the right hand'
      ],
      devotion: { ref: 'Mark 10:14 (KJV)', text: "But when Jesus saw it, he was much displeased, and said unto them, Suffer the little children to come unto me, and forbid them not: for of such is the kingdom of God.", thought: 'The disciples thought children were too small to bother Jesus, but He welcomed them gladly. The simplest truth, “Jesus loves me,” is also the deepest. Whatever your age, you can come to Him just as you are.' }
    },

    // ───────────────────────────── L3-7 ─────────────────────────────
    {
      id: 'L3-7',
      title: 'Amen: your first chords',
      minutes: 20,
      goals: [
        'Play a C major chord in each hand, all notes exactly together',
        'Play the Amen (F to C) with smooth voice leading',
        'Know what a plagal cadence is and what “Amen” means'
      ],
      read: `<h3>What is a chord?</h3>
<p>A <strong>chord</strong> is three or more notes played together. A melody is like a single voice; a chord is like a small choir. The simplest chords are built by stacking skips: C, E and G make the <strong>C major chord</strong>. C is its <em>root</em>, the note it is named after. In C position it is fingers 1, 3 and 5 in the right hand, and 5, 3 and 1 in the left.</p>
<h3>The Amen</h3>
<p>For centuries, Christians have sung “Amen” at the end of hymns to two chords: F major, then C major (in the key of C). Musicians call this the <strong>plagal cadence</strong>, and it is so closely linked with worship that it is also called the “Amen cadence.” <em>Amen</em> is a Hebrew word meaning “so be it,” “truly.” In Revelation 3:14 Jesus himself is called “the Amen, the faithful and true witness.”</p>
<h3>The Amen hand shapes</h3>
<p>To move smoothly, we play the F chord with its notes rearranged as C, F, A. Using the same notes in a different order is called an <em>inversion</em>.</p>
<table>
<tr><th>Chord</th><th>Right hand keys</th><th>RH fingers</th><th>Left hand keys</th><th>LH fingers</th></tr>
<tr><td>F (A-)</td><td>C4 F4 A4</td><td>1 4 5</td><td>C3 F3 A3</td><td>5 2 1</td></tr>
<tr><td>C (-men)</td><td>C4 E4 G4</td><td>1 3 5</td><td>C3 E3 G3</td><td>5 3 1</td></tr>
</table>
<p>Notice that C stays on the same key in both chords: it is the <strong>common tone</strong>. Your right thumb, or left fifth finger, never moves. F moves down a half step to E, and A moves down a whole step to G. Moving the fewest fingers the shortest distance is called <strong>good voice leading</strong>, and it is the secret of smooth, beautiful hymn harmony.</p>
<h3>Playing chords well</h3>
<ul>
<li><strong>Prepare.</strong> Place every finger on its key first, silently, feeling the shape.</li>
<li><strong>All together.</strong> Let the weight of the arm drop into all the fingers at once, so every note sounds at the same instant, with no rolling or spreading.</li>
<li><strong>Balanced.</strong> All the notes should be roughly equally loud; fingers 4 and 5 need a little extra care.</li>
<li><strong>Connected.</strong> Move from F to C as smoothly as you can, and release both hands together at the end, as if setting down something precious.</li>
</ul>
<div class="warn"><strong>Watch out.</strong> Playing the F chord with fingers 1, 3 and 5 does not fit: F is further from C than E is, so it needs finger 4. Check the fingers before you press. When finger 5 reaches up to A, the hand opens slightly; do not let the wrist collapse or the fingers flatten.</div>
<div class="why"><strong>Why it works.</strong> The brain learns chords as hand shapes, one movement chunk, not three separate notes. Preparing the shape silently before pressing builds that chunk quickly. Later you will learn dozens of chords; each will become a shape your hand simply knows.</div>
<div class="tip"><strong>Tip.</strong> Sing “A-” on the F chord and “-men” on the C chord, slowly, like the end of a hymn: the first chord leaning, the second resting. In church, the Amen is usually a little softer and slower than the verse before it.</div>
<div class="kid"><strong>For young players.</strong> A chord is like a family photo: everyone must smile at the same moment, click! Not one after another. Prepare your fingers, then click!</div>
<div class="parent"><strong>For parents and helpers.</strong> Listen to whether the chord notes start together or “roll.” If they roll, ask your child to put the fingers on the keys first, then drop all at once.</div>`,
      steps: [
        { say: "Today you play your first chords. A chord is three or more notes played together, like a small choir. Here is the C major chord: C, E and G, with right-hand fingers one, three and five.",
          kb: { show: ['C4', 'E4', 'G4'], fingers: { C4: 1, E4: 3, G4: 5 }, hand: 'R', labels: 'finger' },
          play: '[C4E4G4]h' },
        { say: "Place fingers one, three and five on C, E and G. Feel the shape silently first. Then let your arm drop into all three at once, so they sound together.",
          kb: { show: ['C4', 'E4', 'G4'], fingers: { C4: 1, E4: 3, G4: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'chord', chord: 'C', octave: 4, hand: 'R' } },
        { say: "Now the F chord for the Amen. Keep your thumb on C. Put finger four on F and finger five on A. Prepare, then play all three together.",
          kb: { show: ['C4', 'F4', 'A4'], fingers: { C4: 1, F4: 4, A4: 5 }, hand: 'R', labels: 'finger' },
          play: '[C4F4A4]h',
          task: { type: 'press', notes: ['C4', 'F4', 'A4'], together: true } },
        { say: "Listen to the Amen: the F chord, then the C chord. A, men.",
          task: { type: 'listen', notes: '[C4F4A4]h [C4E4G4]h' } },
        { say: "Now you. Play the F chord for A.",
          kb: { show: ['C4', 'F4', 'A4'], fingers: { C4: 1, F4: 4, A4: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'press', notes: ['C4', 'F4', 'A4'], together: true } },
        { say: "And the C chord for men. Your thumb stays on C. Finger three takes E, and finger five slides down from A to G.",
          kb: { show: ['C4', 'E4', 'G4'], fingers: { C4: 1, E4: 3, G4: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'press', notes: ['C4', 'E4', 'G4'], together: true } },
        { say: "Let me check.",
          task: { type: 'quiz', q: 'Which note stays on the same key in both Amen chords?',
            options: ['F', 'C', 'A', 'G'], answer: 1,
            explain: 'C is the common tone: it belongs to both chords, so the thumb stays still. F moves down to E, and A moves down to G.' } },
        { say: "Now the left hand. For the F chord, put finger five on bass C, finger two on F, and the thumb on A. Prepare and play together.",
          kb: { show: ['C3', 'F3', 'A3'], fingers: { C3: 5, F3: 2, A3: 1 }, hand: 'L', labels: 'finger' },
          play: '[C3F3A3]h',
          task: { type: 'press', notes: ['C3', 'F3', 'A3'], together: true } },
        { say: "And the left-hand C chord: five on C, three on E, the thumb on G.",
          kb: { show: ['C3', 'E3', 'G3'], fingers: { C3: 5, E3: 3, G3: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'chord', chord: 'C', octave: 3, hand: 'L' } },
        { say: "Now play the Amen in the Studio with your right hand. Slowly, warmly, every chord exactly together.",
          task: { type: 'song', id: 'amen', hand: 'R' } },
        { say: "And now with both hands. Prepare both hands on the F chord, then play. Let the Amen be calm and full.",
          task: { type: 'song', id: 'amen', hand: 'both' } },
        { say: "What does the word mean?",
          task: { type: 'quiz', q: 'What does “Amen” mean?',
            options: ['Goodbye', 'So be it; truly', 'The end of the song', 'Sing louder'], answer: 1,
            explain: 'Amen is a Hebrew word meaning so be it, truly. Revelation calls Jesus himself the Amen, the faithful and true witness.' } },
        { say: "Pray a short prayer of thanks in your own words, aloud or silently. When you finish, play the Amen with both hands, softly and slowly.",
          task: { type: 'free', prompt: 'Pray a short prayer of thanks, then play the Amen: F chord, then C chord, both hands.', seconds: 45 } },
        { say: "Paul wrote that all the promises of God in Christ are yea, and in him Amen. Every time you play the Amen, you are agreeing with God's promises: yes, it is true. So be it." }
      ],
      practice: [
        'Daily: right-hand C chord and Amen F chord, five times each, preparing the shape silently first.',
        'Daily: left-hand Amen (C F A → C E G), five times, then both hands together.',
        'Daily: “Amen” in the Studio, both hands, slowly.',
        'End every practice this week with a short prayer and the Amen.'
      ],
      check: [
        'I can play a C major chord in each hand with all notes exactly together',
        'I can play the Amen (F → C) with the correct fingers in both hands',
        'I can explain the common tone and why the Amen sounds smooth',
        'I know what “Amen” means and what a plagal cadence is'
      ],
      devotion: { ref: '2 Corinthians 1:20 (KJV)', text: "For all the promises of God in him are yea, and in him Amen, unto the glory of God by us.", thought: 'Every “Amen” we sing is a small yes to God’s promises. In Christ, God has already said yes to everything He promised. When you play the Amen chords, let them be your heart’s answer: so be it, Lord.' }
    },

    // ───────────────────────────── L3-8 ─────────────────────────────
    {
      id: 'L3-8',
      title: 'Playing by ear: echo games',
      minutes: 20,
      goals: [
        'Listen, sing back and then play short melodies by ear',
        'Use the three questions: direction, step or skip, rhythm',
        'Use solfège or sargam syllables to help the ear'
      ],
      read: `<h3>Your ear is your first teacher</h3>
<p>Long before anyone reads music, people learn it by ear. Children sing songs they have heard; for centuries Indian music has been passed from guru to disciple by listening and imitating. Many fine church musicians can play any hymn the congregation starts, simply by ear. This is not a magic gift. It is trained, step by step, like any other skill, and you begin today.</p>
<h3>Hear it inside first</h3>
<p>Before you can play anything by ear, you must be able to hear it in your mind. Musicians call this <em>audiation</em>. The quickest way to build it is to <strong>sing it back</strong>. If you can sing it, even quietly, even by humming, you can find it on the keys. If you cannot sing it yet, listen again.</p>
<h3>The echo method</h3>
<ol>
<li><strong>Listen</strong> to the whole pattern. Do not touch the keys yet.</li>
<li><strong>Sing it back</strong>, or hum it.</li>
<li><strong>Find the first note.</strong> In today’s games it is always a note of C position, usually middle C, and Teacher Asaph tells you where to start.</li>
<li><strong>Ask three questions:</strong> Does it go up, down or stay the same? By step or by skip? What is the rhythm, long or short?</li>
<li><strong>Play.</strong> If you miss, do not guess wildly. Sing it again from the start, slowly, and listen for where your playing was different.</li>
</ol>
<h3>Do, Re, Mi and Sa, Re, Ga</h3>
<p>Syllables help the ear. In C position, C D E F G can be sung as <strong>Do Re Mi Fa Sol</strong>, or as <strong>Sa Re Ga Ma Pa</strong>. Singing with syllables links each sound to its place in the scale, so that Mi always feels like Mi and Pa like Pa, whatever key you are in later. In the app you can switch the key labels to solfège or sargam; try singing today’s echoes with syllables.</p>
<div class="why"><strong>Why it works.</strong> When you sing, your brain must produce the pitch, not just recognise it. That builds an inner model of the music which your hands can then copy. The Kodály method, the Suzuki method and the Indian guru–shishya tradition all agree, from very different starting points: singing and imitating are the foundation of musicianship.</div>
<div class="warn"><strong>Watch out.</strong> Two traps. Playing before listening: the hands hunt randomly, and what you practise is guessing. And getting the notes right but the rhythm wrong: rhythm is half of a melody, so echo the long and short notes exactly.</div>
<div class="tip"><strong>Tip.</strong> Every day, pick one simple song you know well, such as “Jesus Loves Me,” and try to find it by ear starting on G. You already know the shape: a skip down, a step down, a step up. Within weeks you will begin to hear melodies as shapes you can find, and your sight-reading will improve too.</div>
<div class="kid"><strong>For young players.</strong> Be a parrot! A helper sings or plays three notes and you copy them exactly. Then you be the teacher, and the helper is the parrot. Like the boy Samuel, who said, “Speak; for thy servant heareth” (1 Samuel 3:10), a good musician is first a good listener.</div>
<div class="parent"><strong>For parents and helpers.</strong> Hum or sing a short tune of three to five notes, starting on “Do”; your child finds it on the keyboard. Then swap roles. Keep the patterns very short, because success builds confidence. You do not need a good voice; children love echoing a parent.</div>
<h3>Level 3 complete</h3>
<p>Look how far you have come: two hand positions, a singing tone, steps and skips, your first hymns, your first chords and your first music by ear. In the next level you will begin to read music from the page. Keep playing these songs: they are now your repertoire, your offering, and the foundation for everything that follows.</p>`,
      steps: [
        { say: "Today you learn to play by ear. Here is the method: listen first without touching the keys. Sing it back. Find the first note. Then ask three questions: up or down? Step or skip? Long or short? Then play." },
        { say: "Right hand in C position. The first echo starts on middle C. Listen, sing it back, then play it.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'letter' },
          task: { type: 'echo', notes: 'C4q D4q E4h' } },
        { say: "This one starts on E. Does it go up or down?",
          task: { type: 'echo', notes: 'E4q D4q C4h' } },
        { say: "This one starts on middle C again. Listen: are these steps or skips?",
          task: { type: 'echo', notes: 'C4q E4q G4h' } },
        { say: "A longer one, starting on G. Sing it back before you play.",
          task: { type: 'echo', notes: 'G4q F4q E4q D4q | C4w' } },
        { say: "Let me check that you remember the method.",
          task: { type: 'quiz', q: 'You hear a new tune and want to play it by ear. What should you do FIRST?',
            options: ['Start pressing keys until something sounds right', 'Listen to all of it, then sing it back', 'Play it as fast as possible', 'Look up the sheet music'], answer: 1,
            explain: 'Listen first, then sing it back. If you can sing it, you can find it. Then find the first note and ask: up or down, step or skip, long or short?' } },
        { say: "Syllables help the ear. In C position, C, D, E, F and G are do, re, mi, fa and sol. Sing them as you play up and down.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], labels: 'solfege' },
          play: 'C4q D4q E4q F4q | G4q F4q E4q D4q | C4w' },
        { say: "In Indian music the same notes are sa, re, ga, ma and pa. Sing these too. Use whichever syllables you like best for the next echoes.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], labels: 'sargam' },
          play: 'C4q D4q E4q F4q | G4q F4q E4q D4q | C4w' },
        { say: "This one has a big skip. It starts on middle C. Listen for where it lands.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], labels: 'solfege' },
          task: { type: 'echo', notes: 'C4q C4q G4q G4q | E4h C4h' } },
        { say: "Now listen carefully to the rhythm. Long, short, long. It starts on E.",
          task: { type: 'echo', notes: 'E4q. D4e C4h' } },
        { say: "Now the left hand, in left-hand C position. This echo starts on bass C, with finger five.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1 }, hand: 'L', labels: 'letter' },
          task: { type: 'echo', notes: 'C3q E3q G3h' } },
        { say: "Here is a tune you know! Right hand again. It starts on G above middle C. Sing the words in your head as you listen.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'letter' },
          task: { type: 'echo', notes: 'G4q E4q E4q D4q | E4q G4q G4h' } },
        { say: "Now make up your own short melody of praise in C position, with either hand. Start and end on C. Sing it, play it, and play it again. This is your own new song to the Lord.",
          task: { type: 'free', prompt: 'Make up your own short melody in C position. Start and end on C. Sing it and play it.', seconds: 60 } },
        { say: "Jesus said, My sheep hear my voice, and I know them, and they follow me. Playing by ear begins with listening, and so does following Jesus. You have finished Level three! You can play melodies, hymns and chords, and offer God a new song." }
      ],
      practice: [
        'Daily: three echo games with a helper (or in the Ear trainer), always singing before playing.',
        'Daily: sing C D E F G and back with solfège or sargam syllables while playing.',
        'Try to find the first line of “Jesus Loves Me” by ear, starting on G. Then try a hymn you know well.',
        'Make up a short melody each day, start and end on C, and play it for someone.'
      ],
      check: [
        'I always listen and sing before I play',
        'I can echo three- to five-note patterns in C position, notes and rhythm',
        'I can use the three questions: direction, step or skip, rhythm',
        'I can sing C position with solfège or sargam syllables',
        'I can make up a short melody that starts and ends on C'
      ],
      devotion: { ref: 'John 10:27 (KJV)', text: "My sheep hear my voice, and I know them, and they follow me:", thought: 'Sheep learn their shepherd’s voice by hearing it again and again, until they would know it anywhere. Ear training works the same way, and so does the Christian life: the more time we spend listening to Jesus in His word, the more surely we recognise and follow His voice.' }
    }

  ]
});
