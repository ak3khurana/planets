/* Skillful Hands — Sacred classics for the church pianist. All texts and tunes public domain. */
/* Easy-to-intermediate arrangements of public-domain sacred and church music, with both hands written out,
   plus two original technique études. Bach chorales: melody and bass line as Bach wrote them. */
(function () {
  const S = (window.SH = window.SH || { levels: [], songs: [] }).songs;

  S.push({
    id: 'canon-in-d',
    title: 'Canon in D',
    lang: 'en',
    category: 'classic',
    level: 8,
    key: 'D',
    time: '4/4',
    tempo: 56,
    tune: 'Canon and Gigue in D for three violins and continuo',
    credits: 'Music: Johann Pachelbel (1653–1706), Canon in D. Arranged for Skillful Hands.',
    origin: 'traditional',
    defaultAcc: 0,
    notes: 'The left hand plays Pachelbel\'s ground bass — the same eight notes, D–A–B–F♯–G–D–G–A — all the way through: memorise it first, then keep it even and a little softer than the melody. The right hand follows the first violin through three variations (long notes, a falling line, then flowing eighths); practise each two-bar group alone before linking them, and play the dotted D–C♯ in bar 10 as a gentle \'long–short\'. Use legato pedalling on every bass note: play the new note first, then lift and press the pedal again immediately, so each harmony rings and joins the next without blurring.',
    story: 'Johann Pachelbel (1653–1706) was a Lutheran church organist, mostly in Nuremberg, and taught Johann Christoph Bach, the eldest brother of J. S. Bach. Nobody knows when or why he wrote the Canon (the oldest surviving copy dates from about 1840); one scholar has suggested, without proof, that it was written for Johann Christoph Bach\'s wedding in 1694, which Pachelbel attended. Almost forgotten for two centuries, it became world-famous after a 1968 recording by Jean-François Paillard\'s chamber orchestra, and today it is one of the best-loved pieces for wedding processions and is often played at funerals.',
    scripture: { ref: 'Ecclesiastes 4:12 (KJV)', text: 'And if one prevail against him, two shall withstand him; and a threefold cord is not quickly broken.' },
    rh: 'Rw | Rw | F#5q E5q D5q C#5q | B4q A4q B4q C#5q | D5q C#5q B4q A4q | G4q F#4q G4q E4q | D4e F#4e A4e G4e F#4e D4e F#4e E4e | D4e B3e D4e A4e G4e B4e A4e G4e | F#4e D4e E4e C#5e D5e F#5e A5e A4e | B4e G4e A4e F#4e D4e D5e D5e. C#5s | [F#4A4D5]w',
    lh: 'D3q A2q B2q F#2q | G2q D2q G2q A2q | D3q A2q B2q F#2q | G2q D2q G2q A2q | D3q A2q B2q F#2q | G2q D2q G2q A2q | D3q A2q B2q F#2q | G2q D2q G2q A2q | D3q A2q B2q F#2q | G2q D2q G2q A2q | [D2D3]w',
    chords: 'D:1 A:1 Bm:1 F#m:1 | G:1 D:1 G:1 A:1 | D:1 A:1 Bm:1 F#m:1 | G:1 D:1 G:1 A:1 | D:1 A:1 Bm:1 F#m:1 | G:1 D:1 G:1 A:1 | D:1 A:1 Bm:1 F#m:1 | G:1 D:1 G:1 A:1 | D:1 A:1 Bm:1 F#m:1 | G:1 D:1 G:1 A:1 | D'
  });

  S.push({
    id: 'prelude-in-c',
    title: 'Prelude in C (Bach)',
    lang: 'en',
    category: 'classic',
    level: 9,
    key: 'C',
    time: '4/4',
    tempo: 60,
    tune: 'Prelude in C major, BWV 846',
    credits: 'Music: J. S. Bach, 1722 (The Well-Tempered Clavier, Book I: Prelude in C, BWV 846), bars 1–19 with a closing chord. Arranged for Skillful Hands.',
    origin: 'traditional',
    defaultAcc: 0,
    notes: 'Each half bar is one chord broken into the same pattern: the left hand plays the bass, then the tenor note (both on the lower staff), and the right hand plays the three upper notes twice. Bach ties both left-hand notes through the half bar, so keep those fingers down while the right hand ripples — or change the pedal every half bar, exactly as the bass note sounds. First practise every half bar as a single blocked chord (all five notes together) to learn the shapes and fingerings; then play as written, letting the tense harmonies (bars 12, 14, 18) swell a little and their resolutions relax.',
    story: 'Bach completed Book I of The Well-Tempered Clavier in 1722, \'for the profit and use of musical youth desirous of learning\', and this prelude opens it; an earlier, shorter version appears in the keyboard book he began in 1720 for his son Wilhelm Friedemann. In 1853 Charles Gounod published a melody he had improvised over it, and his 1859 version with the Latin words became the famous \'Ave Maria\'. Alone or as Gounod\'s accompaniment, it is a quiet favourite for preludes, communion, weddings and funerals.',
    scripture: { ref: 'Psalm 46:10 (KJV)', text: 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.' },
    rh: 'Rs E4s@L G4s C5s E5s G4s C5s E5s Rs E4s@L G4s C5s E5s G4s C5s E5s | Rs D4s@L A4s D5s F5s A4s D5s F5s Rs D4s@L A4s D5s F5s A4s D5s F5s | Rs D4s@L G4s D5s F5s G4s D5s F5s Rs D4s@L G4s D5s F5s G4s D5s F5s | Rs E4s@L G4s C5s E5s G4s C5s E5s Rs E4s@L G4s C5s E5s G4s C5s E5s | Rs E4s@L A4s E5s A5s A4s E5s A5s Rs E4s@L A4s E5s A5s A4s E5s A5s | Rs D4s@L F#4s A4s D5s F#4s A4s D5s Rs D4s@L F#4s A4s D5s F#4s A4s D5s | Rs D4s@L G4s D5s G5s G4s D5s G5s Rs D4s@L G4s D5s G5s G4s D5s G5s | Rs C4s@L E4s G4s C5s E4s G4s C5s Rs C4s@L E4s G4s C5s E4s G4s C5s | Rs C4s@L E4s G4s C5s E4s G4s C5s Rs C4s@L E4s G4s C5s E4s G4s C5s | Rs A3s@L D4s F#4s C5s D4s F#4s C5s Rs A3s@L D4s F#4s C5s D4s F#4s C5s | Rs B3s@L D4s G4s B4s D4s G4s B4s Rs B3s@L D4s G4s B4s D4s G4s B4s | Rs Bb3s@L E4s G4s C#5s E4s G4s C#5s Rs Bb3s@L E4s G4s C#5s E4s G4s C#5s | Rs A3s@L D4s A4s D5s D4s A4s D5s Rs A3s@L D4s A4s D5s D4s A4s D5s | Rs Ab3s@L D4s F4s B4s D4s F4s B4s Rs Ab3s@L D4s F4s B4s D4s F4s B4s | Rs G3s@L C4s G4s C5s C4s G4s C5s Rs G3s@L C4s G4s C5s C4s G4s C5s | Rs F3s@L A3s C4s F4s A3s C4s F4s Rs F3s@L A3s C4s F4s A3s C4s F4s | Rs F3s@L A3s C4s F4s A3s C4s F4s Rs F3s@L A3s C4s F4s A3s C4s F4s | Rs D3s@L G3s B3s F4s G3s B3s F4s Rs D3s@L G3s B3s F4s G3s B3s F4s | Rs E3s@L G3s C4s E4s G3s C4s E4s Rs E3s@L G3s C4s E4s G3s C4s E4s | [E4G4C5]w',
    lh: 'C4h C4h | C4h C4h | B3h B3h | C4h C4h | C4h C4h | C4h C4h | B3h B3h | B3h B3h | A3h A3h | D3h D3h | G3h G3h | G3h G3h | F3h F3h | F3h F3h | E3h E3h | E3h E3h | D3h D3h | G2h G2h | C3h C3h | [C2C3]w',
    chords: 'C | Dm7/C | G7/B | C | Am/C | D7/C | G/B | Cmaj7/B | Am7 | D7 | G | C#dim7/G | Dm/F | Bdim7/F | C/E | Fmaj7/E | Dm7 | G7 | C | C'
  });

  S.push({
    id: 'minuet-in-g',
    title: 'Minuet in G',
    lang: 'en',
    category: 'classic',
    level: 7,
    key: 'G',
    time: '3/4',
    tempo: 104,
    tune: 'Minuet in G major, BWV Anh. 114',
    credits: 'Music: Christian Petzold (formerly attributed to J. S. Bach), Notebook for Anna Magdalena Bach, 1725 (BWV Anh. 114); left hand after the original, simplified in places in the second half. Arranged for Skillful Hands.',
    origin: 'traditional',
    defaultAcc: 0,
    notes: 'A minuet is a dance felt in one: a firm first beat, then two light ones. Play the quarter notes slightly detached and the eighth notes smoothly legato, without pedal, so the two hands sound like two clear, independent voices. The second half opens high and travels to D major (watch for every C♯) before turning home to G in bar 25; shape each two-bar phrase like a sentence, rising to its middle and relaxing at its end.',
    story: 'This minuet was copied into the second Notebook for Anna Magdalena Bach (begun 1725), a music book used by the Bach family at home, and for two centuries it was thought to be by Bach himself. In the 1970s scholars identified it as the work of Christian Petzold (1677–1733), organist in Dresden. Gracious and bright, it makes a fine prelude or postlude and a favourite for church recitals and weddings.',
    scripture: { ref: 'Psalm 149:3 (KJV)', text: 'Let them praise his name in the dance: let them sing praises unto him with the timbrel and harp.' },
    rh: 'D5q G4e A4e B4e C5e | D5q G4q G4q | E5q C5e D5e E5e F#5e | G5q G4q G4q | C5q D5e C5e B4e A4e | B4q C5e B4e A4e G4e | F#4q G4e A4e B4e G4e | A4h. | D5q G4e A4e B4e C5e | D5q G4q G4q | E5q C5e D5e E5e F#5e | G5q G4q G4q | C5q D5e C5e B4e A4e | B4q C5e B4e A4e G4e | A4q B4e A4e G4e F#4e | G4h. | B5q G5e A5e B5e G5e | A5q D5e E5e F#5e D5e | G5q E5e F#5e G5e D5e | C#5q B4e C#5e A4q | A4e B4e C#5e D5e E5e F#5e | G5q F#5q E5q | F#5q A4q C#5q | D5h. | D5q G4e F#4e G4q | E5q G4e F#4e G4q | D5q C5q B4q | A4e G4e F#4e G4e A4q | D4e E4e F#4e G4e A4e B4e | C5q B4q A4q | B4e D5e G4q F#4q | G4h.',
    lh: '[G3B3D4]h A3q | B3h. | C4h. | B3h. | A3h. | G3h. | D4q B3q G3q | D4q D3e C4e B3e A3e | B3h A3q | G3q B3q G3q | C4h. | B3q C4e B3e A3e G3e | A3h F#3q | G3h B3q | C4q D4q D3q | G3q D3q G2q | G3h. | F#3h. | E3h. | A3h A2q | A3h. | B3q D4q C#4q | D4q F#3q A3q | D4q D3q C4q | B3h. | C4h. | B3q A3q G3q | D4h F#3q | G3h. | E3q G3q F#3q | G3q D3h | G2h.',
    chords: 'G | G/B | C | G/B | Am | G | D:1 G:2 | D | G | G | C | G | Am:2 D/F#:1 | G | Am/C:1 D:2 | G | G | D/F# | Em | A | A | G/B:1 D:1 A/C#:1 | D:2 A:1 | D:2 D7/C:1 | G/B | C | G/B:1 Am:1 G:1 | D:2 D/F#:1 | G | C/E:1 G:1 D/F#:1 | G:1 G/D:1 D:1 | G'
  });

  S.push({
    id: 'ode-to-joy-piano',
    title: 'Ode to Joy (Both Hands)',
    lang: 'en',
    category: 'classic',
    level: 6,
    key: 'D',
    time: '4/4',
    tempo: 96,
    tune: 'HYMN TO JOY (from Beethoven, Symphony No. 9)',
    credits: 'Music: Ludwig van Beethoven, 1824 (Symphony No. 9, finale), melody in its hymn form. Arranged for Skillful Hands.',
    origin: 'traditional',
    defaultAcc: 0,
    notes: 'The left hand uses only two-note shapes: D–A and C♯–A for almost the whole piece, so the thumb stays on A while the fifth finger steps between D and C♯ — then one short walk down (B–G♯–A) in bar 12. Let the melody sing above it: a little more weight in the right hand, a lighter left hand. In bar 12 keep finger 2 on E and stretch the thumb down to the low A, then let the hand spring back to its D position (finger 3 on F♯) for the last line. In bars 4, 8 and 16 hold the first note through beat 2 and play the short note on the \'and\' — a dotted rhythm, never two equal notes.',
    story: 'Beethoven completed his Ninth Symphony in 1824, setting Friedrich Schiller\'s poem \'An die Freude\' (To Joy) in the finale for soloists, choir and orchestra; by then he was almost completely deaf. Hymnals took up the melody as the tune HYMN TO JOY, and Henry van Dyke\'s \'Joyful, Joyful, We Adore Thee\' (1907) made it a beloved hymn of praise. This is the even hymn form of the melody (Beethoven himself brings in the last line a beat early); it suits festive preludes and postludes, Easter, and wedding recessionals.',
    scripture: { ref: 'Psalm 98:4 (KJV)', text: 'Make a joyful noise unto the LORD, all the earth: make a loud noise, and rejoice, and sing praise.' },
    rh: 'F#4q/3 F#4q G4q A4q | A4q G4q F#4q E4q | D4q D4q E4q F#4q | F#4q. E4e E4h | F#4q F#4q G4q A4q | A4q G4q F#4q E4q | D4q D4q E4q F#4q | E4q. D4e D4h | E4q E4q F#4q D4q | E4q F#4e G4e F#4q D4q | E4q F#4e G4e F#4q E4q | D4q/1 E4q/2 A3h/1 | F#4q/3 F#4q G4q A4q | A4q G4q F#4q E4q | D4q D4q E4q F#4q | E4q. D4e D4h',
    lh: '[D3A3]w | [C#3A3]h [D3A3]h | [D3A3]w | [D3A3]q [C#3A3]h. | [D3A3]w | [C#3A3]h [D3A3]h | [D3A3]w | [C#3A3]q [D3A3]h. | [C#3A3]h [D3A3]h | [C#3A3]h [D3A3]h | [C#3A3]h [D3A3]q [C#3A3]q | [B2F#3]q [G#2D3]q [A2C#3]h | [D3A3]w | [C#3A3]h [D3A3]h | [D3A3]w | [C#3A3]q [D3A3]h.',
    chords: 'D | A7/C#:2 D:2 | D | D:1 A/C#:3 | D | A7/C#:2 D:2 | D | A/C#:1 D:3 | A/C#:2 D:2 | A7/C#:2 D:2 | A7/C#:2 D:1 A/C#:1 | Bm:1 E7/G#:1 A:2 | D | A7/C#:2 D:2 | D | A/C#:1 D:3'
  });

  S.push({
    id: 'sleepers-wake-bach',
    title: 'Sleepers, Wake! (Bach Chorale)',
    lang: 'en',
    category: 'classic',
    season: 'advent',
    level: 10,
    key: 'Eb',
    time: '4/4',
    tempo: 66,
    tune: 'WACHET AUF (Philipp Nicolai, 1599)',
    credits: 'Words: Philipp Nicolai, 1599; English by Catherine Winkworth (1858, revised 1863), stanzas 1 and 3. Music: Philipp Nicolai, 1599; harmony and bass line: J. S. Bach, Cantata 140, 1731 (BWV 140/7). Arranged for Skillful Hands.',
    origin: 'traditional',
    defaultAcc: 0,
    notes: 'The left hand is Bach\'s own bass line from Cantata 140: practise it alone until its walking eighths flow, playing them lightly and a little detached, like a cello, while the right hand sings the melody legato above. Every line ends with a fermata: hold the note, release both hands together, breathe, and begin the next line together, as a choir would. Bars 9–16 repeat the opening with new words; use little or no pedal, because the clarity of the moving bass is the beauty of this setting.',
    story: 'Philipp Nicolai wrote this hymn in 1598, while plague ravaged Unna, where he was a pastor, and published it in 1599; it retells Jesus\' parable of the ten virgins waiting at midnight for the bridegroom (Matthew 25). The three German stanzas begin with W, Z and G — the initials of \'Graf zu Waldeck\' in reverse, in memory of his former pupil, the young Count of Waldeck, who had died of the plague at fourteen. Bach closed his Cantata 140 (1731) with this harmonisation, and the hymn is sung in Advent and at the end of the church year.',
    scripture: { ref: 'Matthew 25:6 (KJV)', text: 'And at midnight there was a cry made, Behold, the bridegroom cometh; go ye out to meet him.' },
    rh: 'Eb4q G4q Bb4q. Bb4e | Bb4q Bb4q C5h | Bb4h Rq Bb4q | Eb5q Bb4q Eb5e F5e G5q | F5q Eb5q D5q C5q | Bb4h Rq Bb4q | Eb5q Bb4q C5q G4q | Ab4e G4e F4q Eb4h | Eb4q G4q Bb4q. Bb4e | Bb4q Bb4q C5h | Bb4h Rq Bb4q | Eb5q Bb4q Eb5e F5e G5q | F5q Eb5q D5q C5q | Bb4h Rq Bb4q | Eb5q Bb4q C5q G4q | Ab4e G4e F4q Eb4q Bb4q | Bb4q. Ab4e G4q F4q | Eb4h Rq Bb4q | Bb4q. Ab4e G4q F4q | Eb4h Rq F4q | G4q Ab4q G4q Bb4q | C5q D5q Eb5q Eb5e F5e | G5q F5q Eb5q Bb4q | Eb5q Bb4q C5q G4q | Ab4e G4e F4q Eb4h',
    lh: 'Eb3h~ Eb3e G3e Bb3e Ab3e | G3e F3e Eb3e D3e Eb3e C3e F3q | Bb2h Rq Bb3e Ab3e | G3e Ab3e G3e F3e Eb3q Eb4q | D4e C4e Bb3e A3e Bb3q F3q | Bb2h Rq Eb3e Db3e | C3e D3e Eb3q Ab2e Bb2e C3q | F2q Bb2q Eb2h | Eb3h~ Eb3e G3e Bb3e Ab3e | G3e F3e Eb3e D3e Eb3e C3e F3q | Bb2h Rq Bb3e Ab3e | G3e Ab3e G3e F3e Eb3q Eb4q | D4e C4e Bb3e A3e Bb3q F3q | Bb2h Rq Eb3e Db3e | C3e D3e Eb3q Ab2e Bb2e C3q | F2q Bb2q Eb2q D3q | Eb3q F3q G3e Ab3e Bb3e Bb2e | C3h Rq G3q | D3e C3e Bb2q Eb3e C3e Ab2e Bb2e | Eb3h Rq Bb3e Ab3e | G3q F3q Eb3q Eb4q | A3q B3q C4q C4q | G3e Ab3e Bb3q C3q Eb3e F3e | G3e F3e G3e Eb3e Ab2e Bb2e C3q | F2q Bb2q Eb2h',
    chords: 'Eb:3 Bb7:1 | Eb/G:1 Bb/D:1 Cm7:1 F:1 | Bb | Eb | Bb/D:1 F7/A:1 Bb:1 F:1 | Bb:3 Eb7:1 | Ab/C:1 Eb:1 Ab:1 Cm:1 | Fm7:1 Bb7:1 Eb:2 | Eb:3 Bb7:1 | Eb/G:1 Bb/D:1 Cm7:1 F:1 | Bb | Eb | Bb/D:1 F7/A:1 Bb:1 F:1 | Bb:3 Eb7:1 | Ab/C:1 Eb:1 Ab:1 Cm:1 | Fm7:1 Bb7:1 Eb:1 Bb/D:1 | Eb:1 Bb7/F:1 Eb/G:1 Bb:1 | Cm:3 Gm:1 | Bb/D:1 Bb7:1 Eb:0.5 Cm:0.5 Fm7/Ab:0.5 Bb:0.5 | Eb:3 Bb7:1 | Eb/G:1 Fm7:0.5 Bb7/F:0.5 Eb:2 | F7/A:1 G/B:1 Cm:2 | Eb/G:1 Bb:1 Cm:1 Eb:1 | Eb/G:2 Ab:1 Cm:1 | Fm7:1 Bb7:1 Eb:2',
    fermatas: [8, 20, 30, 40, 52, 62, 68, 76, 82, 86, 90, 98],
    verses: [
      'Wake, a-wake, for night is fly-ing, The watch-men on _ the heights are cry-_-ing; A-wake, Je-ru-sa-lem, _ a-rise! Mid-night hears the wel-come voic-es, And at the thrill-_-ing cry re-joic-_-es: Come forth, ye vir-gins, night _ is past! The Bride-groom comes, a-wake; Your lamps with glad-ness take; Al-le-lu-ia! With bri-dal care Your-_-selves pre-pare To meet the Bride-groom, who _ is near.',
      'Now let all the heav\'ns a-dore Thee, And men and an-_-gels sing be-fore _ Thee, With harp and cym-bal\'s clear-_-est tone; Of one pearl each shin-ing por-tal, Where we are with _ the choir im-mor-_-tal Of an-gels round Thy daz-_-zling throne; Nor eye hath seen, nor ear Hath yet at-tained to hear What there is ours, But we re-joice, And _ sing to Thee Our hymn of joy e-ter-_-nal-ly.'
    ]
  });

  S.push({
    id: 'ah-holy-jesus-bach',
    title: 'Ah, Holy Jesus (Bach Chorale)',
    lang: 'en',
    category: 'classic',
    season: 'lent',
    level: 9,
    key: 'Bm',
    time: '4/4',
    tempo: 60,
    tune: 'HERZLIEBSTER JESU (Johann Crüger, 1640)',
    credits: 'Words: Johann Heermann, 1630; English by Robert Bridges, 1899. Music: Johann Crüger, 1640; harmony and bass line: J. S. Bach, St Matthew Passion, 1727 (BWV 244/3). Arranged for Skillful Hands.',
    origin: 'traditional',
    defaultAcc: 0,
    notes: 'Keep the melody perfectly connected without leaning on the pedal — this is where finger substitution helps. In bar 6, play the half note E with finger 3, then, while still holding the key, silently slide finger 5 onto it in place of 3: now 4–3–2–1 are free for the falling line D–D–C♯–B–A, and finger 2 crosses over the thumb to F♯. Let Bach\'s moving eighths in the left hand lean gently into the long melody notes. On the last chord D becomes D♯ — a \'Picardy third\' that ends this minor-key Passion hymn on a major chord; let it ring softly.',
    story: 'Johann Heermann wrote \'Herzliebster Jesu\' in 1630, during the Thirty Years\' War, drawing on a medieval Latin meditation, and Johann Crüger gave it this melody in 1640. Bach used the hymn three times in his St Matthew Passion; this first setting comes right after Jesus foretells that he will be crucified. Robert Bridges\' English version (1899) made it a favourite for Lent, Holy Week and Good Friday.',
    scripture: { ref: 'Isaiah 53:5 (KJV)', text: 'But he was wounded for our transgressions, he was bruised for our iniquities: the chastisement of our peace was upon him; and with his stripes we are healed.' },
    rh: 'B4q | B4q B4q A#4e G#4e F#4q | B4q C#5q D5q D5q | E5q D5q C#5q C#5q | D5q E5q F#5e E5e D5q | G5q G5q F#5e E5e F#5q | E5h/3 D5q/4 D5q | C#5q B4q A4q/1 F#4e/2 G4e | A4q A4q B4q A4q | G4h F#4q F#5q | E5q D5e C#5e C#5h | [D#4B4]h.',
    lh: 'B3q | E3e F#3e G3q F#3q F#3e E3e | D3q F#3q B2q B3q | A#3q B3q F#3q F#3q | B3q A3q D3q G3e A3e | B3q C#4q D4e C#4e B3e A3e | G3q A3q D3q B2q | E3e F#3e G3q C#3q D3q | D4e C4e B3e A3e G3e F#3e E3e D#3e | E3h A#2q B2q | C#3q D3e E3e F#3q F#2q | [B2F#3]h.',
    chords: 'Bm | Em:1 G:1 F#:1.5 F#7/E:0.5 | Bm/D:1 F#:1 Bm:2 | F#7/A#:1 Bm:1 F#:2 | Bm:1 A:1 D:1 G:0.5 A:0.5 | G/B:1 A7/C#:1 D:0.5 A/C#:0.5 Bm:1 | Em7/G:1 A:1 D:1 Bm:1 | C#dim/E:1 G:1 A/C#:1 D:1 | D:0.5 D7/C:0.5 Bm7:1 G:1 F#m7b5/E:0.5 D#dim7:0.5 | Em:2 F#7/A#:1 Bm:1 | C#m7b5:1 Bm/D:1 F#sus4:1 F#7:1 | B',
    fermatas: [11, 23, 35, 41],
    verses: [
      'Ah, ho-ly Je-_-sus, how hast Thou of-fend-_-ed, That man to judge _ Thee hath in hate _ pre-tend-ed? By foes de-rid-ed, _ by Thine own re-ject-ed, O most af-_-flict-ed.',
      'Who was the guil-_-ty? Who brought this up-on _ Thee? A-las, my trea-_-son, Je-sus, hath _ un-done Thee! \'Twas I, Lord Je-sus, _ I it was de-nied Thee: I cru-ci-_-fied Thee.',
      'Lo, the Good Shep-_-herd for the sheep is of-_-fered; The slave hath sin-_-nèd, and the Son _ hath suf-fered; For man\'s a-tone-ment, _ while he noth-ing heed-eth, God in-ter-_-ced-eth.',
      'For me, kind Je-_-sus, was Thy in-car-na-_-tion, Thy mor-tal sor-_-row, and Thy life\'s _ ob-la-tion; Thy death of an-guish _ and Thy bit-ter pas-sion, For my sal-_-va-tion.',
      'There-fore, kind Je-_-sus, since I can-not pay _ Thee, I do a-dore _ Thee, and will ev-_-er pray Thee, Think on Thy pi-ty _ and Thy love un-swerv-ing, Not my de-_-serv-ing.'
    ]
  });

  S.push({
    id: 'jesus-priceless-treasure-bach',
    title: 'Jesus, Priceless Treasure (Bach Chorale)',
    lang: 'en',
    category: 'classic',
    level: 8,
    key: 'Em',
    time: '4/4',
    tempo: 66,
    tune: 'JESU, MEINE FREUDE (Johann Crüger, 1653)',
    credits: 'Words: Johann Franck, 1653; English by Catherine Winkworth, 1863. Music: Johann Crüger, 1653; harmony and bass line: J. S. Bach, motet Jesu, meine Freude (BWV 227/1). Arranged for Skillful Hands.',
    origin: 'traditional',
    defaultAcc: 0,
    notes: 'The skill here is voicing: the melody must sound clearly above Bach\'s bass, so let a little arm weight sink into each right-hand note and keep the left hand lighter, even when it moves in eighths. Bars 7–12 repeat bars 1–6, so use the repeat to listen for a smooth legato line and a warm, round tone. In the last line the bass steps down C–B–A–B beneath the melody: slow very slightly into the final chord, where Bach turns E minor into E major.',
    story: 'Johann Franck\'s hymn, published with Johann Crüger\'s melody in 1653, is a love song to Christ: whatever storms come, nothing can part the believer from Jesus. Bach used the chorale often, most famously in his motet \'Jesu, meine Freude\' (BWV 227), which opens and closes with this harmonisation. Catherine Winkworth\'s 1863 translation brought it into English hymnals as a hymn of devotion and trust.',
    scripture: { ref: 'Psalm 73:25 (KJV)', text: 'Whom have I in heaven but thee? and there is none upon earth that I desire beside thee.' },
    rh: 'B4q B4q A4q G4q | F#4h E4h | B4q C#5q D5q B4q | E5h D#5h | E5e F#5e G5q F#5q. F#5e | E5w | B4q B4q A4q G4q | F#4h E4h | B4q C#5q D5q B4q | E5h D#5h | E5e F#5e G5q F#5q. F#5e | E5w | B4q B4q C5q B4q | A4q. A4e G4h | B4q C#5q D5q B4q | E5q D5e C#5e C#5h | B4h B4q B4q | A4q G4e F#4e F#4h | [B3E4]w',
    lh: 'E3q D3q C3q. B2e | A2q B2q E3h | E3q A3e G3e F#3q G3e F#3e | E3e F#3e G3e A3e B3h | C4q B3e A3e B3q B2q | E3w | E3q D3q C3q. B2e | A2q B2q E3h | E3q A3e G3e F#3q G3e F#3e | E3e F#3e G3e A3e B3h | C4q B3e A3e B3q B2q | E3w | E3e F#3e G3q F#3q G3q | C3q D3q G2h | G3q F#3e E3e F#3q G3e F#3e | E3q B2q E3q F#3q | B2h E3q D3q | C3q B2q A2q B2q | [E3G#3]w',
    chords: 'Em:1 Bm/D:1 Am/C:1 C:0.5 Em/B:0.5 | F#m7b5/A:1 B:1 Em:2 | Em:1 A:1 D/F#:1 G:1 | Em:1 Em/G:1 B:2 | C:1 Em/B:1 Bsus4:1 B:1 | Em | Em:1 Bm/D:1 Am/C:1 C:0.5 Em/B:0.5 | F#m7b5/A:1 B:1 Em:2 | Em:1 A:1 D/F#:1 G:1 | Em:1 Em/G:1 B:2 | C:1 Em/B:1 Bsus4:1 B:1 | Em | Em:1 G:1 D7/F#:1 G:1 | Am7/C:1 D:1 G:2 | G:1 A7/E:1 D/F#:1 G:1 | Em:1 Bm:1 C#m7b5/E:1 F#:1 | B:2 Em:1 Bm/D:1 | Am/C:1 Em/B:1 F#m7b5/A:1 B:1 | E',
    fermatas: [6, 14, 20, 30, 38, 44, 54, 64, 72],
    verses: [
      'Je-sus, price-less trea-sure, Source of pur-est plea-sure, Tru-_-est Friend to me; Long my heart hath pant-ed, Till it well-nigh faint-ed, Thirst-_-ing af-ter Thee. Thine I am, O spot-less Lamb, I will suf-fer naught to _ hide Thee, Ask for naught be-_-side Thee.'
    ]
  });

  S.push({
    id: 'morning-star-bach',
    title: 'How Brightly Shines the Morning Star (Bach Chorale)',
    lang: 'en',
    category: 'classic',
    level: 8,
    key: 'F',
    time: '4/4',
    tempo: 72,
    tune: 'WIE SCHÖN LEUCHTET (Philipp Nicolai, 1599)',
    credits: 'Music: Philipp Nicolai, 1599; harmony and bass line: J. S. Bach, Cantata 1, 1725 (BWV 1/6). Arranged for Skillful Hands.',
    origin: 'traditional',
    defaultAcc: 0,
    notes: 'The melody moves in steady quarter notes, so the art is to make it sing rather than plod: think in whole lines, lean very slightly into each first beat, and lift both hands together for a quick breath at the end of every line (bars 2, 4 and 6, and again in the repeat). From bar 15 Bach\'s bass doubles its speed: keep those eighths even and light. For a Baroque ornament, trill on the G in the last bar: start on the note above (A), alternate A–G evenly and quickly, and stop on G just before resolving to F.',
    story: 'Philipp Nicolai published this hymn in 1599 together with \'Wake, Awake\'; it is sometimes called the \'queen of chorales\'. Its star is Christ himself, \'the bright and morning star\', so it is sung especially at Epiphany. Bach based his Cantata 1 (first performed on 25 March 1725, the Feast of the Annunciation) on the hymn and closed it with this harmonisation.',
    scripture: { ref: 'Revelation 22:16 (KJV)', text: 'I Jesus have sent mine angel to testify unto you these things in the churches. I am the root and the offspring of David, and the bright and morning star.' },
    rh: 'F4q | C5q A4q F4q C5q | D5q D5q C5q C5q | D5q E5q F5q E5q | D5q D5q C5q A4q | D5q C5q Bb4q A4q | G4h F4q F4q | C5q A4q F4q C5q | D5q D5q C5q C5q | D5q E5q F5q E5q | D5q D5q C5q A4q | D5q C5q Bb4q A4q | G4h F4q Rq | C5h A4h | C5h A4h | A4q A4q G4q G4q | A4q A4q G4q A4q | Bb4q A4q G4h | F4h F5q E5q | D5q C5q Bb4q A4q | G4h [A3C4F4]q',
    lh: 'F3q | E3q F3q D3q A2q | Bb2e C3e D3e E3e F3q F3q | Bb3q A3e G3e A3e B3e C4q | F3q G3q C3q F3q | Bb2q C3q D3e E3e F3q | C3h F2q F3q | E3q F3q D3q A2q | Bb2e C3e D3e E3e F3q F3q | Bb3q A3e G3e A3e B3e C4q | F3q G3q C3q F3q | Bb2q C3q D3e E3e F3q | C3h F2q Rq | E3h F3h | C3h F3h | F3e G3e A3e F3e C3e D3e E3e C3e | F3e G3e A3e F3e C4q Bb3e A3e | G3q D4e C4e Bb3q C4q | F3h D3e F3e A3q | Bb2e D3e F3q G3q A3e D3e | B2q C3q F2q',
    chords: 'F | C/E:1 F:1 Dm:1 F/A:1 | Bb:2 F:2 | Bb:1 C7:1 F/A:0.5 G7/B:0.5 C:1 | Dm/F:1 G:1 C:1 F:1 | Bb:1 Am/C:1 Bb/D:0.5 C7/E:0.5 F:1 | Csus4:1 C7:1 F:2 | C/E:1 F:1 Dm:1 F/A:1 | Bb:2 F:2 | Bb:1 C7:1 F/A:0.5 G7/B:0.5 C:1 | Dm/F:1 G:1 C:1 F:1 | Bb:1 Am/C:1 Bb/D:0.5 C7/E:0.5 F:1 | Csus4:1 C7:1 F:2 | C/E:2 F:2 | C:2 F:2 | F:2 C:2 | F:2 C:1 F:1 | Gm:1 Dm:1 Gm/Bb:1 C:1 | F:2 Dm:1 Am:1 | Bb:1 F:1 Gm7:1 F/A:0.5 Dm:0.5 | G7/B:1 C:1 F:1'
  });

  S.push({
    id: 'five-smooth-stones',
    title: 'Five Smooth Stones',
    lang: 'en',
    category: 'classic',
    level: 6,
    key: 'C',
    time: '4/4',
    tempo: 100,
    tune: 'Original étude: five-finger position in C, hands together',
    credits: 'Music: original étude written for Skillful Hands.',
    origin: 'original',
    defaultAcc: 0,
    notes: 'Both hands play the same notes an octave apart, each on its own five fingers: the right thumb and the left fifth finger both play C, so the finger numbers mirror each other (right 1–2–3–4–5 = left 5–4–3–2–1). Keep all ten fingertips resting on their keys, curved as if holding a small stone, and let only the playing fingers move. Start slowly and listen for both hands landing exactly together; when it is even, play it legato (connected), then staccato (short and bouncy), then soft, then loud.',
    story: 'Written for this app as a first hands-together study and daily warm-up before practice or a service. Its title recalls David, who faced Goliath with only a sling and five smooth stones from the brook — ordinary things that God used mightily, like five well-trained fingers.',
    scripture: { ref: '1 Samuel 17:40 (KJV)', text: 'And he took his staff in his hand, and chose him five smooth stones out of the brook, and put them in a shepherd\'s bag which he had, even in a scrip; and his sling was in his hand: and he drew near to the Philistine.' },
    rh: 'C4e/1 E4e F4e G4e F4e E4e D4e E4e | C4e E4e F4e G4e F4e E4e D4e E4e | C4e D4e E4e F4e G4e F4e E4e D4e | C4q E4q G4h | G4e F4e E4e D4e C4e D4e E4e F4e | G4e E4e F4e D4e E4e C4e D4e E4e | C4e D4e E4e F4e G4e F4e E4e D4e | C4w | C4q E4q D4q F4q | E4q G4q F4q D4q | E4e F4e G4e F4e E4e F4e G4e F4e | E4e D4e C4e D4e E4h | C4e E4e F4e G4e F4e E4e D4e E4e | C4e D4e E4e F4e G4e F4e E4e D4e | E4e F4e G4e F4e E4e D4e C4e D4e | [C4E4G4]w',
    lh: 'C3e/5 E3e F3e G3e F3e E3e D3e E3e | C3e E3e F3e G3e F3e E3e D3e E3e | C3e D3e E3e F3e G3e F3e E3e D3e | C3q E3q G3h | G3e F3e E3e D3e C3e D3e E3e F3e | G3e E3e F3e D3e E3e C3e D3e E3e | C3e D3e E3e F3e G3e F3e E3e D3e | C3w | C3q E3q D3q F3q | E3q G3q F3q D3q | E3e F3e G3e F3e E3e F3e G3e F3e | E3e D3e C3e D3e E3h | C3e E3e F3e G3e F3e E3e D3e E3e | C3e D3e E3e F3e G3e F3e E3e D3e | E3e F3e G3e F3e E3e D3e C3e D3e | [C3E3G3]w',
    chords: 'C:2 G7:2 | C:2 G7:2 | C:2 G7:2 | C | G7:2 C:2 | G7:2 C:2 | C:2 G7:2 | C | C:2 G7:2 | C:2 G7:2 | C:2 G7:2 | C | C:2 G7:2 | C:2 G7:2 | C:2 G7:2 | C'
  });

  S.push({
    id: 'angels-on-the-ladder',
    title: 'Angels on the Ladder',
    lang: 'en',
    category: 'classic',
    level: 7,
    key: 'G',
    time: '4/4',
    tempo: 76,
    tune: 'Original étude: broken chords and arpeggios on I–IV–V7–I in G',
    credits: 'Music: original étude written for Skillful Hands.',
    origin: 'original',
    defaultAcc: 0,
    notes: 'A study in broken chords on the church pianist\'s basic progression, I–IV–V7–I (G, C, D7, G). Bars 1–4: steady triplets, three even notes to each beat (count \'one-trip-let, two-trip-let\'), with the hand keeping one shape for each chord. Bars 5–8: the left hand takes over in eighths, two to a beat (feel the change), under a singing right hand. Bars 9–12 pass each arpeggio from hand to hand like angels climbing and descending, and in bar 15 the right thumb passes under finger 3 to climb two octaves smoothly; hold the pedal through each bar and change it on the new chord.',
    story: 'Written for this app. Jacob, fleeing from home, dreamed of a ladder reaching to heaven with angels going up and down on it, and woke saying, \'Surely the LORD is in this place; and I knew it not\' (Genesis 28:16). The I–IV–V7–I pattern in these broken chords lies under countless hymns: master it here, and you can improvise a hymn introduction or softly underscore a prayer in G.',
    scripture: { ref: 'Genesis 28:12 (KJV)', text: 'And he dreamed, and behold a ladder set up on the earth, and the top of it reached to heaven: and behold the angels of God ascending and descending on it.' },
    rh: 'G4t/1 B4t/2 D5t/3 G5t/5 D5t B4t G4t B4t D5t G5t D5t B4t | G4t/1 C5t/2 E5t/3 G5t/5 E5t C5t G4t C5t E5t G5t E5t C5t | F#4t/1 A4t/2 C5t/4 D5t/5 C5t A4t F#4t A4t C5t D5t C5t A4t | G4t/1 B4t/2 D5t/3 G5t/5 D5t B4t G4h/1 | D5h B4h | C5h E5h | D5h C5h | B4w | Rh B3e/1 D4e/2 G4e/4 B4e/5 | C5e/5 G4e/3 E4e/2 C4e/1 Rh | Rh D4e/1 F#4e/2 A4e/3 C5e/5 | B4e/5 G4e/4 D4e/2 B3e/1 Rh | [G4B4D5]h [G4C5E5]h | [F#4C5D5]h [G4B4D5]h | G4e/1 B4e/2 D5e/3 G5e/1 B5e/2 D6e/3 G6q/5 | [B5D6G6]w',
    lh: 'G2w | C3w | D3w | G2w | G2e/5 D3e/2 G3e/1 D3e G2e D3e G3e D3e | C3e G3e C4e G3e C3e G3e C4e G3e | D3e A3e C4e A3e D3e A3e C4e A3e | G2e D3e G3e D3e G2h | G2e/5 B2e/3 D3e/2 G3e/1 Rh | Rh G3e/1 E3e/2 C3e/3 G2e/5 | D3e F#3e A3e C4e Rh | Rh G3e D3e B2e G2e | G2h C3h | D3h G2h | G2w | [G2D3G3]w',
    chords: 'G | C | D7 | G | G | C | D7 | G | G | C | D7 | G | G:2 C:2 | D7:2 G:2 | G | G'
  });
})();
