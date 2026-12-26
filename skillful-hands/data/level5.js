(window.SH = window.SH || { levels: [], songs: [] }).levels.push({
  level: 5,
  title: 'Two hands together',
  subtitle: 'Turns, parallel and mirror motion, drones, chords and the Doxology',
  verse: { ref: 'Psalm 133:1 (KJV)', text: 'Behold, how good and how pleasant it is for brethren to dwell together in unity!' },
  intro: `<p>Two hands, one music. Until now your hands have mostly worked one at a time. In this level they learn to work <strong>together</strong>, which is what makes the piano such a complete instrument: one person can play melody and harmony, the whole hymn, alone.</p>
<p>We build coordination the way the brain actually learns it, in a careful order: first the hands <strong>take turns</strong>, then they move in the <strong>same direction</strong> (parallel motion), then in <strong>mirror image</strong> (contrary motion), then one hand <strong>holds</strong> while the other sings, then the left hand plays <strong>chords</strong> under a melody, and finally the hands do <strong>different jobs</strong> at the same time. You will finish by playing the <strong>Doxology</strong>, "Praise God, from whom all blessings flow", sung by Christians all over the world for more than three hundred years.</p>
<p>Hands-together playing feels awkward at first for everyone, even for future concert pianists. That awkwardness is not a sign you are bad at it; it is the feeling of your brain building new connections. Go slowly, practise a little every day, and let sleep do its quiet work between practice sessions.</p>`,
  lessons: [
    {
      id: 'L5-1',
      title: 'Hands taking turns',
      minutes: 20,
      goals: ['Place both hands in C position at the same time', 'Pass the music smoothly from one hand to the other without losing the beat', 'Play Morning Prayer with hands taking turns'],
      read: `<h3>Two hands, one brain</h3>
<p>Each hand is steered mainly by the <em>opposite</em> side of your brain: the left side of the brain moves the right hand, and the right side moves the left hand. The two halves talk to each other through a thick bridge of nerve fibres in the middle of the head. Playing with two hands is teamwork inside your own head! The first and easiest kind of teamwork is <strong>taking turns</strong>: only one hand plays at a time, but both must stay ready.</p>
<h4>Both hands in C position</h4>
<table>
<tr><th>Hand</th><th>Keys</th><th>Fingers</th></tr>
<tr><td>Left</td><td>Bass C up to the G below middle C</td><td>5 4 3 2 1 (little finger on C, thumb on G)</td></tr>
<tr><td>Right</td><td>Middle C up to treble G</td><td>1 2 3 4 5 (thumb on middle C, little finger on G)</td></tr>
</table>
<p>The two thumbs sit close to each other, with only two white keys, A and B, between them. Sit centred near middle C, so both arms are relaxed and neither has to reach.</p>
<h3>The handover</h3>
<p>The most important moment in turn-taking music is the <strong>handover</strong>, the moment when one hand finishes and the other begins. It must happen <em>exactly on the beat</em>, with no gap and no rushing, like a relay runner passing the baton. The secret is: <strong>be ready before you need it</strong>. While one hand plays its last notes, the other hand is already resting on its first key, fingertips touching the surface of the keys, so it can play the instant its turn comes.</p>
<p>In two-hand music, each hand reads its own staff: right hand from the treble, left hand from the bass. When a staff shows a <strong>rest</strong>, that hand is not "off duty"; it is <em>getting ready</em>.</p>
<h4>How to learn Morning Prayer</h4>
<ol>
<li>Listen to it once while following the music.</li>
<li>Play the left-hand part alone, counting aloud.</li>
<li>Play the right-hand part alone, counting aloud.</li>
<li>Play hands together in wait mode, slowly. Count aloud through every handover.</li>
<li>Only when it is easy, use the tempo slider to go a little faster.</li>
</ol>
<div class="tip"><strong>Tip.</strong> Do not lift the resting hand high into the air. Leave it "parked" lightly on its keys, fingers curved and touching the key tops without pressing. Professionals do this all the time: a parked hand never loses its place and needs no time to find its keys.</div>
<div class="warn"><strong>Watch out.</strong> Two mistakes happen at handovers: <strong>looking down</strong> to find the next hand's keys (and losing your place in the music), and <strong>changing the beat</strong> (a little pause or a little rush). The cure is to practise only the <em>seam</em>: the last two notes of one hand and the first two of the other, five times in a row, counting aloud. Mistakes live at the seams, so practise the seams.</div>
<div class="kid"><strong>For young players.</strong> Your hands are two friends on a telephone call. When one is talking, the other listens quietly, ready to answer. No interrupting, and no long silences! Try playing a "conversation": left hand asks a question with three notes, right hand answers with three notes.</div>
<div class="why"><strong>Why it works.</strong> The brain stores music in small chunks. Errors happen most often at the <em>boundaries</em> between chunks, where one chunk must hand over to the next. Practising across the boundary, the seam, welds the chunks together into one longer chunk. This is why practising "end of one bit plus start of the next" works so well.</div>
<div class="parent"><strong>For parents and helpers.</strong> Count the beats aloud with your child at a slow, steady speed ("one, two, three, four"). Your steady voice helps the handovers happen on time. Praise steadiness, not speed.</div>
<h4>Self-test</h4>
<ol><li>Where is each thumb in C position?</li><li>What should a resting hand be doing?</li><li>What is a "seam", and why practise it?</li></ol>`,
      steps: [
        { say: "Welcome to level five, where your two hands become a team. We begin with the easiest teamwork of all: taking turns. First, the left hand in C position. Little finger on bass C, thumb on G.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'sequence', notes: 'C3 D3 E3 F3 G3 F3 E3 D3 C3', fingers: '5 4 3 2 1 2 3 4 5', hand: 'L' } },
        { say: "Now the right hand in C position. Thumb on middle C, little finger on treble G.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4 F4 E4 D4 C4', fingers: '1 2 3 4 5 4 3 2 1', hand: 'R' } },
        { say: "Now put both hands on the keys at the same time and take turns. Left hand climbs up, then the right hand carries on, like one long staircase from bass C up to treble G. Keep the beat steady at the handover.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3', 'C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1, C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, labels: 'finger' },
          task: { type: 'sequence', notes: 'C3 D3 E3 F3 G3 C4 D4 E4 F4 G4', fingers: '5 4 3 2 1 1 2 3 4 5' } },
        { say: "And back down: right hand first, then left hand. While the right hand plays, your left hand is already resting on its keys, ready.",
          task: { type: 'sequence', notes: 'G4 F4 E4 D4 C4 G3 F3 E3 D3 C3', fingers: '5 4 3 2 1 1 2 3 4 5' } },
        { say: "A musical conversation. The left hand asks a question, the right hand answers. Listen, then play it back with the correct hands.",
          task: { type: 'echo', notes: 'C3q E3q G3h | G4q E4q C4h' } },
        { say: "Check your understanding.",
          task: { type: 'quiz', q: 'While the left hand is playing, what should the right hand be doing?', options: ['Resting in your lap', 'Parked lightly on its keys, ready to play', 'Held high in the air', 'Playing along quietly'], answer: 1, explain: 'A resting hand stays parked on its keys, fingers curved and touching the key tops. Then it is ready the instant its turn comes.' } },
        { say: "Here is Morning Prayer. Listen and follow the music with your eyes. Notice where the music passes from one hand to the other.",
          task: { type: 'listen', id: 'morning-prayer' } },
        { say: "Left hand alone first. Count aloud as you play.",
          task: { type: 'song', id: 'morning-prayer', hand: 'L' } },
        { say: "Now the right hand alone.",
          task: { type: 'song', id: 'morning-prayer', hand: 'R' } },
        { say: "Hands together, slowly, in wait mode. Count aloud through every handover. If one handover keeps going wrong, practise just that seam five times, then try again.",
          task: { type: 'song', id: 'morning-prayer', hand: 'both' } },
        { say: "Well done. Tick what you can do now.",
          task: { type: 'check', items: ['Both hands start in C position without looking for long', 'My resting hand stays parked on its keys', 'The beat stays steady at every handover', 'I counted aloud while playing'] } }
      ],
      practice: ['Daily for 5 days: Morning Prayer, hands separately once, then hands together twice in wait mode.', 'Practise each handover "seam" (two notes before and two after) five times slowly.', 'Make up your own question-and-answer: left hand asks with 3 or 4 notes, right hand answers.'],
      check: ['I can place both hands in C position', 'I can pass the music from one hand to the other on the beat', 'I can play Morning Prayer hands together', 'I keep my resting hand parked and ready'],
      devotion: { ref: 'Ecclesiastes 4:9 (KJV)', text: 'Two are better than one; because they have a good reward for their labour.', thought: 'One hand alone can play a tune, but two hands working together can play a whole hymn. God made us to need one another: in the family, in the church, among friends. Learn to take turns, to listen, and to be ready to help when it is your turn.' }
    },
    {
      id: 'L5-2',
      title: 'Parallel motion',
      minutes: 20,
      goals: ['Play both hands together in the same direction, an octave apart', 'Understand why parallel motion feels strange: the finger numbers are opposite', 'Play a hymn melody in octaves, like a congregation singing in unison'],
      read: `<h3>Walking side by side</h3>
<p>In <strong>parallel motion</strong> both hands move in the <strong>same direction</strong> at the same time: both up, or both down. The simplest kind is <strong>in octaves</strong>: the left hand plays exactly the same notes as the right hand, one octave lower. With both hands in C position, the left hand plays C D E F G from bass C while the right hand plays C D E F G from middle C.</p>
<p>This is exactly what happens when a congregation sings a hymn in <strong>unison</strong>: men and women sing the same melody, but men's voices are naturally about an octave lower. When you play a melody in octaves, you are playing what the whole church sings.</p>
<h3>The surprise: same notes, opposite fingers</h3>
<p>Here is why parallel motion feels strangely difficult at first. The notes are the same in both hands, but the <strong>fingers are opposite</strong>:</p>
<table>
<tr><th>Note</th><th>C</th><th>D</th><th>E</th><th>F</th><th>G</th></tr>
<tr><td>Left hand finger</td><td>5</td><td>4</td><td>3</td><td>2</td><td>1</td></tr>
<tr><td>Right hand finger</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr>
</table>
<p>Your brain has a built-in preference for moving the <em>same</em> finger in both hands at once (thumb with thumb, little finger with little finger). In parallel motion it must do the opposite: the left little finger plays with the right thumb. So for a while, the hands feel like they are arguing. That is normal and it passes with practice.</p>
<h4>The cure: think names, not numbers</h4>
<p>In parallel motion, the finger numbers are different but the <strong>note names are the same</strong> in both hands. So say the note names out loud as you play: "C, D, E, F, G". Thinking of one name for both hands helps the brain unite them. Another useful thought is simply <em>direction</em>: "both up, both down".</p>
<div class="tip"><strong>Tip.</strong> Listen for <strong>one sound</strong>, not two. When the hands are exactly together, the two Cs melt into one rich note. If you hear a tiny "da-dum" (one hand slightly before the other, which musicians call a <em>flam</em>), slow down until they land together. Usually the right hand arrives early because it is the stronger, more confident hand. Let the left hand lead.</div>
<div class="warn"><strong>Watch out.</strong> If your left hand keeps playing the wrong finger, you are probably thinking in finger numbers. Stop, play very slowly, and say the note names aloud. Also check your seat: if you sit too far to the right, the left arm has to reach and becomes clumsy. Sit centred, or slightly towards the left hand while it is learning.</div>
<div class="kid"><strong>For young players.</strong> Your hands are twin robots walking side by side up a staircase. They must take every step at the same moment: "Step! Step! Step!" If one robot gets ahead, the robots bump into each other. Keep them in step!</div>
<div class="why"><strong>Why it works.</strong> Scientists who study coordination (for example J. A. Scott Kelso's famous finger-wagging experiments) found that the most stable pattern for two hands is the <em>mirror</em> pattern, using matching muscles in each hand. Other patterns are less stable and need training. When you practise parallel motion slowly, your brain builds a new, stable pattern for it. Saying the note names gives your brain one shared label for both hands, which makes the new pattern easier to build.</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing the melody while your child plays it in octaves. If you are a man and your child is young, you will be singing an octave lower, just like the left hand! Show them that the octaves on the piano are like your two voices.</div>
<h4>Self-test</h4>
<ol><li>In C position, which left-hand finger plays together with the right-hand thumb?</li><li>Why do we say note names aloud in parallel motion?</li><li>What is a flam, and how do you fix it?</li></ol>`,
      steps: [
        { say: "Today both hands walk side by side in the same direction. This is called parallel motion. Listen: both hands play C, D, E, F, G, one octave apart.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3', 'C4', 'D4', 'E4', 'F4', 'G4'], labels: 'letter' },
          task: { type: 'listen', notes: '[C3C4]q [D3D4]q [E3E4]q [F3F4]q | [G3G4]h [F3F4]q [E3E4]q | [D3D4]q [C3C4]h.' } },
        { say: "Here is the surprise. The notes are the same, but the fingers are opposite.",
          task: { type: 'quiz', q: 'In C position, both hands play C at the same time. The right hand uses finger 1. Which finger does the left hand use?', options: ['Finger 1', 'Finger 3', 'Finger 5', 'Finger 2'], answer: 2, explain: 'The left hand plays bass C with finger 5 while the right hand plays middle C with finger 1. Same notes, opposite fingers.' } },
        { say: "Place both hands in C position. Press both Cs together, so they sound like one note. Left hand little finger, right hand thumb.",
          kb: { show: ['C3', 'C4'], fingers: { C3: 5, C4: 1 }, labels: 'finger' },
          task: { type: 'press', notes: ['C3', 'C4'], together: true } },
        { say: "Now the middle of the position. Both hands play E with finger three. This is the one note where the fingers match!",
          kb: { show: ['E3', 'E4'], fingers: { E3: 3, E4: 3 }, labels: 'finger' },
          task: { type: 'press', notes: ['E3', 'E4'], together: true } },
        { say: "And both G's: left hand thumb, right hand little finger.",
          kb: { show: ['G3', 'G4'], fingers: { G3: 1, G4: 5 }, labels: 'finger' },
          task: { type: 'press', notes: ['G3', 'G4'], together: true } },
        { say: "Why do we say note names out loud in parallel motion?",
          task: { type: 'quiz', q: 'Why is it helpful to say note names aloud when playing in parallel motion?', options: ['It is more polite', 'The names are the same in both hands, while the finger numbers are different', 'It makes the music louder', 'The app needs to hear you'], answer: 1, explain: 'In parallel motion the hands use different finger numbers but the same note names. One shared name helps the brain unite the two hands.' } },
        { say: "Keep a steady pulse with the click before we play together. Tap the beat four bars.",
          task: { type: 'metronome', bpm: 60, time: '4/4', bars: 4 } },
        { say: "Now play C, D, E, F, G up and down with both hands together, an octave apart, saying the note names aloud. Slowly, and listen for one sound, not two. Do it as many times as you can in ninety seconds.",
          task: { type: 'free', prompt: 'Both hands in C position: play C D E F G F E D C together, saying the note names aloud. Listen for one sound, not two.', seconds: 90 } },
        { say: "Now a hymn melody in octaves, like a congregation singing in unison. Here is Joyful Joyful, bars one to four, with the right hand. Learn it first with one hand.",
          task: { type: 'song', id: 'joyful-joyful', hand: 'R', bars: [1, 4] } },
        { say: "Now play the same melody with your left hand an octave lower at the same time. Left hand fingers: E is three, F is two, G is one, D is four, C is five. Sing along if you can!",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3', 'C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1, C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, labels: 'finger' },
          task: { type: 'free', prompt: 'Play Joyful, Joyful bars 1–4 in octaves: E E F G | G F E D | C C D E | E. D D. Both hands together, slowly.', seconds: 120 } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can play C to G and back in parallel motion, hands together', 'The two hands sound as one note, with no flam', 'I say note names, not finger numbers, when the hands feel confused', 'I can play a hymn melody in octaves'] } }
      ],
      practice: ['Daily: five-finger pattern C D E F G F E D C in parallel octaves, 3 times slowly, saying the names.', 'Joyful, Joyful bars 1–4 in octaves, then bars 1–8 when it is easy.', 'Try the same five-finger pattern starting on G (both hands in G position) and on F.'],
      check: ['I can play a five-finger pattern in parallel motion with both hands', 'I understand why the finger numbers are opposite', 'I can play a melody in octaves with hands perfectly together', 'I listen for one sound, not two'],
      devotion: { ref: 'Amos 3:3 (KJV)', text: 'Can two walk together, except they be agreed?', thought: 'Two hands can only walk together when they agree on the beat and the direction. Walking with God is like that: He is not asking us to be perfect at once, but to agree with Him and keep in step, one note at a time.' }
    },
    {
      id: 'L5-3',
      title: 'Contrary motion and mirror patterns',
      minutes: 20,
      goals: ['Play both hands moving in opposite directions using the same finger numbers', 'Discover the mirror symmetry of the keyboard around D', 'Understand why contrary motion makes music strong'],
      read: `<h3>Opening and closing like wings</h3>
<p>In <strong>contrary motion</strong> the hands move in <strong>opposite directions</strong>: one goes up while the other goes down, spreading apart or coming together. Place the left hand in C position (thumb on G below middle C) and the right hand in C position (thumb on middle C). Now both hands play fingers 1, 2, 3, 4, 5. The right hand climbs C D E F G; the left hand goes down G F E D C. The hands open out like wings.</p>
<p>This time the notes are different in each hand, but the <strong>finger numbers are the same</strong>: thumb with thumb, finger 2 with finger 2, and so on. That is why most people find contrary motion <em>easier</em> than parallel motion. Your brain loves mirror movements.</p>
<table>
<tr><th>Fingers (both hands)</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
<tr><td>Left hand plays</td><td>G</td><td>F</td><td>E</td><td>D</td><td>C</td></tr>
<tr><td>Right hand plays</td><td>C</td><td>D</td><td>E</td><td>F</td><td>G</td></tr>
</table>
<p>Notice the middle: both hands play <strong>E</strong> with finger 3. Notice the outside: the two little fingers play bass C and treble G, and the two thumbs play G and middle C, side by side.</p>
<p>So here is a handy rule: in <strong>parallel</strong> motion, think <em>note names</em> (they match); in <strong>contrary</strong> motion, think <em>finger numbers</em> (they match).</p>
<h3>The keyboard is a mirror</h3>
<p>Look at the keyboard around any <span class="key">D</span>. The pattern of white and black keys going up from D is exactly the same as the pattern going down from D: D has a black key on each side, then a white key, and so on. The keyboard is <strong>perfectly symmetrical around D</strong> (and also around the black key G♯/A♭). So if your right thumb starts on one D and plays up D E F G A, and your left thumb starts on another D and plays down D C B A G, both hands make exactly the same shape and the same pattern of whole and half steps. A perfect mirror!</p>
<h4>Why composers love contrary motion</h4>
<p>In four-part hymns, the melody on top and the bass at the bottom very often move in contrary motion: when the melody rises, the bass falls. Composers such as J. S. Bach did this on purpose, because contrary motion makes each part sound independent and the harmony strong and clear. When you play contrary motion now, you are learning the shape of good harmony.</p>
<div class="tip"><strong>Tip.</strong> Contrary motion is the best way to start learning any new scale or pattern with two hands, because the fingers match. Expert teachers use contrary motion scales as the first step to hands-together scales. You will do this in level 6.</div>
<div class="warn"><strong>Watch out.</strong> Because the hands spread apart, the body sometimes leans to one side. Keep your body centred and let the arms open from the shoulders. Also, do not let the thumbs collapse inward (bending at the first joint) as the hands open; keep each thumb resting on its side tip.</div>
<div class="kid"><strong>For young players.</strong> Your hands are butterfly wings: they open (spread apart) and close (come back together). Or play the "mirror game" with a grown-up: sit face to face, and whatever hand movement you make, they copy as your mirror. Then do it on the keyboard!</div>
<div class="why"><strong>Why it works.</strong> In coordination experiments, when people move both index fingers faster and faster in a non-mirror pattern, they slip without wanting to into the mirror pattern. Mirror movements, using the same muscles in both hands, are the brain's most stable two-hand pattern. Starting with them builds confidence and accuracy, and makes a strong base for harder coordination later.</div>
<div class="parent"><strong>For parents and helpers.</strong> Do the mirror game away from the keyboard: hands up, face to face, slow movements. Then ask your child to explain why the piano keyboard is "a mirror around D". Explaining it is the best test of understanding.</div>
<h4>Self-test</h4>
<ol><li>In contrary motion from the thumbs, which fingers play together?</li><li>Around which white key is the keyboard a perfect mirror?</li><li>In parallel motion think ____; in contrary motion think ____.</li></ol>`,
      steps: [
        { say: "Today the hands move in opposite directions, like wings opening. This is called contrary motion. Listen: the right hand goes up from middle C while the left hand goes down from G.",
          kb: { show: ['C3', 'D3', 'E3', 'F3', 'G3', 'C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C3: 5, D3: 4, E3: 3, F3: 2, G3: 1, C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, labels: 'finger' },
          task: { type: 'listen', notes: '[G3C4]q [F3D4]q [E3E4]q [D3F4]q | [C3G4]h [D3F4]q [E3E4]q | [F3D4]q [G3C4]h.' } },
        { say: "Here is the good news about contrary motion.",
          task: { type: 'quiz', q: 'In this contrary motion pattern, the right thumb plays with the left…', options: ['Little finger', 'Thumb', 'Finger 3', 'Finger 4'], answer: 1, explain: 'Thumb with thumb, 2 with 2, all the way to 5 with 5. The same fingers move together, which is why contrary motion feels natural.' } },
        { say: "Press the two thumbs together: left thumb on G, right thumb on middle C.",
          kb: { show: ['G3', 'C4'], fingers: { G3: 1, C4: 1 }, labels: 'finger' },
          task: { type: 'press', notes: ['G3', 'C4'], together: true } },
        { say: "Now the middle of the wings: both hands play E with finger three.",
          kb: { show: ['E3', 'E4'], fingers: { E3: 3, E4: 3 }, labels: 'finger' },
          task: { type: 'press', notes: ['E3', 'E4'], together: true } },
        { say: "And the wing tips: both little fingers, on bass C and treble G.",
          kb: { show: ['C3', 'G4'], fingers: { C3: 5, G4: 5 }, labels: 'finger' },
          task: { type: 'press', notes: ['C3', 'G4'], together: true } },
        { say: "Now play the whole wing pattern: open and close, thinking finger numbers out loud: one, two, three, four, five, four, three, two, one. As many times as you can, slowly and evenly.",
          task: { type: 'free', prompt: 'Contrary motion: left thumb on G, right thumb on middle C. Both hands play fingers 1 2 3 4 5 4 3 2 1 together. Say the finger numbers.', seconds: 90 } },
        { say: "Here is a secret of the keyboard. Look at any D. The pattern of keys going up from D is exactly the same as going down from D. The keyboard is a mirror around D!",
          task: { type: 'quiz', q: 'Around which white key is the keyboard pattern perfectly symmetrical, like a mirror?', options: ['C', 'D', 'E', 'G'], answer: 1, explain: 'D sits in the middle of the two black keys, and the pattern of white and black keys is the same going up or down from it. The black key G sharp, also called A flat, is the other mirror point.' } },
        { say: "Listen to the D mirror. Right hand thumb on the D above middle C goes up. Left hand thumb on the D below middle C goes down. The same shape in both hands.",
          kb: { show: ['G2', 'A2', 'B2', 'C3', 'D3', 'D4', 'E4', 'F4', 'G4', 'A4'], fingers: { D3: 1, C3: 2, B2: 3, A2: 4, G2: 5, D4: 1, E4: 2, F4: 3, G4: 4, A4: 5 }, labels: 'finger' },
          task: { type: 'listen', notes: '[D3D4]q [C3E4]q [B2F4]q [A2G4]q | [G2A4]h [A2G4]q [B2F4]q | [C3E4]q [D3D4]h.' } },
        { say: "Press the D mirror starting notes: both thumbs on D, one octave apart.",
          task: { type: 'press', notes: ['D3', 'D4'], together: true } },
        { say: "Now make up your own mirror music! Keep both thumbs on the two D's. Whatever finger your right hand plays, the left hand plays the same finger. Slow and prayerful. Every combination will sound good.",
          task: { type: 'free', prompt: 'Mirror improvisation: both thumbs on D, one octave apart. Play any fingers you like, the same finger in both hands at the same time.', seconds: 90 } },
        { say: "Remember the handy rule.",
          task: { type: 'quiz', q: 'Which pair is correct?', options: ['Parallel: think finger numbers. Contrary: think note names.', 'Parallel: think note names. Contrary: think finger numbers.', 'Always think finger numbers.', 'Never think, just play.'], answer: 1, explain: 'In parallel motion the names match; in contrary motion (from the thumbs) the finger numbers match. Think of whatever matches.' } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can play the five-finger wing pattern in contrary motion', 'I can explain why contrary motion uses the same fingers', 'I found the mirror around D on the keyboard', 'I made up my own mirror music'] } }
      ],
      practice: ['Daily: the wing pattern (thumbs on G and middle C) 3 times slowly, then 3 times a little faster.', 'The D mirror pattern 3 times, then one minute of mirror improvisation.', 'Alternate: one round of parallel motion (thinking names), one round of contrary motion (thinking fingers).'],
      check: ['I can play contrary motion with matching fingers', 'I can find the mirror point D and play the mirror pattern', 'I know when to think names and when to think fingers', 'My body stays centred as my hands open'],
      devotion: { ref: '1 Corinthians 13:12 (KJV)', text: 'For now we see through a glass, darkly; but then face to face: now I know in part; but then shall I know even as also I am known.', thought: 'Paul says that now we see as in a dim mirror, but one day we will see the Lord face to face. Your hands mirror each other perfectly on the keyboard. One day we will see our Saviour clearly, and know Him as He has always known us.' }
    },
    {
      id: 'L5-4',
      title: 'Melody over a drone',
      minutes: 25,
      goals: ['Hold an open fifth (C and G) in the left hand while the right hand plays', 'Balance the hands: melody singing, drone softly humming', 'Play Joyful, Joyful bars 1–8 over a left-hand drone'],
      read: `<h3>The oldest accompaniment in the world</h3>
<p>A <strong>drone</strong> is a note, or a pair of notes, held or repeated underneath a melody. It is one of the oldest ways of making music. In Indian classical music the <strong>tanpura</strong> drones <em>Sa</em> and <em>Pa</em> all through a performance; bagpipes drone under their tunes; the harmonium player in a bhajan often holds Sa and Pa with the left hand; and church organists hold a long low note, called a <em>pedal point</em>, at the start of many hymn introductions.</p>
<p>Your drone is the <strong>open fifth</strong> C and G: left-hand little finger on bass C and thumb on the G below middle C. If middle C is your Sa, this is exactly the tanpura's Sa and Pa. An open fifth has no third in it, so it is neither major nor minor: it simply says "home", and every note of the C scale can float above it.</p>
<h4>Holding without squeezing</h4>
<p>Press the drone down and <strong>keep it down</strong> for as long as the music asks (a whole bar, or several). But holding is not squeezing! Once the keys are down, they need almost no force to stay down. Test it: while holding the drone, gently wiggle your left wrist from side to side. If you can, your hand is relaxed. If the wrist is stiff, you are squeezing.</p>
<h3>Balance: the melody sings, the drone hums</h3>
<p>The most important skill in this lesson is <strong>balance</strong>. The melody must be clearly louder than the accompaniment, about two dynamic levels: melody <em>mf</em>, drone <em>p</em>. Remember that loudness depends on the <em>speed</em> of the key going down. For the drone, start with the fingertips already touching the keys and press them down slowly: a soft sound. For the melody, use firm fingertips and let a little arm weight sink into each note: a singing sound.</p>
<h4>Learning Joyful, Joyful with a drone</h4>
<ol>
<li>Play the drone alone, holding it for four counts, then lifting and replaying it on beat 1 of each bar. Count aloud.</li>
<li>Play the melody alone (you know bars 1 to 8 already).</li>
<li>Together: drone on beat 1, then hold it while the right hand plays the bar. Start with bars 1 to 2 only.</li>
<li>Listen: can you hear the melody clearly above the drone?</li>
</ol>
<p>The tune is HYMN TO JOY, from Ludwig van Beethoven's Ninth Symphony (1824). The words "Joyful, joyful, we adore Thee" were written by Henry van Dyke in 1907.</p>
<div class="tip"><strong>Tip.</strong> Try this expert trick: in bar 4, where the melody rests on D, move your drone down to <strong>G and D</strong> (little finger on the G below bass C, thumb on D). The melody suddenly sounds like it is asking a question. Then return to C and G for bar 5. You have just discovered how harmony moves, which you will study in level 7.</div>
<div class="warn"><strong>Watch out.</strong> The most common problem is a drone that is louder than the melody: two notes together are naturally louder than one, so the left hand must play <em>more gently</em> than you think. The second problem is the right hand copying the left: when the left hand presses down, the right hand presses hard too. Play the drone very softly alone, then add the melody, listening only to the melody.</div>
<div class="kid"><strong>For young players.</strong> The drone is a big, sleepy bear humming "mmmmm" in a deep voice, while a little bird (the melody) sings above it. The bird must always be heard! If the bear hums too loudly, the bird is lost.</div>
<div class="why"><strong>Why it works.</strong> Holding one hand still while the other moves is the first step in true hand independence: one hand does a "still" job and the other a "moving" job. Because the drone does not change, your brain can give most of its attention to the melody while it slowly learns to keep the other hand steady without thinking. Balance training also begins now, and balance is what makes hymn playing beautiful.</div>
<div class="parent"><strong>For parents and helpers.</strong> Stand across the room and tell your child honestly: "I can hear the tune clearly" or "the low notes are covering the tune". Their ears are close to the keyboard and can be fooled; yours, from a distance, hear what the congregation hears.</div>
<h4>Self-test</h4>
<ol><li>What two notes make your C drone, and which fingers play them?</li><li>How do you make the drone softer than the melody?</li><li>Where does the tanpura's Sa and Pa come in?</li></ol>`,
      steps: [
        { say: "Today your left hand holds a drone: a steady, humming foundation, while your right hand sings above it. Place your left little finger on bass C and your thumb on the G below middle C. Press them together, softly, and hold.",
          kb: { show: ['C3', 'G3'], fingers: { C3: 5, G3: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'press', notes: ['C3', 'G3'], together: true } },
        { say: "Listen to Joyful Joyful with the drone sounding on the first beat of each bar. Can you hear how the melody floats above it?",
          task: { type: 'listen', notes: '[C3G3E4]q E4q F4q G4q | [C3G3G4]q F4q E4q D4q | [C3G3C4]q C4q D4q E4q | [C3G3E4]q. D4e D4h' } },
        { say: "Bass C to G is a fifth. In Indian music, if C is Sa, then G is Pa. This is exactly what a tanpura plays.",
          task: { type: 'quiz', q: 'What interval is bass C up to the G below middle C?', options: ['A third', 'A fourth', 'A fifth', 'An octave'], answer: 2, explain: 'C, D, E, F, G: five letters, a fifth. In sargam it is Sa to Pa, the same two notes a tanpura drones.' } },
        { say: "Practise the drone alone first. Play it on beat one of every bar and hold it for four counts. Tap the beats with your right hand on your knee as the click plays.",
          task: { type: 'metronome', bpm: 66, time: '4/4', bars: 4 } },
        { say: "Now hold the drone with your left hand and play the first two bars of the melody with your right. The app checks your right hand. Keep the drone soft and still.",
          kb: { show: ['C3', 'G3', 'C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C3: 5, G3: 1, C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, labels: 'finger' },
          task: { type: 'sequence', notes: 'E4 E4 F4 G4 G4 F4 E4 D4', fingers: '3 3 4 5 5 4 3 2', hand: 'R' } },
        { say: "Bars three and four, still holding the drone.",
          task: { type: 'sequence', notes: 'C4 C4 D4 E4 E4 D4 D4', fingers: '1 1 2 3 3 2 2', hand: 'R' } },
        { say: "Balance check.",
          task: { type: 'quiz', q: 'Which should be louder?', options: ['The drone', 'The melody', 'Both exactly the same'], answer: 1, explain: 'The melody sings, the drone hums. Two notes together sound louder than one, so play the drone very gently: start with fingertips touching the keys and press slowly.' } },
        { say: "Now play Joyful Joyful, bars one to four, with your right hand while your left hand holds the drone. Replay the drone on the first beat of each bar.",
          task: { type: 'song', id: 'joyful-joyful', hand: 'R', bars: [1, 4] } },
        { say: "And all eight bars. Keep the melody singing and the drone soft.",
          task: { type: 'song', id: 'joyful-joyful', hand: 'R', bars: [1, 8] } },
        { say: "Expert trick: in bar four, move the drone down to G and D. Little finger on the G below bass C, thumb on D. Press them now. Then go back to C and G for bar five.",
          kb: { show: ['G2', 'D3'], fingers: { G2: 5, D3: 1 }, hand: 'L', labels: 'letter' },
          task: { type: 'press', notes: ['G2', 'D3'], together: true } },
        { say: "Now a time of prayerful music. Hold the C drone. With your right hand, use only C, D, E, G and A, the five notes of raga Mohanam, also called the pentatonic scale. Play slowly, like a quiet prayer. There are no wrong notes.",
          kb: { show: ['C3', 'G3', 'C4', 'D4', 'E4', 'G4', 'A4'], labels: 'letter' },
          task: { type: 'free', prompt: 'Hold C and G in the left hand. Improvise a slow prayer melody with C, D, E, G and A in the right hand.', seconds: 90 } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can hold the drone without squeezing (my wrist can wiggle)', 'The melody is clearly louder than the drone', 'I can play Joyful, Joyful bars 1–8 over the drone', 'I tried the G and D drone in bar 4'] } }
      ],
      practice: ['Daily: Joyful, Joyful bars 1–8 with the C drone, twice. Ask someone across the room if the melody is clear.', 'Open Joyful, Joyful in the Studio, choose accompaniment level 2 (root and fifth) and listen to how the app does it; then copy it.', 'Two minutes of drone prayer improvisation each day with C D E G A.'],
      check: ['I can hold an open fifth softly in the left hand', 'I can balance a singing melody over a soft drone', 'I can play Joyful, Joyful bars 1–8 with a left-hand drone', 'I can explain what a drone is and where it is used'],
      devotion: { ref: 'Hebrews 13:8 (KJV)', text: 'Jesus Christ the same yesterday, and to day, and for ever.', thought: 'The drone does not change while the melody moves above it, high and low, quick and slow. Our lives have many changes, but Jesus Christ stays the same. His faithfulness is the steady note underneath every song we sing.' }
    },
    {
      id: 'L5-5',
      title: 'Still Waters: legato melody with left-hand chords',
      minutes: 25,
      goals: ['Play a smooth, connected (legato) melody', 'Play three left-hand chord shapes (C, F and G) with the smallest possible movement', 'Play Still Waters hands together with a singing melody over soft chords'],
      read: `<h3>He leadeth me beside the still waters</h3>
<p><em>Still Waters</em> is a gentle song inspired by Psalm 23. It needs two new skills: a truly <strong>legato</strong> melody in the right hand, and soft <strong>chords</strong> in the left hand, held for a whole bar each.</p>
<h3>Legato: walking, not jumping</h3>
<p><strong>Legato</strong> means smooth and connected, with no gaps between the notes, like a singer singing a phrase in one breath. On the piano, legato comes from the fingers, and it works exactly like walking: one foot lands as the other lifts. As the next finger goes <em>down</em>, the previous finger comes <em>up</em>, at the same instant. Not before (that leaves a hole in the sound) and not long after (that makes the notes blur together).</p>
<p>Listen carefully: a good legato sounds like one long line of sound that changes pitch. If you hear tiny bumps or gaps, slow down and watch the moment one finger hands over to the next.</p>
<h3>Three chords, with almost no movement</h3>
<p>A <strong>chord</strong> is three or more notes played together. Still Waters uses three chords, built on C, F and G. These three are the most important chords in any key; you will learn why in level 7. Here are hand shapes that move as little as possible:</p>
<table>
<tr><th>Chord</th><th>Left-hand keys</th><th>Fingers</th><th>What moves</th></tr>
<tr><td><strong>C</strong></td><td>Bass C, E, G</td><td>5, 3, 1</td><td>Home shape</td></tr>
<tr><td><strong>F</strong></td><td>Bass C, F, A</td><td>5, 2, 1</td><td>C stays! E goes up to F, G goes up to A</td></tr>
<tr><td><strong>G</strong></td><td>B (below bass C), D, G</td><td>5, 3, 1</td><td>G stays! C goes down to B, E goes down to D</td></tr>
</table>
<p>Notice that each change keeps one note the same and moves the others by just one step. Lazy is clever! The less your hand moves, the smoother and more accurate the music. (In the Studio, follow the keys that light up for this song; if they show a different shape of the same chord, use theirs.)</p>
<h4>Two hands, two kinds of breathing</h4>
<p>The right hand is legato, never lifting between notes. The left hand holds each chord for the whole bar, then changes. It may lift a tiny moment before the next chord so the change is clean. But the right hand must <em>not</em> lift with it. When one hand lifts and the other copies without being asked, musicians call it a <strong>sympathetic lift</strong>. Watch for it.</p>
<div class="tip"><strong>Tip.</strong> Three notes together are naturally louder than one. To balance the hands, each finger of the chord must play much more softly than the melody finger. Try this: play the chord so softly that it <em>almost</em> does not sound. Usually that is exactly right when the melody plays over it.</div>
<div class="warn"><strong>Watch out.</strong> If your melody has gaps exactly where the left hand changes chord, you have a sympathetic lift. Cure: play the left hand changes very slowly while the right hand holds one long note, and watch that the right hand stays down. Then add the moving melody back in.</div>
<div class="kid"><strong>For young players.</strong> The melody is the shepherd's voice calling the sheep. The chords are the soft green grass underneath. Nobody stamps on the grass! Play the chords as if you are stroking a sleeping lamb, and the melody as if you are singing to it.</div>
<div class="why"><strong>Why it works.</strong> Chords that keep a <em>common tone</em> (a note shared between them) and move the other notes by step are easier for the hand and sound smoother to the ear. This principle, called good voice leading, is the foundation of beautiful hymn harmony, and you are learning it with your hands before you learn its name.</div>
<div class="parent"><strong>For parents and helpers.</strong> Read Psalm 23 aloud together before practice, slowly and peacefully. Then ask your child to play Still Waters in the same mood as your reading. Music played with meaning is learned faster and remembered longer.</div>
<h4>Self-test</h4>
<ol><li>In legato, when does the previous finger lift?</li><li>Which note stays the same when you change from C to F? From C to G?</li><li>What is a sympathetic lift?</li></ol>`,
      steps: [
        { say: "Today you play Still Waters, a gentle song from Psalm twenty three. Listen first. Notice the smooth melody and the soft chords underneath.",
          task: { type: 'listen', id: 'still-waters' } },
        { say: "Legato means smooth and connected, like walking: one foot lands as the other lifts. As the next finger goes down, the last one comes up. Play up and down the C position as smoothly as you can.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4 F4 E4 D4 C4', fingers: '1 2 3 4 5 4 3 2 1', hand: 'R', reps: 2 } },
        { say: "Check your understanding of legato.",
          task: { type: 'quiz', q: 'When playing legato, when does the previous finger lift?', options: ['Before the next finger plays', 'At the same moment the next finger goes down', 'Long after the next note, so they overlap', 'It never lifts'], answer: 1, explain: 'Exactly as the next finger goes down, the previous one comes up, like walking. Lifting early leaves a hole; lifting late blurs the notes.' } },
        { say: "Now the left hand chords. First, the C chord: bass C, E and G, fingers five, three, one. Press softly together.",
          kb: { show: ['C3', 'E3', 'G3'], fingers: { C3: 5, E3: 3, G3: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'press', notes: ['C3', 'E3', 'G3'], together: true } },
        { say: "The F chord: keep finger five on C! Move finger two to F and the thumb to A. Only two fingers move.",
          kb: { show: ['C3', 'F3', 'A3'], fingers: { C3: 5, F3: 2, A3: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'press', notes: ['C3', 'F3', 'A3'], together: true } },
        { say: "The G chord: from the C chord, keep the thumb on G. Finger five goes down to B, finger three goes down to D.",
          kb: { show: ['B2', 'D3', 'G3'], fingers: { B2: 5, D3: 3, G3: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'press', notes: ['B2', 'D3', 'G3'], together: true } },
        { say: "Listen to the three chords moving: C, F, C, G, C. Hear how smooth it is, because one note always stays and the others only move a step.",
          task: { type: 'listen', notes: '[C3E3G3]w | [C3F3A3]w | [C3E3G3]w | [B2D3G3]w | [C3E3G3]w' } },
        { say: "Balance check.",
          task: { type: 'quiz', q: 'Why must each finger of a left-hand chord play more softly than the melody?', options: ['Because the left hand is weaker', 'Because three notes together sound louder than one', 'Because chords are not important', 'Because the app says so'], answer: 1, explain: 'Three notes together add up to a bigger sound. To let the melody sing on top, play each chord note very gently.' } },
        { say: "Still Waters, right hand alone. Make it as smooth as a quiet lake.",
          task: { type: 'song', id: 'still-waters', hand: 'R' } },
        { say: "Now the left hand alone. Hold each chord for the whole bar, and follow the keys that light up.",
          task: { type: 'song', id: 'still-waters', hand: 'L' } },
        { say: "Hands together, slowly. The melody sings, the chords are soft green grass underneath. Watch out for the sympathetic lift: the right hand must not lift when the left hand changes chord.",
          task: { type: 'song', id: 'still-waters', hand: 'both' } },
        { say: "Before you finish, play Still Waters once more, very slowly, as a prayer. Think about the words: he leadeth me beside the still waters.",
          task: { type: 'free', prompt: 'Play Still Waters slowly and prayerfully, hands together, thinking of Psalm 23.', seconds: 120 } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['My right hand plays legato with no gaps', 'I can change between the C, F and G chord shapes with little movement', 'The melody is louder than the chords', 'I can play Still Waters hands together'] } }
      ],
      practice: ['Daily for a week: chord changes alone (C F C G C), slowly, 3 times.', 'Still Waters: hands separately once each, then hands together twice in wait mode.', 'Record yourself in the practice journal and listen: is the melody legato and louder than the chords?'],
      check: ['I can play a smooth legato melody', 'I can play C, F and G chords with the left hand using the smallest movements', 'I can balance melody and chords', 'I can play Still Waters hands together without sympathetic lifts'],
      devotion: { ref: 'Psalm 23:2 (KJV)', text: 'He maketh me to lie down in green pastures: he leadeth me beside the still waters.', thought: 'The Good Shepherd does not drive His sheep in a rush; He leads them gently to quiet water. Let your playing today be unhurried and smooth. Rest in His care, and let your music sound like a sheep that trusts its Shepherd.' }
    },
    {
      id: 'L5-6',
      title: 'Hand-independence training',
      minutes: 25,
      goals: ['Understand how the brain learns to coordinate two hands', 'Use a step-by-step method to learn any hands-together passage', 'Play one hand legato while the other plays staccato, and tap two rhythms at once'],
      read: `<h3>Why two hands want to copy each other</h3>
<p>Your two hands are linked inside the brain. When one hand moves, the brain sends a faint "echo" of that command to the other hand too. That is why, when you try to tap two different rhythms, the hands keep slipping into the same rhythm; or when one hand plays loudly, the other gets loud as well. Scientists call this <strong>bimanual coupling</strong>. It is not a fault: it is how every human brain is built. <strong>Independence is not something you are born with; it is something you build.</strong></p>
<h3>The great secret</h3>
<p>Here is the secret that most teachers never say out loud: <strong>you do not really learn to do two things at once. You learn one new thing that has two parts.</strong> When you first play hands together, your brain is juggling two separate jobs, and it feels impossible. After enough slow, correct repetitions, the brain joins them into <em>one</em> combined pattern, one movement made of two hands. From then on it feels easy. Your practice is simply the process of building that combined pattern.</p>
<h3>The hands-together ladder</h3>
<ol>
<li><strong>Hands separately until it is boring.</strong> Each hand must be easy alone, so easy you could chat while playing it. If one hand is still a struggle, hands together will fail.</li>
<li><strong>Find the "together points".</strong> Look down the music for the places where both hands play at exactly the same moment. Play only those moments, like a freeze-frame. This trains the hands to arrive together.</li>
<li><strong>Hands together, very slowly.</strong> Half speed or slower, in wait mode if needed. Slow enough to make <em>no</em> mistakes.</li>
<li><strong>Small chunks.</strong> One bar plus the first note of the next bar. Then join two chunks.</li>
<li><strong>Speed up gradually</strong>, a little each day.</li>
<li><strong>Sleep on it.</strong> Really! The brain keeps working on new movement patterns during sleep.</li>
</ol>
<h4>Coordination games</h4>
<ul>
<li><strong>Two rhythms</strong>: right hand taps steady quarter notes while the left hand pats half notes on your knee. Then swap.</li>
<li><strong>Legato and staccato</strong>: left hand plays short, bouncy notes while the right hand plays smooth and connected.</li>
<li><strong>Loud and soft</strong>: right hand <em>f</em>, left hand <em>p</em>. Then the opposite.</li>
<li><strong>Taal and beat</strong>: with the taal machine playing Keherwa (eight beats), the left hand pats every beat while the right hand taps only <em>sam</em>, beat 1.</li>
</ul>
<div class="tip"><strong>Tip.</strong> <strong>Play one hand, sing the other.</strong> Play the left-hand part while singing or humming the right-hand melody (or saying its rhythm). This builds the combined pattern in your mind before your fingers have to do it, and it is one of the most powerful practice tricks there is.</div>
<div class="warn"><strong>Watch out.</strong> Watch for "leaks" from one hand to the other: the staccato hand makes the legato hand bumpy, or the loud hand makes the soft hand loud. The cure is to <em>exaggerate</em> the difference while playing very slowly: make the staccato extra short and the legato extra smooth. Exaggeration helps the brain separate the two jobs.</div>
<div class="kid"><strong>For young players.</strong> Try the famous brain game: pat your head with one hand and rub your tummy in circles with the other. Hard? Now swap hands! It gets easier every time you try. That is your brain building a new path, just like at the piano.</div>
<div class="why"><strong>Why it works.</strong> In a well-known study by Matthew Walker and colleagues (2002), people learned a finger-tapping sequence; after a night's sleep they played it about 20 percent faster, with no extra practice. The brain consolidates movement skills during sleep. That is why short daily practice, with sleep in between, beats one long session: you get many nights of "free" improvement.</div>
<div class="parent"><strong>For parents and helpers.</strong> Play the tapping games together: you tap the steady beat, your child taps the rhythm, then swap. Children love beating their parents at these! And if your child is frustrated with hands together, remind them: "Your brain is building a new road. Sleep on it, and try again tomorrow."</div>
<h4>Self-test</h4>
<ol><li>What is bimanual coupling?</li><li>What are "together points" and why practise them?</li><li>What happens to new skills while you sleep?</li></ol>`,
      steps: [
        { say: "Today is brain training. Your two hands are linked inside your brain, so they like to copy each other. Independence is built, not born, and you are going to build it." },
        { say: "Game one. Tap steady quarter notes with your right hand on a key, while your left hand pats slow half notes on your knee: one pat for every two taps.",
          task: { type: 'rhythm', pattern: 'q q q q | q q q q | q q q q | q q q q', bpm: 72, time: '4/4' } },
        { say: "Swap! Now tap the half notes with your right hand on a key, while your left hand pats quarter notes on your knee.",
          task: { type: 'rhythm', pattern: 'h h | h h | h h | h h', bpm: 72, time: '4/4' } },
        { say: "Harder: tap this rhythm with your right hand, while your left hand pats every beat steadily on your knee.",
          task: { type: 'rhythm', pattern: 'q q h | q q h | h q q | w', bpm: 66, time: '4/4' } },
        { say: "Now the taal machine plays Keherwa, eight beats. Pat every beat on your knee with your left hand, and tap only sam, the first beat, with your right hand.",
          task: { type: 'taal', name: 'keherwa', bpm: 80 } },
        { say: "Here is the great secret.",
          task: { type: 'quiz', q: 'What really happens when you learn to play hands together?', options: ['You learn to think about two things at once', 'Your brain joins the two parts into one new combined pattern', 'One hand stops listening to the brain', 'Nothing, some people are just born able to do it'], answer: 1, explain: 'You learn one new thing with two parts. Slow, correct repetitions join the two hands into one combined pattern, and then it feels easy.' } },
        { say: "Listen to two different touches. First the right hand plays legato, smooth and connected. Then the left hand plays staccato, short and bouncy.",
          task: { type: 'listen', notes: 'C4q D4q E4q F4q | G4w | C3e Re G3e Re C3e Re G3e Re | C3e Re G3e Re C3h' } },
        { say: "Now put them together. Left hand plays bass C and G in turn, short and bouncy, staccato. Right hand plays C, D, E, F, G and back down, legato. Very slowly. Exaggerate the difference!",
          kb: { show: ['C3', 'G3', 'C4', 'D4', 'E4', 'F4', 'G4'], fingers: { C3: 5, G3: 1, C4: 1, D4: 2, E4: 3, F4: 4, G4: 5 }, labels: 'finger' },
          task: { type: 'free', prompt: 'Left hand: C and G, alternating, staccato quarter notes. Right hand: C D E F G F E D C, legato quarter notes. Then swap the touches.', seconds: 120 } },
        { say: "Which step should come first when learning a new hands-together passage?",
          task: { type: 'quiz', q: 'You are learning a new piece. What should you do first?', options: ['Hands together at full speed', 'Hands separately until each hand is easy', 'Only the left hand, forever', 'Play it with your eyes closed'], answer: 1, explain: 'Hands separately until each is easy, almost boring. Then find the together points, then hands together slowly in small chunks.' } },
        { say: "And here is a free gift for practising every day.",
          task: { type: 'quiz', q: 'In a famous study, what happened to people\'s finger-tapping after a night\'s sleep?', options: ['They forgot it', 'They played about 20 percent faster without extra practice', 'Nothing changed', 'They played more slowly'], answer: 1, explain: 'The brain consolidates movement skills during sleep. Short daily practice gives you many nights of free improvement.' } },
        { say: "Let's use the ladder on Morning Prayer again. Play it hands together, and this time move the tempo slider a little faster than before. Stay accurate.",
          task: { type: 'song', id: 'morning-prayer', hand: 'both' } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can tap two different rhythms with two hands', 'I can play one hand legato while the other plays staccato', 'I know the hands-together ladder', 'I will practise a little every day and let sleep help me'] } }
      ],
      practice: ['Daily: two minutes of tapping games (quarters against halves, then swap).', 'Daily: the legato-staccato exercise, then swap which hand is staccato.', 'Play one hand and sing the other with Still Waters.', 'Bonus: set the taal machine to chaal (the bouncing rhythm of Punjabi songs such as Yahowah Mera Ayali). Tap the long-short bounce with one hand and the steady beat with the other, then swap.'],
      check: ['I can explain why hands like to copy each other', 'I can tap a rhythm in one hand and a steady beat in the other', 'I can keep legato and staccato separate between the hands', 'I can use the hands-together ladder to learn a new passage'],
      devotion: { ref: 'Matthew 6:3 (KJV)', text: 'But when thou doest alms, let not thy left hand know what thy right hand doeth:', thought: 'Jesus taught us to give quietly, without showing off, as if one hand did not even know what the other was doing. At the piano, we train our hands to work independently, each doing its own job faithfully. Let your kindness be the same: faithful, quiet and seen by God alone.' }
    },
    {
      id: 'L5-7',
      title: 'The Doxology',
      minutes: 30,
      goals: ['Learn the story of the Doxology and its tune, Old Hundredth', 'Play the Doxology melody in G with correct fingering and F sharp', 'Play it with a left-hand accompaniment, leading a congregation\'s breathing'],
      read: `<h3>Praise God, from whom all blessings flow</h3>
<p>The <strong>Doxology</strong> (from the Greek <em>doxa</em>, "glory", and <em>logos</em>, "word") is probably the most-sung verse in the English-speaking church. Its words were written by <strong>Thomas Ken</strong> (1637–1711), an English clergyman who later became a bishop. Around 1674 he wrote a morning hymn and an evening hymn for the boys of Winchester College, and he ended both with this same verse:</p>
<blockquote>Praise God, from whom all blessings flow;<br>Praise Him, all creatures here below;<br>Praise Him above, ye heavenly host;<br>Praise Father, Son, and Holy Ghost. Amen.</blockquote>
<p>The tune is even older. It comes from the <strong>Genevan Psalter</strong> of <strong>1551</strong>, the songbook of the Reformation church in Geneva, and is usually credited to the composer <strong>Louis Bourgeois</strong>. English Christians sang it to Psalm 100 ("All people that on earth do dwell"), and so it became known as <strong>OLD HUNDREDTH</strong>. It has four lines of eight syllables, a metre called <strong>Long Metre</strong> (8.8.8.8). Today it is sung in many languages around the world, including Hindi, Telugu, Kannada and Punjabi.</p>
<h3>A new key: G major and F sharp</h3>
<p>The Doxology is in <strong>G</strong>. In this key every F is played as <strong>F♯</strong>, the black key just to the right of F. In the music you will see one sharp on the F line right after the clef: the key signature. You will study it properly in level 6; for now, just remember: <em>every F is F♯</em>.</p>
<h3>Fingering, line by line</h3>
<table>
<tr><th>Line</th><th>Notes (right hand)</th><th>Fingers</th></tr>
<tr><td>1. Praise God, from whom all blessings flow</td><td>G G F♯ E D G A B</td><td>4 4 3 2 1 2 3 4</td></tr>
<tr><td>2. Praise Him, all creatures here below</td><td>B B B A G C B A</td><td>4 4 4 3 2 5 4 3</td></tr>
<tr><td>3. Praise Him above, ye heavenly host</td><td>G A B A G E F♯ G</td><td>2 3 4 3 2 1 2 3</td></tr>
<tr><td>4. Praise Father, Son, and Holy Ghost</td><td>D B G A C B A G</td><td>5 3 1 2 4 3 2 1</td></tr>
</table>
<p>In line 1, after the thumb plays D, the hand moves up so that finger 2 lands on G. Lines 2 and 3 stay in that same position (thumb near F♯) with the thumb reaching down to E in line 3. In line 4 the hand moves into <strong>G position</strong>, thumb on the G above middle C, ready for the high D with finger 5. Make each hand shift during the breath at the end of a line.</p>
<h4>Leading the singing</h4>
<p>Each line is one breath for the congregation. At the end of each line, lift both hands together, briefly, and come back <em>exactly on time</em> for the next line. That small, confident lift tells everyone "breathe now". Play at a joyful, steady speed, around 80 to 92 beats per minute: majestic, not slow and heavy. The final <strong>Amen</strong> is usually two chords, the same plagal "Amen" you learned before.</p>
<div class="tip"><strong>Tip.</strong> For the left hand, start with a <strong>G drone</strong>: little finger on the G below bass C, thumb on the D above it, played on beat 1 of each line. Then play the Studio's left-hand part at accompaniment level 1: one bass note, the root, for each chord. Later try level 2 (root and fifth). In level 7 you will learn to harmonise it yourself, and later you will play Bach's own four-part harmonisation of this very tune.</div>
<div class="warn"><strong>Watch out.</strong> The most common wrong note in this hymn is F natural instead of <strong>F♯</strong>, especially in line 3. Before you play, find every F in the music and say "sharp". If you print the music, circle each F in pencil. Also, do not slow down at the end of each line; the breath comes from the last beat, not from extra time.</div>
<div class="kid"><strong>For young players.</strong> The Doxology is a giant "thank you" song. Each line says "praise" to a different group: line 1 praises God for His blessings, line 2 calls all creatures on earth, line 3 calls the angels in heaven, and line 4 praises the Father, the Son and the Holy Spirit. Can you think of one blessing to thank God for as you play each line?</div>
<div class="why"><strong>Why it works.</strong> Music with meaning is remembered better than music without it. When you know the story, the words and the purpose of a hymn, your brain links the notes to all of that, creating many paths back to the memory. Hymns learned this way stay with people for their whole lives.</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing the Doxology together as a family grace before a meal this week, with your child playing. Being useful to the family with music is the best motivation a young musician can have.</div>
<h4>Self-test</h4>
<ol><li>Who wrote the words, and who is usually credited with the tune?</li><li>Why is the tune called Old Hundredth?</li><li>Which note is always sharp in G major?</li></ol>`,
      steps: [
        { say: "Today you learn the Doxology: Praise God, from whom all blessings flow. Christians have sung it for more than three hundred years. The words are by Thomas Ken, and the tune comes from the Genevan Psalter of fifteen fifty one. Listen first.",
          task: { type: 'listen', id: 'doxology' } },
        { say: "The Doxology is in the key of G, where every F is played as F sharp, the black key just to the right of F. Find every F sharp on your keyboard.",
          text: 'The Doxology is in G, where every F is F♯. Find every F♯ on your keyboard.',
          kb: { show: ['F#4'], labels: 'letter' },
          task: { type: 'find', pc: 'F#', count: 5 } },
        { say: "Line one: Praise God, from whom all blessings flow. Start with finger four on G. After the thumb plays D, move your hand up so finger two lands on G.",
          text: 'Line 1: G G F♯ E D G A B — fingers 4 4 3 2 1 2 3 4',
          kb: { show: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4'], labels: 'letter' },
          task: { type: 'sequence', notes: 'G4 G4 F#4 E4 D4 G4 A4 B4', fingers: '4 4 3 2 1 2 3 4', hand: 'R' } },
        { say: "Line two: Praise him, all creatures here below. Your hand stays in the same place, with finger five reaching the C.",
          text: 'Line 2: B B B A G C B A — fingers 4 4 4 3 2 5 4 3',
          kb: { show: ['F#4', 'G4', 'A4', 'B4', 'C5'], fingers: { 'F#4': 1, G4: 2, A4: 3, B4: 4, C5: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'sequence', notes: 'B4 B4 B4 A4 G4 C5 B4 A4', fingers: '4 4 4 3 2 5 4 3', hand: 'R' } },
        { say: "Line three: Praise him above, ye heavenly host. Same position. The thumb reaches down to E, then F sharp and G. Remember: F sharp!",
          text: 'Line 3: G A B A G E F♯ G — fingers 2 3 4 3 2 1 2 3',
          task: { type: 'sequence', notes: 'G4 A4 B4 A4 G4 E4 F#4 G4', fingers: '2 3 4 3 2 1 2 3', hand: 'R' } },
        { say: "Line four: Praise Father, Son, and Holy Ghost. Move into G position: thumb on G, little finger on the high D.",
          text: 'Line 4: D B G A C B A G — fingers 5 3 1 2 4 3 2 1',
          kb: { show: ['G4', 'A4', 'B4', 'C5', 'D5'], fingers: { G4: 1, A4: 2, B4: 3, C5: 4, D5: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'sequence', notes: 'D5 B4 G4 A4 C5 B4 A4 G4', fingers: '5 3 1 2 4 3 2 1', hand: 'R' } },
        { say: "Now the whole melody with your right hand. At the end of each line, lift your hand briefly for a breath, and come back exactly on time.",
          task: { type: 'song', id: 'doxology', hand: 'R' } },
        { say: "For the left hand, start with a G drone: little finger on the G below bass C, thumb on D. Press it now, softly.",
          kb: { show: ['G2', 'D3'], fingers: { G2: 5, D3: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'press', notes: ['G2', 'D3'], together: true } },
        { say: "Now the left hand alone: one low bass note for each chord, the root of the chord. Follow the keys that light up, and hold each note for its full length.",
          task: { type: 'song', id: 'doxology', hand: 'L', acc: 1 } },
        { say: "Hands together, slowly, in wait mode. Melody singing, left hand soft. Lift both hands together at the end of each line, like a congregation taking a breath.",
          task: { type: 'song', id: 'doxology', hand: 'both', acc: 1 } },
        { say: "A little history check.",
          task: { type: 'quiz', q: 'Why is the Doxology tune called Old Hundredth?', options: ['Because it is a hundred years old', 'Because English Christians sang it to Psalm 100', 'Because it has a hundred notes', 'Because it was hymn number 100'], answer: 1, explain: 'English Christians sang this Genevan tune to Psalm 100, "All people that on earth do dwell", so it became known as Old Hundredth.' } },
        { say: "And who wrote the words?",
          task: { type: 'quiz', q: 'Who wrote the words "Praise God, from whom all blessings flow"?', options: ['Martin Luther', 'Thomas Ken', 'John Newton', 'Isaac Watts'], answer: 1, explain: 'Thomas Ken wrote them around 1674, as the last verse of his morning and evening hymns for the boys of Winchester College.' } },
        { say: "Now play the Doxology once more, and if you can, sing the words as you play. Offer it to God as your own thank you.",
          task: { type: 'free', prompt: 'Play and sing the Doxology as an offering of thanks. Lift at the end of each line for a breath.', seconds: 120 } },
        { say: "Tick what you can do. Congratulations on finishing level five!",
          task: { type: 'check', items: ['I can play the Doxology melody with the correct fingering', 'I always play F sharp, never F', 'I can play it hands together slowly', 'I lift for a breath at the end of each line, without slowing down', 'I know the story of the words and the tune'] } }
      ],
      practice: ['Daily for a week: each line of the Doxology twice with the right hand, then the whole melody.', 'Left hand from the Studio, then hands together in wait mode; raise the tempo slowly towards 80 beats per minute.', 'Play the Doxology for your family as a grace before a meal.', 'Bonus: play the melody in octaves, both hands, like a congregation singing in unison.'],
      check: ['I can play the Doxology melody from memory', 'I can play it hands together', 'I lead the breath at the end of each line', 'I can tell the story of Thomas Ken and Old Hundredth'],
      devotion: { ref: 'Psalm 100:1–2 (KJV)', text: 'Make a joyful noise unto the LORD, all ye lands. Serve the LORD with gladness: come before his presence with singing.', thought: 'For nearly five hundred years, the tune you just learned has carried the words of Psalm 100 and the Doxology around the whole earth, in many lands and languages. Now your hands join that great song. Serve the Lord with gladness every time you play it.' }
    }
  ]
});
