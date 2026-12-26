(window.SH = window.SH || { levels: [], songs: [] }).levels.push({
  level: 6,
  title: 'Scales and keys',
  subtitle: 'The major-scale formula, sharps and flats, the circle of fifths, minor scales',
  verse: { ref: 'Isaiah 28:10 (KJV)', text: 'For precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little:' },
  intro: `<p>Scales are the alphabet of music. Every hymn is built from the notes of a scale, and every key has its own scale. A pianist who knows the scales well can read music faster (the patterns are already in the fingers), play in any key the congregation needs, transpose, harmonise and improvise. Scales are not a boring chore: they are the road system of the keyboard.</p>
<p>In this level you will learn the single <strong>formula</strong> that builds every major scale, the professional <strong>thumb-under</strong> technique, the scales of G, F, D, A, E, B♭, E♭ and A♭ major with their correct fingerings, the <strong>key signatures</strong> and the order of sharps and flats, the <strong>circle of fifths</strong> that connects all twelve keys, the three kinds of <strong>minor scale</strong>, and a daily <strong>technique routine</strong> that will carry you towards expert level.</p>
<p>The secret of scales is "line upon line, here a little, and there a little": a few minutes, every day, with full attention. Understanding <em>why</em> each scale is built the way it is will save you hundreds of hours of memorising.</p>`,
  lessons: [
    {
      id: 'L6-1',
      title: 'The major-scale formula',
      minutes: 20,
      goals: ['Know the major-scale formula: whole, whole, half, whole, whole, whole, half', 'Split a scale into two tetrachords', 'Build a major scale on any note and discover its sharps', 'Connect the major scale with sargam and solfège'],
      read: `<h3>What is a scale?</h3>
<p>The word <em>scale</em> comes from the Latin <em>scala</em>, a ladder or staircase. A scale is the set of notes a piece of music uses, arranged in order from the keynote up to the next keynote. The <strong>major scale</strong> is the scale you know as <em>do re mi fa sol la ti do</em>, or in Indian music <em>Sa Re Ga Ma Pa Dha Ni Sa</em>. In Hindustani music it is called <strong>Bilawal thaat</strong>; in Carnatic music it is <strong>Shankarabharanam</strong>. Most hymns are built on it.</p>
<h3>The formula: W W H W W W H</h3>
<p>Remember: a <strong>half step</strong> (H) is from one key to the very next key, black or white. A <strong>whole step</strong> (W) is two half steps, with exactly one key in between. Play C D E F G A B C and look closely: there is a black key between C and D, D and E, F and G, G and A, A and B, but <em>not</em> between E and F, or B and C. So:</p>
<table>
<tr><th>Degree</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th></tr>
<tr><td>C major</td><td>C</td><td>D</td><td>E</td><td>F</td><td>G</td><td>A</td><td>B</td><td>C</td></tr>
<tr><td>Step to next</td><td>W</td><td>W</td><td>H</td><td>W</td><td>W</td><td>W</td><td>H</td><td></td></tr>
<tr><td>Name</td><td>tonic</td><td>supertonic</td><td>mediant</td><td>subdominant</td><td>dominant</td><td>submediant</td><td>leading note</td><td>tonic</td></tr>
</table>
<p><strong>Whole, whole, half, whole, whole, whole, half.</strong> The half steps fall between degrees 3–4 and 7–8. That is the formula for <em>every</em> major scale. C major is the only one that uses white keys alone, because its half steps fall exactly where the keyboard has no black keys.</p>
<h3>Tetrachords: two matching halves</h3>
<p>Split the scale in the middle: C D E F and G A B C. Each group of four notes is a <strong>tetrachord</strong> (Greek for "four strings"), and both have the same pattern: <strong>W W H</strong>. The two tetrachords are joined by a whole step (F to G). So a major scale is simply <em>W W H, then W, then W W H</em>. Each tetrachord fits perfectly under four fingers: left hand 4 3 2 1 for the lower half, right hand 1 2 3 4 for the upper half.</p>
<h4>Discovering sharps</h4>
<p>Now build a scale starting on G. The lower tetrachord is G A B C (W W H: perfect). The upper tetrachord starts a whole step higher, on D: D, E, then... the pattern needs a <em>whole</em> step from E, which is not F but <strong>F♯</strong>, and then a half step to G. So G major is G A B C D E F♯ G. You did not memorise that F♯; you <em>discovered</em> it from the formula. You can now build any major scale in the world.</p>
<div class="tip"><strong>Tip.</strong> The upper tetrachord of C major (G A B C) is the lower tetrachord of G major. The upper tetrachord of G major (D E F♯ G) is the lower tetrachord of D major. Each new key "borrows" the top half of the last one. This chain is the hidden reason behind the circle of fifths you will meet in lesson 7.</div>
<div class="warn"><strong>Watch out.</strong> A half step is <em>not</em> always white to black. E to F and B to C are half steps between two white keys. And a whole step is not "the next white key": E to F is only a half step. Always count real keys, including black ones.</div>
<div class="kid"><strong>For young players.</strong> The major scale is a staircase with eight steps. Most steps are big, but two are baby steps: between 3 and 4, and between 7 and 8. Sing it and point to the baby steps: "do, re, MI-fa, sol, la, TI-do!" Your voice already knows where they are.</div>
<div class="why"><strong>Why it works.</strong> Learning one formula that <em>generates</em> all twelve major scales is far more powerful than memorising twelve lists of notes. Educational researchers call this generative knowledge: you understand the rule, so you can rebuild any answer even if you forget it. This is exactly how expert musicians think.</div>
<div class="parent"><strong>For parents and helpers.</strong> Sing "do re mi fa sol la ti do" together and ask your child to show you where the half steps are on the keyboard. Then ask them to build a major scale starting on D using the formula. If they find F♯ and C♯, celebrate!</div>
<h4>Self-test</h4>
<ol><li>Say the formula. Where are the half steps?</li><li>What is a tetrachord, and what is its pattern?</li><li>Build D major using the formula. Which notes are sharp?</li></ol>`,
      steps: [
        { say: "Welcome to level six: scales and keys. A scale is a staircase of notes. Listen to the C major scale, and sing along: do, re, mi, fa, sol, la, ti, do.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], labels: 'solfege' },
          task: { type: 'listen', notes: 'C4q D4q E4q F4q G4q A4q B4q C5h' } },
        { say: "Look closely at the keyboard. Between most neighbouring white keys there is a black key. But not everywhere.",
          task: { type: 'quiz', q: 'In the C major scale, where are the half steps (no black key in between)?', options: ['C–D and F–G', 'E–F and B–C', 'D–E and A–B', 'There are none'], answer: 1, explain: 'E to F and B to C are half steps, between degrees 3–4 and 7–8. All the other steps are whole steps.' } },
        { say: "So the major-scale formula is: whole, whole, half, whole, whole, whole, half.",
          task: { type: 'quiz', q: 'Which is the major-scale formula?', options: ['W W H W W W H', 'W H W W H W W', 'H W W W H W W', 'W W W H W W H'], answer: 0, explain: 'Whole, whole, half, whole, whole, whole, half. The half steps come between 3–4 and 7–8.' } },
        { say: "In Indian music the same scale is sung Sa, Re, Ga, Ma, Pa, Dha, Ni, Sa.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], labels: 'sargam' },
          task: { type: 'quiz', q: 'What is the major scale called in Hindustani music?', options: ['Bhairavi thaat', 'Bilawal thaat', 'Kafi thaat', 'Todi thaat'], answer: 1, explain: 'Bilawal thaat has all shuddh (natural) notes: exactly the major scale. In Carnatic music it is Shankarabharanam.' } },
        { say: "Split the scale into two halves of four notes, called tetrachords. Left hand plays C, D, E, F with fingers four, three, two, one. Right hand plays G, A, B, C with fingers one, two, three, four.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], fingers: { C4: 4, D4: 3, E4: 2, F4: 1, G4: 1, A4: 2, B4: 3, C5: 4 }, labels: 'finger' },
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4 A4 B4 C5', fingers: '4 3 2 1 1 2 3 4', reps: 2 } },
        { say: "Both tetrachords have the same pattern: whole, whole, half. What joins them?",
          task: { type: 'quiz', q: 'The two tetrachords (C D E F and G A B C) are joined by…', options: ['A half step', 'A whole step', 'A third', 'Nothing'], answer: 1, explain: 'F to G is a whole step. So a major scale is W W H, then W, then W W H.' } },
        { say: "Now let's discover a new scale. Start on G. The lower tetrachord is G, A, B, C. The upper tetrachord starts on D: D, E, and then we need a whole step up from E.",
          task: { type: 'quiz', q: 'Upper tetrachord of G major: D, E, ?, G. The pattern must be whole, whole, half. Which note fits?', options: ['F', 'F sharp', 'G flat', 'E sharp'], answer: 1, explain: 'A whole step above E is F♯, and F♯ to G is a half step. So G major is G A B C D E F♯ G: one sharp, discovered from the formula!' } },
        { say: "Play the G major scale in tetrachords. Left hand: G, A, B, C. Right hand: D, E, F sharp, G.",
          text: 'G major in tetrachords. LH: G A B C (4 3 2 1). RH: D E F♯ G (1 2 3 4).',
          kb: { show: ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4'], fingers: { G3: 4, A3: 3, B3: 2, C4: 1, D4: 1, E4: 2, 'F#4': 3, G4: 4 }, labels: 'letter' },
          task: { type: 'sequence', notes: 'G3 A3 B3 C4 D4 E4 F#4 G4', fingers: '4 3 2 1 1 2 3 4', reps: 2 } },
        { say: "Ear test. Listen to this scale. Is it a correct major scale?",
          play: 'C4q D4q E4q F4q G4q A4q Bb4q C5h',
          task: { type: 'quiz', q: 'Was that a major scale?', options: ['Yes, perfect', 'No, the seventh note was wrong (B flat instead of B)', 'No, the third note was wrong', 'No, it went down'], answer: 1, explain: 'The seventh note was B♭, so the last step was a whole step instead of a half step. Your ear noticed the missing "pull" up to the top C.' } },
        { say: "Your turn to build. Use the formula from D.",
          task: { type: 'quiz', q: 'Build D major with W W H W W W H. Which notes are sharp?', options: ['F sharp only', 'F sharp and C sharp', 'C sharp and G sharp', 'None'], answer: 1, explain: 'D E F♯ G | A B C♯ D. Two sharps: F♯ and C♯.' } },
        { say: "One more beautiful scale. Raga Mohanam, in Carnatic music, uses only five notes: Sa, Re, Ga, Pa, Dha. On the keyboard that is C, D, E, G, A: the major pentatonic scale. Play it up and down.",
          kb: { show: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'], labels: 'sargam' },
          task: { type: 'scale', key: 'C', scale: 'major pentatonic', hand: 'R', octaves: 1, start: 'C4' } },
        { say: "Yehovaa Naa Kaapari, a Telugu song of Psalm twenty three, is built on raga Mohanam. Play its melody with your right hand and notice: no F and no B anywhere!",
          task: { type: 'song', id: 'yehova-naa-kaapari', hand: 'R' } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can say the formula: whole, whole, half, whole, whole, whole, half', 'I can show where the half steps are in C major', 'I can split a scale into two tetrachords', 'I can build G major and D major from the formula'] } }
      ],
      practice: ['Daily: play C major and G major in tetrachords (LH lower half, RH upper half), singing the sargam or solfège.', 'Build a new major scale each day with the formula (D, A, E, F, B♭) and write its notes in your journal.', 'Open Yehovanu Nanna Kurubanu in the Studio and name each melody note by its sargam or scale degree.'],
      check: ['I can recite and explain the major-scale formula', 'I know the names of the scale degrees (tonic, dominant, leading note…)', 'I can build any major scale from the formula', 'I can hear when a major scale is wrong'],
      devotion: { ref: '1 Corinthians 14:40 (KJV)', text: 'Let all things be done decently and in order.', thought: 'The major scale is beautifully ordered: the same pattern of steps works from every starting note. Our God is a God of order, not confusion, and His order brings freedom, not boredom. Order in your practice, too, will set your music free.' }
    },
    {
      id: 'L6-2',
      title: 'Thumb under, finger over',
      minutes: 25,
      goals: ['Pass the thumb under smoothly and cross a finger over the thumb', 'Play the C major scale one octave with each hand, with correct fingering', 'Play the opening of Joy to the World with a smooth finger-over crossing'],
      read: `<h3>Five fingers, eight notes</h3>
<p>A scale has eight notes, but your hand has only five fingers. To play it smoothly, without jumping or lifting, pianists use two crossing movements: the <strong>thumb passes under</strong> the hand, or a <strong>finger crosses over</strong> the thumb.</p>
<table>
<tr><th>C major</th><th>Going up</th><th>Going down</th></tr>
<tr><td><strong>Right hand</strong></td><td>1 2 3, thumb under to F, 1 2 3 4 5</td><td>5 4 3 2 1, finger 3 over to E, 3 2 1</td></tr>
<tr><td><strong>Left hand</strong></td><td>5 4 3 2 1, finger 3 over to A, 3 2 1</td><td>1 2 3, thumb under to G, 1 2 3 4 5</td></tr>
</table>
<p>So the right hand uses thumb-under going up and finger-over coming down; the left hand does the opposite. Written in groups: right hand <strong>123 12345</strong>, left hand <strong>54321 321</strong>.</p>
<h3>The professional thumb-under</h3>
<ol>
<li><strong>The thumb moves from its root.</strong> The thumb's real joint is down near the wrist. Let the whole thumb swing from there, like a hinge, not just the tip.</li>
<li><strong>Prepare early.</strong> As soon as the thumb has played C, it starts to travel under the palm towards F while fingers 2 and 3 play D and E. By the time finger 3 plays E, the thumb is already waiting above F. The thumb never waits until the last moment and never jumps.</li>
<li><strong>The arm carries the hand.</strong> Your forearm and elbow glide smoothly sideways along the keyboard, like a boat on calm water, carrying the hand to its next position. The hand does not twist and the elbow does not flap outwards.</li>
<li><strong>Wrist level and quiet.</strong> Do not dip the wrist when the thumb plays, or raise it when the fingers play.</li>
<li><strong>No thumb bump.</strong> The thumb is the heaviest finger and likes to make an accent. Listen: all eight notes should be exactly equal, like pearls on a string.</li>
</ol>
<h4>The finger-over</h4>
<p>Coming down, the right hand plays 5 4 3 2 1, then finger 3 arches over the thumb onto E, like a bridge, with the thumb as the pivot. Keep the hand level; do not roll it over onto its side. The thumb leaves its key as finger 3 lands, for a smooth legato.</p>
<h4>Joy to the World</h4>
<p>The opening line of <em>Joy to the World</em> is a complete descending C major scale, from C down to C, with a finger-over in the middle! The words are by <strong>Isaac Watts</strong> (1719), based on Psalm 98; the tune, called ANTIOCH, was arranged by Lowell Mason in 1839 from musical ideas often linked with Handel. Fingering: 5 4 3 2 1, 3 over, 2 1.</p>
<div class="tip"><strong>Tip.</strong> Use the "silent thumb" exercise. Play C D E with 1 2 3, then place your thumb on F <em>without playing it</em>, and freeze. Check: is your hand level? Is your elbow relaxed? Did your hand stay in one piece? Now play F. Repeat five times. Then do it faster, until the silent preparation becomes a smooth glide. Also: think of the scale in two groups, CDE and FGABC. The thumbs begin each group.</div>
<div class="warn"><strong>Watch out.</strong> The four classic scale faults are: the elbow flapping out like a chicken wing; the wrist twisting to help the thumb; a bump or accent on every thumb note; and fingers 4 and 5 going flat at the top of the scale. Practise slowly in front of a mirror, or film your hands, and check one fault at a time.</div>
<div class="kid"><strong>For young players.</strong> The thumb is a little submarine diving under a bridge (your hand) and coming up on the other side. Finger over is a rainbow arching over the thumb. Submarine going up, rainbow coming down!</div>
<div class="why"><strong>Why it works.</strong> A crossing is only difficult if it is a sudden jump. When the thumb starts moving early, the crossing becomes one smooth, continuous motion that the brain can automate. And when the arm carries the hand sideways, the fingers stay in their natural, relaxed shape, which gives an even tone and protects your hands from strain.</div>
<div class="parent"><strong>For parents and helpers.</strong> Watch your child's elbow while they play scales. It should glide smoothly along like a boat, not flap up and out like a wing. A simple "boat, not wing!" reminder is enough.</div>
<h4>Self-test</h4>
<ol><li>Where does the right thumb land in the C major scale going up?</li><li>Which finger crosses over the thumb in the left hand going up?</li><li>Name two of the four classic scale faults.</li></ol>`,
      steps: [
        { say: "A scale has eight notes, but your hand has only five fingers. Today you learn the two crossing movements every pianist uses: thumb under, and finger over." },
        { say: "First, check your playing position. Tick each item.",
          task: { type: 'check', items: ['I sit centred, at the right height, with relaxed shoulders', 'My fingers are curved and my thumb rests on its side tip', 'My wrist is level, not dropped or raised', 'My elbow hangs loosely, free to glide sideways'] } },
        { say: "The thumb drill. Play C, D, E with fingers one, two, three. Then the thumb slides under to F. Then finger three crosses back over to E, and down to C. Prepare the thumb early, while two and three are playing.",
          kb: { show: ['C4', 'D4', 'E4', 'F4'], labels: 'finger' },
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 E4 D4 C4', fingers: '1 2 3 1 3 2 1', hand: 'R', reps: 3 } },
        { say: "Now the whole C major scale going up with the right hand: one, two, three, thumb under, one, two, three, four, five. Keep the elbow gliding like a boat.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], fingers: { C4: 1, D4: 2, E4: 3, F4: 1, G4: 2, A4: 3, B4: 4, C5: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4 A4 B4 C5', fingers: '1 2 3 1 2 3 4 5', hand: 'R' } },
        { say: "Now up and down. Coming down, finger three crosses over the thumb onto E. All eight notes should sound equal, like pearls on a string.",
          task: { type: 'scale', key: 'C', scale: 'major', hand: 'R', octaves: 1, start: 'C4' } },
        { say: "Check.",
          task: { type: 'quiz', q: 'In the right-hand C major scale going up, on which notes does the thumb play?', options: ['C and G', 'C and F', 'C and E', 'Only C'], answer: 1, explain: 'Right hand: C D E with 1 2 3, then the thumb passes under to F, then F G A B C with 1 2 3 4 5. Thumbs on C and F.' } },
        { say: "Now the left hand. Going up, finger three crosses over the thumb. Practise the crossing: E, F, G with fingers three, two, one, then three over to A, and back.",
          kb: { show: ['E3', 'F3', 'G3', 'A3'], fingers: { E3: 3, F3: 2, G3: 1, A3: 3 }, hand: 'L', labels: 'finger' },
          task: { type: 'sequence', notes: 'E3 F3 G3 A3 G3 F3 E3', fingers: '3 2 1 3 1 2 3', hand: 'L', reps: 3 } },
        { say: "The left hand C major scale, up and down: five, four, three, two, one, three over, two, one. Then back down with the thumb passing under.",
          task: { type: 'scale', key: 'C', scale: 'major', hand: 'L', octaves: 1, start: 'C3' } },
        { say: "Which movement is correct?",
          task: { type: 'quiz', q: 'What carries the hand sideways during a scale?', options: ['Twisting the wrist', 'Flapping the elbow outwards', 'The forearm gliding smoothly along the keyboard', 'Jumping the whole hand at the end'], answer: 2, explain: 'The arm glides sideways, carrying the hand like a boat on calm water. The wrist stays level and the hand does not twist.' } },
        { say: "Here is the opening line of Joy to the World. It is a whole C major scale coming down! Listen.",
          task: { type: 'listen', id: 'joy-opening' } },
        { say: "Play it: five, four, three, two, one, then finger three crosses over to E, two, one. Make it joyful and smooth.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], fingers: { C5: 5, B4: 4, A4: 3, G4: 2, F4: 1, E4: 3, D4: 2, C4: 1 }, hand: 'R', labels: 'finger' },
          task: { type: 'song', id: 'joy-opening', hand: 'R' } },
        { say: "Who wrote the words of Joy to the World?",
          task: { type: 'quiz', q: 'The words of Joy to the World were written by…', options: ['Charles Wesley', 'Isaac Watts, based on Psalm 98', 'John Newton', 'Fanny Crosby'], answer: 1, explain: 'Isaac Watts wrote them in 1719, based on Psalm 98: "Make a joyful noise unto the LORD, all the earth."' } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can play C major one octave with the right hand, up and down, correct fingering', 'I can play it with the left hand', 'My thumb prepares early and my elbow glides', 'All eight notes sound even, with no thumb bump', 'I can play the opening of Joy to the World'] } }
      ],
      practice: ['Daily: the silent-thumb exercise, 5 times each hand.', 'Daily: C major scale, each hand separately, 3 times slowly and evenly. Check one fault each day (elbow, wrist, thumb bump, flat fingers).', 'Joy to the World opening line, then play it in G (G down to G) by ear: where is the F♯?'],
      check: ['I can play the C major scale one octave with each hand using correct fingering', 'I can explain where each thumb plays and which finger crosses over', 'My crossings are smooth, with no jumps or bumps', 'I can play the opening of Joy to the World'],
      devotion: { ref: '1 Peter 5:6 (KJV)', text: 'Humble yourselves therefore under the mighty hand of God, that he may exalt you in due time:', thought: 'In every scale, the thumb quietly passes under the hand so that the music can rise higher. It is a picture of humility: going low so that something better can happen. God lifts up those who humble themselves under His hand, in His own good time.' }
    },
    {
      id: 'L6-3',
      title: 'G major and F sharp: key signatures',
      minutes: 25,
      goals: ['Play the G major scale with each hand', 'Read a key signature and apply it to every note of that name', 'Play Psalm 150 March in G position with staccato and legato'],
      read: `<h3>G major: one sharp</h3>
<p>You discovered G major from the formula: <strong>G A B C D E F♯ G</strong>. The seventh note, the leading note, must be a half step below the top G, so F becomes <strong>F♯</strong>. The fingering is the same as C major: right hand <strong>123 1234 5</strong>, left hand <strong>54321 321</strong>. Notice that in the right hand, finger 4 lands on F♯, the black key. Long finger, black key: it feels natural.</p>
<h3>The key signature</h3>
<p>Writing a sharp in front of every F would be messy. Instead, composers write <strong>one sharp</strong> on the F line at the start of every staff, right after the clef. On the treble staff it sits on the top line (F); on the bass staff it sits on line 4 (F). This is the <strong>key signature</strong>, and it means:</p>
<ul>
<li><strong>Every F</strong> in the piece is F♯, in <strong>every octave</strong>, even though the sharp is only drawn on one line.</li>
<li>It lasts for the <strong>whole piece</strong>, on every line, until a new key signature appears.</li>
<li>Only a <strong>natural sign</strong> (♮) in the music can cancel it, and only until the end of that bar.</li>
</ul>
<p>The order at the start of a piece is always: <strong>clef, key signature, time signature</strong>. The key signature is repeated at the start of every line; the time signature is not.</p>
<p>One sharp tells you the piece is in <strong>G major</strong> (or its relative minor, E minor, which you will meet in lesson 7). A quick check: most hymns end with the keynote in the bass. Indian harmonium players call this key <strong>safed 5</strong> (white five), because its keynote is the fifth white key from C; the Transposer shows these names too.</p>
<h3>G position and Psalm 150 March</h3>
<p>In <strong>G position</strong> each hand covers five notes starting on G: right hand G A B C D with fingers 1 to 5; left hand G A B C D with fingers 5 to 1. <em>Psalm 150 March</em> uses both hands in G position and contrasts two touches:</p>
<ul>
<li><strong>Staccato</strong>: short and bouncy. Play from very close to the key with a quick, light fingertip flick, as if the key were hot, and let the key spring back up. Stay close to the keys; do not fly up.</li>
<li><strong>Legato</strong>: smooth and connected, one finger handing over to the next.</li>
</ul>
<p>A march needs a steady, strong beat: beat 1 is the left foot of the soldiers, beat 3 the right foot. Psalm 150 calls for praise "with the sound of the trumpet", so let your staccato sparkle like trumpets.</p>
<div class="tip"><strong>Tip.</strong> Build the "signature habit": before you play any piece, say the key signature out loud: "One sharp: every F is F sharp." It takes two seconds and prevents most wrong notes. Experienced church musicians do this automatically every time they turn a hymnal page.</div>
<div class="warn"><strong>Watch out.</strong> Many students think the sharp on the top line affects only that one F. No! The F in the first space of the treble staff, and every F in the bass staff, is also F♯. If you find yourself playing F natural, stop and circle every F in pencil before you play again.</div>
<div class="kid"><strong>For young players.</strong> The key signature is like a house rule written on the front door: "In this house, every F must wear a sharp hat!" It does not matter which room (octave) the F is in; the rule is for the whole house.</div>
<div class="why"><strong>Why it works.</strong> A key signature lets your brain set one rule at the start instead of reacting to dozens of individual signs. Once the rule is set, the scale pattern in your fingers does the rest. That is why practising scales makes reading in that key easier: your hand already "knows" F♯ belongs to G major.</div>
<div class="parent"><strong>For parents and helpers.</strong> Open a hymnal and play detective with your child: find hymns with one sharp in the key signature. Ask: "What is the house rule in this hymn?"</div>
<h4>Self-test</h4>
<ol><li>Which note is sharp in G major, and why?</li><li>The sharp is drawn on the top line. Is the F in the first space also sharp?</li><li>What is the order of signs at the start of a piece?</li></ol>`,
      steps: [
        { say: "Today: G major, the key with one sharp. Listen to its scale: G, A, B, C, D, E, F sharp, G.",
          text: 'G major: G A B C D E F♯ G',
          kb: { show: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'], labels: 'letter' },
          task: { type: 'listen', notes: 'G4q A4q B4q C5q D5q E5q F#5q G5h' } },
        { say: "Why does G major need F sharp?",
          task: { type: 'quiz', q: 'Why is the seventh note of G major F sharp and not F?', options: ['Because F sounds wrong in every key', 'To keep the formula: the leading note must be a half step below the keynote G', 'Because hymn writers like black keys', 'It is just a rule to memorise'], answer: 1, explain: 'The formula ends whole step, half step. E to F♯ is whole, F♯ to G is half. So F♯ is the leading note leaning up to G.' } },
        { say: "Play G major with the right hand. Same fingering as C: one, two, three, thumb under, one, two, three, four, five. Finger four lands on F sharp.",
          task: { type: 'scale', key: 'G', scale: 'major', hand: 'R', octaves: 1, start: 'G4' } },
        { say: "Now the left hand: five, four, three, two, one, three over, two, one.",
          task: { type: 'scale', key: 'G', scale: 'major', hand: 'L', octaves: 1, start: 'G2' } },
        { say: "Instead of writing a sharp before every F, composers put one sharp at the start of every line. This is the key signature.",
          task: { type: 'quiz', q: 'A piece has one sharp on the F line in its key signature. Which Fs are sharp?', options: ['Only the F on that exact line', 'Every F, in every octave, for the whole piece', 'Only the first F', 'Only Fs in the right hand'], answer: 1, explain: 'A key signature applies to every note of that name in every octave, for the whole piece, unless a natural sign cancels it for one bar.' } },
        { say: "And in what order do the signs come at the start of a piece?",
          task: { type: 'quiz', q: 'What is the correct order at the start of a piece?', options: ['Time signature, clef, key signature', 'Clef, key signature, time signature', 'Key signature, clef, time signature', 'Clef, time signature, key signature'], answer: 1, explain: 'Clef first, then key signature, then time signature. The clef and key signature appear on every line; the time signature only at the beginning (or when it changes).' } },
        { say: "Now G position. Right hand: thumb on the G above middle C, fingers one to five on G, A, B, C, D. Play up and down.",
          kb: { show: ['G4', 'A4', 'B4', 'C5', 'D5'], fingers: { G4: 1, A4: 2, B4: 3, C5: 4, D5: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'sequence', notes: 'G4 A4 B4 C5 D5 C5 B4 A4 G4', fingers: '1 2 3 4 5 4 3 2 1', hand: 'R' } },
        { say: "Staccato practice. Short and bouncy, like trumpets. Touch each key as if it were hot, and stay close to the keys. Listen, then play it back.",
          task: { type: 'echo', notes: 'G4e Re B4e Re D5e Re B4e Re | G4h' } },
        { say: "Here is Psalm one fifty March. Listen for the difference between the short, bouncy notes and the smooth ones.",
          text: 'Here is Psalm 150 March. Listen for the difference between the short, bouncy notes and the smooth ones.',
          task: { type: 'listen', id: 'psalm-150-march' } },
        { say: "Right hand alone. Say the house rule first: every F is F sharp. Make the staccato sparkle and the legato smooth.",
          task: { type: 'song', id: 'psalm-150-march', hand: 'R' } },
        { say: "Left hand alone, in G position. Follow the keys that light up, and keep a strong, steady march beat.",
          task: { type: 'song', id: 'psalm-150-march', hand: 'L' } },
        { say: "Hands together, slowly. Keep the touches separate: if one hand is staccato and the other legato, exaggerate the difference.",
          task: { type: 'song', id: 'psalm-150-march', hand: 'both' } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can play G major one octave with each hand', 'I always play F sharp in G major', 'I can explain what a key signature means', 'I can play Psalm 150 March with clear staccato and legato'] } }
      ],
      practice: ['Daily: G major scale each hand, 3 times; then C major, comparing them.', 'Psalm 150 March: hands separately once, hands together twice; raise the tempo a little each day.', 'Hymnal detective: find three hymns with one sharp in the key signature and play the first line of the melody of each.'],
      check: ['I can play the G major scale with correct fingering', 'I can read a one-sharp key signature and apply it everywhere', 'I can switch between staccato and legato', 'I can play Psalm 150 March hands together'],
      devotion: { ref: 'Psalm 119:11 (KJV)', text: 'Thy word have I hid in mine heart, that I might not sin against thee.', thought: 'A key signature is written once at the start, and the musician carries it in mind through every bar. God\'s Word works like that: when it is hidden in our heart, it guides every step of the day, even when the verse is not in front of our eyes.' }
    },
    {
      id: 'L6-4',
      title: 'F major and B flat: the waltz',
      minutes: 25,
      goals: ['Play the F major scale with its special right-hand fingering', 'Read a one-flat key signature', 'Play a left-hand waltz pattern (bass, chord, chord) and Glory Waltz'],
      read: `<h3>F major: one flat</h3>
<p>Build a major scale on F with the formula: F (W) G (W) A (H)... a half step above A is not B but <strong>B♭</strong>. Then (W) C (W) D (W) E (H) F. So F major is <strong>F G A B♭ C D E F</strong>, with one flat. The key signature is one flat on the B line: the middle line of the treble staff, and line 2 of the bass staff. Every B in the piece, in every octave, is B♭. On the harmonium, F is called <strong>safed 4</strong>.</p>
<h3>A special right-hand fingering</h3>
<table>
<tr><th>F major</th><th>F</th><th>G</th><th>A</th><th>B♭</th><th>C</th><th>D</th><th>E</th><th>F</th></tr>
<tr><td>Right hand</td><td>1</td><td>2</td><td>3</td><td><strong>4</strong></td><td>1</td><td>2</td><td>3</td><td>4</td></tr>
<tr><td>Left hand</td><td>5</td><td>4</td><td>3</td><td>2</td><td>1</td><td>3</td><td>2</td><td>1</td></tr>
</table>
<p>Why is the right hand different from C and G? If you used 123 1234 5, the thumb would land on B♭, a black key. Thumbs on black keys are awkward: the thumb is short, so the hand must move forward into the black keys, and the scale becomes uneven. So the right hand plays four notes first, with finger 4 on B♭, and the thumb passes under to C. The right hand ends on finger 4 (you have no more notes to play, so 5 is not needed for a one-octave scale). The left hand uses the usual fingering, which puts its thumb on C, a white key.</p>
<p>This reveals a great rule: <strong>in all the standard major-scale fingerings, the thumbs play only white keys</strong>.</p>
<h3>The waltz: three-four time with a lilt</h3>
<p><em>Glory Waltz</em> is in three-four time: three beats in a bar, with a strong first beat. The left hand plays the classic <strong>waltz pattern</strong>: a bass note on beat 1, then a light two-note chord on beats 2 and 3. Musicians call it "oom-pah-pah".</p>
<table>
<tr><th>Chord</th><th>Beat 1 (bass)</th><th>Beats 2 and 3 (chord)</th><th>Fingers</th></tr>
<tr><td>F</td><td>F below middle C</td><td>A and middle C</td><td>5, then 3 + 1</td></tr>
<tr><td>C7</td><td>E below middle C</td><td>B♭ and middle C</td><td>5, then 2 + 1</td></tr>
</table>
<p>The thumb stays on middle C the whole time! Only finger 5 moves (F down to E) and the middle finger moves from A up to B♭. Smooth, lazy, clever. (The Studio will show you the exact shapes used in Glory Waltz.)</p>
<div class="tip"><strong>Tip.</strong> In a waltz the bass note is the floor the dancers stand on: play it a little deeper and let it ring. The two chords are light, almost like a whisper, lifted off with a gentle bounce of the wrist. Think "ONE, two, three", never "ONE, TWO, THREE". A tiny extra lightness on beat 3 makes the music float towards the next bar.</div>
<div class="warn"><strong>Watch out.</strong> The three most common mistakes here: forgetting B♭ (say the house rule before playing: "every B is B flat"); putting the right thumb on B♭ in the scale (use 1 2 3 4, then thumb on C); and making the waltz chords as loud as the bass, which turns a graceful waltz into a stomping march.</div>
<div class="kid"><strong>For young players.</strong> A waltz is a merry-go-round! The horse goes UP on beat one and floats along on two and three: "UP, float, float, UP, float, float." Sway your body in a circle while you listen to Glory Waltz.</div>
<div class="why"><strong>Why it works.</strong> Fingerings are designed around the shape of the hand: long fingers (2, 3, 4) on the black keys, which sit further back, and the short thumb on the white keys, which are closer. When you understand this, you never need to memorise fingerings blindly; you can work out good fingering for any scale.</div>
<div class="parent"><strong>For parents and helpers.</strong> Waltz together! Hold your child's hands and sway "ONE, two, three" while the app plays Glory Waltz. Feeling the beat in the body makes it much easier to play in the hands.</div>
<h4>Self-test</h4>
<ol><li>Why does F major have B♭?</li><li>Which right-hand finger plays B♭ in the F major scale?</li><li>Which beat of a waltz gets the bass note?</li></ol>`,
      steps: [
        { say: "Today: F major, the key with one flat, and the waltz. Listen to the F major scale: F, G, A, B flat, C, D, E, F.",
          text: 'F major: F G A B♭ C D E F',
          kb: { show: ['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F5'], labels: 'letter' },
          task: { type: 'listen', notes: 'F4q G4q A4q Bb4q C5q D5q E5q F5h' } },
        { say: "Which note becomes flat in F major?",
          task: { type: 'quiz', q: 'Using the formula from F, which note must be flat?', options: ['E', 'B', 'A', 'D'], answer: 1, explain: 'F (W) G (W) A (H) B♭. A half step above A is B♭. So F major has one flat, B♭.' } },
        { say: "Right-hand fingering for F major is special: one, two, three, four, with four on B flat, then the thumb under to C, and one, two, three, four.",
          text: 'RH F major: 1 2 3 4 (4 on B♭), thumb under to C, 1 2 3 4',
          kb: { show: ['F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5', 'F5'], fingers: { F4: 1, G4: 2, A4: 3, Bb4: 4, C5: 1, D5: 2, E5: 3, F5: 4 }, hand: 'R', labels: 'finger' },
          task: { type: 'sequence', notes: 'F4 G4 A4 Bb4 C5 D5 E5 F5', fingers: '1 2 3 4 1 2 3 4', hand: 'R' } },
        { say: "Now the right hand F major scale, up and down.",
          task: { type: 'scale', key: 'F', scale: 'major', hand: 'R', octaves: 1, start: 'F4' } },
        { say: "The left hand uses the usual fingering: five, four, three, two, one, three over, two, one.",
          task: { type: 'scale', key: 'F', scale: 'major', hand: 'L', octaves: 1, start: 'F3' } },
        { say: "Why does the right hand change its fingering in F major?",
          task: { type: 'quiz', q: 'Why does the right hand use 1 2 3 4, 1 2 3 4 in F major?', options: ['So the thumb never lands on the black key B flat', 'Because finger 5 is tired', 'To make it louder', 'There is no reason'], answer: 0, explain: 'With the usual fingering the thumb would land on B♭. Thumbs play only white keys in the standard scale fingerings, so finger 4 takes B♭ and the thumb passes under to C.' } },
        { say: "Now feel three-four time. Tap this rhythm: a strong first beat, then lighter beats. One, two, three.",
          task: { type: 'rhythm', pattern: 'h. | q q q | h q | h.', bpm: 90, time: '3/4' } },
        { say: "The waltz pattern. For the F chord, play the F below middle C with finger five, then A and middle C together with fingers three and one, twice. Press the chord part now.",
          kb: { show: ['F3', 'A3', 'C4'], fingers: { F3: 5, A3: 3, C4: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'press', notes: ['F3', 'A3', 'C4'], together: true } },
        { say: "For C seven, finger five moves down to E, and finger two takes B flat. The thumb stays on middle C!",
          text: 'C7 shape: E (5), B♭ (2), middle C (1)',
          kb: { show: ['E3', 'Bb3', 'C4'], fingers: { E3: 5, Bb3: 2, C4: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'press', notes: ['E3', 'Bb3', 'C4'], together: true } },
        { say: "Listen to the waltz pattern: oom, pah, pah. A deep bass on one, and light chords on two and three.",
          task: { type: 'listen', notes: 'F3q [A3C4]q [A3C4]q | E3q [Bb3C4]q [Bb3C4]q | E3q [Bb3C4]q [Bb3C4]q | F3q [A3C4]q [A3C4]q' } },
        { say: "Glory Waltz, right hand alone. Every B is B flat!",
          task: { type: 'song', id: 'glory-waltz', hand: 'R' } },
        { say: "Left hand alone. Oom, pah, pah: deep bass, light chords. Follow the keys that light up.",
          task: { type: 'song', id: 'glory-waltz', hand: 'L', acc: 5 } },
        { say: "Hands together, slowly and gracefully. One, two, three, one, two, three.",
          task: { type: 'song', id: 'glory-waltz', hand: 'both', acc: 5 } }
      ],
      practice: ['Daily: F major scale each hand 3 times, saying "four on B flat" for the right hand.', 'Waltz pattern alone (F, C7, C7, F) for one minute, keeping the chords light.', 'Glory Waltz hands separately, then hands together; sway to the beat before you play.'],
      check: ['I can play the F major scale with correct fingering in both hands', 'I can explain why the right hand plays 4 on B♭', 'I can play the left-hand waltz pattern with a light "pah-pah"', 'I can play Glory Waltz hands together'],
      devotion: { ref: 'Psalm 30:11 (KJV)', text: 'Thou hast turned for me my mourning into dancing: thou hast put off my sackcloth, and girded me with gladness;', thought: 'The waltz is music that dances. David knew that God can turn sorrow into dancing and clothe us with gladness. When you play Glory Waltz, let it be a dance of thanks to the One who gives true joy.' }
    },
    {
      id: 'L6-5',
      title: 'D, A and E major: the order of sharps',
      minutes: 30,
      goals: ['Play D, A and E major scales with each hand', 'Know the order of sharps and how each new key adds one', 'Name a sharp key from its key signature in two seconds'],
      read: `<h3>Each new key: a fifth higher, one more sharp</h3>
<p>Start with C (no sharps). Go up five notes to G: one sharp. Up five more to D: two sharps. Then A: three sharps, E: four, B: five. Each new key is a <strong>fifth higher</strong> than the last and keeps all the old sharps, adding <strong>one new sharp</strong>. And the new sharp is always the <strong>seventh note</strong>, the leading note, of the new key: the note just below its keynote.</p>
<table>
<tr><th>Key</th><th>Sharps</th><th>Scale</th></tr>
<tr><td>C</td><td>none</td><td>C D E F G A B C</td></tr>
<tr><td>G</td><td>F♯</td><td>G A B C D E F♯ G</td></tr>
<tr><td>D</td><td>F♯ C♯</td><td>D E F♯ G A B C♯ D</td></tr>
<tr><td>A</td><td>F♯ C♯ G♯</td><td>A B C♯ D E F♯ G♯ A</td></tr>
<tr><td>E</td><td>F♯ C♯ G♯ D♯</td><td>E F♯ G♯ A B C♯ D♯ E</td></tr>
<tr><td>B</td><td>F♯ C♯ G♯ D♯ A♯</td><td>B C♯ D♯ E F♯ G♯ A♯ B</td></tr>
</table>
<p>Why does this happen? Remember the tetrachords: the upper half of one scale becomes the lower half of the next, and the new upper half always needs its third note raised to keep the pattern W W H.</p>
<h3>The order of sharps</h3>
<p>Sharps always appear in the key signature in the same order: <strong>F C G D A E B</strong>. Remember it with: <em>"Faithful Christians Gather Daily And Encourage Brothers"</em> (see Hebrews 10:25). They also sit in the same places on the staff every time, so key signatures always look the same.</p>
<h4>The two-second rule</h4>
<p>To name a sharp key: look at the <strong>last sharp</strong> (the one furthest to the right) and go up a half step. That is the key. Three sharps: the last is G♯, a half step up is <strong>A</strong>: A major. Four sharps: last is D♯, so <strong>E</strong> major. (Only one key needs memorising: no sharps and no flats is C.)</p>
<h3>Fingering: the same family</h3>
<p>C, G, D, A and E major all use the same fingering: right hand <strong>123 1234 5</strong>, left hand <strong>54321 321</strong>. Two great discoveries:</p>
<ul>
<li>The right-hand <strong>finger 4 lands on the last sharp</strong> (the leading note): F♯ in G, C♯ in D, G♯ in A, D♯ in E.</li>
<li>When you play hands together, the two <strong>third fingers always play at the same time</strong> (in C, on E and A). Use this as your checkpoint.</li>
</ul>
<p><strong>B major</strong> (bonus) is different, to keep thumbs off black keys: right hand <strong>123 12345</strong>, left hand <strong>4321 4321</strong>. On the harmonium: D is safed 2, E safed 3, A safed 6, B safed 7.</p>
<div class="tip"><strong>Tip.</strong> Look at the black keys before you play a new scale: the thumbs will go on the white keys just after each group of black keys. In D major, the thumb plays D and G; the black keys F♯ and C♯ fall under the long fingers. The hand shape follows the black keys like a map.</div>
<div class="warn"><strong>Watch out.</strong> When learning A or E major, students remember the newest sharp but forget the older ones (playing C instead of C♯ in A major, for example). Cure: before each scale, say all its sharps aloud in order: "F sharp, C sharp, G sharp."</div>
<div class="kid"><strong>For young players.</strong> Sharps are like children walking into church in a line, always in the same order: F first, then C, G, D, A, E and B. Each new key lets one more child in! Can you say the line of seven children in five seconds?</div>
<div class="why"><strong>Why it works.</strong> When knowledge has a structure (each key a fifth higher, one sharp more, the new sharp on the leading note), your memory stores the structure, not twelve separate lists. You can always rebuild a forgotten scale from the pattern. Expert musicians rely on structures like this far more than on memorised facts.</div>
<div class="parent"><strong>For parents and helpers.</strong> Quiz your child at odd moments: "Three sharps?" "A major!" "Which sharps?" "F, C, G!" Five quick questions in the car or at dinner keep the facts alive.</div>
<h4>Self-test</h4>
<ol><li>Say the order of sharps.</li><li>Four sharps: which key?</li><li>Which right-hand finger plays the last sharp in these scales?</li></ol>`,
      steps: [
        { say: "Today you meet three new sharp keys: D, A and E major. Listen to D major: D, E, F sharp, G, A, B, C sharp, D.",
          text: 'D major: D E F♯ G A B C♯ D',
          kb: { show: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'], labels: 'letter' },
          task: { type: 'listen', notes: 'D4q E4q F#4q G4q A4q B4q C#5q D5h' } },
        { say: "Which sharps does D major have?",
          task: { type: 'quiz', q: 'Which sharps are in D major?', options: ['F♯ only', 'F♯ and C♯', 'C♯ and G♯', 'F♯, C♯ and G♯'], answer: 1, explain: 'D major keeps G major\'s F♯ and adds a new sharp on its leading note: C♯.' } },
        { say: "D major, right hand. Same fingering as C. Finger four lands on C sharp, the last sharp.",
          task: { type: 'scale', key: 'D', scale: 'major', hand: 'R', octaves: 1, start: 'D4' } },
        { say: "D major, left hand.",
          task: { type: 'scale', key: 'D', scale: 'major', hand: 'L', octaves: 1, start: 'D3' } },
        { say: "Next key, a fifth higher: A major.",
          task: { type: 'quiz', q: 'Which sharps are in A major?', options: ['F♯ and C♯', 'F♯, C♯ and G♯', 'C♯, G♯ and D♯', 'G♯ only'], answer: 1, explain: 'A major keeps F♯ and C♯ and adds G♯, its leading note. A B C♯ D E F♯ G♯ A.' } },
        { say: "A major, right hand. Remember all three sharps: F sharp, C sharp, G sharp.",
          task: { type: 'scale', key: 'A', scale: 'major', hand: 'R', octaves: 1, start: 'A4' } },
        { say: "A major, left hand.",
          task: { type: 'scale', key: 'A', scale: 'major', hand: 'L', octaves: 1, start: 'A2' } },
        { say: "And a fifth higher again: E major.",
          task: { type: 'quiz', q: 'How many sharps are in E major, and which is the new one?', options: ['Three; G♯ is new', 'Four; D♯ is new', 'Four; A♯ is new', 'Five; D♯ is new'], answer: 1, explain: 'E major has four sharps: F♯ C♯ G♯ and the new one, D♯, its leading note. E F♯ G♯ A B C♯ D♯ E.' } },
        { say: "E major, right hand.",
          task: { type: 'scale', key: 'E', scale: 'major', hand: 'R', octaves: 1, start: 'E4' } },
        { say: "E major, left hand.",
          task: { type: 'scale', key: 'E', scale: 'major', hand: 'L', octaves: 1, start: 'E3' } },
        { say: "The order of sharps never changes: Faithful Christians Gather Daily And Encourage Brothers.",
          task: { type: 'quiz', q: 'What is the order of sharps?', options: ['B E A D G C F', 'F C G D A E B', 'C G D A E B F', 'F G A B C D E'], answer: 1, explain: 'F C G D A E B. "Faithful Christians Gather Daily And Encourage Brothers." The order of flats is the exact reverse.' } },
        { say: "Now the two-second rule: find the last sharp and go up a half step.",
          task: { type: 'quiz', q: 'A key signature has three sharps: F♯, C♯, G♯. What is the major key?', options: ['G major', 'D major', 'A major', 'E major'], answer: 2, explain: 'The last sharp is G♯. A half step above G♯ is A. So: A major.' } },
        { say: "Here is a fingering secret that very few people notice.",
          task: { type: 'quiz', q: 'In G, D, A and E major, which right-hand finger plays the last sharp of the key signature?', options: ['Finger 2', 'Finger 3', 'Finger 4', 'The thumb'], answer: 2, explain: 'Finger 4 always lands on the last sharp, which is the leading note (7th degree): F♯ in G, C♯ in D, G♯ in A, D♯ in E. And the thumbs stay on white keys.' } },
        { say: "Bonus: B major, five sharps. Its fingering is different, to keep the thumbs off black keys. Right hand: one, two, three, then thumb under, one, two, three, four, five.",
          task: { type: 'scale', key: 'B', scale: 'major', hand: 'R', octaves: 1, start: 'B3' } }
      ],
      practice: ['Daily: D, A and E major, each hand once, saying the sharps before each scale.', 'Daily: say the order of sharps aloud three times, then name 5 keys from their number of sharps.', 'Try hands together in contrary motion for D major (both thumbs on D, an octave apart): the fingers match!', 'Bonus: B major, left hand 4321 4321.'],
      check: ['I can play D, A and E major with each hand', 'I can say the order of sharps', 'I can name any sharp key from its key signature quickly', 'I know where finger 4 and the thumbs go in the sharp-key scales'],
      devotion: { ref: 'Proverbs 4:18 (KJV)', text: 'But the path of the just is as the shining light, that shineth more and more unto the perfect day.', thought: 'Each new key keeps everything from the last one and adds one more sharp, growing brighter step by step. The Christian life is like that: God does not throw away what He has taught us, He builds on it, and the light grows more and more.' }
    },
    {
      id: 'L6-6',
      title: 'The flat keys: B flat, E flat and A flat',
      minutes: 30,
      goals: ['Play B♭, E♭ and A♭ major with the correct fingerings', 'Know the order of flats and name a flat key from its key signature', 'Understand why so many hymns are written in flat keys'],
      read: `<h3>Going the other way</h3>
<p>The sharp keys climb by fifths. The flat keys go the other way: each new flat key is a <strong>fifth lower</strong> (which is the same as a fourth higher) and adds <strong>one more flat</strong>. And the new flat is always the <strong>fourth note</strong> of the new key.</p>
<table>
<tr><th>Key</th><th>Flats</th><th>Scale</th><th>Right hand</th><th>Left hand</th></tr>
<tr><td>F</td><td>B♭</td><td>F G A B♭ C D E F</td><td>1234 1234</td><td>54321 321</td></tr>
<tr><td>B♭</td><td>B♭ E♭</td><td>B♭ C D E♭ F G A B♭</td><td>4 123 1234</td><td>321 4321 3</td></tr>
<tr><td>E♭</td><td>B♭ E♭ A♭</td><td>E♭ F G A♭ B♭ C D E♭</td><td>3 123 4123</td><td>321 4321 3</td></tr>
<tr><td>A♭</td><td>B♭ E♭ A♭ D♭</td><td>A♭ B♭ C D♭ E♭ F G A♭</td><td>34 123 123</td><td>321 4321 3</td></tr>
</table>
<h3>The order of flats</h3>
<p>The order of flats is the <strong>order of sharps backwards</strong>: <strong>B E A D G C F</strong>. Remember it as <em>"BEAD, God's Children Follow."</em></p>
<p>To name a flat key: the <strong>second-to-last flat</strong> is the key. Three flats (B♭ E♭ A♭): the second-to-last is E♭, so the key is <strong>E♭ major</strong>. Only F major (one flat) must simply be remembered.</p>
<h3>Fingering secrets of the flat keys</h3>
<p>These scales begin on black keys, so you never start with the thumb. Instead, use two golden rules:</p>
<ul>
<li><strong>Right hand: finger 4 always plays B♭.</strong> In F, B♭, E♭, A♭ (and D♭) major, find B♭, put 4 on it, and the rest falls into place. In all three new keys, the right thumb plays C and F.</li>
<li><strong>Left hand: finger 4 plays the fourth note of the scale</strong>, which is the newest flat: E♭ in B♭ major, A♭ in E♭ major, D♭ in A♭ major.</li>
</ul>
<p>And, as always, the thumbs only play white keys.</p>
<h3>Why hymns love flat keys</h3>
<p>Open any hymnal and you will find many hymns in E♭, A♭, B♭ and F. There are good reasons. A congregation of ordinary voices sings most comfortably with the melody between roughly middle C and the D or E♭ above treble C; many hymn tunes sit perfectly in that range in flat keys. Hymns such as <em>Abide with Me</em> and <em>Be Thou My Vision</em> are very often printed in E♭. Also, the brass bands and organs that led so much church singing in the past were most at home in flat keys.</p>
<p>And here is good news: flat keys are often <em>more</em> comfortable for the hand than C major. The great pianist-composer Frédéric Chopin famously started his pupils on scales with many black keys, such as B major, because the long fingers lie naturally on the black keys while the thumbs rest on the white. On the harmonium, B♭ is called <strong>kali 5</strong>, E♭ <strong>kali 2</strong> and A♭ <strong>kali 4</strong>.</p>
<div class="tip"><strong>Tip.</strong> Before any flat scale, ask one question: "Where is 4?" Right hand: on B♭. Left hand: on the fourth note. Place those fingers first, silently, then start the scale from wherever it begins. This one trick removes nearly all fingering confusion.</div>
<div class="warn"><strong>Watch out.</strong> The classic mistake is starting a flat scale with the thumb on the black keynote (for example thumb on B♭ in B♭ major), copying the C major fingering. That puts thumbs on black keys and makes the scale lumpy. Start B♭ major with right-hand 4 and left-hand 3.</div>
<div class="kid"><strong>For young players.</strong> Thread a "BEAD" necklace: B, E, A, D are the beads, and then "God's Children Follow". Wear it every time you play a flat key!</div>
<div class="why"><strong>Why it works.</strong> Scale fingerings are designed so that the short thumb plays white keys (near you) and the long fingers play black keys (further away). This keeps the hand in its natural shape and makes every note even. Rules like "4 on B♭" turn this design into something you can use instantly.</div>
<div class="parent"><strong>For parents and helpers.</strong> Find a hymn in E♭ or A♭ in a hymnal with your child. Ask them to tell you how many flats there are and what key it is. Then let them find the keynote on the keyboard.</div>
<h4>Self-test</h4>
<ol><li>Say the order of flats.</li><li>Four flats: which key?</li><li>Which right-hand finger plays B♭ in the flat-key scales?</li></ol>`,
      steps: [
        { say: "Today the flat keys, the keys hymns love most: B flat, E flat and A flat major. Listen to B flat major.",
          text: 'B♭ major: B♭ C D E♭ F G A B♭',
          kb: { show: ['Bb3', 'C4', 'D4', 'Eb4', 'F4', 'G4', 'A4', 'Bb4'], labels: 'letter' },
          task: { type: 'listen', notes: 'Bb3q C4q D4q Eb4q F4q G4q A4q Bb4h' } },
        { say: "The order of flats is the order of sharps backwards: BEAD, God's Children Follow.",
          task: { type: 'quiz', q: 'What is the order of flats?', options: ['F C G D A E B', 'B E A D G C F', 'B A D E G F C', 'E A B D C G F'], answer: 1, explain: 'B E A D G C F: "BEAD, God\'s Children Follow". It is the order of sharps written backwards.' } },
        { say: "To name a flat key, look at the second-to-last flat.",
          task: { type: 'quiz', q: 'A key signature has three flats: B♭, E♭, A♭. What is the major key?', options: ['B♭ major', 'E♭ major', 'A♭ major', 'F major'], answer: 1, explain: 'The second-to-last flat is E♭, so the key is E♭ major. Only F major (one flat) has to be memorised.' } },
        { say: "B flat major, right hand. Start with finger four on B flat. Then thumb on C: four, one, two, three, one, two, three, four.",
          text: 'B♭ major RH: 4 1 2 3 1 2 3 4 (4 on B♭)',
          task: { type: 'scale', key: 'Bb', scale: 'major', hand: 'R', octaves: 1, start: 'Bb3' } },
        { say: "B flat major, left hand: three, two, one, four, three, two, one, three. Finger four lands on E flat, the fourth note.",
          text: 'B♭ major LH: 3 2 1 4 3 2 1 3 (4 on E♭)',
          task: { type: 'scale', key: 'Bb', scale: 'major', hand: 'L', octaves: 1, start: 'Bb2' } },
        { say: "E flat major, right hand: three, one, two, three, four, one, two, three. Finger four is on B flat again!",
          text: 'E♭ major RH: 3 1 2 3 4 1 2 3 (4 on B♭)',
          task: { type: 'scale', key: 'Eb', scale: 'major', hand: 'R', octaves: 1, start: 'Eb4' } },
        { say: "E flat major, left hand: three, two, one, four, three, two, one, three. Finger four on A flat, the fourth note.",
          text: 'E♭ major LH: 3 2 1 4 3 2 1 3 (4 on A♭)',
          task: { type: 'scale', key: 'Eb', scale: 'major', hand: 'L', octaves: 1, start: 'Eb3' } },
        { say: "A flat major, right hand: three, four, one, two, three, one, two, three. Again, four is on B flat.",
          text: 'A♭ major RH: 3 4 1 2 3 1 2 3 (4 on B♭)',
          task: { type: 'scale', key: 'Ab', scale: 'major', hand: 'R', octaves: 1, start: 'Ab3' } },
        { say: "A flat major, left hand: three, two, one, four, three, two, one, three. Four on D flat, the fourth note.",
          text: 'A♭ major LH: 3 2 1 4 3 2 1 3 (4 on D♭)',
          task: { type: 'scale', key: 'Ab', scale: 'major', hand: 'L', octaves: 1, start: 'Ab2' } },
        { say: "Did you notice the right-hand secret?",
          task: { type: 'quiz', q: 'In F, B♭, E♭ and A♭ major, which right-hand finger always plays B♭?', options: ['Finger 2', 'Finger 3', 'Finger 4', 'The thumb'], answer: 2, explain: 'Finger 4 always plays B♭ in the flat-key scales. Put 4 on B♭ first and the rest of the fingering falls into place.' } },
        { say: "And the left-hand secret.",
          task: { type: 'quiz', q: 'In B♭, E♭ and A♭ major, the left-hand finger 4 plays…', options: ['The keynote', 'The fourth note of the scale, which is the newest flat', 'Always B♭', 'The fifth note'], answer: 1, explain: 'Left-hand 4 plays the fourth degree: E♭ in B♭ major, A♭ in E♭ major, D♭ in A♭ major. That is also the newest flat in each key signature.' } },
        { say: "Why are so many hymns written in flat keys?",
          task: { type: 'quiz', q: 'Which is one important reason many hymns are printed in flat keys like E♭ and A♭?', options: ['Flat keys are sadder', 'They place many hymn melodies in a comfortable singing range for a congregation', 'Flats are easier to print', 'The piano sounds louder in flat keys'], answer: 1, explain: 'Ordinary voices sing best roughly between middle C and the D or E♭ above treble C. Many hymn tunes fit that range in flat keys. Organ and brass band traditions also favoured them.' } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can play B♭, E♭ and A♭ major with each hand', 'I can say the order of flats', 'I can name a flat key from its key signature', 'I know the "4 on B♭" and "left 4 on the fourth note" rules'] } }
      ],
      practice: ['Daily: one flat scale per day (B♭, E♭, A♭ in turn), each hand 3 times. Before starting, place finger 4 silently.', 'Hymnal detective: find hymns in E♭ and A♭ and play the first line of the melody, saying the flats first.', 'Say the order of flats and sharps aloud, forwards and backwards.'],
      check: ['I can play B♭, E♭ and A♭ major with correct fingering', 'I never put a thumb on a black key in a scale', 'I can name any flat key from its signature', 'I can explain why hymns are often in flat keys'],
      devotion: { ref: 'Psalm 95:1 (KJV)', text: 'O come, let us sing unto the LORD: let us make a joyful noise to the rock of our salvation.', thought: 'Hymns are written in keys where ordinary people can sing well, because God wants all His people singing, not just the trained few. When you play, you are serving the whole congregation\'s joyful noise. Choose keys and tempos that help everyone sing.' }
    },
    {
      id: 'L6-7',
      title: 'The circle of fifths and relative minors',
      minutes: 25,
      goals: ['Draw and use the circle of fifths', 'Find the relative minor of any major key', 'Use the circle to find related keys and chords'],
      read: `<h3>All twelve keys on one clock</h3>
<p>Imagine a clock face. Put <strong>C</strong> (no sharps or flats) at 12 o'clock. Going <strong>clockwise</strong>, each hour is a fifth higher and adds one sharp: G (1♯) at 1 o'clock, D (2♯), A (3♯), E (4♯), B (5♯), and F♯ (6♯) at 6 o'clock. Going <strong>anticlockwise</strong> from C, each hour is a fifth lower and adds one flat: F (1♭) at 11 o'clock, B♭ (2♭), E♭ (3♭), A♭ (4♭), D♭ (5♭), and G♭ (6♭) at 6 o'clock.</p>
<p>At the bottom the two sides meet: <strong>F♯ major and G♭ major are the same keys on the piano</strong>, just spelled differently. Notes or keys that sound the same but have different names are called <strong>enharmonic</strong>. The circle also has two more pairs: B (5♯) = C♭ (7♭), and D♭ (5♭) = C♯ (7♯).</p>
<table>
<tr><th>Clock</th><th>12</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th><th>10</th><th>11</th></tr>
<tr><td>Major</td><td>C</td><td>G</td><td>D</td><td>A</td><td>E</td><td>B</td><td>F♯/G♭</td><td>D♭</td><td>A♭</td><td>E♭</td><td>B♭</td><td>F</td></tr>
<tr><td>Relative minor</td><td>Am</td><td>Em</td><td>Bm</td><td>F♯m</td><td>C♯m</td><td>G♯m</td><td>D♯m/E♭m</td><td>B♭m</td><td>Fm</td><td>Cm</td><td>Gm</td><td>Dm</td></tr>
</table>
<h3>What the circle tells you</h3>
<ul>
<li><strong>Key signatures</strong> at a glance: count the hours from 12.</li>
<li><strong>Close relatives.</strong> The keys next to each other share all but one note. Hymns that change key in the middle (modulate) almost always move to a neighbour on the circle, usually one step clockwise (the dominant key).</li>
<li><strong>The three main chords of any key</strong> are the key itself and its two neighbours. For C: F (left) and G (right). For G: C and D. These are the chords called IV and V, which you will learn in level 7. The circle is your chord map!</li>
<li><strong>Practice order</strong> for scales: walk around the circle, one new key each week.</li>
</ul>
<h3>Relative minor: same signature, different home</h3>
<p>Every major key has a <strong>relative minor</strong> that uses exactly the same key signature. It starts on the <strong>sixth note</strong> of the major scale (<em>la</em>, or <em>Dha</em>). Quick method: from the major keynote, go <strong>down three half steps</strong>. From C: B, B♭, A, so <strong>A minor</strong>. From G: F♯, F, E, so E minor. From F: E, E♭, D, so D minor.</p>
<p>So when you see one sharp, the key is G major <em>or</em> E minor. How do you decide? Look at the <strong>last bass note</strong> (hymns nearly always end on the keynote), the general mood, and look for the raised seventh of the minor key (D♯ in E minor) appearing as an accidental. You will learn about that raised seventh in lesson 8.</p>
<p>Do not confuse the relative minor with the <strong>parallel minor</strong>, which has the <em>same keynote</em> but a different key signature: C major and C minor are parallel; C major and A minor are relative.</p>
<div class="tip"><strong>Tip.</strong> Experienced church musicians use the circle when a song leader says "take it up a key". Going one hour clockwise (up a fifth) is often too high; going up a whole step (two hours clockwise, for example C to D) or a half step is more common. The circle tells you exactly what new sharps or flats you are walking into.</div>
<div class="warn"><strong>Watch out.</strong> Students often count three <em>white</em> keys down instead of three half steps when finding the relative minor. From G, three white keys down lands on D, which is wrong. Count every key, black and white: F♯, F, E. The answer is E minor.</div>
<div class="kid"><strong>For young players.</strong> The circle is a clock where every hour is a key. Walk clockwise and you pick up one sharp each hour; walk the other way and you pick up one flat each hour. At six o'clock, the sharp family and the flat family meet and shake hands!</div>
<div class="why"><strong>Why it works.</strong> The circle turns twenty-four separate facts (keys, signatures, relatives) into one picture. Experts store knowledge as connected maps rather than lists; a map lets you find any answer by moving from what you already know.</div>
<div class="parent"><strong>For parents and helpers.</strong> Draw the circle of fifths together on a paper plate, with major keys outside and minor keys inside. Hang it near the keyboard. Ask your child to "walk the clock" for you.</div>
<h4>Self-test</h4>
<ol><li>What key is at 3 o'clock? At 9 o'clock?</li><li>What is the relative minor of F major?</li><li>Which two neighbours of C on the circle are its main chords?</li></ol>`,
      steps: [
        { say: "Today you see all twelve keys on one clock: the circle of fifths. C is at twelve o'clock. Going clockwise, each hour is a fifth higher and adds a sharp." },
        { say: "Let's check the direction.",
          task: { type: 'quiz', q: 'Moving clockwise around the circle of fifths from C, each step…', options: ['Goes a fifth higher and adds a sharp', 'Goes a fifth higher and adds a flat', 'Goes a half step higher', 'Changes major to minor'], answer: 0, explain: 'Clockwise: C, G, D, A, E, B, each a fifth higher with one more sharp. Anticlockwise: F, B♭, E♭, A♭… each with one more flat.' } },
        { say: "Here is a treasure hidden in the circle. The two neighbours of any key are its two most important chords.",
          task: { type: 'quiz', q: 'Which keys are the neighbours of C on the circle of fifths?', options: ['D and B♭', 'F and G', 'A and E', 'C♯ and B'], answer: 1, explain: 'F (one hour anticlockwise) and G (one hour clockwise). C, F and G are the three main chords of C major, called I, IV and V.' } },
        { say: "At the bottom of the circle, the sharp family and the flat family meet.",
          task: { type: 'quiz', q: 'F sharp major and G flat major are…', options: ['Completely different keys', 'The same keys on the piano with different spellings (enharmonic)', 'Relative keys', 'Not real keys'], answer: 1, explain: 'They use exactly the same keys on the piano, written with six sharps or six flats. Such pairs are called enharmonic.' } },
        { say: "Now the relative minor. Listen to C major, then A minor. They use exactly the same notes, but A minor makes A its home.",
          kb: { show: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], labels: 'letter' },
          task: { type: 'listen', notes: 'C4e D4e E4e F4e G4e A4e B4e C5q Rq | A3e B3e C4e D4e E4e F4e G4e A4q' } },
        { say: "Every major key has a relative minor with the same key signature, starting on its sixth note.",
          task: { type: 'quiz', q: 'What is the relative minor of C major?', options: ['C minor', 'A minor', 'E minor', 'D minor'], answer: 1, explain: 'A is the sixth note of C major. A minor uses the same white keys and the same (empty) key signature.' } },
        { say: "The quick method: go down three half steps from the major keynote, counting every key, black and white.",
          task: { type: 'quiz', q: 'What is the relative minor of G major?', options: ['D minor', 'B minor', 'E minor', 'G minor'], answer: 2, explain: 'Down three half steps from G: F♯, F, E. So E minor, which also has one sharp.' } },
        { say: "One more.",
          task: { type: 'quiz', q: 'What is the relative minor of F major?', options: ['D minor', 'C minor', 'A minor', 'F minor'], answer: 0, explain: 'Down three half steps from F: E, E♭, D. D minor, with one flat (B♭), just like F major.' } },
        { say: "Can your ears tell major from minor? Major chords often sound bright and open; minor chords sound more tender, serious or thoughtful.",
          task: { type: 'ear', mode: 'chord', count: 8, pool: ['major', 'minor'] } },
        { say: "Here is a preview of a minor scale: A natural minor. It uses only white keys, from A to A. Same fingering as C major.",
          task: { type: 'scale', key: 'A', scale: 'natural minor', hand: 'R', octaves: 1, start: 'A4' } },
        { say: "Detective question.",
          task: { type: 'quiz', q: 'A hymn has one sharp in its key signature. It sounds serious and ends with E in the bass. What key is it in?', options: ['G major', 'E minor', 'D major', 'B minor'], answer: 1, explain: 'One sharp means G major or E minor. The final bass note E and the minor mood point to E minor.' } },
        { say: "Walk around the circle! Play the major five-finger pattern in each key, going clockwise: C, G, D, A, E, B. Then come back anticlockwise: F, B flat, E flat, A flat. Say each key's sharps or flats before you play it.",
          task: { type: 'free', prompt: 'Walk the circle: five-finger pattern (1 2 3 4 5 4 3 2 1) in C, G, D, A, E, B, then F, B♭, E♭, A♭. Say the sharps or flats first.', seconds: 180 } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can draw the circle of fifths from memory', 'I can find the neighbours of a key (its main chords)', 'I can find the relative minor of any major key', 'I know the difference between relative and parallel minor'] } }
      ],
      practice: ['Draw the circle of fifths from memory every day this week, majors outside and minors inside. Time yourself.', 'Walk the circle with five-finger patterns, major and then minor (lower the third note).', 'Hymnal detective: for five hymns, decide whether each is in the major key or its relative minor.'],
      check: ['I can draw the circle of fifths with all major and relative minor keys', 'I can use the circle to name key signatures', 'I can find the relative minor by going down three half steps', 'I know that a key\'s neighbours on the circle are its IV and V'],
      devotion: { ref: 'Isaiah 40:22 (KJV)', text: 'It is he that sitteth upon the circle of the earth, and the inhabitants thereof are as grasshoppers; that stretcheth out the heavens as a curtain, and spreadeth them out as a tent to dwell in:', thought: 'The circle of fifths shows that all twelve keys belong to one beautifully ordered system. Isaiah saw God enthroned above the whole circle of the earth, holding all things together. Every key, every nation and every language belongs to Him.' }
    },
    {
      id: 'L6-8',
      title: 'Minor scales: natural, harmonic and melodic',
      minutes: 30,
      goals: ['Play the three forms of A minor and explain why each exists', 'Build the natural minor from its relative major', 'Recognise minor keys in hymns and in Indian ragas'],
      read: `<h3>Three minors, one family</h3>
<p>Major has one form. Minor has three, and each exists for a reason. Learn the <em>reason</em> and you will never mix them up.</p>
<table>
<tr><th>Form</th><th>A minor</th><th>What changes</th><th>Why</th></tr>
<tr><td><strong>Natural</strong></td><td>A B C D E F G A</td><td>Nothing: the notes of C major, from A to A</td><td>The pure form, with the key signature only</td></tr>
<tr><td><strong>Harmonic</strong></td><td>A B C D E F G♯ A</td><td>The 7th is raised (G♯), up and down</td><td>Creates a leading note that pulls strongly to A, and a major V chord for strong cadences</td></tr>
<tr><td><strong>Melodic</strong></td><td>Up: A B C D E F♯ G♯ A<br>Down: A G F E D C B A</td><td>Going up, 6th and 7th raised; going down, natural</td><td>Smooths out the awkward gap for singers going up</td></tr>
</table>
<h4>Natural minor</h4>
<p>The natural minor uses the same notes as its relative major, starting from the sixth note. Its formula is <strong>W H W W H W W</strong>. In Hindustani music it is <strong>Asavari thaat</strong>; in Carnatic music, <strong>Natabhairavi</strong>.</p>
<h4>Harmonic minor: the strong cadence</h4>
<p>In natural minor, G to A is a whole step, so G does not pull strongly towards home. Raise it to <strong>G♯</strong> and you get a half step: a true <strong>leading note</strong>, leaning up into A. This also makes the chord on E major (E G♯ B), which leads home far more strongly. That is why it is called <em>harmonic</em>: it is the form that harmony uses. The gap between F and G♯ is three half steps, an <strong>augmented second</strong>, which gives the scale its exotic, ancient sound. In Hindustani music this scale is raga <strong>Kirwani</strong>; in Carnatic music, <strong>Keeravani</strong>.</p>
<h4>Melodic minor: smooth for singing</h4>
<p>Singers find the augmented second awkward. So, going <em>up</em>, melodies raise the 6th too (F♯ and G♯), giving a smooth climb to the top. Coming <em>down</em> there is no need to lean upwards, so the natural notes return (G, F).</p>
<h4>Fingering</h4>
<p>A, D and E minor (all three forms) use the same fingering as C major: right hand <strong>123 1234 5</strong>, left hand <strong>54321 321</strong>. The raised notes simply fall under the same fingers.</p>
<h3>Minor in hymns</h3>
<p>Minor is not simply "sad". It can be solemn, mysterious, longing, prayerful, even dancing. Many beloved hymns and carols are minor: <em>O Come, O Come, Emmanuel</em> (a longing Advent prayer), <em>What Wondrous Love Is This</em>, <em>God Rest You Merry, Gentlemen</em>, and <em>We Three Kings</em>, whose verses are in E minor while the refrain ("O star of wonder") bursts into the relative major, G. Bach often ended his minor chorales with a <strong>major</strong> final chord, a "Picardy third", like hope breaking through at the very end. Minor hymns teach us that lament and faith belong together.</p>
<div class="tip"><strong>Tip.</strong> To hear major and minor instantly, play any major five-finger pattern and then lower its third note by a half step: C D E F G becomes C D E♭ F G. That one note changes the whole colour. This is also the quickest way to find the "parallel" minor (C minor: three flats, the relative of E♭ major).</div>
<div class="warn"><strong>Watch out.</strong> The two classic errors: in <em>harmonic</em> minor, forgetting the G♯ on the way down (it stays raised in both directions); in <em>melodic</em> minor, keeping F♯ and G♯ on the way down (they return to natural). Say it aloud: "harmonic: same both ways; melodic: up raised, down natural."</div>
<div class="kid"><strong>For young players.</strong> Major is a sunny morning; minor is a story told by candlelight. Natural minor is the plain candle, harmonic minor is a mysterious desert caravan, and melodic minor is a bird that sings its way up to the moon and then floats down again.</div>
<div class="why"><strong>Why it works.</strong> Understanding the <em>function</em> of each change (leading note for harmony, smooth climb for melody) turns three confusing lists into one logical story. Function-based learning is remembered much longer than rote memorisation.</div>
<div class="parent"><strong>For parents and helpers.</strong> Listen to <em>O Come, O Come, Emmanuel</em> or <em>We Three Kings</em> together and ask: "Does it sound major or minor? Where does it change?" Then let your child play the A harmonic minor scale and tell you what it reminds them of.</div>
<h4>Self-test</h4>
<ol><li>Which note is raised in A harmonic minor, and why?</li><li>What happens to melodic minor on the way down?</li><li>Name two hymns or carols in a minor key.</li></ol>`,
      steps: [
        { say: "Today: the minor scales. Minor has three forms, and each has a reason. First, A natural minor: the same white keys as C major, but starting on A.",
          kb: { show: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4'], labels: 'letter' },
          task: { type: 'listen', notes: 'A3q B3q C4q D4q E4q F4q G4q A4h' } },
        { say: "Play A natural minor with the right hand. Same fingering as C major.",
          task: { type: 'scale', key: 'A', scale: 'natural minor', hand: 'R', octaves: 1, start: 'A4' } },
        { say: "Now harmonic minor. We raise the seventh note, G, to G sharp.",
          task: { type: 'quiz', q: 'In A harmonic minor, which note is raised?', options: ['F becomes F♯', 'G becomes G♯', 'C becomes C♯', 'Both F and G'], answer: 1, explain: 'Only the 7th is raised: G becomes G♯, going up and coming down. A B C D E F G♯ A.' } },
        { say: "Listen to A harmonic minor. Hear the exotic gap between F and G sharp, and how strongly G sharp pulls up to A.",
          text: 'A harmonic minor: A B C D E F G♯ A',
          kb: { show: ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G#5', 'A5'], labels: 'letter' },
          task: { type: 'listen', notes: 'A4q B4q C5q D5q E5q F5q G#5q A5h | G#5q F5q E5q D5q C5q B4q A4h' } },
        { say: "Play A harmonic minor, right hand. G sharp both going up and coming down.",
          task: { type: 'scale', key: 'A', scale: 'harmonic minor', hand: 'R', octaves: 1, start: 'A4' } },
        { say: "Why does harmonic minor exist?",
          task: { type: 'quiz', q: 'Why do musicians raise the 7th in harmonic minor?', options: ['To make it sound happier', 'To create a leading note that pulls strongly to the keynote, and a strong major V chord', 'Because the black key is easier', 'To avoid the augmented second'], answer: 1, explain: 'G♯ is a half step below A, so it leans strongly home. It also turns the chord on E into E major (E G♯ B), which makes a strong cadence back to A minor.' } },
        { say: "Now melodic minor. Going up, raise the sixth and seventh: F sharp and G sharp. Coming down, use the natural notes. Listen.",
          text: 'A melodic minor: up A B C D E F♯ G♯ A, down A G F E D C B A',
          task: { type: 'listen', notes: 'A4q B4q C5q D5q E5q F#5q G#5q A5q | G5q F5q E5q D5q C5q B4q A4h' } },
        { say: "Play A melodic minor, right hand: raised going up, natural coming down.",
          task: { type: 'scale', key: 'A', scale: 'melodic minor', hand: 'R', octaves: 1, start: 'A4' } },
        { say: "Left hand, A natural minor: five, four, three, two, one, three over, two, one.",
          task: { type: 'scale', key: 'A', scale: 'natural minor', hand: 'L', octaves: 1, start: 'A2' } },
        { say: "Ears: major or minor?",
          task: { type: 'ear', mode: 'chord', count: 8, pool: ['major', 'minor'] } },
        { say: "Minor in hymns. Think of We Three Kings.",
          task: { type: 'quiz', q: 'The verses of We Three Kings are in E minor. Its refrain, "O star of wonder", moves to…', options: ['E major, the parallel major', 'G major, the relative major', 'A minor', 'It stays in E minor'], answer: 1, explain: 'The refrain moves to G major, the relative major of E minor, with the same key signature. It feels like the star suddenly shining out.' } },
        { say: "Now a new key: D harmonic minor. D minor has one flat, B flat, like F major. Then raise the seventh: C becomes C sharp.",
          text: 'D harmonic minor: D E F G A B♭ C♯ D',
          task: { type: 'scale', key: 'D', scale: 'harmonic minor', hand: 'R', octaves: 1, start: 'D4' } },
        { say: "Tick what you can do.",
          task: { type: 'check', items: ['I can play A natural, harmonic and melodic minor with the right hand', 'I can explain why harmonic minor raises the 7th', 'I know that melodic minor comes down natural', 'I can hear the difference between major and minor'] } }
      ],
      practice: ['Daily: A minor in all three forms, right hand, then left hand.', 'Daily: one more minor key (E minor, then D minor) in harmonic form, each hand.', 'Five-finger patterns: major, then minor (lower the 3rd), in C, G, D, A, E and F.', 'Listen to a minor hymn or carol and identify where (if anywhere) it turns to major.'],
      check: ['I can play the three forms of A minor', 'I can explain the purpose of the raised notes', 'I can build any natural minor from its relative major', 'I can name hymns in minor keys and the ragas related to the minor scales'],
      devotion: { ref: 'Psalm 42:5 (KJV)', text: 'Why art thou cast down, O my soul? and why art thou disquieted in me? hope thou in God: for I shall yet praise him for the help of his countenance.', thought: 'Many psalms begin in a "minor key", with honest sorrow, and end with hope. God does not ask us to pretend we are never sad. He invites us to bring our minor-key prayers to Him, and to hope in Him, for we shall yet praise Him.' }
    },
    {
      id: 'L6-9',
      title: 'Your daily technique routine',
      minutes: 30,
      goals: ['Follow a 15-minute daily technique routine', 'Use the metronome ladder to build speed without mistakes', 'Preview two-octave scales, contrary motion, arpeggios and the chromatic scale'],
      read: `<h3>Technique is a servant</h3>
<p>Technique is not for showing off. It is a servant: it frees your fingers so you can give all your attention to the music and to the people singing. A short, focused routine every day builds technique far more surely than long, mindless repetition.</p>
<h3>The 15-minute routine</h3>
<ol>
<li><strong>Warm-up (1 minute).</strong> Roll your shoulders, shake out your hands, sit well. Play a few gentle notes with relaxed arm weight.</li>
<li><strong>Five-finger patterns (2 minutes).</strong> In the key of the week: major, then minor (lower the third), then major again. Hands together, parallel motion.</li>
<li><strong>Scale of the week (5 minutes).</strong> Hands separately, two octaves. Then <strong>contrary motion</strong> (the fingers match!). Then hands together in parallel, one octave, then two.</li>
<li><strong>Arpeggio preview (2 minutes).</strong> The notes of the key's chord, spread out: C E G C. Right hand <strong>1 2 3 5</strong>, left hand <strong>5 4 2 1</strong> (for C, G and F major).</li>
<li><strong>Metronome ladder (3 minutes).</strong> See below.</li>
<li><strong>Cool-down (2 minutes).</strong> Play something slow and beautiful, a hymn, as worship. Finish with music, not exercises.</li>
</ol>
<p>Choose the key of the week by walking the circle of fifths: C, G, D, A, E, then F, B♭, E♭, A♭, and their relative minors.</p>
<h3>The metronome ladder</h3>
<ol>
<li>Find your <strong>clean tempo</strong>: the fastest speed at which you can play the scale <em>three times in a row</em> perfectly and relaxed. Write it in your practice journal.</li>
<li>Next day, start <strong>8 beats per minute below</strong> yesterday's clean tempo. Play it perfectly.</li>
<li>Move up <strong>4</strong> after each perfect, relaxed repetition.</li>
<li>At the first mistake or tension, go <strong>back down 4</strong> and finish with two perfect repetitions there.</li>
</ol>
<p>Never practise at a speed where you make mistakes. Your brain records whatever you repeat, mistakes included.</p>
<h4>Tempo goals</h4>
<table>
<tr><th>Stage</th><th>Notes per beat</th><th>Goal</th></tr>
<tr><td>Now</td><td>1 (quarter notes)</td><td>60–80, hands separately, one octave</td></tr>
<tr><td>End of this level</td><td>2 (eighth notes)</td><td>Quarter = 80, hands together, two octaves, in C, G, D and F</td></tr>
<tr><td>Intermediate</td><td>4 (sixteenth notes)</td><td>Quarter = 80–100, all major keys</td></tr>
<tr><td>Advanced</td><td>4 (sixteenth notes)</td><td>Quarter = 120 or more, all major and minor keys, four octaves</td></tr>
</table>
<h4>Variations that build skill fast</h4>
<ul>
<li><strong>Rhythms:</strong> play the scale long-short (dotted), then short-long. This trains each finger to move quickly into the next note.</li>
<li><strong>Touches and dynamics:</strong> staccato, legato, <em>p</em>, <em>f</em>, crescendo up and diminuendo down.</li>
<li><strong>Stop and prepare:</strong> pause just before each thumb crossing, prepare the thumb, then continue.</li>
<li><strong>Eyes closed:</strong> trains your sense of where the keys are.</li>
</ul>
<p>Preview of the <strong>chromatic scale</strong> (every key, black and white): finger 3 on every black key, thumb on the white keys, and finger 2 where two white keys sit together (right hand going up: F and C).</p>
<div class="tip"><strong>Tip.</strong> Ten minutes of full attention beats an hour of absent-minded playing. Before each repetition, decide <em>one</em> thing to listen for (evenness, thumb, elbow, tone). After it, ask: "Did I do it?" This loop of aim, act and check is what researchers call <em>deliberate practice</em>, and it is how experts in every field are made.</div>
<div class="warn"><strong>Watch out.</strong> Pain is never part of good technique. If your shoulders rise, your wrist aches or your thumb hurts, stop, shake out your hands and play more slowly. Old exercise books such as Hanon (1873) can be useful, but endless repetition with tense hands has injured many pianists. Quality first, always.</div>
<div class="kid"><strong>For young players.</strong> Make your technique routine a game! Draw a chart with your tempo ladder like levels in a video game: level 60, level 64, level 68… Each day you climb a rung, colour it in. When you reach level 80, choose a hymn to play for your family as a celebration.</div>
<div class="why"><strong>Why it works.</strong> Short daily sessions use the brain's overnight consolidation; the metronome ladder keeps you at the edge of your ability without practising errors; and variations force the brain to build a more flexible, robust skill than repeating one version ever could.</div>
<div class="parent"><strong>For parents and helpers.</strong> Help your child write their clean tempo in the practice journal each day. Seeing the numbers climb week by week is wonderfully motivating, and it teaches a life lesson: faithful small steps lead to big results.</div>
<h4>Self-test</h4>
<ol><li>Name the six parts of the routine.</li><li>What is your "clean tempo"?</li><li>What do you do when you make a mistake on the metronome ladder?</li></ol>`,
      steps: [
        { say: "Today you set up your daily technique routine: fifteen minutes that will carry you towards expert level. Technique is a servant: it frees you to make music for God and for others." },
        { say: "Step one, warm up. Do each of these, then tick it.",
          task: { type: 'check', items: ['I rolled my shoulders and shook out my hands', 'I am sitting centred, at the right height', 'My arms feel loose and heavy', 'I played a few gentle notes with relaxed arm weight'] } },
        { say: "Step two, five-finger patterns. Play C major, then C minor by lowering the third to E flat. Listen to the colour change.",
          text: 'C major then C minor: C D E F G F E D C, C D E♭ F G F E♭ D C',
          kb: { show: ['C4', 'D4', 'Eb4', 'E4', 'F4', 'G4'], labels: 'letter' },
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 D4 Eb4 F4 G4 F4 Eb4 D4 C4', fingers: '1 2 3 4 5 4 3 2 1 2 3 4 5 4 3 2 1', hand: 'R' } },
        { say: "Step three, the scale of the week. Now two octaves! The right hand crosses the thumb under twice going up: after E, and again after B.",
          task: { type: 'scale', key: 'C', scale: 'major', hand: 'R', octaves: 2, start: 'C4' } },
        { say: "Two octaves with the left hand. Finger three crosses over twice going up.",
          task: { type: 'scale', key: 'C', scale: 'major', hand: 'L', octaves: 2, start: 'C2' } },
        { say: "Contrary motion. Right thumb on middle C, left thumb on the C below. Right hand goes up, left hand goes down, both using one, two, three, one, two, three, four, five. The fingers match all the way!",
          kb: { show: ['C2', 'D2', 'E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], labels: 'letter' },
          task: { type: 'free', prompt: 'C major contrary motion, one octave: RH up from middle C, LH down from bass C, both fingered 1 2 3 1 2 3 4 5, then back.', seconds: 90 } },
        { say: "Step four, the arpeggio preview: the notes of the C chord, spread out. Right hand: one, two, three, five.",
          kb: { show: ['C4', 'E4', 'G4', 'C5'], fingers: { C4: 1, E4: 2, G4: 3, C5: 5 }, hand: 'R', labels: 'finger' },
          task: { type: 'sequence', notes: 'C4 E4 G4 C5 G4 E4 C4', fingers: '1 2 3 5 3 2 1', hand: 'R', reps: 2 } },
        { say: "Left hand arpeggio: five, four, two, one.",
          kb: { show: ['C3', 'E3', 'G3', 'C4'], fingers: { C3: 5, E3: 4, G3: 2, C4: 1 }, hand: 'L', labels: 'finger' },
          task: { type: 'sequence', notes: 'C3 E3 G3 C4 G3 E3 C3', fingers: '5 4 2 1 2 4 5', hand: 'L', reps: 2 } },
        { say: "Step five, the metronome ladder. Tap the beat with the click at sixty. Then play your scale in quarter notes with this click, one note per beat.",
          task: { type: 'metronome', bpm: 60, time: '4/4', bars: 4 } },
        { say: "Do you remember the ladder rule?",
          task: { type: 'quiz', q: 'On the metronome ladder, you make a mistake at 76. What do you do?', options: ['Keep going faster', 'Go back down 4 to 72 and finish with two perfect repetitions there', 'Stop practising for the day', 'Start again at 40'], answer: 1, explain: 'Go back down 4 and finish with perfect repetitions. Never repeat mistakes at a speed that is too fast: the brain records what you repeat.' } },
        { say: "Here is an expert trick for speed and evenness.",
          task: { type: 'quiz', q: 'Why practise scales in dotted rhythms (long-short, then short-long)?', options: ['To make them sound jazzy', 'It trains each finger to move quickly into the next note, building speed and evenness', 'Because the metronome is broken', 'It is only for advanced players'], answer: 1, explain: 'Each rhythm forces half the notes to be played quickly. Doing both versions trains every finger transition, so the even scale becomes easier and faster.' } },
        { say: "Preview of the chromatic scale: every key, black and white. Finger three on every black key, thumb on the white keys, and finger two where two white keys sit together.",
          task: { type: 'scale', key: 'C', scale: 'chromatic', hand: 'R', octaves: 1, start: 'C4' } },
        { say: "Step six, cool down: play a slow hymn you love, as worship. Then tick your commitments for the coming weeks. Congratulations on finishing level six!",
          task: { type: 'check', items: ['I will do the 15-minute routine at least 5 days a week', 'I will write my clean tempo in my practice journal each day', 'I will walk the circle of fifths with a new key of the week', 'I will stop and relax if anything feels tense or painful', 'I will finish each practice with music, as worship'] } }
      ],
      practice: ['Every day: the full 15-minute routine with the key of the week. Log the clean tempo in your practice journal.', 'This month: two-octave scales hands together in C, G, D and F, aiming for eighth notes at quarter = 80.', 'Twice a week: one scale with all the variations (dotted rhythms, staccato, p and f, eyes closed).', 'Add the arpeggio of the key of the week (one octave) to your routine.'],
      check: ['I can describe and follow the 15-minute routine', 'I can play C major two octaves with each hand', 'I can play contrary motion and a one-octave arpeggio', 'I use the metronome ladder correctly and log my tempo', 'I practise with attention, not just repetition'],
      devotion: { ref: 'Lamentations 3:22–23 (KJV)', text: 'It is of the LORD\'s mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.', thought: 'A daily routine is built on faithfulness: small things done well, morning by morning. Our faithfulness is only a small echo of God\'s. His mercies are new every morning. Begin each practice by thanking Him, and let your daily faithfulness be a song of praise for His.' }
    }
  ]
});
