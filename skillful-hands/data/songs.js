/* Skillful Hands — song library.
   Tokens: <note><dur>[.][~][/finger][@L|@R]  (w h q e s; dot; tie; finger; hand). "|" = barline. "[C4E4G4]h" = chord.
   Lyrics: syllables separated by "-" and spaces; "_" = the syllable continues over another note (melisma).
   chords: one segment per bar (first segment = pickup bar when the song starts with a pickup); "C:2" = 2 beats.
   All traditional melodies and texts here are public domain. Songs marked "original" were written for this app. */
(function () {
  const S = (window.SH = window.SH || { levels: [], songs: [] }).songs;

  // ---------------------------------------------------------------- first pieces (originals)
  S.push({
    id: 'hallelujah-steps', title: 'Hallelujah Steps', lang: 'en', category: 'kids', level: 3, key: 'C', time: '4/4', tempo: 80,
    credits: 'Original for Skillful Hands.', origin: 'original',
    notes: 'Right hand C position: thumb on middle C, one finger for each key C D E F G. Every note moves by step — the next-door key.',
    rh: 'C4q D4q E4q F4q | G4q G4q G4h | G4q F4q E4q D4q | E4q E4q E4h | C4q D4q E4q F4q | G4q F4q E4h | E4q D4q E4q D4q | C4h C4h',
    chords: 'C | C | G | C | F | C | G | C',
    verses: ['Hal-le-lu-jah, praise the Lord! Hal-le-lu-jah, praise His name! Sing to God with all your heart; Hal-le-lu-jah, a-men.']
  });
  S.push({
    id: 'praise-him-low', title: 'Praise Him Low', lang: 'en', category: 'kids', level: 3, key: 'C', time: '4/4', tempo: 80, melodyHand: 'L',
    credits: 'Original for Skillful Hands.', origin: 'original',
    notes: 'Left hand only, C position: little finger (5) on C below middle C, thumb (1) on G.',
    rh: 'G3q E3q G3q E3q | F3q E3q D3h | G3q E3q G3q E3q | D3q E3q C3h | C3q D3q E3q F3q | G3q F3q E3h | G3q E3q G3q E3q | D3q D3q C3h',
    verses: ['Praise Him, praise Him, low and deep; praise Him, praise Him, He will keep. God is good to you and me; praise Him, praise Him, joy-ful-ly.']
  });
  S.push({
    id: 'amen', title: 'Amen', lang: 'en', category: 'kids', level: 3, key: 'C', time: '4/4', tempo: 60,
    credits: 'The plagal ("Amen") cadence, IV – I.', origin: 'traditional',
    notes: 'Right hand: F–A–C then E–G–C. Keep the top C held down and move the other two fingers down one key each. Left hand: F then C.',
    rh: '[F4A4C5]w/1,3,5 | [E4G4C5]w/1,2,5', lh: 'F3w/1 | C3w/5',
    chords: 'F | C',
    verses: ['A-men.']
  });
  S.push({
    id: 'morning-prayer', title: 'Morning Prayer', lang: 'en', category: 'kids', level: 4, key: 'C', time: '4/4', tempo: 84,
    credits: 'Original for Skillful Hands.', origin: 'original',
    notes: 'Hands take turns: right hand plays bars 1, 3, 5, 7; left hand answers in bars 2, 4, 6, 8. Both hands stay in C position the whole time.',
    rh: 'C4q D4q E4q F4q | G3q@L E3q@L C3h@L | E4q F4q G4q E4q | D3q@L E3q@L C3h@L | G4q F4q E4q D4q | E3q@L F3q@L G3h@L | G4q E4q D4q E4q | E3q@L D3q@L C3h@L',
    verses: ['Fa-ther, hear me as I pray; guide my hands and heart to-day. Thank You for the morn-ing light; keep me in Your ways a-right.']
  });
  S.push({
    id: 'still-waters', title: 'Still Waters (Psalm 23)', lang: 'en', category: 'scripture', level: 5, key: 'C', time: '4/4', tempo: 72,
    credits: 'Words: Psalm 23:1–2 (KJV). Music: original for Skillful Hands.', origin: 'original',
    notes: 'Sing the melody with a smooth legato — connect every note. The left hand holds close chords that barely move: C (C–E–G), F (C–F–A), G (B–D–G), G7 (B–D–F) and A minor (C–E–A). Keep the thumb or little finger on its key whenever the next chord shares that note.',
    rh: 'E4q | G4q G4q A4q G4q | E4h. E4q | D4q E4q F4h | Rq E4q F4q G4q | A4q A4q G4q E4q | F4q E4q D4q C4q | Rq E4q F4q G4q | A4h Rq G4q | A4q G4q E4q D4q | C4h.',
    lh: 'Rq | [C3E3G3]h [C3F3A3]q [C3E3G3]q | [C3E3G3]w | [B2D3G3]h [B2D3F3]h | [C3E3G3]h [B2D3F3]q [C3E3G3]q | [C3F3A3]h [C3E3G3]h | [C3F3A3]h [B2D3G3]q [C3E3G3]q | [C3E3G3]h [B2D3F3]q [C3E3G3]q | [C3F3A3]h [C3E3G3]h | [C3F3A3]q [C3E3G3]q [C3E3A3]q [B2D3G3]q | [C3E3G3]h.',
    chords: 'N | C:2 F:1 C:1 | C | G:2 G7:2 | C:2 G7:1 C:1 | F C | F G:1 C:1 | C:2 G7:1 C:1 | F C | F:1 C:1 Am:1 G:1 | C',
    verses: ['The Lord is my Shep-herd, I shall not want; He mak-eth me to lie down in green pas-tures: He lead-eth me be-side the still wa-ters.']
  });
  S.push({
    id: 'psalm-150-march', title: 'Psalm 150 March', lang: 'en', category: 'scripture', level: 6, key: 'G', time: '4/4', tempo: 100,
    credits: 'Words after Psalm 150. Music: original for Skillful Hands.', origin: 'original',
    notes: 'G position: right thumb on G above middle C (G A B C D); left little finger on the low G (G A B C D). Play "Praise the Lord" detached (staccato) like trumpet calls, and the long phrases smoothly (legato).',
    rh: 'G4q G4q G4h | D3q@L D3q@L D3h@L | G4q A4q B4q C5q | D5q C5q B4h | D3q@L C3q@L B2q@L A2q@L | B2q@L A2q@L G2h@L | B4q C5q D5q B4q | C5q A4q B4h | G4w',
    lh: 'Rw | Rw | Rw | Rw | Rw | Rw | Rw | Rw | [G2D3]w',
    chords: 'G | G | G | G | G | G | G | C:1 D:1 G:2 | G',
    verses: ['Praise the Lord! Praise the Lord! Praise Him with the trum-pet sound! Praise Him with the harp and strings; ev-ery-thing that breathes, praise the Lord!']
  });
  S.push({
    id: 'glory-waltz', title: 'Glory Waltz', lang: 'en', category: 'kids', level: 6, key: 'F', time: '3/4', tempo: 108, defaultAcc: 5,
    credits: 'Original for Skillful Hands.', origin: 'original',
    notes: 'F position for the right hand (F G A B♭ C) — the 4th finger plays B♭. The left hand plays a waltz: low note on beat one, chord on beats two and three ("OOM-pah-pah").',
    rh: 'A4h G4q | A4h G4q | F4q G4q A4q | C5h. | Bb4q A4q G4q | A4h. | G4q F4q G4q | A4h. | A4h G4q | A4h G4q | F4q G4q A4q | C5h. | Bb4q A4q G4q | A4h G4q | F4h.~ | F4h.',
    chords: 'F | F:2 C7:1 | F | F | C7 | F | C7 | F | F | F:2 C7:1 | F | F | C7 | F:2 C7:1 | F | F',
    verses: ['Glo-ry, glo-ry, glo-ry to God; sing to the Lord, all of the earth! Glo-ry, glo-ry, glo-ry to God; sing to the Lord, a-men.']
  });
  S.push({
    id: 'joy-opening', title: 'Joy to the World — opening line', lang: 'en', category: 'exercise', level: 6, key: 'C', time: '2/4', tempo: 66, season: 'christmas',
    tune: 'ANTIOCH (arr. Lowell Mason, 1839)', credits: 'Words: Isaac Watts, 1719. Music: arranged by Lowell Mason, 1839.', origin: 'traditional',
    notes: 'The first line of this carol is simply the C major scale coming down from high C to middle C. Fingering: 5 4 3 2 1, then cross finger 3 over the thumb: 3 2 1.',
    rh: 'C5q/5 B4e./4 A4s/3 | G4q./2 F4e/1 | E4q/3 D4q/2 | C4h/1',
    chords: 'C | C:1.5 F:0.5 | C:1 G7:1 | C',
    verses: ['Joy to the world! the Lord is come!']
  });

  // ---------------------------------------------------------------- hymns
  S.push({
    id: 'joyful-joyful', title: 'Joyful, Joyful, We Adore Thee', lang: 'en', category: 'hymn', level: 3, key: 'C', time: '4/4', tempo: 100,
    tune: 'HYMN TO JOY (Ludwig van Beethoven, 1824)', credits: 'Words: Henry van Dyke, 1907. Music: Ludwig van Beethoven, Ninth Symphony, 1824.', origin: 'traditional',
    notes: 'Bars 1–8 lie entirely in C position (thumb on middle C). Bar 12 reaches down to the G below middle C. Hymnals usually print this in G or D; here it is in C for learning.',
    rh: 'E4q E4q F4q G4q | G4q F4q E4q D4q | C4q C4q D4q E4q | E4q. D4e D4h | E4q E4q F4q G4q | G4q F4q E4q D4q | C4q C4q D4q E4q | D4q. C4e C4h | D4q D4q E4q C4q | D4q E4e F4e E4q C4q | D4q E4e F4e E4q D4q | C4q D4q G3h | E4q E4q F4q G4q | G4q F4q E4q D4q | C4q C4q D4q E4q | D4q. C4e C4h',
    chords: 'C | G7 C | C | C:1 G:3 | C | G7 C | C | G:1 C:3 | G C | G7 C | G7:2 C:1 G:1 | Am:1 D7:1 G:2 | C | G7 C | C | G:1 C:3',
    verses: [
      'Joy-ful, joy-ful, we a-dore Thee, God of glo-ry, Lord of love; Hearts un-fold like flowers be-fore Thee, Op-ening to the sun a-bove. Melt the clouds of sin and _ sad-ness; Drive the _ dark of doubt a-way; Giv-er of im-mor-tal glad-ness, Fill us with the light of day!',
      'All Thy works with joy sur-round Thee, Earth and heav\'n re-flect Thy rays, Stars and an-gels sing a-round Thee, Cen-ter of un-bro-ken praise. Field and for-est, vale and _ moun-tain, Flow-ery _ mea-dow, flash-ing sea, Sing-ing bird and flow-ing foun-tain Call us to re-joice in Thee.'
    ]
  });
  S.push({
    id: 'jesus-loves-me', title: 'Jesus Loves Me', lang: 'en', category: 'kids', level: 3, key: 'C', time: '4/4', tempo: 88,
    tune: 'JESUS LOVES ME (William B. Bradbury, 1862)', credits: 'Words: Anna B. Warner, 1860. Music: William B. Bradbury, 1862.', origin: 'traditional',
    notes: 'Starts in C position with the thumb on C. For "Bible" the hand stretches up to A and high C: move the whole hand, do not reach with one finger.',
    rh: 'G4q E4q E4q D4q | E4q G4q G4h | A4q A4q C5q A4q | A4q G4q G4h | G4q E4q E4q D4q | E4q G4q G4h | A4q A4q G4q C4q | E4q D4q C4h | G4h E4q G4q | A4h C5h | G4h E4q C4q | E4h D4h | G4h E4q G4q | A4h C5h | A4q A4q G4q C4q | E4q D4q C4h',
    chords: 'C | C | F | C | C | C | F:2 C:2 | C:1 G7:1 C:2 | C | F:2 C:2 | C | C:2 G:2 | C | F:2 C:2 | F:2 C:2 | C:1 G7:1 C:2',
    verses: [
      'Je-sus loves me! this I know, For the Bi-ble tells me so; Lit-tle ones to Him be-long; They are weak, but He is strong. Yes, Je-sus loves me! Yes, Je-sus loves me! Yes, Je-sus loves me! The Bi-ble tells me _ so.',
      'Je-sus loves me! He who died Heav-en\'s gate to o-pen wide; He will wash a-way my sin, Let His lit-tle child come in. Yes, Je-sus loves me! Yes, Je-sus loves me! Yes, Je-sus loves me! The Bi-ble tells me _ so.'
    ]
  });
  S.push({
    id: 'doxology', title: 'Doxology (Praise God, from Whom All Blessings Flow)', lang: 'en', category: 'hymn', level: 5, key: 'G', time: '4/4', tempo: 92,
    tune: 'OLD HUNDREDTH (Louis Bourgeois, Genevan Psalter, 1551)', credits: 'Words: Thomas Ken, 1674. Music: Genevan Psalter, 1551.', origin: 'traditional',
    notes: 'Each line begins and ends with a long note. Breathe at the end of every line, as the congregation does. The Amen is the plagal (IV–I) cadence.',
    rh: 'G4w | G4h F#4h | E4h D4h | G4h A4h | B4w | B4w | B4h B4h | A4h G4h | C5h B4h | A4w | G4w | A4h B4h | A4h G4h | E4h F#4h | G4w | D5w | B4h G4h | A4h C5h | B4h A4h | G4w | G4w | G4w',
    chords: 'G | Em D | C G | Em D | G | G | Em G | D Em | C G | D | Em | D G | D Em | C D | G | G | Em C | D Am | G/D D7 | G | C | G',
    verses: ['Praise God, from whom all bless-ings flow; Praise Him, all crea-tures here be-low; Praise Him a-bove, ye heav\'n-ly host; Praise Fa-ther, Son, and Ho-ly Ghost. A-men.']
  });
  S.push({
    id: 'amazing-grace', title: 'Amazing Grace', lang: 'en', category: 'hymn', level: 6, key: 'G', time: '3/4', tempo: 76,
    tune: 'NEW BRITAIN (American folk melody; Columbian Harmony, 1829)', credits: 'Words: John Newton, 1779 (stanzas 1–3); stanza 4 anonymous, 19th century. Music: American folk melody.', origin: 'traditional',
    notes: 'Feel three beats in every bar: strong–weak–weak. The two quick notes (B–G) belong to one syllable — slur them smoothly. "Me" and "see" are held for five beats.',
    rh: 'D4q | G4h B4e G4e | B4h A4q | G4h E4q | D4h D4q | G4h B4e G4e | B4h A4q | D5h.~ | D5h B4q | D5h B4e G4e | B4h A4q | G4h E4q | D4h D4q | G4h B4e G4e | B4h A4q | G4h.~ | G4h',
    chords: 'N | G | G:2 G7:1 | C | G | G | G:2 D:1 | D | D:2 G:1 | G | G:2 G7:1 | C | G | G | G:2 D7:1 | G | G',
    verses: [
      'A-maz-ing _ grace! how sweet the sound That saved a _ wretch like me! I once was _ lost, but now am found; Was blind, but _ now I see.',
      '\'Twas grace that _ taught my heart to fear, And grace my _ fears re-lieved; How pre-cious _ did that grace ap-pear The hour I _ first be-lieved!',
      'Through man-y _ dan-gers, toils and snares, I have al-_-read-y come; \'Tis grace hath _ brought me safe thus far, And grace will _ lead me home.',
      'When we\'ve been _ there ten thou-sand years, Bright shin-ing _ as the sun, We\'ve no less _ days to sing God\'s praise Than when we\'d _ first be-gun.'
    ]
  });
  S.push({
    id: 'silent-night', title: 'Silent Night', lang: 'en', category: 'carol', level: 6, key: 'C', time: '6/8', tempo: 52, season: 'christmas',
    tune: 'STILLE NACHT (Franz Xaver Gruber, 1818)', credits: 'Words: Joseph Mohr, 1816; English by John F. Young, 1859. Music: Franz X. Gruber, 1818.', origin: 'traditional',
    notes: 'Six-eight time: count six quick beats, but feel two big swaying beats in each bar, like rocking a cradle. First sung on Christmas Eve 1818 in Oberndorf, Austria, with a guitar.',
    rh: 'G4q. A4e G4q | E4h. | G4q. A4e G4q | E4h. | D5h D5q | B4h. | C5h C5q | G4h. | A4h A4q | C5q. B4e A4q | G4q. A4e G4q | E4h. | A4h A4q | C5q. B4e A4q | G4q. A4e G4q | E4h. | D5h D5q | F5q. D5e B4q | C5h. | E5h. | C5q. G4e E4q | G4q. F4e D4q | C4h.~ | C4h.',
    chords: 'C | C | C | C | G | G | C | C | F | C | C | C | F | C | C | C | G | G7 | C | C | C | G7 | C | C',
    verses: ['Si-lent _ night, ho-ly _ night, All is calm, all is bright Round yon Vir-gin _ Moth-er and Child. Ho-ly In-fant so ten-der and mild, Sleep in heav-en-ly peace, _ Sleep in heav-en-ly _ peace.'],
    moreVerses: ['Silent night, holy night, shepherds quake at the sight; glories stream from heaven afar, heavenly hosts sing Alleluia! Christ the Savior is born, Christ the Savior is born!',
      'Silent night, holy night, Son of God, love\'s pure light; radiant beams from Thy holy face with the dawn of redeeming grace, Jesus, Lord, at Thy birth, Jesus, Lord, at Thy birth.']
  });

  // ---------------------------------------------------------------- Indian-language songs (original melodies; words after Psalm 23)
  S.push({
    id: 'yeshu-mera-charwaha', title: 'Yeshu Mera Charwaha', titleNative: 'यीशु मेरा चरवाहा', lang: 'hi', category: 'indian', level: 9, key: 'C', time: '4/4', tempo: 84,
    raga: 'kalyan', taal: 'keherwa', defaultAcc: 'drone',
    credits: 'Music: original for Skillful Hands, in Raag Yaman (Kalyan thaat). Words: refrain written for this app; middle line from Psalm 23:1 in Hindi.', origin: 'original',
    meaning: 'Jesus is my shepherd. The LORD is my shepherd; I shall not want (Psalm 23:1). Hallelujah!',
    native: 'यीशु मेरा चरवाहा, यीशु मेरा चरवाहा। यहोवा मेरा चरवाहा है, मुझे कुछ घटी न होगी। हल्लेलूय्याह, हल्लेलूय्याह! यीशु मेरा चरवाहा, यीशु मेरा चरवाहा।',
    notes: 'Sa = C (Safed 1). Raag Yaman uses tivra Ma — F sharp — instead of F. Its signature ending is Ni (low B) – Re – Sa. Two bars make one cycle of Keherwa: dha ge na ti | na ka dhi na. The left hand holds a drone of Sa and Pa (C and G), like a harmonium.',
    rh: 'G4q G4q F#4q G4q | A4q G4q E4h | E4q F#4q E4q D4q | B3q D4q C4h | G4q A4q B4q C5q | C5e B4e A4q G4q A4q | G4q F#4q G4q A4q | G4q E4q D4q C4q | C5q B4q A4q G4q | F#4q E4q D4q C4q | G4q G4q F#4q G4q | A4q G4q E4h | E4q F#4q E4q D4q | B3q D4q C4h',
    chords: 'C:2 D:1 C:1 | Am C | Em:3 D:1 | G C | C:2 G:2 | Am G | G:2 C:2 | Em:1 C:1 G:1 C:1 | Am:2 D:2 | D:2 G:1 C:1 | C:2 D:1 C:1 | Am C | Em:3 D:1 | G C',
    verses: ['Ye-shu me-ra char-wa-ha, Ye-shu me-ra char-wa-ha. Ya-ho-wa me-ra char-wa-ha hai, mu-jhe kuchh gha-ti na ho-gi. Hal-le-lu-jah, Hal-le-lu-jah! Ye-shu me-ra char-wa-ha, Ye-shu me-ra char-wa-ha.']
  });
  S.push({
    id: 'yehova-naa-kaapari', title: 'Yehovaa Naa Kaapari', titleNative: 'యెహోవా నా కాపరి', lang: 'te', category: 'indian', level: 9, key: 'C', time: '4/4', tempo: 88,
    raga: 'bhupali', taal: 'keherwa', defaultAcc: 'drone',
    credits: 'Music: original for Skillful Hands, in Raga Mohanam (five notes: Sa Re Ga Pa Dha). Words: refrain written for this app; middle line from Psalm 23:1 in Telugu.', origin: 'original',
    meaning: 'Jesus is my shepherd. The LORD is my shepherd; I shall not want (Psalm 23:1). Hallelujah!',
    native: 'యేసు నా కాపరి, యేసు నా కాపరి. యెహోవా నా కాపరి, నాకు లేమి కలుగదు. హల్లెలూయ, హల్లెలూయ! యేసు నా కాపరి, యేసు నా కాపరి.',
    notes: 'Mohanam uses only five notes — C D E G A (no F, no B) — so it can never sound wrong over a C drone. Count eight beats per cycle (Adi talam: 4 + 2 + 2).',
    rh: 'E4q G4q A4h | G4q E4q D4h | E4q G4q A4h | C5q A4q G4h | G4q A4q C5q C5q | D5q C5q A4h | G4q A4q G4q E4q | D4q E4q D4q C4q | C5q A4q G4q E4q | G4q E4q D4q C4q | E4q G4q A4h | G4q E4q D4h | G4q E4q D4h | D4q E4q C4h',
    chords: 'C | C G | C Am | Am C | C:1 Am:1 C:2 | G:1 C:1 Am:2 | C:1 Am:1 C:2 | G:1 C:1 G:1 C:1 | Am C | C:2 G:1 C:1 | C Am | C G | C G | G C',
    verses: ['Ye-su naa kaa-pa-ri, Ye-su naa kaa-pa-ri. Ye-ho-vaa naa kaa-pa-ri, naa-ku le-mi ka-lu-ga-du. Hal-le-lu-ya, Hal-le-lu-ya! Ye-su naa kaa-pa-ri, Ye-su naa kaa-pa-ri.']
  });
  S.push({
    id: 'yehovanu-nanna-kurubanu', title: 'Yehovanu Nanna Kurubanu', titleNative: 'ಯೆಹೋವನು ನನ್ನ ಕುರುಬನು', lang: 'kn', category: 'indian', level: 9, key: 'C', time: '6/8', tempo: 56,
    raga: 'bilawal', taal: 'dadra', defaultAcc: 4,
    credits: 'Music: original for Skillful Hands, in Shankarabharanam (the major scale). Words: written for this app after Psalm 23:1.', origin: 'original',
    meaning: 'The LORD is my shepherd; I lack nothing. Hallelujah! Lord Jesus is my shepherd.',
    native: 'ಯೆಹೋವನು ನನ್ನ ಕುರುಬನು, ಯೆಹೋವನು ನನ್ನ ಕುರುಬನು; ನನಗೆ ಕೊರತೆಯಿಲ್ಲ. ಹಲ್ಲೆಲೂಯಾ, ಹಲ್ಲೆಲೂಯಾ! ಯೇಸು ಸ್ವಾಮಿ ನನ್ನ ಕುರುಬನು.',
    notes: 'A swaying six-beat (tisra) feel, like Dadra: long–short, long–short. Shankarabharanam is identical to the Western major scale, so simple chords (C, F, G, Am, Dm) suit it well.',
    rh: 'C4q E4e G4q G4e | A4q. G4q. | F4q E4e D4q. | E4h. | C4q E4e G4q G4e | C5q. B4q. | A4q G4e F4q. | G4h. | A4q A4e A4q G4e | F4q F4e E4q D4e | E4q G4e C5q B4e | A4q G4e F4q E4e | E4q F4e G4q E4e | D4q. G4q. | G4q E4e D4q. | C4h.',
    chords: 'C | F:1.5 C:1.5 | Dm:1.5 G:1.5 | C | C | Am:1.5 G:1.5 | F:1.5 Dm:1.5 | G | F | Dm:1.5 G:1.5 | C | F:1.5 C:1.5 | C | G | C:1.5 G:1.5 | C',
    verses: ['Ye-ho-va-nu nan-na ku-ru-ba-nu, Ye-ho-va-nu nan-na ku-ru-ba-nu; na-na-ge ko-ra-te-yil-la. Hal-le-lu-ya, Hal-le-lu-ya! Ye-su Swa-mi nan-na ku-ru-ba-nu.']
  });
  S.push({
    id: 'yahowah-mera-ayali', title: 'Yisu Mera Ayali', titleNative: 'ਯਿਸੂ ਮੇਰਾ ਅਯਾਲੀ', lang: 'pa', category: 'indian', level: 9, key: 'C', time: '12/8', tempo: 72,
    raga: 'kafi', taal: 'chaal', defaultAcc: 'drone',
    credits: 'Music: original for Skillful Hands, in Raag Kafi with a bhangra "chaal" lilt. Words: written for this app after Psalm 23:1.', origin: 'original',
    meaning: 'Jesus is my shepherd; I lack nothing. Hallelujah!',
    native: 'ਯਿਸੂ ਮੇਰਾ ਅਯਾਲੀ, ਯਿਸੂ ਮੇਰਾ ਅਯਾਲੀ; ਮੈਨੂੰ ਕੋਈ ਥੁੜ ਨਹੀਂ, ਮੈਨੂੰ ਕੋਈ ਥੁੜ ਨਹੀਂ। ਹਲੇਲੂਯਾਹ, ਹਲੇਲੂਯਾਹ! ਯਿਸੂ ਮੇਰਾ ਅਯਾਲੀ, ਯਿਸੂ ਮੇਰਾ ਅਯਾਲੀ।',
    notes: 'Raag Kafi uses komal Ga (E flat) and komal Ni (B flat): C D E♭ F G A B♭. Kafi and Pahari are the moods of the Punjabi Zabur, the Psalms that Imam-ud-Din Shahbaz set to Punjabi tunes (published 1908). Every beat divides into three — long-short, long-short — the bounce of the dhol.',
    rh: 'G4q G4e F4q Eb4e F4q G4e F4q. | G4q A4e Bb4q A4e G4q F4e G4q. | Bb4q Bb4e C5q Bb4e A4q G4e F4q. | Eb4q F4e D4q Eb4e D4q C4e C4q. | C5q Bb4e A4q G4e A4h. | G4q F4e Eb4q D4e C4h. | G4q G4e F4q Eb4e F4q G4e F4q. | Eb4q F4e D4q Eb4e D4q C4e C4q.',
    chords: 'Cm:3 F:3 | Gm:3 F:3 | Bb:3 F:3 | Eb:1.5 Bb:1.5 Cm:3 | F | Cm:1.5 Bb:1.5 Cm:3 | Cm:3 F:3 | Eb:1.5 Bb:1.5 Cm:3',
    verses: ['Yi-su me-ra a-ya-li, Yi-su me-ra a-ya-li; Mai-nu ko-i thurh na-hin, mai-nu ko-i thurh na-hin. Ha-le-_-lu-yah, ha-le-_-lu-yah! Yi-su me-ra a-ya-li, Yi-su me-ra a-ya-li.']
  });
})();
