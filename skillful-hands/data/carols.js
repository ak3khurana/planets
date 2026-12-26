/* Skillful Hands — Carols and hymns of the Christian year. All texts and tunes public domain.
   Advent and Christmas carols (category 'carol'), then hymns for Easter and harvest (category 'hymn').
   Melodies are given in the key most hymnals use; repeats are written out. */
(function () {
  const S = (window.SH = window.SH || { levels: [], songs: [] }).songs;
  // "Gloria" in Angels We Have Heard on High: one syllable sung over sixteen notes
  const GLO = 'Glo' + '-_'.repeat(15) + '-ri-a';

  // ---------------------------------------------------------------- Advent
  S.push({
    id: 'o-come-o-come-emmanuel', title: 'O Come, O Come, Emmanuel', lang: 'en', category: 'carol', season: 'advent', level: 5,
    key: 'Em', time: '4/4', tempo: 72,
    tune: 'VENI EMMANUEL (French processional, 15th century; adapted by Thomas Helmore, 1856)',
    credits: 'Words: Latin, 18th century, after the medieval "O Antiphons"; English by John M. Neale, 1851, as altered in Hymns Ancient and Modern, 1861. Music: 15th-century French plainsong melody, adapted by Thomas Helmore, 1856.',
    origin: 'traditional',
    notes: 'A plainsong melody in E minor that never uses D sharp, which gives it its ancient sound. Three times a single syllable flows over three notes (A–C–B on "man", A–F♯–E on "Is-"): keep them smooth and even, as one breath of sound. Hold each dotted half note for its full three beats, then breathe. In the refrain, move the whole hand up to the high D for "Re-joice!" instead of stretching.',
    story: 'The Latin verses come from the "O Antiphons", sung at Vespers in the last seven days before Christmas since at least the eighth century; each greets Christ by a title from the prophets. The rhymed hymn was printed in Cologne in 1710, and John Mason Neale translated it in 1851. Thomas Helmore published the melody in 1856, saying he took it from a French missal; in 1966 it was found in a 15th-century French manuscript, where it is sung to a funeral text.',
    scripture: { ref: 'Matthew 1:23 (KJV)', text: 'Behold, a virgin shall be with child, and shall bring forth a son, and they shall call his name Emmanuel, which being interpreted is, God with us.' },
    rh: 'E4q | G4q B4q B4q B4q | A4q C5q B4q A4q | G4h. A4q | B4q G4q E4q G4q | A4q F#4q E4q D4q | E4h. A4q | A4q E4q E4q F#4q | G4h F#4q E4q | D4h. G4q | A4q B4q B4q B4q | A4q C5q B4q A4q | G4h. D5q | D5h. B4q | B4h. B4q | A4q C5q B4q A4q | G4h. A4q | B4q G4q E4q G4q | A4q F#4q E4q D4q | E4h.',
    chords: 'Em | Em:1 Bm/D:1 G/B:1 G:1 | Am/C:1 Am:1 G/B:1 D:1 | G:3 D:1 | G:1 G/B:1 C:1 G/B:1 | Am:1 D:1 Em:1 Bm:1 | Em:3 Am/C:1 | Am:1 C:1 Em:1 D:1 | G:1 Em:1 D/F#:1 A:1 | D:3 Em:1 | D:1 G:1 G/B:1 G:1 | Am/C:1 Am:1 G/B:1 D:1 | G | D:3 Em:1 | Bm:3 G:1 | Am/C:1 Am:1 G/B:1 D:1 | G:3 D:1 | G:1 G/B:1 C:1 G/B:1 | Am:1 D:1 Em:1 Bm:1 | Em',
    verses: [
      'O come, O come, Em-man-_-_-u-el, And ran-som cap-tive Is-_-_-ra-el, That mourns in lone-ly ex-_-ile here Un-til the Son of God _ _ ap-pear. Re-joice! Re-joice! Em-man-_-_-u-el Shall come to thee, O Is-_-_-ra-el.',
      "O come, Thou Rod of Jes-_-_-se, free Thine own from Sa-tan's tyr-_-_-an-ny; From depths of hell Thy peo-_-ple save, And give them vic-t'ry o'er _ _ the grave. Re-joice! Re-joice! Em-man-_-_-u-el Shall come to thee, O Is-_-_-ra-el.",
      "O come, Thou Day-Spring, come _ _ and cheer Our spir-its by Thine Ad-_-_-vent here; Dis-perse the gloom-y clouds _ of night, And death's dark shad-ows put _ _ to flight. Re-joice! Re-joice! Em-man-_-_-u-el Shall come to thee, O Is-_-_-ra-el.",
      "O come, Thou Key of Da-_-_-vid, come, And o-pen wide our heav'n-_-_-ly home; Make safe the way that leads _ on high, And close the path to mis-_-_-er-y. Re-joice! Re-joice! Em-man-_-_-u-el Shall come to thee, O Is-_-_-ra-el.",
      "O come, O come, Thou Lord _ _ of might, Who to Thy tribes, on Si-_-_-nai's height, In an-cient times didst give _ the law, In cloud, and maj-es-ty, _ _ and awe. Re-joice! Re-joice! Em-man-_-_-u-el Shall come to thee, O Is-_-_-ra-el."
    ]
  });

  // ---------------------------------------------------------------- Christmas
  S.push({
    id: 'o-come-all-ye-faithful', title: 'O Come, All Ye Faithful', lang: 'en', category: 'carol', season: 'christmas', level: 6,
    key: 'G', time: '4/4', tempo: 92,
    tune: 'ADESTE FIDELES (attributed to John F. Wade, c. 1743)',
    credits: 'Words: Latin, attributed to John F. Wade, c. 1743; English by Frederick Oakeley, 1841, and others. Music: attributed to John F. Wade, c. 1743.',
    origin: 'traditional',
    notes: 'The verse climbs step by step to C and back, then "come and behold Him" jumps up to the high D: shift the hand up before you play it. Bar 7 has the only dotted rhythm (E. D): hold E for one and a half beats, then a quick D. The refrain builds three times, each "O come, let us adore Him" starting higher; play the third one the loudest and slow down a little on "Christ the Lord".',
    story: 'The Latin hymn "Adeste fideles" survives in manuscripts copied by John Francis Wade, an English Catholic who worked in France, from about 1743; whether he wrote the words and tune or only copied them is uncertain. Frederick Oakeley, an Anglican priest who later became a Catholic, made the English translation in 1841, and further stanzas were translated later in the 19th century.',
    scripture: { ref: 'Psalm 95:6 (KJV)', text: 'O come, let us worship and bow down: let us kneel before the LORD our maker.' },
    rh: 'G4q | G4h D4q G4q | A4h D4h | B4q A4q B4q C5q | B4h A4q G4q | G4h F#4q E4q | F#4q G4q A4q B4q | F#4h E4q. D4e | D4w | D5h C5q B4q | C5h B4h | A4q B4q G4q A4q | F#4h D4q G4q | G4q F#4q G4q A4q | G4h D4q B4q | B4q A4q B4q C5q | B4h A4q B4q | C5q B4q A4q G4q | F#4h G4q C5q | B4h A4q. G4e | G4h.',
    chords: 'G | G | Am/G:2 D/F#:2 | G:1 D/F#:1 G:1 C:1 | G/D:2 D:1 Em:1 | Em:2 D:1 A:1 | D:1 G/B:1 D/F#:1 G:1 | D/A:2 A7:2 | D | G/B:2 Am:1 G:1 | Am:2 G:2 | D/F#:1 G:1 Em:1 Am/C:1 | D:3 G:1 | G:1 D:1 G:1 D7:1 | G | G:1 D:1 G:1 D7:1 | G:2 D:1 G:1 | D7/A:1 G:1 D/F#:1 Em:1 | D:1 D7/C:1 G/B:1 C:1 | G/D:2 D7:2 | G',
    verses: [
      'O come, all ye faith-ful, joy-ful and tri-um-phant, O come ye, O come _ ye to Beth-_-le-hem; Come and be-hold Him, born the King of an-gels: O come, let us a-dore Him, O come, let us a-dore Him, O come, let us a-dore Him, _ Christ _ the Lord.',
      "Sing, choirs _ of an-gels, sing in ex-ul-ta-tion, Sing, all ye cit-i-_-zens of heav'n _ a-bove! Glo-ry to God, _ glo-ry in the high-est: O come, let us a-dore Him, O come, let us a-dore Him, O come, let us a-dore Him, _ Christ _ the Lord."
    ],
    moreVerses: [
      'God of God, Light of Light, lo, He abhors not the Virgin\'s womb; very God, begotten, not created: O come, let us adore Him, Christ the Lord.',
      'Yea, Lord, we greet Thee, born this happy morning; Jesus, to Thee be glory given! Word of the Father, now in flesh appearing: O come, let us adore Him, Christ the Lord.'
    ]
  });
  S.push({
    id: 'hark-the-herald-angels-sing', title: 'Hark! the Herald Angels Sing', lang: 'en', category: 'carol', season: 'christmas', level: 6,
    key: 'F', time: '4/4', tempo: 100,
    tune: 'MENDELSSOHN (Felix Mendelssohn, 1840; adapted by William H. Cummings, 1855)',
    credits: 'Words: Charles Wesley, 1739; altered by George Whitefield, 1753, and others. Music: Felix Mendelssohn, 1840, adapted by William H. Cummings, 1855.',
    origin: 'traditional',
    notes: 'Every line starts with the same rhythm: two quarters, a dotted quarter and an eighth (C, F, F. E). Count "1, 2, 3-and-4-AND". "Sing" and "rise" are slurred over two notes (A–G): play the second one softer. In "Christ is born" and "Glory to", one syllable takes two quick eighths (A–B♭): keep them light and even, without rushing.',
    story: 'Charles Wesley wrote "Hark, how all the welkin rings" in 1739; George Whitefield and others reshaped it into the words sung today. The music is from a festival cantata Mendelssohn wrote in 1840 for the 400th anniversary of Gutenberg\'s printing press. Mendelssohn is said to have felt it would never suit sacred words, but in 1855 William Cummings fitted Wesley\'s hymn to it, and the pairing has been sung ever since.',
    scripture: { ref: 'Luke 2:13–14 (KJV)', text: 'And suddenly there was with the angel a multitude of the heavenly host praising God, and saying, Glory to God in the highest, and on earth peace, good will toward men.' },
    rh: 'C4q F4q F4q. E4e | F4q A4q A4q G4q | C5q C5q C5q. Bb4e | A4q G4q A4h | C4q F4q F4q. E4e | F4q A4q A4q G4q | C5q G4q G4q. E4e | E4q D4q C4h | C5q C5q C5q F4q | Bb4q A4q A4q G4q | C5q C5q C5q F4q | Bb4q A4q A4q G4q | D5q D5q D5q C5q | Bb4q A4q Bb4h | G4q A4e Bb4e C5q. F4e | F4q G4q A4h | D5q. D5e D5q C5q | Bb4q A4q Bb4h | G4q A4e Bb4e C5q. F4e | F4q G4q F4h',
    chords: 'F | F:3 C:1 | F:2 C7:2 | F/C:1 C7:1 F:2 | F | Dm:1 F/C:1 Dm/B:1 G7/B:1 | Am:1 G/B:1 C:1 C/E:1 | Fmaj7:1 G7:1 C:2 | C:3 F/A:1 | C7/E:1 F:1 F/C:1 C:1 | C:3 F/A:1 | C7/E:1 F:1 F/C:1 C:1 | Bb | Gm/Bb:1 D7:1 Gm:2 | C7/Bb:2 F/A:1 F:1 | F/C:1 C7:1 F:2 | Bb | Gm/Bb:1 D7:1 Gm:2 | C/E:1 C7/Bb:1 F/A:1 F:1 | F/C:1 C7:1 F:2',
    verses: [
      "Hark! the her-ald an-gels sing, _ Glo-ry to the new-born King; Peace on earth, and mer-cy mild, _ God and sin-ners rec-on-ciled! Joy-ful, all ye na-tions, rise, _ Join the tri-umph of the skies; _ With th'an-gel-ic host pro-claim, Christ is _ born in Beth-le-hem! Hark! the her-ald an-gels sing, Glo-ry _ to the new-born King.",
      "Christ, by high-est heav'n a-dored, _ Christ, the ev-er-last-ing Lord; Late in time be-hold Him come, _ Off-spring of the Vir-gin's womb: Veiled in flesh the God-head see; _ Hail th'in-car-nate De-i-ty, _ Pleased as man with men to dwell, Je-sus _ our Em-man-u-el. Hark! the her-ald an-gels sing, Glo-ry _ to the new-born King.",
      "Hail, the heav'n-born Prince of Peace! _ Hail, the Sun of Right-eous-ness! Light and life to all He brings, _ Ris'n with heal-ing in His wings. Mild He lays His glo-ry by, _ Born that man no more may die, _ Born to raise the sons of earth, Born to _ give them sec-ond birth. Hark! the her-ald an-gels sing, Glo-ry _ to the new-born King."
    ]
  });
  S.push({
    id: 'joy-to-the-world', title: 'Joy to the World', lang: 'en', category: 'carol', season: 'christmas', level: 8,
    key: 'D', time: '2/4', tempo: 100,
    tune: 'ANTIOCH (arranged by Lowell Mason, 1839)',
    credits: 'Words: Isaac Watts, 1719 (from Psalm 98). Music: arranged by Lowell Mason, 1839.',
    origin: 'traditional',
    notes: 'The first line is the D major scale coming down a whole octave, from high D to middle D: start with the little finger and cross the 3rd finger over the thumb on the way down. The rhythm "dotted eighth – sixteenth" (long-short) comes again and again; keep the long note really long. Near the end the melody leaps from F♯ up to high D on "heav\'n" — move the whole hand, then walk back down to the last D.',
    story: 'Isaac Watts did not write a Christmas carol: in his 1719 book "The Psalms of David Imitated" this is his version of Psalm 98, a song of joy that the Lord comes to rule the earth. The tune was arranged and published by the American music teacher Lowell Mason in 1839; its phrases echo choruses from Handel\'s Messiah, and Mason labelled it as from Handel.',
    scripture: { ref: 'Psalm 98:4 (KJV)', text: 'Make a joyful noise unto the LORD, all the earth: make a loud noise, and rejoice, and sing praise.' },
    rh: 'D5q C#5e. B4s | A4q. G4e | F#4q E4q | D4q. A4e | B4q. B4e | C#5q. C#5e | D5h~ | D5q. D5e | D5e C#5e B4e A4e | A4e. G4s F#4e D5e | D5e C#5e B4e A4e | A4e. G4s F#4e F#4e | F#4e F#4e F#4e F#4s G4s | A4q. G4s F#4s | E4e E4e E4e E4s F#4s | G4q. F#4s E4s | F#4e D5q B4e | A4e. G4s F#4e G4e | F#4q E4q | D4h',
    chords: 'D | D:1.5 Em/G:0.5 | D/A:1 A7:1 | D | G | A | D | D | D | D | D | D | D | D | A | A7 | D:1.5 G/D:0.5 | D:1.5 Em/G:0.5 | D/A:1 A7:1 | D',
    verses: [
      "Joy to the world! the Lord is come; Let earth re-ceive her King; Let ev-'ry heart pre-pare Him room, And heav'n and na-ture sing, _ _ And heav'n and na-ture _ sing, And _ heav'n and na-ture _ sing, And _ heav'n, _ and heav'n, _ and _ na-ture sing.",
      "Joy to the earth! the Sav-iour reigns; Let men their songs em-ploy; While fields and floods, rocks, hills, and plains Re-peat the sound-ing joy, _ _ Re-peat the sound-ing _ joy, Re-_-peat the sound-ing _ joy, Re-_-peat, _ re-peat, _ the _ sound-ing joy.",
      'No more let sins and sor-rows grow, Nor thorns in-fest the ground; He comes to make His bless-ings flow Far as the curse is found, _ _ Far as the curse is _ found, Far _ as the curse is _ found, Far _ as, _ far as, _ the _ curse is found.',
      'He rules the world with truth and grace, And makes the na-tions prove The glo-ries of His right-eous-ness, And won-ders of His love, _ _ And won-ders of His _ love, And _ won-ders of His _ love, And _ won-_-ders, won-_-ders _ of His love.'
    ]
  });
  S.push({
    id: 'o-little-town-of-bethlehem', title: 'O Little Town of Bethlehem', lang: 'en', category: 'carol', season: 'christmas', level: 6,
    key: 'F', time: '4/4', tempo: 80,
    tune: 'ST. LOUIS (Lewis H. Redner, 1868)',
    credits: 'Words: Phillips Brooks, 1868. Music: Lewis H. Redner, 1868.',
    origin: 'traditional',
    notes: 'Bar 1 has a sharp: A A G♯ A — the G♯ is the black key just below A, a quick dip and back. In "Beth-le-hem" the melody falls from C all the way down to the D below: let the hand drop with it rather than stretching. The two eighths (E–F) belong to one word ("we", "-lent"): slur them gently. Line 3 is the calm, low line — play it softly before the last line rises again.',
    story: 'Phillips Brooks, rector of Holy Trinity Church in Philadelphia, visited Bethlehem on Christmas Eve 1865 and rode out to the shepherds\' fields. Three years later he wrote this carol for the children of his Sunday school, and the church organist, Lewis Redner, composed the tune; Redner said the melody came to him in the night just before it was first sung.',
    scripture: { ref: 'Micah 5:2 (KJV)', text: 'But thou, Bethlehem Ephratah, though thou be little among the thousands of Judah, yet out of thee shall he come forth unto me that is to be ruler in Israel; whose goings forth have been from of old, from everlasting.' },
    rh: 'A4q | A4q A4q G#4q A4q | C5q Bb4q D4q G4q | F4q E4e F4e G4q C4q | A4h. A4q | A4q A4q D5q C5q | C5q Bb4q D4q G4q | F4q E4e F4e A4q G4q | F4h. A4q | A4q A4q G4q F4q | E4h E4q E4q | D4q E4q F4q G4q | A4h. A4q | A4q A4q G#4q A4q | C5q Bb4q D4q D5q | C5q F4q A4q. G4e | F4h.',
    chords: 'F | F:2 Ddim:1 F:1 | F:1 C7/E:1 Dm:1 C7:1 | F:2 C7:2 | F | F:2 Bb:1 F/A:1 | F:1 C7/E:1 Dm:1 C7:1 | Dm:2 F/C:1 C7:1 | F | F:2 C:1 Dm:1 | A:2 A7:2 | Dm:2 F:1 C7:1 | F | F:2 Ddim:1 F:1 | F:1 C7/E:1 Dm:1 Bb:1 | F/C:3 C7:1 | F',
    verses: [
      'O lit-tle town of Beth-le-hem, How still we _ see thee lie! A-bove thy deep and dream-less sleep The si-lent _ stars go by; Yet in thy dark streets shin-eth The ev-er-last-ing Light; The hopes and fears of all the years Are met in thee to-night.',
      "For Christ is born of Ma-_-ry, And gath-ered _ all a-bove, While mor-tals sleep, the an-gels keep Their watch of _ won-d'ring love. O morn-ing stars, to-geth-er Pro-claim the ho-ly birth! And prais-es sing to God the King, And peace to men on earth.",
      "How si-lent-ly, how si-lent-ly, The won-drous _ gift is giv'n! So God im-parts to hu-man hearts The bless-ing _ of His heav'n. No ear may hear His com-ing, But in this world of sin, Where meek souls will re-ceive Him still, The dear Christ en-ters in.",
      'O ho-ly Child of Beth-le-hem! De-scend to _ us, we pray; Cast out our sin, and en-ter in, Be born in _ us to-day. We hear the Christ-mas an-gels The great glad tid-ings tell; O come to us, a-bide with us, Our Lord Em-man-u-el!'
    ],
    moreVerses: ['Where children pure and happy pray to the blessed Child, where misery cries out to Thee, Son of the undefiled; where charity stands watching and faith holds wide the door, the dark night wakes, the glory breaks, and Christmas comes once more.']
  });
  S.push({
    id: 'away-in-a-manger', title: 'Away in a Manger', lang: 'en', category: 'carol', season: 'christmas', level: 5,
    key: 'F', time: '3/4', tempo: 88,
    tune: 'MUELLER (James R. Murray, 1887)',
    credits: 'Words: anonymous; stanzas 1–2 printed in Philadelphia, 1885; stanza 3 by 1892. Music: James R. Murray, 1887.',
    origin: 'traditional',
    notes: 'A gentle lullaby in three: feel "ONE two three" and rock the wrist. The pairs of eighths (G–A, A–B♭) are sung to one word ("a", "no") — slur them, and remember that every B is B♭. "Crib for a" climbs C, C, D: shift the hand up early so the top D is easy, and let "bed" (B♭) ring for two full beats.',
    story: 'The first two stanzas appeared anonymously in a Lutheran children\'s book in Philadelphia in 1885; a legend that Martin Luther wrote them for his children grew from a later label, "Luther\'s Cradle Hymn", but there is no German original. The third stanza was added by 1892. James R. Murray published this tune in 1887; the name MUELLER was given to it later.',
    scripture: { ref: 'Luke 2:7 (KJV)', text: 'And she brought forth her firstborn son, and wrapped him in swaddling clothes, and laid him in a manger; because there was no room for them in the inn.' },
    rh: 'C4q | F4q F4q G4e A4e | F4q F4q A4e Bb4e | C5q C5q D5q | Bb4h G4e A4e | Bb4q Bb4q C5q | A4q A4q F4e A4e | G4q D4q F4q | E4h C4q | F4q F4q G4e A4e | F4q F4q A4e Bb4e | C5q C5q D5q | Bb4h G4e A4e | Bb4q Bb4q C5q | A4q A4q F4e A4e | G4q D4q E4q | F4h',
    chords: 'N | F | F | F:2 Bb:1 | Bb | Bb:2 C7:1 | F | G7 | C | F | F | F:2 Bb:1 | Bb | Bb:2 C7:1 | F | Gm7:2 C7:1 | F',
    verses: [
      'A-way in a _ man-ger, no _ crib for a bed, The _ lit-tle Lord Je-sus laid _ down His sweet head. The stars in the _ bright sky looked _ down where He lay, The _ lit-tle Lord Je-sus a-_-sleep on the hay.',
      'The cat-tle are _ low-ing, the _ ba-by a-wakes, But _ lit-tle Lord Je-sus no _ cry-ing He makes; I love Thee, Lord _ Je-sus! look _ down from the sky, And _ stay by my cra-dle till _ morn-ing is nigh.',
      'Be near me, Lord _ Je-sus; I _ ask Thee to stay Close _ by me for-ev-er, and _ love me, I pray; Bless all the dear _ chil-dren in _ Thy ten-der care, And _ take us to heav-en, to _ live with Thee there.'
    ]
  });
  S.push({
    id: 'away-in-a-manger-cradle-song', title: 'Away in a Manger (Cradle Song)', lang: 'en', category: 'carol', season: 'christmas', level: 5,
    key: 'F', time: '3/4', tempo: 84,
    tune: 'CRADLE SONG (William J. Kirkpatrick, 1895)',
    credits: 'Words: anonymous; stanzas 1–2 printed in Philadelphia, 1885; stanza 3 by 1892. Music: William J. Kirkpatrick, 1895.',
    origin: 'traditional',
    notes: 'The tune sung in Britain and Ireland. Each phrase starts with a long-short "dotted quarter, eighth" and then walks down by step: C B♭ A, A G F. The first line falls a whole octave from C to middle C, so start high with the little finger and let the hand move down. The third phrase repeats the first exactly — notice it and it is learned.',
    story: 'William J. Kirkpatrick, a Philadelphia musician who edited many gospel songbooks, published this melody in 1895. It became the usual tune for the carol in Britain and Ireland, while most American churches sing James R. Murray\'s melody of 1887. The words are the same anonymous American verses first printed in 1885.',
    scripture: { ref: 'Luke 2:12 (KJV)', text: 'And this shall be a sign unto you; Ye shall find the babe wrapped in swaddling clothes, lying in a manger.' },
    rh: 'C5q | C5q. Bb4e A4q | A4q. G4e F4q | F4q E4q D4q | C4h C4q | C4q. D4e C4q | C4q G4q E4q | D4q C4q F4q | A4h C5q | C5q. Bb4e A4q | A4q. G4e F4q | F4q E4q D4q | C4h C4q | Bb4q. A4e G4q | A4q G4q F4q | G4q D4q E4q | F4h',
    chords: 'N | F | F | Bb | F | C7 | C7 | Gm:1 C7:1 F:1 | F | F | F | Bb | F | Gm:2 C7:1 | F | C7 | F',
    verses: [
      'A-way in a man-ger, no crib for a bed, The lit-tle Lord Je-sus laid down His sweet head. The stars in the sky _ looked down where He lay, The lit-tle Lord Je-sus a-sleep on the hay.',
      'The cat-tle are low-ing, the ba-by a-wakes, But lit-tle Lord Je-sus no cry-ing He makes; I love Thee, Lord Je-sus! look down from the sky, And stay by my cra-dle till morn-ing is nigh.',
      'Be near me, Lord Je-sus; I ask Thee to stay Close by me for-ev-er, and love me, I pray; Bless all the dear chil-dren in Thy ten-der care, And take us to heav-en, to live with Thee there.'
    ]
  });
  S.push({
    id: 'angels-we-have-heard-on-high', title: 'Angels We Have Heard on High', lang: 'en', category: 'carol', season: 'christmas', level: 7,
    key: 'F', time: '4/4', tempo: 96,
    tune: 'GLORIA (French traditional carol melody)',
    credits: 'Words: French carol "Les anges dans nos campagnes", 18th century; English paraphrase by James Chadwick, 1862. Music: French traditional melody.',
    origin: 'traditional',
    notes: 'The verse is calm and stepwise. Then comes the famous "Glo-o-o-ria": one syllable over sixteen notes. The eighths fall in a sequence — the same four-note pattern three times, each starting one step lower (D C B♭ A, C B♭ A G, B♭ A G F). Practise one group at a time, slowly, keeping the hand in one place and the eighths perfectly even, then link them.',
    story: 'The carol comes from France, where "Les anges dans nos campagnes" was sung in the 18th century; its tune is traditional. James Chadwick, the first Catholic bishop of Hexham and Newcastle in England, wrote this free English version in 1862. The Latin refrain "Gloria in excelsis Deo" is the angels\' song from Luke 2.',
    scripture: { ref: 'Luke 2:15 (KJV)', text: 'And it came to pass, as the angels were gone away from them into heaven, the shepherds said one to another, Let us now go even unto Bethlehem, and see this thing which is come to pass, which the Lord hath made known unto us.' },
    rh: 'A4q A4q A4q C5q | C5q. Bb4e A4h | A4q G4q A4q C5q | A4q. G4e F4h | A4q A4q A4q C5q | C5q. Bb4e A4h | A4q G4q A4q C5q | A4q. G4e F4h | C5h D5e C5e Bb4e A4e | Bb4h C5e Bb4e A4e G4e | A4h Bb4e A4e G4e F4e | G4q. C4e C4h | F4q G4q A4q Bb4q | A4h G4h | C5h D5e C5e Bb4e A4e | Bb4h C5e Bb4e A4e G4e | A4h Bb4e A4e G4e F4e | G4q. C4e C4h | F4q G4q A4q Bb4q | A4h G4h | F4w',
    chords: 'F:2 Am:2 | Dm7:1 C7:1 F:2 | F:1 C:1 F:2 | F/C:1 C7:1 F:2 | F:2 Am:2 | Dm7:1 C7:1 F:2 | F:1 C:1 F:2 | F/C:1 C7:1 F:2 | F:2 Dm:2 | Gm:2 C:2 | F:2 Bb:2 | C/E:1 Dm7:1 C:1 C7/Bb:1 | F/A:1 C:1 F:1 Gm/Bb:1 | F/C:2 C:2 | F:2 Dm:2 | Gm:2 C:2 | F:2 Bb:2 | C/E:1 Dm7:1 C:1 C7/Bb:1 | F/A:1 C:1 F:1 Gm/Bb:1 | F/C:2 C:1 C7:1 | F',
    verses: [
      "An-gels we have heard on high, Sweet-ly sing-ing o'er the plains, And the moun-tains in re-ply Ech-o-ing their joy-ous strains. " + GLO + ' in ex-cel-sis De-o! ' + GLO + ' in ex-cel-sis De-_-o!',
      "Shep-herds, why this ju-bi-lee? Why your joy-ous strains pro-long? What the glad-some tid-ings be Which in-spire your heav'n-ly songs? " + GLO + ' in ex-cel-sis De-o! ' + GLO + ' in ex-cel-sis De-_-o!',
      'Come to Beth-le-hem and see Him whose birth the an-gels sing; Come, a-dore on bend-ed knee Christ the Lord, the new-born King. ' + GLO + ' in ex-cel-sis De-o! ' + GLO + ' in ex-cel-sis De-_-o!',
      'See Him in a man-ger laid, Whom the choirs of an-gels praise; Ma-ry, Jo-seph, lend your aid, While our heart in love we raise. ' + GLO + ' in ex-cel-sis De-o! ' + GLO + ' in ex-cel-sis De-_-o!'
    ]
  });
  S.push({
    id: 'god-rest-you-merry-gentlemen', title: 'God Rest You Merry, Gentlemen', lang: 'en', category: 'carol', season: 'christmas', level: 6,
    key: 'Em', time: '4/4', tempo: 104,
    tune: 'GOD REST YOU MERRY (English traditional melody)',
    credits: 'Words: English traditional carol, 18th century; text as in William Sandys, Christmas Carols Ancient and Modern, 1833. Music: English traditional melody.',
    origin: 'traditional',
    notes: 'A minor-key carol that turns bright in the refrain. The opening leaps from E up to B: put the thumb on E and reach B with the 3rd finger, ready to walk back down. In the refrain, "O tidings of comfort and joy" climbs to high E — keep the slurred pairs (G–A, B–A, B–C) smooth. In "comfort and joy" two quick eighths (G–F♯) lead into E: play them lightly, like a skip.',
    story: 'This is one of the oldest carols still sung, known in English broadsides of the 18th century and probably older. The comma belongs after "merry": "God rest you merry" meant "God keep you in good spirits". William Sandys printed it with this melody in his collection of 1833, and Charles Dickens quotes its first line in "A Christmas Carol" (1843).',
    scripture: { ref: 'Luke 2:10 (KJV)', text: 'And the angel said unto them, Fear not: for, behold, I bring you good tidings of great joy, which shall be to all people.' },
    rh: 'E4q | E4q B4q B4q A4q | G4q F#4q E4q D4q | E4q F#4q G4q A4q | B4h. E4q | E4q B4q B4q A4q | G4q F#4q E4q D4q | E4q F#4q G4q A4q | B4h. B4q | C5q A4q B4q C5q | D5q E5q B4q A4q | G4q E4q F#4q G4q | A4h G4q A4q | B4h C5q B4q | B4q A4q G4q F#4q | E4h G4e F#4e E4q | A4h G4q A4q | B4q C5q D5q E5q | B4q A4q G4q F#4q | E4h.',
    chords: 'Em | Em:2 B7:2 | Em:1 Bm:1 C:1 G:1 | C:1 B:1 Em:1 Am/C:1 | B:3 Em:1 | Em:2 B7:2 | Em:1 Bm:1 C:1 G:1 | C:1 B:1 Em:1 Am/C:1 | B:3 E:1 | Am:1 D/F#:1 G:1 C:1 | G7/B:1 C:1 G:1 B7:1 | Em:1 A7/E:1 D:1 G/B:1 | D:1 D7:1 Em:1 D/F#:1 | G:2 C:1 G:1 | G:1 D7/A:1 Em/B:1 B:1 | Em:3 A7/E:1 | D:1 D7/C:1 G/B:1 D7/A:1 | G:1 C/E:1 G/B:1 C:1 | G:1 D7/A:1 Em/B:1 B:1 | Em',
    verses: [
      "God rest you mer-ry, gen-tle-men, Let noth-ing you dis-may, For Je-sus Christ our Sav-i-our Was born up-on this day, To save us all from Sa-tan's pow'r When we were gone a-stray: O _ tid-ings of com-_-fort and joy, com-fort and joy, O _ tid-_-ings of com-_-fort and joy.",
      "From God our heav-en-ly Fa-ther A bless-ed an-gel came; And un-to cer-tain shep-_-herds Brought tid-ings of the same: How that in Beth-le-hem was born The Son of God by name: O _ tid-ings of com-_-fort and joy, com-fort and joy, O _ tid-_-ings of com-_-fort and joy.",
      'The shep-herds at those tid-_-ings Re-joic-ed much in mind, And left their flocks a-feed-_-ing In tem-pest, storm, and wind, And went to Beth-le-hem straight-way This bless-ed Babe to find: O _ tid-ings of com-_-fort and joy, com-fort and joy, O _ tid-_-ings of com-_-fort and joy.',
      'But when to Beth-le-hem they came, Where-at this In-fant lay, They found Him in a man-_-ger, Where ox-en feed on hay; His moth-er Ma-ry kneel-_-ing Un-to the Lord did pray: O _ tid-ings of com-_-fort and joy, com-fort and joy, O _ tid-_-ings of com-_-fort and joy.',
      'Now to the Lord sing prais-_-es, All you with-in this place, And with true love and broth-er-hood Each oth-er now em-brace; This ho-ly tide of Christ-_-mas All oth-er doth de-face: O _ tid-ings of com-_-fort and joy, com-fort and joy, O _ tid-_-ings of com-_-fort and joy.'
    ]
  });
  S.push({
    id: 'once-in-royal-davids-city', title: "Once in Royal David's City", lang: 'en', category: 'carol', season: 'christmas', level: 6,
    key: 'F', time: '4/4', tempo: 80,
    tune: 'IRBY (Henry J. Gauntlett, 1849)',
    credits: 'Words: Cecil F. Alexander, 1848. Music: Henry J. Gauntlett, 1849.',
    origin: 'traditional',
    notes: 'Starts with a two-beat pickup (C, E). Each bar has the rhythm "dotted quarter – eighth" then pairs of eighths slurred two to a syllable: F–E, F–G. Play each pair as "long-short", leaning on the first note. Line 3 ("Mary was that mother mild") jumps up to high D — prepare the hand during the half note before it.',
    story: 'Cecil Frances Alexander wrote this for her "Hymns for Little Children" (1848), a set of hymns explaining the Apostles\' Creed to children; this one teaches "born of the Virgin Mary". Henry Gauntlett set it to music the next year. Since 1919 the Festival of Nine Lessons and Carols at King\'s College, Cambridge, has opened with its first stanza sung by a single boy treble.',
    scripture: { ref: 'Luke 2:11 (KJV)', text: 'For unto you is born this day in the city of David a Saviour, which is Christ the Lord.' },
    rh: 'C4q E4q | F4q. F4e F4e E4e F4e G4e | G4q F4q F4q A4q | C5q. A4e A4e G4e F4e E4e | F4h C4q E4q | F4q. F4e F4e E4e F4e G4e | G4q F4q F4q A4q | C5q. A4e A4e G4e F4e E4e | F4h D5q D5q | C5q. F4e Bb4q Bb4q | A4h D5q D5q | C5q. A4e A4e G4e F4e E4e | F4h',
    chords: 'F:1 C7:1 | F:2 G7:2 | C:1 F:3 | C/E:1 F:1 Bb:1 C7:1 | F:3 C7:1 | F:2 G7:2 | C:1 F:3 | C/E:1 F:1 Bb:1 C7:1 | F:2 Bb:2 | F:1 F/A:1 Gm:1 C7:1 | F:2 Bb:2 | F:2 Bb:1 C7:1 | F',
    verses: [
      "Once in roy-al Da-_-vid's _ ci-ty Stood a low-ly cat-_-tle _ shed, Where a moth-er laid _ her _ ba-by In a man-ger for _ His _ bed: Ma-ry was that moth-er mild, Je-sus Christ her lit-_-tle _ Child.",
      'And through all His won-_-drous _ child-hood He would hon-our and _ o-_-bey, Love and watch the low-_-ly _ maid-en In whose gen-tle arms _ He _ lay: Chris-tian chil-dren all must be Mild, o-be-dient, good _ as _ He.',
      "And our eyes at last _ shall _ see Him, Through His own re-deem-_-ing _ love; For that Child so dear _ and _ gen-tle Is our Lord in heav'n _ a-_-bove: And He leads His chil-dren on To the place where He _ is _ gone.",
      "Not in that poor low-_-ly _ sta-ble, With the ox-en stand-_-ing _ by, We shall see Him; but _ in _ heav-en, Set at God's right hand _ on _ high; Where like stars His chil-dren crowned All in white shall wait _ a-_-round."
    ],
    moreVerses: [
      'He came down to earth from heaven, who is God and Lord of all, and His shelter was a stable, and His cradle was a stall; with the poor and mean and lowly lived on earth our Saviour holy.',
      'For He is our childhood\'s pattern; day by day like us He grew; He was little, weak and helpless, tears and smiles like us He knew; and He feeleth for our sadness, and He shareth in our gladness.'
    ]
  });

  S.push({
    id: 'it-came-upon-the-midnight-clear', title: 'It Came upon the Midnight Clear', lang: 'en', category: 'carol', season: 'christmas', level: 5,
    key: 'F', time: '4/4', tempo: 84,
    tune: 'NOEL (English traditional melody, adapted by Arthur Sullivan, 1874)',
    credits: 'Words: Edmund H. Sears, 1849. Music: English traditional melody, adapted and arranged by Arthur Sullivan, 1874.',
    origin: 'traditional',
    notes: 'This is the tune sung in Britain and the Commonwealth. Most American hymnals use Richard Storrs Willis\'s tune CAROL (1850) instead. Each pair of slurred eighths carries one word ("It", "To", "touch"): play them smoothly, the second note a little softer. Line 3 ("Peace on the earth") is the quiet, low line with one long-short rhythm (F. E). Line 4 begins with an octave leap from middle C to the C above, so move the whole hand up and do not stretch.',
    story: 'Edmund Hamilton Sears, a Unitarian minister in Massachusetts, wrote the poem in 1849. It says little about the manger. Instead it hears the angels\' song of peace above a world "at war with man", and some writers connect this with the troubled years after the Mexican–American War. Arthur Sullivan, of Gilbert and Sullivan, arranged this English melody for the words in 1874.',
    scripture: { ref: 'Luke 2:14 (KJV)', text: 'Glory to God in the highest, and on earth peace, good will toward men.' },
    rh: 'F4e G4e | A4q G4q F4q G4e A4e | Bb4q A4q G4q C5q | C5q A4q Bb4e C5e D5q | C5h. A4e Bb4e | C5q C5q A4q F4q | Bb4q A4q G4q F4e G4e | A4e Bb4e C5q A4q G4q | F4h. F4q | E4q D4q E4q G4q | F4q. E4e D4q A4q | G4q F4q E4q D4q | C4h. C4q | C5q Bb4q A4q G4e A4e | Bb4q A4q G4q F4e G4e | A4e Bb4e C5q A4q G4q | F4h.',
    chords: 'F | F:1 C/E:1 Dm:1 C:1 | Bb:1 F/A:1 Gm7:1 C:1 | F:1 F/A:1 Bb:1 G7:1 | C:3 C7:1 | F:2 Dm:2 | Gm/Bb:1 F/A:1 C:1 Dm:1 | F:1 Am:1 F/C:1 C7:1 | F | C:1 G:1 C:1 C7:1 | F:2 Bb:1 F/A:1 | C/E:1 Dm:1 C:1 G/B:1 | C:3 C7:1 | F:1 Gm:1 F/A:1 C:1 | Gm/Bb:1 F/A:1 C:1 Dm:1 | F:1 Am:1 F/C:1 C7:1 | F',
    verses: [
      "It _ came up-on the _ mid-night clear, That glo-rious song _ of old, From _ an-gels bend-ing near the earth To _ touch _ their harps of gold: “Peace on the earth, good will to men, From heav'n's all-gra-cious King.” The world in sol-emn _ still-ness lay To _ hear _ the an-gels sing.",
      "Still _ through the clo-ven _ skies they come With peace-ful wings _ un-furled, And _ still their heav'n-ly mu-sic floats O'er _ all _ the wea-ry world; A-bove its sad and low-ly plains They bend on hov-'ring wing, And ev-er o'er its _ Ba-bel-sounds The _ bless-_-ed an-gels sing.",
      'But _ with the woes of _ sin and strife The world has suf-_-fered long; Be-_-neath the an-gel-strain have rolled Two _ thou-_-sand years of wrong; And man, at war with man, hears not The love-song which they bring; O hush the noise, ye _ men of strife, And _ hear _ the an-gels sing!',
      "And _ ye, be-neath life's _ crush-ing load, Whose forms are bend-_-ing low, Who _ toil a-long the climb-ing way With _ pain-_-ful steps and slow, Look now! for glad and gold-en hours Come swift-ly on the wing; O rest be-side the _ wea-ry road, And _ hear _ the an-gels sing!",
      "For _ lo! the days are _ has-t'ning on, By proph-et bards _ fore-told, When _ with the ev-er-cir-cling years Comes _ round _ the age of gold; When peace shall o-ver all the earth Its an-cient splen-dours fling, And the whole world give _ back the song Which _ now _ the an-gels sing."
    ]
  });

  // ---------------------------------------------------------------- Epiphany
  S.push({
    id: 'we-three-kings', title: 'We Three Kings of Orient Are', lang: 'en', category: 'carol', season: 'christmas', level: 5,
    key: 'Em', time: '3/4', tempo: 120,
    tune: 'KINGS OF ORIENT (John H. Hopkins Jr., 1857)',
    credits: 'Words and music: John H. Hopkins Jr., 1857.',
    origin: 'traditional',
    notes: 'The verse is in E minor and swings like a camel ride: long-short, long-short. The refrain changes to G major — bright and open. "O star of wonder" begins with a held F♯ (pause on it), then the melody keeps returning to G: G–G, G–D, G–E. Count the rests at the end of each line: they are part of the music.',
    story: 'John Henry Hopkins Jr., an Episcopal clergyman, wrote both words and music around 1857 for a Christmas pageant at the General Theological Seminary in New York, and published it in 1863. The three kings each sing a stanza about their gift: gold for a king, frankincense for God, and myrrh, used in burial, pointing to Christ\'s death.',
    scripture: { ref: 'Matthew 2:11 (KJV)', text: 'And when they were come into the house, they saw the young child with Mary his mother, and fell down, and worshipped him: and when they had opened their treasures, they presented unto him gifts; gold, and frankincense, and myrrh.' },
    rh: 'B4h A4q | G4h E4q | F#4q G4q F#4q | E4h Rq | B4h A4q | G4h E4q | F#4q G4q F#4q | E4h Rq | G4h G4q | A4h A4q | B4h B4q | D5q C5q B4q | A4q B4q A4q | G4h F#4q | E4h Rq | F#4h A4q | G4h G4q | G4h D4q | G4h E4q | G4h Rq | G4h G4q | G4h D4q | G4h E4q | G4h Rq | G4h G4q | A4h B4q | C5h B4q | A4h B4q | G4h G4q | G4h D4q | G4h E4q | G4h.',
    chords: 'Em | Em | B7 | Em | Em | Em | B7 | Em | Em | D | G | G | Am | Em:2 B7:1 | Em | D7 | G | G | C | G | G | G | C | G | Em | D:2 G:1 | C:2 G:1 | D:2 G:1 | G:2 C:1 | G | C | G',
    fermatas: [45],
    verses: [
      'We three kings of O-ri-ent are, Bear-ing gifts we tra-verse a-far, Field and foun-tain, moor and moun-_-tain, Fol-low-ing yon-der star. O _ star of won-der, star of night, Star with roy-al beau-ty bright, West-ward lead-ing, still pro-ceed-ing, Guide us to Thy per-fect light.',
      'Born a King on Beth-le-hem plain, Gold I bring to crown Him a-gain, King for-ev-er, ceas-ing nev-_-er O-ver us all to reign. O _ star of won-der, star of night, Star with roy-al beau-ty bright, West-ward lead-ing, still pro-ceed-ing, Guide us to Thy per-fect light.',
      'Frank-in-cense to of-fer have I; In-cense owns a De-i-ty nigh; Prayer and prais-ing, all men rais-_-ing, Wor-ship Him, God on high. O _ star of won-der, star of night, Star with roy-al beau-ty bright, West-ward lead-ing, still pro-ceed-ing, Guide us to Thy per-fect light.',
      'Myrrh is mine: its bit-ter per-fume Breathes a life of gath-er-ing gloom; Sor-row-ing, sigh-ing, bleed-ing, dy-ing, Sealed in the stone-cold tomb. O _ star of won-der, star of night, Star with roy-al beau-ty bright, West-ward lead-ing, still pro-ceed-ing, Guide us to Thy per-fect light.'
    ],
    moreVerses: ['Glorious now behold Him arise, King and God and Sacrifice; Heav\'n sings Alleluia: Alleluia the earth replies.']
  });

  // ---------------------------------------------------------------- Easter
  S.push({
    id: 'thine-be-the-glory', title: 'Thine Be the Glory', lang: 'en', category: 'hymn', season: 'easter', level: 7,
    key: 'D', time: '4/4', tempo: 100,
    tune: 'MACCABAEUS (George F. Handel, 1747)',
    credits: 'Words: Edmond L. Budry, 1884 ("À toi la gloire"); English by Richard B. Hoyle, 1923. Music: George F. Handel, from the oratorio Judas Maccabaeus, 1747.',
    origin: 'traditional',
    notes: 'A march: firm, steady quarter notes. Many syllables are sung over two slurred eighths (E–F♯, G–A on "ris-en"): play each pair smoothly with neighbouring fingers. The third line moves into B minor and the fourth uses G♯ (the black key below A) — watch for it in "grave-clothes" and "body". The refrain is the same music as the first two lines.',
    story: 'Edmond Budry, a Swiss pastor in Vevey, wrote the French Easter hymn "À toi la gloire" in 1884, and Richard Hoyle, an English Baptist minister, translated it in 1923. The tune comes from Handel\'s chorus "See, the conqu\'ring hero comes!", which he used in his oratorio Judas Maccabaeus; with these words it became one of the best-loved Easter hymns.',
    scripture: { ref: '1 Corinthians 15:55 (KJV)', text: 'O death, where is thy sting? O grave, where is thy victory?' },
    rh: 'A4h F#4q. G4e | A4h D4h | E4e F#4e G4e A4e G4q F#4q | E4w | F#4e G4e A4e B4e A4q A4q | D5h A4h | G4q F#4e E4e E4q. D4e | D4w | F#4e E4e F#4e G4e F#4q F#4q | E4h D4h | G4q F#4q E4q D4q | C#4w | D4e C#4e D4e E4e D4q D4q | B4h G#4h | A4q B4e A4e G#4q. A4e | A4w | A4h F#4q. G4e | A4h D4h | E4e F#4e G4e A4e G4q F#4q | E4w | F#4e G4e A4e B4e A4q A4q | D5h A4h | G4q F#4e E4e E4q. D4e | D4w',
    chords: 'D:2 D/F#:1 A7/E:1 | D:2 D/F#:2 | Em7:2 A7:1 D:1 | A | D:2 D/F#:1 A:1 | D/F#:2 D:2 | A7/E:1 D/F#:1 A7:2 | D | D | A7:2 Bm:2 | Em:1 Bm/D:1 Em:1 Bm:1 | F# | Bm | E/G#:2 E7:2 | F#m:1 Bm/D:1 E:2 | A | D:2 D/F#:1 A7/E:1 | D:2 D/F#:2 | Em7:2 A7:1 D:1 | A | D:2 D/F#:1 A:1 | D/F#:2 D:2 | A7/E:1 D/F#:1 A7:2 | D',
    verses: [
      "Thine be the glo-ry, ri-_-sen, _ con-qu'ring Son; End-_-less _ is the vic-t'ry Thou o'er _ death hast won; An-_-gels _ in bright rai-ment rolled the stone a-way, Kept _ the _ fold-ed grave-clothes where Thy _ bo-dy lay. Thine be the glo-ry, ri-_-sen, _ con-qu'ring Son; End-_-less _ is the vic-t'ry Thou o'er _ death hast won.",
      "Lo! Je-sus meets us, ris-_-en _ from the tomb; Lov-_-ing-_-ly He greets us, scat-ters _ fear and gloom; Let _ the _ Church with glad-ness hymns of tri-umph sing, For _ her _ Lord now liv-eth; death hath _ lost its sting. Thine be the glo-ry, ri-_-sen, _ con-qu'ring Son; End-_-less _ is the vic-t'ry Thou o'er _ death hast won.",
      "No more we doubt Thee, glo-_-rious _ Prince of life; Life _ is _ naught with-out Thee: aid us _ in our strife; Make _ us _ more than con-qu'rors, through Thy death-less love; Bring _ us _ safe through Jor-dan to Thy _ home a-bove. Thine be the glo-ry, ri-_-sen, _ con-qu'ring Son; End-_-less _ is the vic-t'ry Thou o'er _ death hast won."
    ]
  });

  // ---------------------------------------------------------------- Harvest
  S.push({
    id: 'come-ye-thankful-people-come', title: 'Come, Ye Thankful People, Come', lang: 'en', category: 'hymn', season: 'harvest', level: 6,
    key: 'F', time: '4/4', tempo: 100,
    tune: "ST. GEORGE'S WINDSOR (George J. Elvey, 1858)",
    credits: 'Words: Henry Alford, 1844, revised 1865. Music: George J. Elvey, 1858.',
    origin: 'traditional',
    notes: 'Every line begins with the same bright "dotted quarter – eighth" (A. A): count "1-and-2" and keep it crisp. Watch for the B natural in line 4 ("Ere the winter"): a white key this time, not B♭ — it leads up to C. Line 7 starts on high D: shift the hand up during the half note before it.',
    story: 'Henry Alford, later Dean of Canterbury, wrote this harvest hymn in 1844 and revised it in 1865. After thanking God for the gathered crops, it turns to Jesus\' parable of the wheat and the tares and the final harvest. The tune was written by George Elvey, organist of St George\'s Chapel at Windsor Castle, and is named after it.',
    scripture: { ref: 'Mark 4:28 (KJV)', text: 'For the earth bringeth forth fruit of herself; first the blade, then the ear, after that the full corn in the ear.' },
    rh: 'A4q. A4e C5q A4q | F4q G4q A4h | A4q. A4e C5q A4q | F4q G4q A4h | A4q. A4e Bb4q Bb4q | G4q. G4e A4h | A4q B4q C5q F4q | E4q D4q C4h | E4q. E4e G4q E4q | F4q G4q A4h | A4q. A4e C5q A4q | Bb4q C5q D5h | D5q. D5e Bb4q G4q | C5q. C5e A4h | Bb4q D5q C5q F4q | A4q G4q F4h',
    chords: 'F:2 C/E:1 F:1 | Dm:1 C:1 F:2 | F:2 C/E:1 F:1 | Dm:1 Gm/Bb:1 A:2 | Dm:2 Gm:2 | C:2 F:2 | F:1 G7/D:1 C/E:1 Dm/F:1 | C/G:1 G7:1 C:2 | C:3 C7/Bb:1 | F/A:1 C7/G:1 F:2 | F:3 F7/Eb:1 | Bb/D:1 F7/C:1 Bb:2 | D/F#:1 D:1 Gm:2 | C/E:1 C:1 F:2 | Bb/D:1 Bb:1 F/A:1 Dm:1 | F/C:1 C7:1 F:2',
    verses: [
      "Come, ye thank-ful peo-ple, come, Raise the song of har-vest home! All is safe-ly gath-ered in, Ere the win-ter storms be-gin; God, our Mak-er, doth pro-vide For our wants to be sup-plied; Come to God's own tem-ple, come; Raise the song of har-vest home!",
      "We our-selves are God's own field, Fruit un-to His praise to yield; Wheat and tares to-geth-er sown, Un-to joy or sor-row grown; First the blade, and then the ear, Then the full corn shall ap-pear; Grant, O har-vest Lord, that we Whole-some grain and pure may be.",
      'For the Lord our God shall come, And shall take the har-vest home; From His field shall in that day All of-fen-ces purge a-way, Giv-ing an-gels charge at last In the fire the tares to cast; But the fruit-ful ears to store In the gar-ner ev-er-more.',
      "Then, thou Church tri-um-phant, come, Raise the song of har-vest home! All be safe-ly gath-ered in, Free from sor-row, free from sin, There, for-ev-er pur-i-fied, In God's gar-ner to a-bide; Come, ten thou-sand an-gels, come, Raise the glo-rious har-vest home!"
    ]
  });
})();
