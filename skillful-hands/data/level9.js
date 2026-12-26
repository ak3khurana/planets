(window.SH = window.SH || { levels: [], songs: [] }).levels.push({
  level: 9,
  title: 'Indian Christian music',
  subtitle: 'Sargam, harmonium keys, ragas, taals and the worship songs of India',
  verse: { ref: 'Revelation 7:9 (KJV)', text: 'After this I beheld, and, lo, a great multitude, which no man could number, of all nations, and kindreds, and people, and tongues, stood before the throne, and before the Lamb, clothed with white robes, and palms in their hands;' },
  intro: `<p>Across India, Pakistan and the Indian churches around the world, God is worshipped in bhajans, keerthanas, geet and zabur as well as in translated Western hymns. A church keyboard player in Delhi, Hyderabad, Bengaluru or Amritsar must be able to do both: play “What a Friend We Have in Jesus” in four parts, and also lead a bhajan with a drone, a raga-shaped melody and a tabla groove.</p>
<p>This level teaches the Indian side of that craft on the 61-key keyboard. You will learn to sing and play in <b>sargam</b> (Sa Re Ga), to name keys the way harmonium players do (<b>safed</b> and <b>kali</b>), to recognise the main <b>ragas</b> heard in Christian worship, to count and clap the common <b>taals</b>, and to make the keyboard sound like a harmonium with a drone. Then you will learn four worship songs written for this course in Hindi, Telugu, Kannada and Punjabi, all on Psalm 23, and you will learn how to harmonise an Indian melody without spoiling its raga.</p>
<p><strong>By the end of this level you will be able to:</strong></p>
<ul>
<li>sing and play any melody in sargam, with Sa on any key;</li>
<li>understand “Kali 2” or “Safed 5” instantly and move a song there;</li>
<li>play the scales of Bilawal, Yaman, Bhupali, Kafi, Khamaj and Bhairavi;</li>
<li>count Keherwa, Dadra, Rupak and Teentaal and play a melody over them;</li>
<li>accompany an Indian worship song with a drone or with chords that respect the raga.</li>
</ul>`,
  lessons: [

    // ───────────────────────────── L9-1 ─────────────────────────────
    {
      id: 'L9-1',
      title: 'Sargam: Sa Re Ga Ma on the keyboard',
      minutes: 15,
      goals: [
        'Name the seven swaras and find them from any Sa',
        'Understand shuddha, komal and tivra notes',
        'Play the sargam up and down with correct fingering'
      ],
      read: `<h3>Seven swaras</h3>
<p>Indian music names the notes of a scale by their place in it, not by fixed letters. The seven swaras are <b>Sa, Re, Ga, Ma, Pa, Dha, Ni</b>, short for shadja, rishabh, gandhar, madhyam, pancham, dhaivat and nishad. After Ni comes the next Sa, one octave higher, and the cycle begins again.</p>
<p>This is the same idea as Do Re Mi in Western music: the names move with the key. Sa can be on C, on D, on any key at all. Once you know where Sa is, every other swara follows. That is why Indian singers ask the player, “Where is your Sa?” before they begin.</p>
<h3>Sa on C</h3>
<p>We begin with Sa on C, because then the swaras sit on the white keys exactly like the C major scale:</p>
<table><tr><th>Swara</th><th>Sa</th><th>Re</th><th>Ga</th><th>Ma</th><th>Pa</th><th>Dha</th><th>Ni</th><th>Sa′</th></tr>
<tr><td>Key</td><td>C</td><td>D</td><td>E</td><td>F</td><td>G</td><td>A</td><td>B</td><td>C</td></tr></table>
<p>The high Sa is written with a mark above (Ṡa) or an apostrophe (Sa′); the low Pa below middle Sa is written with a dot below (Pa̤) or a comma (Pa,). In this app you can type melodies either way.</p>
<h3>Shuddha, komal and tivra</h3>
<p>The seven natural swaras are called <b>shuddha</b> (pure). Four of them can be lowered by a semitone: <b>komal</b> Re, Ga, Dha and Ni (with Sa on C these are D♭, E♭, A♭ and B♭). One can be raised: <b>tivra</b> Ma (F♯ when Sa is C). Sa and Pa never change; they are the pillars of every raga, which is why a drone sounds Sa and Pa.</p>
<p>So the twelve keys of one octave are: Sa, komal Re, Re, komal Ga, Ga, Ma, tivra Ma, Pa, komal Dha, Dha, komal Ni, Ni. In written sargam, komal notes are often shown in lower case (r g d n) and tivra Ma as capital M.</p>
<div class="tip">Turn on <b>Sa Re Ga</b> labels in Options or Free play. Seeing the swara names on the keys for a week will teach your eyes faster than any chart.</div>
<h3>Singing sargam</h3>
<p>Indian musicians learn by singing. Before you play a phrase, sing it in sargam: “Sa Re Ga, Re Ga Ma…”. If you can sing it, your fingers will find it. This also trains the ear to hear each note’s relationship to Sa, which is the heart of Indian music. Many church musicians in India learned their first bhajans exactly this way, from a hymnbook or a notebook with the sargam written under the words.</p>
<div class="why">Moveable names (Sa, or Do) teach relationships. When the congregation needs the song lower, you move Sa and play the same pattern. Your ear and fingers already know it.</div>
<h3>Fingering</h3>
<p>With Sa on C, the right hand plays Sa Re Ga with fingers 1 2 3, then the thumb passes under to Ma, and 2 3 4 5 play Pa Dha Ni Sa′, exactly as in the C major scale. Going down, finger 3 crosses over the thumb from Ma to Ga.</p>`,
      steps: [
        { say: "Welcome to India, and to the worship of her churches. Today you learn sargam: Sa, Re, Ga, Ma, Pa, Dha, Ni. Listen as I play them up and down, with Sa on C.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], labels: 'sargam' },
          task: { type: 'listen', notes: 'C4q D4q E4q F4q G4q A4q B4q C5h | C5q B4q A4q G4q F4q E4q D4q C4h' } },
        { say: "Sa is home. Find Sa three times on the keyboard. With Sa on C, every C is a Sa.",
          kb: { labels: 'sargam' },
          task: { type: 'find', pc: 'C', count: 3 } },
        { say: "Now play the sargam up and down. Follow the finger numbers. The thumb passes under to Ma.",
          kb: { labels: 'sargam' },
          task: { type: 'sequence', notes: 'C4 D4 E4 F4 G4 A4 B4 C5 B4 A4 G4 F4 E4 D4 C4', fingers: '1 2 3 1 2 3 4 5 4 3 2 1 3 2 1', hand: 'R' } },
        { say: "Which two swaras never change, and are always pure?",
          task: { type: 'quiz', q: 'Which two swaras are never komal or tivra?', options: ['Re and Ga', 'Sa and Pa', 'Ma and Ni', 'Dha and Ni'], answer: 1, explain: 'Sa and Pa are fixed, the pillars of every raga. That is why the drone plays Sa and Pa.' } },
        { say: "Tivra Ma is raised. With Sa on C, it is the black key just above F. Press tivra Ma.",
          kb: { show: ['F4', 'F#4', 'G4'], labels: 'sargam' },
          task: { type: 'press', notes: ['F#4'] } },
        { say: "Komal notes are lowered. Press komal Ga, the black key just below E.",
          kb: { show: ['D4', 'D#4', 'E4'], labels: 'sargam' },
          task: { type: 'press', notes: ['D#4'] } },
        { say: "A quick check on the names.",
          task: { type: 'quiz', q: 'With Sa on C, which key is komal Ni?', options: ['B', 'B flat', 'A', 'C sharp'], answer: 1, explain: 'Ni is B; komal Ni is lowered a semitone to B flat. It appears in ragas such as Khamaj and Kafi.' } },
        { say: "Let us train your ear to hear each swara against Sa. I play a C chord, then one note. Which swara is it? Think of its number, from one to seven.",
          task: { type: 'ear', mode: 'degree', count: 6 } },
        { say: "Echo me in sargam. Sing it first in your head: Sa Re Ga, Re Sa.",
          kb: { labels: 'sargam' },
          task: { type: 'echo', notes: 'C4q D4q E4h | D4q C4h.' } },
        { say: "One more echo: Pa Dha Pa, Ga Re Sa.",
          kb: { labels: 'sargam' },
          task: { type: 'echo', notes: 'G4q A4q G4h | E4q D4q C4h' } },
        { say: "Before we finish, sing and play the sargam slowly, as an offering. Sing each swara name as you press it.",
          task: { type: 'free', prompt: 'Sing and play Sa Re Ga Ma Pa Dha Ni Sa, up and down, three times. Then sing it with your eyes closed while playing.', seconds: 60 } }
      ],
      practice: [
        'Daily for a week: play and sing the sargam up and down three times with Sa on C, using the scale fingering.',
        'Switch the keyboard labels to Sa Re Ga for this week, then switch them off and test yourself.',
        'Take any simple song you know (for example Jesus Loves Me) and sing it in sargam before playing it.',
        'Ear trainer: Scale degree, ten questions a day.'
      ],
      check: [
        'I can name the seven swaras in order, up and down',
        'I know which notes can be komal and which can be tivra',
        'I can play the sargam with Sa on C using the correct fingering',
        'I can sing a short phrase in sargam and then play it'
      ],
      devotion: { ref: 'Psalm 96:1 (KJV)', text: 'O sing unto the LORD a new song: sing unto the LORD, all the earth.', thought: 'All the earth means every language and every musical tradition. The swaras of India, like the notes of every people, were made by God and can be given back to him. When you sing Sa Re Ga for Jesus, you join the song of all the earth.' }
    },

    // ───────────────────────────── L9-2 ─────────────────────────────
    {
      id: 'L9-2',
      title: 'Safed and kali: choosing the Sa',
      minutes: 15,
      goals: [
        'Know the safed and kali names of all twelve keys',
        'Move Sa to any key and play the same sargam',
        'Choose a comfortable Sa for a congregation'
      ],
      read: `<h3>How harmonium players name keys</h3>
<p>In much of North India, singers and harmonium players describe their Sa by its key on the harmonium. White keys are <b>safed</b> (white) and black keys are <b>kali</b> (black). Counting starts from C:</p>
<table><tr><th>Name</th><th>Key</th><th>Name</th><th>Key</th></tr>
<tr><td>Safed 1</td><td>C</td><td>Kali 1</td><td>C♯ / D♭</td></tr>
<tr><td>Safed 2</td><td>D</td><td>Kali 2</td><td>D♯ / E♭</td></tr>
<tr><td>Safed 3</td><td>E</td><td>Kali 3</td><td>F♯ / G♭</td></tr>
<tr><td>Safed 4</td><td>F</td><td>Kali 4</td><td>G♯ / A♭</td></tr>
<tr><td>Safed 5</td><td>G</td><td>Kali 5</td><td>A♯ / B♭</td></tr>
<tr><td>Safed 6</td><td>A</td><td></td><td></td></tr>
<tr><td>Safed 7</td><td>B</td><td></td><td></td></tr></table>
<p>So when a singer says “my Sa is Kali 2”, Sa is E♭. “Safed 5” means Sa is G. You will hear this at rehearsals; now you will understand it at once.</p>
<h3>Moving Sa</h3>
<p>To play a sargam melody with a different Sa, keep the pattern of tones and semitones the same. With Sa on C everything is white. With Sa on G (Safed 5), Ni becomes F♯; with Sa on D (Safed 2), Ga becomes F♯ and Ni becomes C♯. The quickest method is to think in sargam, not in letters: “Sa Re Ga” is always tone, tone; “Ga Ma” is always a semitone.</p>
<div class="tip">Use the <b>Transposer</b> in the Practice room: it moves chords or notes to a new key and tells you the safed/kali name of the old and new Sa.</div>
<h3>Choosing a Sa for the congregation</h3>
<p>Most congregations sing comfortably when the highest note of the song is not above about D or E♭ in the treble, and the lowest not below about A below middle C. Before a service:</p>
<ol><li>Find the highest and lowest swara of the song (for example, low Pa to high Ga).</li>
<li>Try Sa on C. If the high notes strain, move Sa down a key or two; if the song sounds muddy and low, move it up.</li>
<li>Agree on the Sa with the singers and the tabla player before you begin, and play a short introduction so everyone hears it.</li></ol>
<p>Men and women often sing an octave apart; that is natural and fine. Children usually prefer a slightly higher Sa.</p>
<div class="parent">If you accompany a children’s Sunday school, try Sa on D (Safed 2) or E (Safed 3) for most songs. Adult congregations often sing well with Sa between B♭ (Kali 5, below middle C) and D.</div>
<h3>Why black keys matter</h3>
<p>On a harmonium, players often keep their fingers on the same shapes and simply change which key is Sa. A keyboard player can do the same, but must learn where the black keys fall in each key. Practise the sargam with Sa on G, D and F this week, slowly, saying the swara names aloud. Then the black keys will feel as natural as the white.</p>`,
      steps: [
        { say: "Harmonium players name keys by colour and number. White keys are safed, black keys are kali, and the counting begins at C. This C is Safed one.",
          kb: { show: ['C4'], labels: 'safed' },
          task: { type: 'press', notes: ['C4'] } },
        { say: "The first black key is Kali one. Press it.",
          kb: { show: ['C#4'], labels: 'safed' },
          task: { type: 'press', notes: ['C#4'] } },
        { say: "A singer says: my Sa is Safed five. Which key is that?",
          task: { type: 'quiz', q: 'Safed 5 is which key?', options: ['E', 'F', 'G', 'A'], answer: 2, explain: 'Count the white keys from C: C is 1, D 2, E 3, F 4, G 5.' } },
        { say: "Now, Kali two. Find it on the keyboard: the second black key above C.",
          kb: { labels: 'safed' },
          task: { type: 'press', notes: ['D#4'] } },
        { say: "Another one.",
          task: { type: 'quiz', q: 'A singer asks for Sa on Kali 5. Which key is Sa?', options: ['A', 'B flat', 'G sharp', 'B'], answer: 1, explain: 'The black keys from C are C sharp, D sharp, F sharp, G sharp and A sharp, which is the same key as B flat. So Kali 5 is B flat.' } },
        { say: "Now move Sa to G, Safed five. Play the sargam from G. Ni is now F sharp, a black key.",
          kb: { show: ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4'], labels: 'letter' },
          task: { type: 'sequence', notes: 'G3 A3 B3 C4 D4 E4 F#4 G4', fingers: '1 2 3 1 2 3 4 5', hand: 'R' } },
        { say: "Now Sa on D, Safed two. Ga and Ni are black keys: F sharp and C sharp.",
          kb: { show: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'], labels: 'letter' },
          task: { type: 'sequence', notes: 'D4 E4 F#4 G4 A4 B4 C#5 D5', fingers: '1 2 3 1 2 3 4 5', hand: 'R' } },
        { say: "Listen to a phrase with Sa on C. Then I will play the same phrase with Sa on D. The tune is the same; only Sa has moved.",
          task: { type: 'listen', notes: 'C4q D4q E4q G4q | E4q D4q C4h | D4q E4q F#4q A4q | F#4q E4q D4h' } },
        { say: "Choosing a key for a congregation.",
          task: { type: 'quiz', q: 'The song’s high notes are straining the congregation. What should you do?', options: ['Play louder', 'Move Sa lower by a key or two', 'Play faster', 'Ask them to sing an octave higher'], answer: 1, explain: 'Moving Sa down brings every note down by the same amount, so the whole song becomes easier to sing.' } },
        { say: "Tick each item when you can do it.",
          task: { type: 'check', items: ['I can name all twelve keys as safed or kali', 'I can play the sargam from G and from D', 'I can choose a comfortable Sa for a congregation'] } }
      ],
      practice: [
        'Say the safed and kali names aloud while touching each key from C to the next C, three times a day.',
        'Play the sargam with Sa on G, D, F and A, slowly, saying the swara names.',
        'Use the Transposer to move a song you know to a new Sa, then play it there.',
        'Ask a singer in your church where their Sa is, and practise finding it instantly.'
      ],
      check: [
        'I know that counting starts at C: Safed 1 is C, Kali 1 is C sharp',
        'I can find any safed or kali key in under three seconds',
        'I can play a sargam melody from at least three different Sa',
        'I know how to choose a Sa that suits the singers'
      ],
      devotion: { ref: 'Psalm 117:1 (KJV)', text: 'O praise the LORD, all ye nations: praise him, all ye people.', thought: 'Choosing a good Sa is an act of love: it lets the old and the young, the strong and the weak voice, all sing. The shortest psalm calls every nation and every person to praise. Play so that everyone can join in.' }
    },

    // ───────────────────────────── L9-3 ─────────────────────────────
    {
      id: 'L9-3',
      title: 'Ragas of worship',
      minutes: 20,
      goals: [
        'Understand what a raga is, and how it differs from a scale',
        'Play Bilawal, Yaman, Bhupali, Khamaj, Kafi and Bhairavi',
        'Recognise the mood each raga brings to worship'
      ],
      read: `<h3>More than a scale</h3>
<p>A <b>raga</b> is a melodic framework: a set of swaras, plus rules about how to move through them, which notes to dwell on, and characteristic phrases. Two ragas can use the same notes yet sound different because they stress different swaras. For worship songs you do not need the full depth of classical raga grammar, but knowing the notes and the mood of the common ragas helps you play Indian Christian songs truthfully and harmonise them well.</p>
<p>Hindustani (North Indian) music groups ragas into ten parent scales called <b>thaats</b>. Carnatic (South Indian) music uses the system of 72 <b>melakarta</b> ragas. Many church songs in the south are described with Carnatic names, in the north with Hindustani names; the same notes often have both a northern and a southern name.</p>
<h3>Six ragas every church musician meets</h3>
<table><tr><th>Raga</th><th>Swaras (Sa = C)</th><th>Mood</th></tr>
<tr><td><b>Bilawal</b> · Shankarabharanam</td><td>C D E F G A B</td><td>bright and open; the major scale</td></tr>
<tr><td><b>Yaman</b> (Kalyan) · Kalyani</td><td>C D E F♯ G A B</td><td>prayerful, longing, evening</td></tr>
<tr><td><b>Bhupali</b> · Mohanam</td><td>C D E G A</td><td>serene and joyful; five notes</td></tr>
<tr><td><b>Khamaj</b> · Harikambhoji</td><td>C D E F G A B♭</td><td>light, folk-like, tender</td></tr>
<tr><td><b>Kafi</b> · Kharaharapriya</td><td>C D E♭ F G A B♭</td><td>earthy, devotional; much Punjabi and Sufi singing</td></tr>
<tr><td><b>Bhairavi</b> · Hanumatodi</td><td>C D♭ E♭ F G A♭ B♭</td><td>deep devotion; often used to close</td></tr></table>
<p>Bhupali (called Mohanam in the south) has no Ma and no Ni. Because it has only five notes, every one of them sounds good over a drone of Sa and Pa, and it is very easy to harmonise. Yaman’s tivra Ma gives it a lifting, yearning colour; its typical ending moves from Ni below to Re to Sa.</p>
<div class="tip">In the Practice room, <b>Chords &amp; ragas</b> plays each raga over a harmonium drone. Listen to each one three times and write one word that describes its mood for you.</div>
<h3>Aroha and avaroha</h3>
<p>The ascending form of a raga is its <b>aroha</b>, the descending form its <b>avaroha</b>. In some ragas they differ: notes may be skipped going up but used coming down. In this lesson you will play simple ascending and descending forms; as you grow, listen to recordings and to singers in your church to learn each raga’s characteristic turns.</p>
<h3>Ragas in the church</h3>
<p>Indian Christians have used ragas in worship for two centuries. The Telugu keerthanas of Purushottam Choudhary (1803–1890) belong to the bhakti tradition of Indian devotional song; early Telugu hymn books printed the raga and tala for each song. In the Punjab, Imam-ud-Din Shahbaz set the Psalms to Punjabi tunes, and his <i>Punjabi Zabur</i> (1908) uses ragas such as Kafi, Pahari and Bhairavi. When you play these songs in their ragas, you are keeping a precious inheritance alive.</p>
<div class="why">The same melody played with the wrong swara (an F instead of Yaman’s F♯, say) loses its character immediately. Knowing the raga tells you which keys are “in” and which to avoid, both in the melody and in your chords.</div>`,
      steps: [
        { say: "Each raga has its own colour. Listen first to Bilawal, which is the same as the major scale.",
          kb: { show: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], labels: 'sargam' },
          task: { type: 'listen', notes: 'C4q D4q E4q F4q G4q A4q B4q C5h' } },
        { say: "Now Yaman. Only one note changes: Ma becomes tivra Ma, F sharp. Listen to how it lifts and longs.",
          kb: { show: ['C4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5'], labels: 'sargam' },
          task: { type: 'listen', notes: 'C4q D4q E4q F#4q G4q A4q B4q C5h | B3q D4q C4h' } },
        { say: "Play the Yaman scale yourself, up and down. Watch for tivra Ma.",
          kb: { labels: 'sargam' },
          task: { type: 'scale', key: 'C', scale: 'kalyan', hand: 'R' } },
        { say: "Bhupali, also called Mohanam in South India, has only five notes: Sa Re Ga Pa Dha. No Ma and no Ni. Play it.",
          kb: { show: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5'], labels: 'sargam' },
          task: { type: 'scale', key: 'C', scale: 'bhupali', hand: 'R' } },
        { say: "Which notes are missing in Bhupali?",
          task: { type: 'quiz', q: 'Raag Bhupali (Mohanam) leaves out which two swaras?', options: ['Re and Dha', 'Ma and Ni', 'Ga and Pa', 'Sa and Pa'], answer: 1, explain: 'Bhupali uses Sa Re Ga Pa Dha only. With Sa on C, that is C D E G A: no F and no B.' } },
        { say: "Kafi has komal Ga and komal Ni: E flat and B flat. It is the earthy sound of much Punjabi devotional singing. Listen.",
          kb: { show: ['C4', 'D4', 'D#4', 'F4', 'G4', 'A4', 'A#4', 'C5'], labels: 'sargam' },
          task: { type: 'listen', notes: 'C4q D4q Eb4q F4q G4q A4q Bb4q C5h | Bb4q A4q G4q F4q Eb4q D4q C4h' } },
        { say: "Play Kafi up and down.",
          kb: { labels: 'sargam' },
          task: { type: 'scale', key: 'C', scale: 'kafi', hand: 'R' } },
        { say: "Bhairavi lowers four notes: Re, Ga, Dha and Ni are all komal. It sounds deeply devotional. Listen.",
          task: { type: 'listen', notes: 'C4q Db4q Eb4q F4q G4q Ab4q Bb4q C5h | Bb4q Ab4q G4q F4q Eb4q Db4q C4h' } },
        { say: "Match the raga to its sound.",
          task: { type: 'quiz', q: 'Which raga uses tivra Ma (F sharp when Sa is C)?', options: ['Kafi', 'Bhairavi', 'Yaman', 'Khamaj'], answer: 2, explain: 'Yaman, also called Kalyan or Kalyani, is the raga of tivra Ma. Its raised fourth gives it a prayerful, lifting colour.' } },
        { say: "And one more.",
          task: { type: 'quiz', q: 'Which raga is the same as the Western major scale?', options: ['Bilawal (Shankarabharanam)', 'Kafi', 'Bhupali', 'Bhairavi'], answer: 0, explain: 'Bilawal in the north and Shankarabharanam in the south use exactly the notes of the major scale.' } },
        { say: "Finish by improvising quietly in Bhupali. You cannot play a wrong note, because only five keys belong to it.",
          kb: { show: ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'], labels: 'sargam' },
          task: { type: 'free', prompt: 'Left hand holds C and G. Right hand improvises a slow prayer using only C D E G A. End on Sa.', seconds: 90 } }
      ],
      practice: [
        'Each day, play two ragas up and down, slowly, singing the swaras.',
        'Practice room, Chords & ragas: listen to every raga and write one word for its mood.',
        'Improvise for two minutes in Bhupali over a drone, then in Yaman. Notice how tivra Ma changes the feeling.',
        'Listen to a bhajan or keerthana from your church and try to find its Sa and its raga.'
      ],
      check: [
        'I can explain the difference between a raga and a scale',
        'I can play Bilawal, Yaman, Bhupali, Kafi and Bhairavi with Sa on C',
        'I know which notes each of these ragas avoids',
        'I can describe the mood of at least four ragas'
      ],
      devotion: { ref: 'Psalm 42:5 (KJV)', text: 'Why art thou cast down, O my soul? and why art thou disquieted in me? hope thou in God: for I shall yet praise him for the help of his countenance.', thought: 'The psalms hold every mood of the soul: joy, longing, sorrow, hope. Ragas hold moods too. God does not ask us to bring only happy music. He welcomes the longing of Yaman and the deep devotion of Bhairavi, and he turns our sorrow into hope.' }
    },

    // ───────────────────────────── L9-4 ─────────────────────────────
    {
      id: 'L9-4',
      title: 'Taals: Keherwa, Dadra, Rupak and Teentaal',
      minutes: 18,
      goals: [
        'Count and clap the common taals with sam and khali',
        'Know the theka (tabla pattern) of Keherwa and Dadra',
        'Match a song’s time signature to a taal'
      ],
      read: `<h3>Rhythm in cycles</h3>
<p>Indian rhythm is organised in <b>taals</b>: repeating cycles of beats called <b>matras</b>. The first beat, <b>sam</b>, is the strongest; the whole cycle seems to return to it, and singers and drummers often land together on sam. Most taals also have a <b>khali</b> (“empty”) section, marked by a wave of the hand instead of a clap; its drum strokes are lighter. The basic drum pattern that shows the taal is called the <b>theka</b>, spoken with syllables called <b>bols</b>.</p>
<h3>Four taals</h3>
<table><tr><th>Taal</th><th>Beats</th><th>Theka</th><th>Fits</th></tr>
<tr><td><b>Keherwa</b></td><td>8 (4 + 4)</td><td>dha ge na ti | na ka dhi na</td><td>songs in 4/4: two bars make one cycle</td></tr>
<tr><td><b>Dadra</b></td><td>6 (3 + 3)</td><td>dha dhin na | dha tin na</td><td>songs in 3/4 or 6/8</td></tr>
<tr><td><b>Rupak</b></td><td>7 (3 + 2 + 2)</td><td>tin tin na | dhi na | dhi na</td><td>songs in seven</td></tr>
<tr><td><b>Teentaal</b></td><td>16 (4 × 4)</td><td>dha dhin dhin dha | dha dhin dhin dha | dha tin tin ta | ta dhin dhin dha</td><td>classical and slow devotional songs</td></tr></table>
<p>In Keherwa, sam is beat 1 and khali is beat 5. In Dadra, sam is beat 1 and khali is beat 4. Rupak is unusual: its first beat is both sam and khali, so the cycle begins with a wave. In Teentaal you clap on beats 1, 5 and 13 and wave on beat 9.</p>
<h3>Bhajani and chaal</h3>
<p>Many congregational bhajans use a swinging variant of Keherwa often called the <b>bhajani theka</b>; there are several regional forms. In Punjabi music, the dhol plays the same eight-beat kaharva idea with a bouncing triplet feel: each beat divides into three. Dhol players in Britain call this groove <b>chaal</b>, and it is the joyful pulse of much Punjabi worship.</p>
<div class="tip">Open <b>Taal &amp; grooves</b> in the Practice room. Choose a taal, press Play, and clap on the tali beats and wave on khali. Say the bols aloud. Then play a melody over it.</div>
<h3>Playing with a tabla player</h3>
<p>When you lead with a tabla or dholak player, agree on three things before you begin: the Sa, the taal, and the speed. Play a short introduction so everyone hears the Sa and the tempo. During the song, listen for sam: the end of each line of a bhajan usually lands on it. A good keyboard player in an Indian church does not rush ahead of the drummer; you breathe together, like one body.</p>
<div class="why">Counting a cycle, not just a bar, helps you shape phrases. A Keherwa cycle is eight beats: most bhajan lines last one or two cycles, so you always know where the line will end.</div>`,
      steps: [
        { say: "Listen to Keherwa, the most common taal for worship songs. Eight beats: dha ge na ti, na ka dhi na. Clap on beat one, and wave your hand on beat five, the khali.",
          task: { type: 'taal', name: 'keherwa', bpm: 90 } },
        { say: "How many beats are in one cycle of Keherwa?",
          task: { type: 'quiz', q: 'One cycle of Keherwa has how many matras (beats)?', options: ['Six', 'Seven', 'Eight', 'Sixteen'], answer: 2, explain: 'Keherwa has eight beats, four and four. Two bars of four-four music make one Keherwa cycle.' } },
        { say: "Now Dadra: six beats, dha dhin na, dha tin na. Feel the sway of three and three.",
          task: { type: 'taal', name: 'dadra', bpm: 110 } },
        { say: "Which taal would you choose?",
          task: { type: 'quiz', q: 'A worship song is in three-four time. Which taal fits it best?', options: ['Keherwa', 'Dadra', 'Teentaal', 'Rupak'], answer: 1, explain: 'Dadra has six beats grouped three and three, so it fits music in three-four or six-eight.' } },
        { say: "What is sam?",
          task: { type: 'quiz', q: 'What is sam?', options: ['The empty beat, shown with a wave', 'The first and strongest beat of the cycle', 'The name of the drum', 'A fast speed'], answer: 1, explain: 'Sam is beat one, where the cycle begins and returns. Singers and drummers often land together on sam.' } },
        { say: "Rupak has seven beats: three, two, two. Its first beat is both sam and khali, so it starts with a wave. Listen.",
          task: { type: 'taal', name: 'rupak', bpm: 100 } },
        { say: "Keep a steady pulse with the metronome. Tap along for four bars and count one to four out loud.",
          task: { type: 'metronome', bpm: 80, time: '4/4', bars: 4 } },
        { say: "Now play a simple Yaman phrase over Keherwa. Start the taal, then play these notes, one on each beat.",
          kb: { show: ['B3', 'C4', 'D4', 'E4', 'F#4', 'G4'], labels: 'sargam' },
          task: { type: 'free', prompt: 'With Keherwa playing in Taal & grooves (or count it), play: Ni Re Ga Re | Sa Ni Re Sa — that is B D E D | C B D C — landing on Sa at sam.', seconds: 90 } },
        { say: "Tick each item when you can do it.",
          task: { type: 'check', items: ['I can clap Keherwa with a wave on beat five', 'I can say the theka of Keherwa and Dadra', 'I know which taal suits four-four and which suits three-four'] } }
      ],
      practice: [
        'Clap and speak Keherwa for one minute each day, with the wave on khali.',
        'Clap Dadra while singing a song in three-four, such as Amazing Grace.',
        'In the Studio, open Yeshu Mera Charwaha, set Rhythm to Keherwa, and play along with the right hand.',
        'If your church has a tabla or dholak player, ask them to play Keherwa slowly while you play a sargam melody.'
      ],
      check: [
        'I can count Keherwa, Dadra, Rupak and Teentaal and show sam and khali',
        'I can speak the theka of Keherwa and Dadra',
        'I can choose a taal to match a song',
        'I can keep a steady pulse while a taal plays'
      ],
      devotion: { ref: 'Psalm 150:5 (KJV)', text: 'Praise him upon the loud cymbals: praise him upon the high sounding cymbals.', thought: 'The last psalm calls for drums and cymbals as well as strings and voices. Rhythm unites a congregation: when the tabla, the keyboard and the people breathe together on sam, the church is showing its oneness in Christ.' }
    },

    // ───────────────────────────── L9-5 ─────────────────────────────
    {
      id: 'L9-5',
      title: 'The harmonium sound: drone, melody and ornament',
      minutes: 16,
      goals: [
        'Hold a Sa–Pa drone in the left hand',
        'Play a melody legato over the drone, with the harmonium voice',
        'Add simple ornaments (kan swar and gentle slides) with taste'
      ],
      read: `<h3>Why a drone?</h3>
<p>Indian melody lives in relationship with Sa. The <b>drone</b>, played on a tanpura, shruti box or the bass keys of a harmonium, sounds Sa and Pa continuously, so every note of the melody is heard against them. On a keyboard, the left hand can do this job: hold low Sa and Pa together (for example C3 and G3), or play them gently on each sam.</p>
<p>Holding a drone is easy for the fingers but demanding for the ears: you will hear clearly when a melody note is out of the raga or when your Sa is wrong. That is good training. Many church keyboard players accompany bhajans with nothing more than a drone, a melody and a tabla, and it can be very beautiful.</p>
<h3>Harmonium style on a keyboard</h3>
<ul><li><b>Choose the harmonium or organ sound.</b> A harmonium is a reed organ: its notes sustain while the key is held and stop when released.</li>
<li><b>Legato.</b> Join each note smoothly to the next, as a singer’s breath carries from note to note. Lift only where the singer breathes.</li>
<li><b>Melody in octaves.</b> When leading singers, the right hand can play the melody with the thumb and fifth finger an octave apart. This carries strongly over a congregation.</li>
<li><b>Follow the singer.</b> In bhajan singing, the harmonium answers and supports the voice, often repeating a line after the singer.</li></ul>
<h3>Ornaments</h3>
<p>Indian melody is rich in ornament. A keyboard cannot bend notes like a voice, but you can suggest ornaments:</p>
<ul><li><b>Kan swar</b> (grace note): touch the note above very quickly before the main note, for example a quick Re before Sa.</li>
<li><b>Murki</b>: a quick turn, such as Re Sa Ni Sa, played lightly before a long note.</li>
<li><b>Meend</b> (glide): on a keyboard with a pitch-bend wheel you can slide; otherwise suggest it with a quick run of neighbouring swaras.</li></ul>
<div class="warn">Ornaments serve the words. Use them sparingly, mainly on long notes and line endings, and never so much that the congregation loses the melody.</div>
<h3>Left-hand patterns</h3>
<p>Begin with a held drone: low Sa and Pa together. Then try playing Sa on beat one and Pa on beat five of Keherwa. In joyful songs, the left hand may play Sa–Pa–Sa–Pa on each beat, but keep it soft; the melody and the drum lead.</p>
<div class="tip">In the Studio, any Indian song can play with <b>Accompaniment: Drone (Sa–Pa)</b> and the <b>Harmonium</b> sound. Learn the right hand with the drone sounding, exactly as it will feel in church.</div>`,
      steps: [
        { say: "Make a drone with your left hand. Low Sa with finger five, Pa with your thumb. Press them together and hold them.",
          kb: { show: ['C3', 'G3'], fingers: { C3: 5, G3: 1 }, hand: 'L', labels: 'sargam' },
          task: { type: 'press', notes: ['C3', 'G3'], together: true } },
        { say: "Listen to a melody over the drone. Notice how every note relates to Sa.",
          task: { type: 'listen', notes: '[C3G3]w | [C3G3]w' } },
        { say: "Now the right hand. Play this phrase of Yaman smoothly, joining each note to the next: Ni Re Ga, Ma Ga Re Sa.",
          kb: { show: ['B3', 'D4', 'E4', 'F#4'], labels: 'sargam' },
          task: { type: 'sequence', notes: 'B3 D4 E4 F#4 E4 D4 C4', fingers: '1 2 3 4 3 2 1', hand: 'R' } },
        { say: "Hold the drone with your left hand and play the same phrase with your right. If it is hard, hold the drone with the sustain pedal, using the Shift key.",
          kb: { show: ['C3', 'G3', 'B3', 'D4', 'E4', 'F#4', 'C4'], labels: 'sargam' },
          task: { type: 'free', prompt: 'Left hand: hold C3 and G3. Right hand: B D E F♯ E D C, slowly and smoothly, three times.', seconds: 60 } },
        { say: "Listen to a kan swar, a quick grace note. I touch Re very quickly before Sa.",
          task: { type: 'listen', notes: 'D4s C4h. | D4s C4h.' } },
        { say: "Try it: a quick Re, then a long Sa.",
          task: { type: 'echo', notes: 'D4s C4h.' } },
        { say: "Octaves carry a melody strongly. Press Sa with your thumb and the Sa above with finger five, together.",
          kb: { show: ['C4', 'C5'], fingers: { C4: 1, C5: 5 }, hand: 'R', labels: 'sargam' },
          task: { type: 'press', notes: ['C4', 'C5'], together: true } },
        { say: "When should you use ornaments?",
          task: { type: 'quiz', q: 'Where are ornaments most fitting when leading a congregation?', options: ['On every note', 'On long notes and line endings, sparingly', 'Only in the introduction, as fast as possible', 'Never'], answer: 1, explain: 'Ornaments decorate; they must not hide the melody. Use them lightly, mainly on long notes and at the ends of lines.' } },
        { say: "Now play Yeshu Mera Charwaha with the drone sounding. The music waits for you. Use the harmonium sound in the Studio later.",
          task: { type: 'song', id: 'yeshu-mera-charwaha', hand: 'R', bars: [1, 4], acc: 'drone' } }
      ],
      practice: [
        'Hold a Sa–Pa drone for one minute while you improvise in Bhupali, then in Yaman.',
        'In the Studio, choose the Harmonium sound and Drone accompaniment for an Indian song and learn the right hand.',
        'Practise one kan swar and one murki until they are light and quick.',
        'Play a melody in octaves (thumb and fifth finger), slowly and legato.'
      ],
      check: [
        'I can hold a drone and play a melody over it',
        'I can play legato, joining notes smoothly',
        'I can play a kan swar lightly before a long note',
        'I know to keep ornaments sparing when leading singers'
      ],
      devotion: { ref: 'Psalm 46:10 (KJV)', text: 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.', thought: 'The drone never moves. Every note of the melody rises and falls around it and returns to it. God is like that steady Sa in our lives: when everything around us changes, we can be still and know that he is God.' }
    },

    // ───────────────────────────── L9-6 ─────────────────────────────
    {
      id: 'L9-6',
      title: 'Hindi: Yeshu Mera Charwaha',
      minutes: 20,
      goals: [
        'Learn a Hindi worship song in Raag Yaman, hands separately and together',
        'Play it with a drone and with Keherwa',
        'Know something of Hindi Christian song'
      ],
      read: `<h3>The song</h3>
<p><b>Yeshu Mera Charwaha</b> (“Jesus is my shepherd”) was written for this course in Raag Yaman, the raga of tivra Ma. Its middle line is Psalm 23:1 in Hindi: <i>Yahowa mera charwaha hai, mujhe kuchh ghati na hogi</i> — “The LORD is my shepherd; I shall not want.” The refrain repeats the name of Jesus, because the Good Shepherd of John 10 is the LORD of Psalm 23.</p>
<p>Sa is C (Safed 1). Watch for F♯, tivra Ma, in the first bar and again in bar 3. The line endings use Yaman’s favourite cadence: Ni below Sa, then Re, then Sa (B, D, C).</p>
<h3>Learning plan</h3>
<ol><li><b>Listen</b> to the song two or three times with the words. Sing along in sargam, then with the words.</li>
<li><b>Right hand</b> in Learn mode, two bars at a time. Let the finger numbers guide you.</li>
<li><b>Add the drone</b>: left hand holds C3 and G3. Or choose Accompaniment: Drone in the Studio.</li>
<li><b>Add Keherwa</b> in the Studio’s Rhythm menu. Two bars of the song make one cycle.</li>
<li><b>Play along</b> at 70%, then full speed.</li></ol>
<h3>Hindi Christian song</h3>
<p>North Indian churches sing both Western hymns translated into Hindi and their own <b>bhajans</b> and <b>geet</b>. “What a Friend We Have in Jesus”, for example, is much loved in Hindi as <i>Yeshu kaisa dost pyara</i>. In the nineteenth century, missionaries and Indian Christians collected Hindi bhajans into hymnbooks, and in many village churches bhajans with harmonium and dholak became the heart of worship. Today, Hindi worship includes everything from simple bhajans to modern worship songs.</p>
<div class="tip">If your church has a Hindi hymnbook with sargam or letter notation, use <b>Add your own song</b> in the Hymns section: type the melody, and the app will finger it, harmonise it and teach it like any other song.</div>
<h3>Chords for this song</h3>
<p>Because Yaman has F♯, avoid the F major chord, which would clash with it. The chords given in the Studio use C, Am, Em, G and D (D contains F♯). If you prefer a simple Indian texture, use the drone instead of chords.</p>
<div class="kid">Sing it like a lullaby to Jesus. Keep your right hand smooth, like a shepherd walking his sheep slowly home.</div>`,
      steps: [
        { say: "Listen to Yeshu Mera Charwaha, Jesus is my shepherd. It is in Raag Yaman, with Sa on C.",
          task: { type: 'listen', id: 'yeshu-mera-charwaha', bars: [1, 4] } },
        { say: "The song begins on Pa and touches tivra Ma. Find tivra Ma, F sharp.",
          kb: { show: ['F#4', 'G4'], labels: 'sargam' },
          task: { type: 'press', notes: ['F#4'] } },
        { say: "Learn the first two bars with your right hand. The music waits for you.",
          task: { type: 'song', id: 'yeshu-mera-charwaha', hand: 'R', bars: [1, 2] } },
        { say: "Now bars three and four. They end with Yaman's cadence: Ni, Re, Sa.",
          task: { type: 'song', id: 'yeshu-mera-charwaha', hand: 'R', bars: [3, 4] } },
        { say: "Which chord should you avoid in a Yaman song?",
          task: { type: 'quiz', q: 'Yaman uses F sharp. Which chord would clash with the melody?', options: ['G major', 'D major', 'F major', 'A minor'], answer: 2, explain: 'F major contains F natural, which fights against Yaman’s F sharp. D major contains F sharp and fits well.' } },
        { say: "Now the middle of the song, bars five to ten, with Psalm twenty three in Hindi.",
          task: { type: 'song', id: 'yeshu-mera-charwaha', hand: 'R', bars: [5, 10] } },
        { say: "Now the whole song with the drone sounding.",
          task: { type: 'song', id: 'yeshu-mera-charwaha', hand: 'R', acc: 'drone' } },
        { say: "Last, set Keherwa in the Studio and play along. Two bars of the song make one cycle.",
          task: { type: 'free', prompt: 'Open the Studio: Yeshu Mera Charwaha → Rhythm: Keherwa, Sound: Harmonium, Accompaniment: Drone. Play along at 70% speed.', seconds: 120 } }
      ],
      practice: [
        'Learn mode: right hand, two bars at a time, until each pair is perfect three times.',
        'Sing the song in sargam, then with the Hindi words, before playing.',
        'Play the whole song with the drone, then with Keherwa.',
        'Play it for your family as a prayer for anyone who needs the Good Shepherd.'
      ],
      check: [
        'I can play the whole melody with the correct fingering',
        'I play tivra Ma (F sharp) every time, never F natural',
        'I can play it with a drone and keep a steady Keherwa pulse',
        'I can explain why F major does not suit this song'
      ],
      devotion: { ref: 'John 10:11 (KJV)', text: 'I am the good shepherd: the good shepherd giveth his life for the sheep.', thought: 'Psalm 23 says, “The LORD is my shepherd.” Jesus says, “I am the good shepherd.” The shepherd of David is the shepherd who gave his life for us. In any language, his sheep hear his voice.' }
    },

    // ───────────────────────────── L9-7 ─────────────────────────────
    {
      id: 'L9-7',
      title: 'Telugu: Yehovaa Naa Kaapari and the keerthana',
      minutes: 20,
      goals: [
        'Learn a Telugu worship song in Raga Mohanam',
        'Understand the keerthana tradition and Purushottam Choudhary',
        'Accompany a pentatonic melody with drone and simple chords'
      ],
      read: `<h3>The song</h3>
<p><b>Yehovaa Naa Kaapari</b> (“The LORD is my shepherd”) was written for this course in Raga Mohanam, the southern name for the five-note raga the north calls Bhupali: Sa Re Ga Pa Dha (C D E G A). Its middle line is Psalm 23:1 in Telugu: <i>Yehovaa naa kaapari, naaku lemi kalugadu</i>. Its refrain sings <i>Yesu naa kaapari</i>, “Jesus is my shepherd”.</p>
<p>Because Mohanam has no Ma and no Ni, the melody never clashes with a Sa–Pa drone, and it can be harmonised with very simple chords: C, Am and G (avoid any chord with F or B in a prominent place, or use them very lightly).</p>
<h3>The keerthana tradition</h3>
<p>Telugu Christians have sung <b>keerthanas</b> (devotional songs in Indian melodies) since the early nineteenth century. Among their first and greatest composers was <b>Purushottam Choudhary</b> (1803–1890), who was baptised in 1833 and composed around one hundred and thirty hymns in the bhakti tradition of devotional song. Early Telugu hymn books printed the raga and tala of each song. Songs such as <i>Thrahimam Kreesthu Nadha</i> and <i>Mangalame Yesunaku</i> are associated with him and are still sung.</p>
<p>The <i>Andhra Kraisthava Keerthanalu</i> hymnbook gathers hundreds of Telugu songs, both keerthanas and translated hymns; “What a Friend We Have in Jesus” appears there as <i>Preethi gala mana Yesu</i> (No. 407).</p>
<div class="tip">Many keerthanas follow a structure of <b>pallavi</b> (refrain), <b>anupallavi</b> (second theme) and <b>charanams</b> (verses), returning to the pallavi after each verse. When you learn one from your church, learn the pallavi first: it comes back again and again.</div>
<h3>South Indian rhythm</h3>
<p>Carnatic music counts rhythm in <b>talams</b>. The most common, <b>Adi talam</b>, has eight beats grouped 4 + 2 + 2, so songs in 4/4 fit it naturally. On a keyboard, you can use Keherwa from the Taal menu as a practice groove; with a mridangam or tabla player, agree on the talam and speed first.</p>
<div class="why">A five-note melody with no semitones is easy to sing for every age and very hard to make sound wrong. That is why pentatonic melodies are loved in so many cultures, and why they are perfect for teaching children.</div>`,
      steps: [
        { say: "Listen to Yehovaa Naa Kaapari, in Raga Mohanam: only Sa, Re, Ga, Pa and Dha.",
          task: { type: 'listen', id: 'yehova-naa-kaapari', bars: [1, 4] } },
        { say: "Play the Mohanam scale up and down first.",
          kb: { labels: 'sargam' },
          task: { type: 'scale', key: 'C', scale: 'bhupali', hand: 'R' } },
        { say: "Learn the first line, bars one to four, with your right hand.",
          task: { type: 'song', id: 'yehova-naa-kaapari', hand: 'R', bars: [1, 4] } },
        { say: "Now bars five to eight, the line from Psalm twenty three.",
          task: { type: 'song', id: 'yehova-naa-kaapari', hand: 'R', bars: [5, 8] } },
        { say: "What is the refrain of a keerthana called?",
          task: { type: 'quiz', q: 'In a keerthana, the refrain that returns after each verse is the…', options: ['Charanam', 'Pallavi', 'Talam', 'Alap'], answer: 1, explain: 'The pallavi is the refrain. The anupallavi is the second theme, and the charanams are the verses.' } },
        { say: "Which chords suit a Mohanam melody best?",
          task: { type: 'quiz', q: 'Mohanam uses C D E G A. Which group of chords fits it most naturally?', options: ['C, Am and G', 'F, Bb and Dm', 'E, B and F sharp', 'Cm, Fm and Bb'], answer: 0, explain: 'C, A minor and G use mainly the notes of Mohanam. Chords with F or B natural in them can be used lightly, but they add notes outside the raga.' } },
        { say: "Play the left hand chords for the first line: C, then G, then C, then A minor.",
          task: { type: 'progression', chords: 'C G C Am', hand: 'L' } },
        { say: "Now play the whole song, right hand, with the drone.",
          task: { type: 'song', id: 'yehova-naa-kaapari', hand: 'R', acc: 'drone' } },
        { say: "Tick each item when you can do it.",
          task: { type: 'check', items: ['I can play the Mohanam scale', 'I can play the whole melody with the right hand', 'I can name the pallavi, anupallavi and charanam'] } }
      ],
      practice: [
        'Right hand in Learn mode, one line at a time, then the whole song.',
        'Play with the drone, then with block chords (Studio: accompaniment level three).',
        'Sing the Telugu words slowly with a Telugu-speaking friend and check your pronunciation.',
        'Find a keerthana in your church’s hymnbook and learn its pallavi.'
      ],
      check: [
        'I can play Yehovaa Naa Kaapari from memory',
        'I know the five notes of Mohanam and which notes it avoids',
        'I can name Purushottam Choudhary and the keerthana form',
        'I can accompany a pentatonic melody with a drone or with C, Am and G'
      ],
      devotion: { ref: 'Acts 2:11 (KJV)', text: 'Cretes and Arabians, we do hear them speak in our tongues the wonderful works of God.', thought: 'At Pentecost every listener heard God’s wonderful works in their own language. When Purushottam Choudhary wrote keerthanas, Telugu Christians heard the gospel in the music of their own hearts. Thank God that he speaks to every people in their own tongue.' }
    },

    // ───────────────────────────── L9-8 ─────────────────────────────
    {
      id: 'L9-8',
      title: 'Kannada and Punjabi: Dadra sway and the chaal groove',
      minutes: 22,
      goals: [
        'Learn a Kannada song in six-eight with a Dadra feel',
        'Learn a Punjabi song in Raag Kafi with a bouncing chaal feel',
        'Know the history of the Punjabi Zabur and of early Kannada hymnody'
      ],
      read: `<h3>Kannada: Yehovanu Nanna Kurubanu</h3>
<p>This song was written for this course on Psalm 23 (“The LORD is my shepherd; I lack nothing”) in Shankarabharanam, the southern name for the major scale. It sways in <b>6/8</b>: long–short, long–short, which matches the six beats of <b>Dadra</b> (dha dhin na | dha tin na). Because the scale is the major scale, ordinary chords fit naturally, and the Studio plays it with a flowing broken-chord accompaniment. The words are the app’s own and should be checked by a Kannada speaker before use in church.</p>
<p>Kannada Christian hymnody grew in the nineteenth century around the Basel Mission in Mangalore and other missions. Hermann Mögling (1811–1881) is credited with early Kannada hymns, and the mission published a Kannada hymn book in 1841. Ferdinand Kittel, the great Kannada scholar and dictionary-maker, published <i>Kathamale</i> (1862), the life of Christ in Kannada verse in Indian metres. Many later Kannada hymnbooks followed.</p>
<h3>Punjabi: Yisu Mera Ayali</h3>
<p><b>Yisu Mera Ayali</b> (“Jesus is my shepherd”) was written for this course in <b>Raag Kafi</b>, with komal Ga and komal Ni (E♭ and B♭ when Sa is C). It moves in <b>12/8</b>: four beats, each divided into three, the bouncing feel of the dhol’s <b>chaal</b> groove. Its words are the app’s own, after Psalm 23:1.</p>
<p>Punjabi Christians have a remarkable musical treasure: the <b>Punjabi Zabur</b>. Imam-ud-Din Shahbaz (1845–1921), a pastor in Sialkot, translated all 150 Psalms into Punjabi verse, and they were published in 1908 set to Punjabi melodies (<i>desi raag</i>). The tunes use ragas such as Kafi, Pahari and Bhairavi, the modes of Punjabi folk and devotional music. A century later the Zabur is still sung across Pakistan, India and the Punjabi churches of the world. It is a beautiful example of Scripture sung in the heart-music of a people.</p>
<div class="tip">For Kafi, good chords are C minor, F, G minor, B♭ and E♭. Avoid E natural and B natural in your chords: they are not in the raga.</div>
<h3>Feeling three inside each beat</h3>
<p>Both songs divide the beat into three. Count “ONE-and-a, TWO-and-a” and let the long notes take two of the three, the short notes one: long–short, long–short. Do not straighten the rhythm into even notes; the lilt is the life of the music.</p>
<div class="kid">Sway from side to side while you play the Kannada song, and bounce your shoulders for the Punjabi one. Your body will teach your fingers the rhythm.</div>`,
      steps: [
        { say: "Listen to the Kannada song, Yehovanu Nanna Kurubanu. Feel the sway: long, short, long, short.",
          task: { type: 'listen', id: 'yehovanu-nanna-kurubanu', bars: [1, 4] } },
        { say: "Clap the six-eight rhythm of the first two bars: long short, long short, then two long beats.",
          task: { type: 'rhythm', pattern: 'q e q e | q. q.', bpm: 60, time: '6/8' } },
        { say: "Learn the first four bars with your right hand.",
          task: { type: 'song', id: 'yehovanu-nanna-kurubanu', hand: 'R', bars: [1, 4] } },
        { say: "Now the rest of the song.",
          task: { type: 'song', id: 'yehovanu-nanna-kurubanu', hand: 'R', bars: [5, 16] } },
        { say: "Which taal matches six-eight?",
          task: { type: 'quiz', q: 'A song in six-eight sways in two groups of three. Which taal matches it?', options: ['Keherwa', 'Dadra', 'Teentaal', 'Rupak'], answer: 1, explain: 'Dadra has six beats in two groups of three: dha dhin na, dha tin na.' } },
        { say: "Now Punjabi. Raag Kafi has komal Ga and komal Ni. Play the Kafi scale.",
          kb: { labels: 'sargam' },
          task: { type: 'scale', key: 'C', scale: 'kafi', hand: 'R' } },
        { say: "Listen to Yisu Mera Ayali, with its bouncing chaal feel.",
          task: { type: 'listen', id: 'yahowah-mera-ayali', bars: [1, 2] } },
        { say: "Learn the first two bars with your right hand.",
          task: { type: 'song', id: 'yahowah-mera-ayali', hand: 'R', bars: [1, 2] } },
        { say: "Who gave the Punjabi churches the Zabur?",
          task: { type: 'quiz', q: 'The Punjabi Zabur, published in 1908, is…', options: ['A Punjabi hymnbook of Western tunes', 'The Psalms in Punjabi verse, set to Punjabi melodies', 'A collection of Christmas carols', 'A book of tabla rhythms'], answer: 1, explain: 'Imam-ud-Din Shahbaz translated all 150 Psalms into Punjabi verse, set to Punjabi melodies in ragas such as Kafi, Pahari and Bhairavi.' } },
        { say: "Play the Kafi chords with your left hand: C minor, F, C minor, B flat.",
          task: { type: 'progression', chords: 'Cm F Cm Bb', hand: 'L' } },
        { say: "Finish with the whole Punjabi song, right hand, with the drone.",
          task: { type: 'song', id: 'yahowah-mera-ayali', hand: 'R', acc: 'drone' } }
      ],
      practice: [
        'Kannada song: right hand in Learn mode, then Play along with accompaniment level four.',
        'Punjabi song: Studio → Rhythm: Chaal, Accompaniment: Drone. Play along at 70%.',
        'Clap long–short patterns in six-eight and twelve-eight for one minute a day.',
        'Read Psalm 23 aloud in every language you know, and thank God for each.'
      ],
      check: [
        'I can play both melodies with the correct rhythm, not straightened',
        'I can play the Kafi scale and know its komal notes',
        'I can name Imam-ud-Din Shahbaz and the Punjabi Zabur',
        'I know which chords suit Kafi and which notes to avoid'
      ],
      devotion: { ref: 'Isaiah 40:11 (KJV)', text: 'He shall feed his flock like a shepherd: he shall gather the lambs with his arm, and carry them in his bosom, and shall gently lead those that are with young.', thought: 'Four languages in this level have sung one psalm: the LORD is my shepherd. He gathers his lambs from every land and carries them close. Whatever your language, you are carried in his arms.' }
    },

    // ───────────────────────────── L9-9 ─────────────────────────────
    {
      id: 'L9-9',
      title: 'Harmonising Indian melodies, and adding your own songs',
      minutes: 22,
      goals: [
        'Choose chords that respect a raga',
        'Decide when to use a drone, chords, or both',
        'Enter a song from your hymnbook in sargam and learn it in the app'
      ],
      read: `<h3>Drone or chords?</h3>
<p>Traditional Indian music is <b>melodic</b>: one melody over a drone, with rhythm. Western hymns are <b>harmonic</b>: melody with chords. Indian churches use both, and a good keyboard player can choose wisely:</p>
<ul><li><b>Drone only</b> for bhajans and keerthanas in ragas with many komal or tivra notes (Bhairavi, Yaman, Kafi), for meditative songs, and whenever a tabla leads.</li>
<li><b>Simple chords</b> for melodies in Bilawal (major) or Bhupali/Mohanam, for translated Western hymns, and for joyful congregational songs.</li>
<li><b>Both</b>: a drone in the bass with light chords above, changing only where the melody clearly asks for it.</li></ul>
<h3>Chords that fit the raga</h3>
<p>The golden rule: <b>use chords built from the raga’s own notes.</b> With Sa on C:</p>
<table><tr><th>Raga</th><th>Good chords</th><th>Avoid</th></tr>
<tr><td>Bilawal (major)</td><td>C, F, G, Am, Dm, Em</td><td>chords with sharps or flats</td></tr>
<tr><td>Bhupali / Mohanam</td><td>C, Am, G (light), Em</td><td>F and B prominently</td></tr>
<tr><td>Yaman</td><td>C, D, G, Em, Am, Bm</td><td>F major (clashes with F♯)</td></tr>
<tr><td>Khamaj</td><td>C, F, Gm, Dm, B♭</td><td>G major with B natural when the melody uses B♭</td></tr>
<tr><td>Kafi</td><td>Cm, F, Gm, B♭, E♭</td><td>E and B natural</td></tr>
<tr><td>Bhairavi</td><td>Cm, Fm, D♭, B♭m</td><td>most major chords on white keys</td></tr></table>
<p>Change chords slowly — once or twice a bar at most. Indian melodies move with many small ornaments, and fast chord changes fight against them. When in doubt, hold the tonic chord or the drone and let the melody sing.</p>
<div class="warn">A common mistake is to harmonise an Indian melody with the standard I, IV and V chords of the major key, even when the raga has komal or tivra notes. The result sounds wrong to anyone who knows the song. Listen first; let the raga choose your chords.</div>
<h3>Parallel thirds and sixths</h3>
<p>A lovely way to add harmony to an Indian melody without chords is to play a second line a third or a sixth below the melody, keeping to the raga’s notes. Many film and devotional arrangements do this with strings or a second voice.</p>
<h3>Adding a song from your hymnbook</h3>
<p>Many Indian hymnbooks and song notebooks give the melody in sargam. The app can read it. Open <b>Hymns → Add your own song</b>, choose Sargam, choose your Sa, and type the melody one beat per word: <code>S R G - | m G R S</code>. Komal notes are lower case (r g d n), tivra Ma is capital M, a comma after a note makes it lower (P, = low Pa) and an apostrophe makes it higher (S′). Add the chords if you know them. The app fingers the melody, adds accompaniment, and teaches it in Learn mode, just like the songs in this course.</p>
<div class="parent">Church music teachers: you can enter your church’s favourite songs this way for your students. Ask a native speaker to check the words, and keep the melody exactly as your congregation sings it.</div>`,
      steps: [
        { say: "Let the raga choose the chords. Which chord clashes with Yaman?",
          task: { type: 'quiz', q: 'Which chord should you avoid under a melody in Raag Yaman (Sa = C)?', options: ['D major', 'F major', 'E minor', 'G major'], answer: 1, explain: 'F major contains F natural, which clashes with Yaman’s tivra Ma, F sharp.' } },
        { say: "And for Kafi?",
          task: { type: 'quiz', q: 'With Sa on C, which chords suit Raag Kafi?', options: ['C, F and G', 'C minor, F and B flat', 'C, E and A', 'D, G and A'], answer: 1, explain: 'Kafi uses E flat and B flat. C minor, F and B flat are built from its own notes.' } },
        { say: "Play chords for a Bilawal melody: C, F, G, C, in the right hand, moving as little as you can.",
          task: { type: 'progression', chords: 'C F G C', hand: 'R' } },
        { say: "Now Yaman chords: C, D, G, C. The D chord contains F sharp, tivra Ma.",
          task: { type: 'progression', chords: 'C D G C', hand: 'R' } },
        { say: "Listen to a Bhupali melody with a line a third below it. Harmony without chords.",
          task: { type: 'listen', notes: '[C4E4]q [D4G4]q [E4A4]h | [D4G4]q [C4E4]q [A3D4]h' } },
        { say: "When is a drone the best choice?",
          task: { type: 'quiz', q: 'Which song is best accompanied by a drone only?', options: ['A translated Western hymn in a major key', 'A meditative bhajan in Raag Bhairavi', 'A four-part chorale', 'A march'], answer: 1, explain: 'Bhairavi has four komal notes. A drone supports it perfectly, while ordinary major chords would clash.' } },
        { say: "Now add a song of your own. Open Add your own song from the Hymns page and type a melody in sargam. Try this one: S R G - , G m G R , S.",
          task: { type: 'free', prompt: 'Hymns → Add your own song. Choose Sargam, Sa = C, and type: S R G - | G m G R | S - - -. Press “Hear it”, then save it and learn it in Learn mode.', seconds: 180 } },
        { say: "Tick each item when you can do it.",
          task: { type: 'check', items: ['I can choose chords that fit a raga', 'I know when to use a drone instead of chords', 'I can enter a song in sargam and learn it in the app'] } }
      ],
      practice: [
        'Take each Indian song in this level and accompany it three ways: drone, chords, and drone with light chords. Decide which suits it best.',
        'Write the chord table above into your notebook and learn it.',
        'Enter one song from your church’s hymnbook in sargam and learn it this week.',
        'Play a melody with a second line a third below, keeping to the raga’s notes.'
      ],
      check: [
        'I can harmonise a Bilawal or Bhupali melody with fitting chords',
        'I never use chords that clash with a raga’s komal or tivra notes',
        'I can enter a sargam melody into the app correctly',
        'I can lead an Indian worship song with drone, melody and rhythm'
      ],
      devotion: { ref: 'Ephesians 5:19 (KJV)', text: 'Speaking to yourselves in psalms and hymns and spiritual songs, singing and making melody in your heart to the Lord;', thought: 'Psalms, hymns and spiritual songs: the church has always sung in many forms. Bhajan and chorale, keerthana and zabur all belong to Christ. The melody that matters most is the one in your heart, made to the Lord.' }
    }
  ]
});
