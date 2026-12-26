/* Skillful Hands — The great hymns of the Church. All texts and tunes public domain. */
(function () {
  const S = (window.SH = window.SH || { levels: [], songs: [] }).songs;

  // ---------------------------------------------------------------- Holy, Holy, Holy (NICAEA)
  S.push({
    id: 'holy-holy-holy', title: 'Holy, Holy, Holy! Lord God Almighty', lang: 'en', category: 'hymn', level: 5, key: 'D', time: '4/4', tempo: 96,
    tune: 'NICAEA (John B. Dykes, 1861)', credits: 'Words: Reginald Heber, 1826. Music: John B. Dykes, 1861.', origin: 'traditional',
    notes: 'The first line climbs the D major chord, D – F♯ – A, one step for each "holy"; then come long, steady notes. Many notes repeat: keep the finger on the key and let it rise just enough to strike again. In bar 7 the tune drops to low E on "song" and jumps back up a fourth to A — let the thumb take the E. Count the dotted rhythm (long–short) in bars 5, 7, 11 and 15 carefully.',
    story: 'Reginald Heber wrote this text for Trinity Sunday while he was vicar of Hodnet in Shropshire; it was published in 1826, shortly after his death in India, where he had become Bishop of Calcutta. John Bacchus Dykes composed NICAEA for the first edition of Hymns Ancient and Modern (1861) and named it after the Council of Nicaea (AD 325), whose creed is a cornerstone of the Church\'s confession of the Trinity. Every line of Heber\'s text ends on the same "ee" sound as "holy".',
    scripture: { ref: 'Revelation 4:8 (KJV)', text: 'And the four beasts had each of them six wings about him; and they were full of eyes within: and they rest not day and night, saying, Holy, holy, holy, Lord God Almighty, which was, and is, and is to come.' },
    rh: 'D4q D4q F#4q F#4q | A4h A4h | B4h B4q B4q | A4h F#4h | A4q. A4e A4q A4q | D5h C#5q A4q | E4q A4q B4q. A4e | A4w | D4q D4q F#4q F#4q | A4h A4h | B4q. B4e B4q B4q | A4h A4h | D5h A4q A4q | B4h F#4h | G4q E4q E4q. D4e | D4w',
    chords: 'D:2 Bm:2 | A:1 A7:1 D:2 | G:3 A7/G:1 | D | A/C#:2 D:1 A/C#:1 | Bm:1 E7/B:1 A/C#:1 D:1 | A/E:2 E7:2 | A:2 A7:2 | D:2 Bm:2 | A:1 A7:1 D:2 | G:3 A7/G:1 | D | Bm:1 G/B:1 D/F#:1 D7/F#:1 | G:2 D:1 D7:1 | G:2 A7:2 | D',
    verses: [
      'Ho-ly, ho-ly, ho-ly! Lord God Al-might-y! Ear-ly in the morn-ing our song shall rise to Thee; Ho-ly, ho-ly, ho-ly! mer-ci-ful and might-y! God in three Per-sons, bless-ed Trin-i-ty!',
      'Ho-ly, ho-ly, ho-ly! all+the saints a-dore Thee, Cast-ing down their gold-en crowns+a-round the glass-y sea; Cher-u-bim and ser-a+phim fall-ing down be-fore Thee, Which wert, and art, and ev-er-more shalt be.',
      'Ho-ly, ho-ly, ho-ly! though+the dark-ness hide Thee, Though the eye of sin-ful man+Thy glo-ry may not see; On-ly Thou art ho-ly; there is none be-side Thee, Per-fect in pow\'r, in love, and pu-ri-ty.',
      'Ho-ly, ho-ly, ho-ly! Lord God Al-might-y! All Thy works shall praise Thy name,+in earth, and sky, and sea; Ho-ly, ho-ly, ho-ly! mer-ci-ful and might-y! God in three Per-sons, bless-ed Trin-i-ty!'
    ]
  });

  // ---------------------------------------------------------------- Praise to the Lord, the Almighty (LOBE DEN HERREN)
  S.push({
    id: 'praise-to-the-lord-almighty', title: 'Praise to the Lord, the Almighty', lang: 'en', category: 'hymn', level: 6, key: 'G', time: '3/4', tempo: 104,
    tune: 'LOBE DEN HERREN (Stralsund Gesangbuch, 1665)', credits: 'Words: Joachim Neander, 1680; English by Catherine Winkworth, 1863. Music: Stralsund Gesangbuch, 1665.', origin: 'traditional',
    notes: 'The tune opens like a trumpet call: G, G, then a leap up a fifth to D. Bars 1–6 are played twice (for the first two lines of each verse). Bar 13 strikes high D three times and climbs to E, the top of the tune. The last line walks straight up the scale from D to B — thumb on D, fingers 2 and 3, then tuck the thumb under onto G and carry on 2, 3.',
    story: 'Joachim Neander, a young Reformed teacher and preacher in Düsseldorf and Bremen, published "Lobe den Herren" in 1680, the year he died at about thirty; it paraphrases Psalms 103 and 150. Catherine Winkworth\'s English translation appeared in 1863. The melody, probably based on a folk song, had been printed at Stralsund in 1665; J. S. Bach built his cantata BWV 137 on it.',
    scripture: { ref: 'Psalm 103:1 (KJV)', text: 'Bless the LORD, O my soul: and all that is within me, bless his holy name.' },
    fermatas: [15, 33, 39, 48, 60],
    rh: 'G4q G4q D5q | B4q. A4e G4q | F#4q E4q D4q | E4q F#4q G4q | A4h. | G4h. | G4q G4q D5q | B4q. A4e G4q | F#4q E4q D4q | E4q F#4q G4q | A4h. | G4h. | D5q D5q D5q | E5h. | B4q. C5e D5q | D5q. C5e B4q | A4h. | D4q E4q F#4q | G4q A4q B4q | A4h. | G4h.',
    chords: 'G:1 Em:1 D/F#:1 | G:1 D7:1 Em:1 | Bm:1 C:1 G:1 | C:1 D7:1 G:1 | Dsus4:1 D:2 | G | G:1 Em:1 D/F#:1 | G:1 D7:1 Em:1 | Bm:1 C:1 G:1 | C:1 D7:1 G:1 | Dsus4:1 D:2 | G | G:1 D:1 G:1 | C | G:2 D:1 | G | D | G/B:1 C:1 D7:1 | Em:1 D:1 G:1 | Dsus4:1 D:2 | G',
    verses: [
      'Praise to the Lord, the Al-might-y, the King of cre-a-tion! O my soul, praise Him, for He is thy health and sal-va-tion! All ye who hear, Now to His tem-ple draw near; Join me in glad ad-o-ra-tion!',
      'Praise to the Lord, who o\'er all things so won-drous-ly reign-eth, Shel-ters thee un-der His wings, yea, so gent-ly sus-tain-eth! Hast thou not seen How thy de-sires e\'er have been Grant-ed in what He or-dain-eth?',
      'Praise to the Lord, who doth pros-per thy work and de-fend thee; Sure-ly His good-ness and mer-cy here dai-ly at-tend thee. Pon-der a-new What the Al-might-y can do, If with His love He be-friend thee.',
      'Praise to the Lord! O let all that is in me a-dore Him! All that hath life and breath, come now with prais-es be-fore Him! Let the A-men Sound from His peo-ple a-gain: Glad-ly for aye we a-dore Him.'
    ]
  });

  // ---------------------------------------------------------------- Guide Me, O Thou Great Jehovah (CWM RHONDDA)
  S.push({
    id: 'guide-me-o-thou-great-jehovah', title: 'Guide Me, O Thou Great Jehovah', lang: 'en', category: 'hymn', level: 6, key: 'G', time: '4/4', tempo: 84,
    tune: 'CWM RHONDDA (John Hughes, 1907)', credits: 'Words: William Williams, 1745 (Welsh); English by Peter Williams, 1771, and William Williams, 1772. Music: John Hughes, 1907.', origin: 'traditional',
    notes: 'In bars 2 and 6 four quick eighth notes carry just two syllables ("great Je-"): play them in pairs, smoothly, with fingers 2-1 then 2-3. "Bread of heaven" is a sequence — the same rhythm starts on A, then one step higher on B. In bar 11 high D is struck six times and then held for a whole bar: keep the hand still and count four full beats (many choirs let the lower voices echo "want no more" here).',
    story: 'William Williams of Pantycelyn, the great hymn-writer of the Welsh revival, published the Welsh text "Arglwydd, arwain trwy\'r anialwch" in 1745; Peter Williams published an English translation in 1771, and Williams issued his own English version the next year; the stanzas sung today come from both. John Hughes wrote CWM RHONDDA ("Rhondda Valley") for a hymn festival at Pontypridd in South Wales, and it reached its present form in 1907, when he played it at the opening of the organ of Capel Rhondda in Hopkinstown. The words follow Israel through the wilderness: manna from heaven, water from the rock, the pillar of cloud and fire, and the crossing of the Jordan.',
    scripture: { ref: 'Isaiah 58:11 (KJV)', text: 'And the LORD shall guide thee continually, and satisfy thy soul in drought, and make fat thy bones: and thou shalt be like a watered garden, and like a spring of water, whose waters fail not.' },
    rh: 'D4q E4q D4q. G4e | G4e F#4e G4e A4e B4q A4q | B4q G4q E4q C5q | B4q A4q G4h | D4q E4q D4q. G4e | G4e F#4e G4e A4e B4q A4q | B4q C5q D5q C5e A4e | G4q F#4q G4h | A4q. B4e C5q A4q | B4q. C5e D5q B4q | D5q. D5e D5e D5e D5e D5e | D5w | D5q. C5e B4e D5e C5e A4e | G4q F#4q G4h',
    chords: 'G:1 C:1 G/B:2 | G:2 G/D:1 D:1 | G:1 C/E:1 C:1 Am7:1 | G/D:1 D7:1 G:2 | G:1 C:1 G/B:2 | G:2 G/D:1 D:1 | G:1 C/E:1 G/B:1 C:1 | G/D:1 D:1 G:2 | D:2 D7:1 D/F#:1 | G | G/B:2 D7/A:1 D/F#:1 | D7 | G/B:2 G:1 C:1 | G/D:1 D7:1 G:2',
    verses: [
      'Guide me, O Thou great _ Je-_-ho-vah, Pil-grim through this bar-ren land; I am weak, but Thou _ art _ might-y; Hold me with Thy _ pow\'r-ful hand: Bread of hea-ven, bread of hea-ven, Feed me till I want no more; Feed me till _ I _ want no more.',
      'O-pen now the crys-_-tal _ foun-tain, Whence the heal-ing stream doth flow; Let the fire and cloud-_-y _ pil-lar Lead me all my _ jour-ney through: Strong De-liv-\'rer, strong De-liv-\'rer, Be Thou still my strength and shield; Be Thou still _ my _ strength and shield.',
      'When I tread the verge _ of _ Jor-dan, Bid my anx-ious fears sub-side; Death of death, and hell\'s _ De-_-struc-tion, Land me safe on _ Ca-naan\'s side: Songs of prais-es, songs of prais-es, I will ev-er give to Thee; I will ev-_-er _ give to Thee.'
    ]
  });

  // ---------------------------------------------------------------- Glorious Things of Thee Are Spoken (AUSTRIA)
  S.push({
    id: 'glorious-things', title: 'Glorious Things of Thee Are Spoken', lang: 'en', category: 'hymn', level: 8, key: 'F', time: '4/4', tempo: 88,
    tune: 'AUSTRIA (Franz Joseph Haydn, 1797)', credits: 'Words: John Newton, 1779. Music: Franz Joseph Haydn, 1797.', origin: 'traditional',
    notes: 'The tune begins on beat 3: the dotted quarter and eighth (F–G) are a half-bar pickup, and every line after that also starts mid-bar. Many syllables are sung over two notes (G–E, A–F): slur each pair smoothly. In bar 11 B natural (not B♭) leads up to C; in bar 14 two sixteenth notes (A–B♭) slip quickly up to the last line. The range is wide, from middle C to high F, so move the whole hand rather than stretching.',
    story: 'Joseph Haydn composed this melody in 1797 as an anthem for the Austrian Emperor Francis II, and soon afterwards wrote variations on it in his "Emperor" String Quartet. John Newton, the former slave-ship captain who also wrote "Amazing Grace", published "Glorious things of thee are spoken" in the Olney Hymns of 1779, drawing on Psalm 87 and on Isaiah\'s pictures of Zion. Newton\'s words and Haydn\'s tune have long been sung together, especially in English-speaking churches.',
    scripture: { ref: 'Psalm 87:3 (KJV)', text: 'Glorious things are spoken of thee, O city of God. Selah.' },
    rh: 'F4q. G4e | A4q G4q Bb4q A4q | G4e E4e F4q D5q C5q | Bb4q A4q G4q A4e F4e | C5h F4q. G4e | A4q G4q Bb4q A4q | G4e E4e F4q D5q C5q | Bb4q A4q G4q A4e F4e | C5h G4q A4q | G4e E4e C4q Bb4q A4q | G4e E4e C4q C5q Bb4q | A4q. A4e B4q B4e C5e | C5h F5q. E5e | E5e D5e C5q D5q. C5e | C5e Bb4e A4q G4q. A4s Bb4s | C5e D5e Bb4e G4e F4q G4e F4e | F4h',
    chords: 'F | F:1 C/E:1 C7:1 F/A:1 | C7:1 F:1 Bb:1 F:1 | Bb:1 F:1 C:1 F:1 | C:2 F:2 | F:1 C/E:1 C7:1 F/A:1 | C7:1 F:1 Bb:1 F:1 | Bb:1 F:1 C:1 F:1 | C | C:2 C7:1 F:1 | C:3 C7:1 | F:2 G7:2 | C:2 F:2 | C7:1 F:1 Bb:2 | F:2 C7:2 | F:1 Gm:1 F/C:1 C7:1 | F',
    verses: [
      'Glo-rious things of thee are spo-_-ken, Zi-on, cit-y of our _ God; He whose word can-not be bro-_-ken Formed thee for His own a-_-bode: On the Rock _ of A-ges found-_-ed, What can shake thy sure re-_-pose? With sal-va-_-tion\'s walls sur-round-_-ed, Thou may\'st _ smile _ at _ all thy _ foes.',
      'See, the streams of liv-ing wa-_-ters, Spring-ing from e-ter-nal _ love, Well sup-ply thy sons and daugh-_-ters, And all fear of want re-_-move: Who can faint, _ while such a riv-_-er Ev-er flows their thirst t\'as-_-suage? Grace which, like _ the Lord, the Giv-_-er, Nev-er _ fails _ from _ age to _ age.',
      'Round each hab-i-ta-tion hov-_-\'ring, See the cloud and fire ap-_-pear For a glo-ry and a cov-_-\'ring, Show-ing that the Lord is _ near: Thus de-riv-_-ing from their ban-_-ner Light by night and shade by _ day, Safe they feed _ up-on the man-_-na Which He _ gives _ them _ when they _ pray.'
    ]
  });

  // ---------------------------------------------------------------- Come, Thou Fount of Every Blessing (NETTLETON)
  S.push({
    id: 'come-thou-fount', title: 'Come, Thou Fount of Every Blessing', lang: 'en', category: 'hymn', level: 7, key: 'D', time: '3/4', tempo: 100,
    tune: 'NETTLETON (Wyeth\'s Repository of Sacred Music, Part Second, 1813)', credits: 'Words: Robert Robinson, 1757. Music: American folk hymn, from Wyeth\'s Repository of Sacred Music, Part Second, 1813.', origin: 'traditional',
    notes: 'Every phrase starts with two quick eighth notes that lead into a strong first beat — "Come, Thou | FOUNT". The same four-bar phrase comes three times (bars 1–4, 5–8 and 13–16); only bars 9–12 are new. There the little turn A–B–C♯ (an eighth and two sixteenths) springs up to high D: play it lightly with fingers 1-2-3 and land on D with 4.',
    story: 'Robert Robinson wrote this hymn in 1757, aged 22, a few years after his conversion under the preaching of George Whitefield; he later became a Baptist pastor in Cambridge. "Here I raise mine Ebenezer" recalls the stone Samuel set up after a victory, naming it "stone of help". The tune NETTLETON is an American folk melody first printed in Wyeth\'s Repository of Sacred Music, Part Second (1813); it is named after the evangelist Asahel Nettleton.',
    scripture: { ref: '1 Samuel 7:12 (KJV)', text: 'Then Samuel took a stone, and set it between Mizpeh and Shen, and called the name of it Ebenezer, saying, Hitherto hath the LORD helped us.' },
    rh: 'F#4e E4e | D4q D4q F#4e A4e | E4q E4q F#4e A4e | B4q A4q F#4e E4e | D4h F#4e E4e | D4q D4q F#4e A4e | E4q E4q F#4e A4e | B4q A4q F#4e E4e | D4h A4e B4s C#5s | D5q C#5q B4e A4e | B4e A4e F#4q A4e B4s C#5s | D5q C#5q B4e A4e | D5h F#4e E4e | D4q D4q F#4e A4e | E4q E4q F#4e A4e | B4q A4q F#4e E4e | D4h',
    chords: 'N | D | A | G:1 D:1 A:1 | D | D | A | G:1 D:1 A:1 | D:2 A:1 | D:1 A:1 G:1 | G:1 D:1 A:1 | D:1 A:1 G:1 | D | D | A | G:1 D:1 A:1 | D',
    verses: [
      'Come, Thou Fount of ev-\'ry bless-ing, Tune my heart to sing Thy grace; Streams of mer-cy, nev-er ceas-ing, Call for songs of loud-est praise. Teach me _ some me-lo-dious son-_-net, Sung by _ flam-ing tongues a-bove. Praise the mount! I\'m fixed up-on it, Mount of Thy re-deem-ing love.',
      'Here I raise mine Eb-en-e-zer; Hith-er by Thy help I\'m come; And I hope, by Thy good pleas-ure, Safe-ly to ar-rive at home. Je-sus _ sought me when a stran-_-ger, Wan-d\'ring _ from the fold of God; He, to res-cue me from dan-ger, In-ter-posed His pre-cious blood.',
      'O to grace how great a debt-or Dai-ly I\'m con-strained to be! Let Thy good-ness, like a fet-ter, Bind my wan-d\'ring heart to Thee. Prone to _ wan-der, Lord, I feel _ it, Prone to _ leave the God I love; Here\'s my heart, O take and seal it, Seal it for Thy courts a-bove.'
    ]
  });

  // ---------------------------------------------------------------- All Creatures of Our God and King (LASST UNS ERFREUEN)
  S.push({
    id: 'all-creatures-of-our-god', title: 'All Creatures of Our God and King', lang: 'en', category: 'hymn', level: 7, key: 'Eb', time: '3/2', tempo: 60,
    tune: 'LASST UNS ERFREUEN (Geistliche Kirchengesäng, Cologne, 1623)', credits: 'Words: William H. Draper, 1919, after St Francis of Assisi, "Canticle of the Sun", 1225. Music: Geistliche Kirchengesäng, Cologne, 1623, in the 1625 form.', origin: 'traditional',
    notes: 'Count three big half-note beats in each bar; the quarter notes move two to a beat. The whole tune is built from four little phrases: a rising line from low E♭ (bars 1–4), a falling line from high E♭ (bars 7–10), and two "Alleluia" figures, one high (E♭–D–C–B♭) and one low (A♭–G–F–E♭). Pause on the held B♭ at the end of bar 6 before the second half. The last "Alleluia" stretches "lu" across a whole bar (three half-note beats) — hold it full length.',
    story: 'The melody first appeared in a Catholic hymnbook printed in Cologne in 1623, set to a German song of rejoicing with "Alleluia" after every line; Ralph Vaughan Williams made it famous in English churches through The English Hymnal (1906). William Henry Draper, an English clergyman, paraphrased the "Canticle of the Sun" of St Francis of Assisi — he is said to have written it for a children\'s Whitsuntide festival at Leeds — and it was printed in 1919. Like Psalm 148, it calls on sun, moon, wind, water, fire and earth to praise their Maker.',
    scripture: { ref: 'Psalm 148:3 (KJV)', text: 'Praise ye him, sun and moon: praise him, all ye stars of light.' },
    rh: 'Eb4h | Eb4q F4q G4q Eb4q G4q Ab4q | Bb4w Eb4h | Eb4q F4q G4q Eb4q G4q Ab4q | Bb4w Eb5q D5q | C5h Bb4h Eb5q D5q | C5h Bb4h Eb5h | Eb5q Bb4q Bb4q Ab4q G4q Ab4q | Bb4w Eb5h | Eb5q Bb4q Bb4q Ab4q G4q Ab4q | Bb4w Ab4q G4q | F4h Eb4h Ab4q G4q | F4h Eb4h Eb5q D5q | C5h Bb4h Eb5q D5q | C5h Bb4h Ab4q G4q | F4w. | Eb4w',
    fermatas: [34],
    chords: 'Eb | Eb:2 Cm:2 Ab:2 | Bb:4 Eb:2 | Eb:2 Cm:2 Ab:2 | Eb | Ab:2 Eb:4 | Ab:2 Eb:4 | Eb:2 Bb7:2 Eb:2 | Bb:4 Eb:2 | Eb:2 Bb7:2 Eb:2 | Eb:4 Ab:2 | Bb:2 Eb:2 Ab:2 | Bb:2 Eb:4 | Ab:2 Eb:4 | Ab:2 Eb:2 Ab:2 | Bb7 | Eb',
    verses: [
      'All crea-tures of our God and King, Lift up your voice and with us sing, Al-le-lu-ia! Al-le-lu-ia! Thou burn-ing sun with gold-en beam, Thou sil-ver moon with soft-er gleam! O _ praise Him! O _ praise Him! Al-le-lu-ia! Al-le-lu-ia! Al-le-lu-ia!',
      'Thou rush-ing wind that art so strong, Ye clouds that sail in heav\'n a-long, O _ praise Him! Al-le-lu-ia! Thou ris-ing morn, in praise re-joice, Ye lights of eve-ning, find a voice! O _ praise Him! O _ praise Him! Al-le-lu-ia! Al-le-lu-ia! Al-le-lu-ia!',
      'Thou flow-ing wa-ter, pure and clear, Make mu-sic for thy Lord to hear, Al-le-lu-ia! Al-le-lu-ia! Thou fire so mas-ter-ful and bright, That giv-est man both warmth and light! O _ praise Him! O _ praise Him! Al-le-lu-ia! Al-le-lu-ia! Al-le-lu-ia!',
      'Dear moth-er earth, who day by day Un-fold-est bless-ings on our way, O _ praise Him! Al-le-lu-ia! The flow\'rs and fruits that in thee grow, Let them His glo-ry al-so show: O _ praise Him! O _ praise Him! Al-le-lu-ia! Al-le-lu-ia! Al-le-lu-ia!',
      'Let all things their Cre-a-tor bless, And wor-ship Him in hum-ble-ness, O _ praise Him! Al-le-lu-ia! Praise, praise the Fa-ther, praise the Son, And praise the Spir-it, Three in One! O _ praise Him! O _ praise Him! Al-le-lu-ia! Al-le-lu-ia! Al-le-lu-ia!'
    ],
    moreVerses: [
      'And all ye men of tender heart, forgiving others, take your part, O sing ye! Alleluia! Ye who long pain and sorrow bear, praise God and on Him cast your care! O praise Him! O praise Him! Alleluia! Alleluia! Alleluia!',
      'And thou, most kind and gentle death, waiting to hush our latest breath, O praise Him! Alleluia! Thou leadest home the child of God, and Christ our Lord the way hath trod. O praise Him! O praise Him! Alleluia! Alleluia! Alleluia!'
    ]
  });
})();
