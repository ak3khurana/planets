/* Pattern library. Every groove, fill, reading line and rudiment in the course.
   Symbols: x hit  X accent  g ghost  o open hi-hat  f flam  d drag  z buzz  - rest
   bpm: [starting tempo, goal tempo]. For 6/8, 9/8, 12/8 the beat is the dotted quarter;
   for 5/8 and 7/8 it is the eighth note.                                              */
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});
  const L = [];
  const P = (o) => { L.push(o); return o; };
  const alt = (n, a, b) => Array.from({ length: n }, (_, i) => (i % 2 ? b || 'L' : a || 'R')).join(' ');

  /* ============================ LEVEL 1 ============================ */
  P({ id: 'L1-01', level: 1, cat: 'technique', title: 'Quarter notes on the snare', ts: '4/4', grid: 4, bpm: [60, 100],
    tracks: { SN: 'xxxx' }, stick: 'R L R L',
    tip: 'Count aloud “1, 2, 3, 4”. Let each stroke rebound to the same height.' });
  P({ id: 'L1-02', level: 1, cat: 'technique', title: 'Eighth notes, hand to hand', ts: '4/4', grid: 8, bpm: [60, 120],
    tracks: { SN: 'xxxxxxxx' }, stick: alt(8),
    tip: 'Say “1 & 2 & 3 & 4 &”. Right hand lands on the numbers, left hand on the “&”.' });
  P({ id: 'L1-03', level: 1, cat: 'reading', title: 'Reading: quarters and eighths', ts: '4/4', grid: 8, bpm: [60, 96],
    tracks: { SN: 'x-x-xxx-|xxx-xxxx' }, stick: 'R - R - R L R - | R L R - R L R L',
    tip: 'Keep the hands moving “in the air” during the gaps so your time never stops.' });
  P({ id: 'L1-04', level: 1, cat: 'groove', title: 'The quarter-note beat (backbeat)', ts: '4/4', grid: 4, bpm: [60, 100],
    tracks: { HH: 'xxxx', SN: '-x-x', BD: 'x-x-' },
    tip: 'Kick on 1 and 3, snare on 2 and 4, hi-hat on every beat. This is the heartbeat of most music.' });
  P({ id: 'L1-05', level: 1, cat: 'groove', title: 'The foundational 8th-note rock beat', ts: '4/4', grid: 8, bpm: [60, 120],
    tracks: { HH: 'xxxxxxxx', SN: '--x---x-', BD: 'x---x---' },
    tip: 'Right hand: hi-hat eighths. Left hand: snare on 2 and 4. Right foot: kick on 1 and 3.' });
  P({ id: 'L1-06a', level: 1, cat: 'groove', title: 'Kick variation A (1, 3, &3)', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { HH: 'xxxxxxxx', SN: '--x---x-', BD: 'x---xx--' } });
  P({ id: 'L1-06b', level: 1, cat: 'groove', title: 'Kick variation B (1, &2, 3)', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { HH: 'xxxxxxxx', SN: '--x---x-', BD: 'x--xx---' } });
  P({ id: 'L1-06c', level: 1, cat: 'groove', title: 'Kick variation C (1, &1, 3)', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { HH: 'xxxxxxxx', SN: '--x---x-', BD: 'xx--x---' } });
  P({ id: 'L1-06d', level: 1, cat: 'groove', title: 'Kick variation D (1, &2, 3, &3)', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { HH: 'xxxxxxxx', SN: '--x---x-', BD: 'x--xxx--' } });
  P({ id: 'L1-07', level: 1, cat: 'groove', title: 'Crash on beat one', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { CR: 'x-------', HH: '-xxxxxxx', SN: '--x---x-', BD: 'x---x---' },
    tip: 'On beat 1 the right hand moves to the crash pad, then straight back to the hi-hat on the “&”.' });
  P({ id: 'L1-08', level: 1, cat: 'fill', title: 'First fill: snare eighths on 3 and 4', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { CR: 'x-------|--------', HH: '-xxxxxxx|xxxx----', SN: '--x---x-|--x-xxxx', BD: 'x---x---|x-------' },
    stick: '- - - - - - - - | - - - - R L R L',
    tip: 'The fill ends on the “&” of 4; the crash lands on the next beat 1. Never rush into the crash.' });
  P({ id: 'L1-09', level: 1, cat: 'fill', title: 'Around the toms in eighths', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { CR: 'x-------|--------', HH: '-xxxxxxx|xxxx----', SN: '--x---x-|--x-----', T1: '--------|----xx--', T2: '--------|------xx', BD: 'x---x---|x-------' },
    stick: '- - - - - - - - | - - - - R L R L' });
  P({ id: 'L1-10', level: 1, cat: 'phrase', title: 'Four-bar phrase: three grooves and a fill', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: {
      CR: 'x-------|--------|--------|--------',
      HH: '-xxxxxxx|xxxxxxxx|xxxxxxxx|--------',
      SN: '--x---x-|--x---x-|--x---x-|xxxx----',
      T1: '--------|--------|--------|----xx--',
      T2: '--------|--------|--------|------xx',
      BD: 'x---x---|x---x---|x---x---|--------' },
    tip: 'Most hymns and songs are built from 4- and 8-bar phrases. Feel where the phrase ends.' });
  P({ id: 'L1-11', level: 1, cat: 'worship', title: 'Hymn waltz: “boom–chick–chick”', ts: '3/4', grid: 4, bpm: [66, 100],
    tracks: { HH: 'xxx', SN: '-xx', BD: 'x--' },
    tip: 'Kick on 1, light snare with the hi-hat on 2 and 3. Play the snare softly; the congregation leads, you support.' });
  P({ id: 'L1-12', level: 1, cat: 'worship', title: 'Flowing 3/4: kick on 1, snare on 3', ts: '3/4', grid: 8, bpm: [66, 96],
    tracks: { HH: 'xxxxxx', SN: '----x-', BD: 'x-----' },
    tip: 'A gentle, singable 3/4 for hymns such as Amazing Grace or Be Thou My Vision.' });
  P({ id: 'L1-13', level: 1, cat: 'reading', title: 'Reading: quarter notes and quarter rests', ts: '4/4', grid: 4, bpm: [60, 100],
    tracks: { SN: 'xx-x|x-x-|xxx-|-x-x' }, count: true,
    tip: 'Count every beat aloud, especially the rests. Silence has to be counted too.' });
  P({ id: 'L1-14', level: 1, cat: 'reading', title: 'Reading: eighths and eighth rests', ts: '4/4', grid: 8, bpm: [60, 100],
    tracks: { SN: 'x-xxx-x-|xx-xx-x-|x-x-xxxx|xxx-x---' } });

  /* ============================ LEVEL 2 ============================ */
  P({ id: 'L2-01', level: 2, cat: 'groove', title: '16th-note hi-hat (one hand)', ts: '4/4', grid: 16, bpm: [50, 92],
    tracks: { HH: 'xxxxxxxxxxxxxxxx', SN: '----x-------x---', BD: 'x-------x-------' },
    tip: 'Relax the wrist; use the rebound. If tension creeps in, drop the tempo.' });
  P({ id: 'L2-02', level: 2, cat: 'groove', title: 'Two-handed 16th hi-hat', ts: '4/4', grid: 16, bpm: [60, 110],
    tracks: { HH: 'xxxx-xxxxxxx-xxx', SN: '----x-------x---', BD: 'x-------x-------' }, stick: alt(16),
    tip: 'Hands alternate R L on the hi-hat; the right hand moves to the snare on 2 and 4.' });
  P({ id: 'L2-03a', level: 2, cat: 'groove', title: '16th kick A (1, a, 3)', ts: '4/4', grid: 16, bpm: [60, 100],
    tracks: { HH: 'x-x-x-x-x-x-x-x-', SN: '----x-------x---', BD: 'x--x----x-------' } });
  P({ id: 'L2-03b', level: 2, cat: 'groove', title: '16th kick B (1, 3, a)', ts: '4/4', grid: 16, bpm: [60, 100],
    tracks: { HH: 'x-x-x-x-x-x-x-x-', SN: '----x-------x---', BD: 'x-------x--x----' } });
  P({ id: 'L2-03c', level: 2, cat: 'groove', title: '16th kick C (1, a of 2, 3)', ts: '4/4', grid: 16, bpm: [60, 100],
    tracks: { HH: 'x-x-x-x-x-x-x-x-', SN: '----x-------x---', BD: 'x------xx-------' } });
  P({ id: 'L2-03d', level: 2, cat: 'groove', title: '16th kick D (1, a, &2, 3)', ts: '4/4', grid: 16, bpm: [60, 100],
    tracks: { HH: 'x-x-x-x-x-x-x-x-', SN: '----x-------x---', BD: 'x--x--x-x-------' } });
  P({ id: 'L2-04', level: 2, cat: 'groove', title: 'Open hi-hat on the “&” of 4', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { HH: 'xxxxxxxo', SN: '--x---x-', BD: 'x---x---', HP: 'x-------' },
    tip: 'Lift the left foot for the open note (o), and close it exactly on beat 1.' });
  P({ id: 'L2-05', level: 2, cat: 'groove', title: 'Open hi-hat on the “&” of 2 and 4', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { HH: 'xxxoxxxo', SN: '--x---x-', BD: 'x---x---', HP: 'x---x---' } });
  P({ id: 'L2-06', level: 2, cat: 'coordination', title: 'Feet together: kick 1 & 3, hi-hat foot 2 & 4', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { SN: 'xxxxxxxx', BD: 'x---x---', HP: '--x---x-' }, stick: alt(8),
    tip: 'The feet “walk” left–right while the hands play steady eighths.' });
  const ladderPos = [1, 3, 5, 7, 4, 6];
  const ladderName = ['&1', '&2', '&3', '&4', '3', '4'];
  ladderPos.forEach((pos, i) => {
    const bd = ['x', '-', '-', '-', '-', '-', '-', '-'];
    bd[pos] = 'x';
    P({ id: 'L2-07' + 'abcdef'[i], level: 2, cat: 'coordination', title: 'Kick ladder: 1 + ' + ladderName[i], ts: '4/4', grid: 8, bpm: [60, 110],
      tracks: { HH: 'xxxxxxxx', SN: '--x---x-', BD: bd.join('') } });
  });
  P({ id: 'L2-08', level: 2, cat: 'groove', title: '6/8 ballad', ts: '6/8', grid: 8, bpm: [40, 66],
    tracks: { HH: 'xxxxxx', SN: '---x--', BD: 'x-----' },
    tip: 'Two felt beats per bar, each divided in three: “1 & a 2 & a”.' });
  P({ id: 'L2-09', level: 2, cat: 'groove', title: '6/8 with a pickup kick', ts: '6/8', grid: 8, bpm: [40, 66],
    tracks: { HH: 'xxxxxx', SN: '---x--', BD: 'x----x' } });
  P({ id: 'L2-10', level: 2, cat: 'groove', title: '12/8 gospel ballad', ts: '12/8', grid: 8, bpm: [44, 70],
    tracks: { HH: 'xxxxxxxxxxxx', SN: '---x-----x--', BD: 'x----xx-----' },
    tip: 'Four big beats, each a triplet. Lean gently into beats 2 and 4.' });
  P({ id: 'L2-11', level: 2, cat: 'groove', title: 'The shuffle', ts: '4/4', grid: 12, bpm: [70, 130],
    tracks: { HH: 'x-xx-xx-xx-x', SN: '---x-----x--', BD: 'x-----x-----' },
    tip: 'Eighths are “swung”: long–short, the second note on the last partial of the triplet.' });
  P({ id: 'L2-12', level: 2, cat: 'groove', title: 'Half-time feel', ts: '4/4', grid: 16, bpm: [60, 100],
    tracks: { HH: 'x-x-x-x-x-x-x-x-', SN: '--------x-------', BD: 'x-----x---------' },
    tip: 'Same tempo, but the snare moves to beat 3. Big, spacious, perfect for a bridge.' });
  P({ id: 'L2-13', level: 2, cat: 'fill', title: 'One-beat 16th fill', ts: '4/4', grid: 16, bpm: [60, 110],
    tracks: { CR: 'x---------------|----------------', HH: '--x-x-x-x-x-x-x-|x-x-x-x-x-x-----', SN: '----x-------x---|----x-------xxxx', BD: 'x-------x-------|x-------x-------' },
    stick: '- - - - - - - - - - - - - - - - | - - - - - - - - - - - - R L R L' });
  P({ id: 'L2-14', level: 2, cat: 'fill', title: 'Two-beat fill: snare to toms', ts: '4/4', grid: 16, bpm: [60, 110],
    tracks: { CR: 'x---------------|----------------', HH: '--x-x-x-x-x-x-x-|x-x-x-x---------', SN: '----x-------x---|----x---xxxx----', T1: '----------------|------------xx--', T2: '----------------|--------------xx', BD: 'x-------x-------|x---------------' },
    stick: '- - - - - - - - - - - - - - - - | - - - - - - - - R L R L R L R L' });
  P({ id: 'L2-15', level: 2, cat: 'fill', title: 'Full-bar 16th fill around the kit', ts: '4/4', grid: 16, bpm: [56, 104],
    tracks: { CR: 'x---------------|----------------', HH: '--x-x-x-x-x-x-x-|----------------', SN: '----x-------x---|xxxx------------', T1: '----------------|----xxxx--------', T2: '----------------|--------xxxxxxxx', BD: 'x-------x-------|----------------' },
    stick: '- - - - - - - - - - - - - - - - | ' + alt(16) });
  P({ id: 'L2-16', level: 2, cat: 'fill', title: 'Triplet fill', ts: '4/4', grid: 12, bpm: [56, 96],
    tracks: { CR: 'x-----------|------------', HH: '---x--x--x--|x--x--------', SN: '---x-----x--|---x--xxx---', T1: '------------|---------xx-', T2: '------------|-----------x', BD: 'x-----x-----|x-----------' },
    stick: '- - - - - - - - - - - - | - - - - - - R L R L R L' });
  P({ id: 'L2-17', level: 2, cat: 'technique', title: 'Accent movement (16ths)', ts: '4/4', grid: 16, bpm: [56, 100],
    tracks: { SN: 'XxxxXxxxXxxxXxxx|xXxxxXxxxXxxxXxx|xxXxxxXxxxXxxxXx|xxxXxxxXxxxXxxxX' }, stick: alt(64),
    tip: 'Accents from about 12 inches; taps from 2–3 inches. Down-stroke on the accent, up-stroke before it.' });
  P({ id: 'L2-18', level: 2, cat: 'phrase', title: 'Ensemble hits: crash + kick, then groove', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { CR: 'x--x--x-|x-------', HH: '--------|-xxxxxxx', SN: '--------|--x---x-', BD: 'x--x--x-|x---x---' },
    tip: 'Band “hits” must be exactly together. Count the rests inside them.' });
  P({ id: 'L2-19', level: 2, cat: 'reading', title: 'Reading: sixteenth-note rhythms', ts: '4/4', grid: 16, bpm: [50, 90],
    tracks: { SN: 'xxxxx-x-xxxxx---|x-xxx-xxxx-xx---|xxxxxxxxx-xxx-x-|xx-xxx-xx-x-x---' } });

  /* ============================ LEVEL 3: STYLES ============================ */
  P({ id: 'L3-01', level: 3, cat: 'worship', style: 'Worship ballad', title: 'Worship ballad — verse', ts: '4/4', grid: 16, bpm: [62, 76],
    tracks: { HH: 'x---x---x---x---', SN: '--------x-------', BD: 'x-----x---------' },
    tip: 'Quarter-note hi-hat, snare on 3. Leave space for the words.' });
  P({ id: 'L3-02', level: 3, cat: 'worship', style: 'Worship ballad', title: 'Worship ballad — chorus', ts: '4/4', grid: 16, bpm: [62, 76],
    tracks: { HH: 'x-x-x-x-x-x-x-x-', SN: '----x-------x---', BD: 'x-----x-x-------' },
    tip: 'The lift into the chorus comes from eighth-note hi-hat and the snare moving to 2 and 4.' });
  P({ id: 'L3-03', level: 3, cat: 'worship', style: 'Anthem build', title: 'Bridge build: floor-tom drive', ts: '4/4', grid: 8, bpm: [68, 80],
    tracks: { T2: 'xxxxxxxx', BD: 'x-x-x-x-' },
    tip: 'Tom 2 eighths over a steady quarter-note kick. Grow from soft to strong over 4 or 8 bars.' });
  P({ id: 'L3-04', level: 3, cat: 'worship', style: 'Anthem build', title: 'Final chorus: four on the floor', ts: '4/4', grid: 8, bpm: [68, 132],
    tracks: { CR: 'x-------', HH: '-xxxxxxx', SN: '--x---x-', BD: 'x-x-x-x-' } });
  P({ id: 'L3-05', level: 3, cat: 'worship', style: 'Hymn intro', title: 'Tom swell into a downbeat', ts: '4/4', grid: 16, bpm: [60, 80], loop: false,
    tracks: { T2: 'ggggggggxxxxxxxX|----------------', CR: '----------------|x---------------', BD: '----------------|x---------------' },
    stick: alt(16) + ' | - - - - - - - - - - - - - - - -',
    tip: 'A substitute for a mallet cymbal roll: soft single strokes on Tom 2 that grow into the crash.' });
  P({ id: 'L3-06', level: 3, cat: 'style', style: 'Country', title: 'Country train beat', ts: '4/4', grid: 16, bpm: [90, 160],
    tracks: { SN: 'ggggXgggggggXggg', BD: 'x-------x-------' }, stick: alt(16),
    tip: 'Even 16ths on the snare, accents on 2 and 4. The taps stay very low.' });
  P({ id: 'L3-07', level: 3, cat: 'style', style: 'Southern gospel', title: 'Two-beat with off-beat hi-hat', ts: '4/4', grid: 8, bpm: [100, 180],
    tracks: { HH: '-x-x-x-x', SN: '--x---x-', BD: 'x---x---' },
    tip: 'Kick with the bass on 1 and 3; the hi-hat “chick” on every “&” gives the bounce.' });
  P({ id: 'L3-08', level: 3, cat: 'style', style: 'Gospel shuffle', title: 'Gospel shuffle with ghost notes', ts: '4/4', grid: 12, bpm: [70, 120],
    tracks: { HH: 'x-xx-xx-xx-x', SN: '--gX-g--gX-g', BD: 'x-----x-x---' },
    tip: 'Ghost notes are felt more than heard. Keep them under the hi-hat in volume.' });
  P({ id: 'L3-09', level: 3, cat: 'style', style: 'March', title: 'Processional march cadence', ts: '4/4', grid: 16, bpm: [96, 120],
    tracks: { CR: 'x---------------|----------------', SN: 'X-xxX-xxX-x-X---|X-xxX-xxXxxxX---', BD: 'x---x---x---x---|x---x---x---x---' },
    stick: 'R - R L R - R L R - R - R - - - | R - R L R - R L R L R L R - - -',
    tip: 'Right hand on every downbeat and “&”, left hand on the “e” and “a”. Dignified, never hurried.' });
  P({ id: 'L3-10', level: 3, cat: 'style', style: 'Swing', title: 'Swing time on the hi-hat', ts: '4/4', grid: 12, bpm: [80, 160],
    tracks: { HH: 'x--x-xx--x-x', BD: 'g--g--g--g--', HP: '---x-----x--' },
    tip: '“Ding, ding-a ding, ding-a.” Kick feathered very softly on every beat; foot on 2 and 4.' });
  P({ id: 'L3-11', level: 3, cat: 'style', style: 'Bossa nova', title: 'Bossa nova (two bars)', ts: '4/4', grid: 8, bpm: [110, 140],
    tracks: { HH: 'xxxxxxxx|xxxxxxxx', SN: 'x--x--x-|--x--x--', BD: 'x--xx--x|x--xx--x' },
    tip: 'Play the snare pattern lightly (choose a rim or side-stick sound if one of your kits has it).' });
  P({ id: 'L3-12', level: 3, cat: 'style', style: 'Funk / R&B', title: '16th groove with ghost notes', ts: '4/4', grid: 16, bpm: [70, 100],
    tracks: { HH: 'x-x-x-x-x-x-x-x-', SN: '----X--g-g--X--g', BD: 'x-x-------x--x--' } });
  P({ id: 'L3-13', level: 3, cat: 'style', style: 'Celebration', title: 'Driving quarter-note snare', ts: '4/4', grid: 8, bpm: [110, 150],
    tracks: { HH: 'xxxxxxxx', SN: 'x-x-x-x-', BD: 'x--xx---' },
    tip: 'Snare on all four beats, backbeats a little stronger. Joyful choir and gospel songs.' });
  P({ id: 'L3-14', level: 3, cat: 'worship', style: 'Hymn 3/4', title: 'Moving 3/4 for a full verse', ts: '3/4', grid: 8, bpm: [80, 112],
    tracks: { HH: 'xxxxxx', SN: '--x-x-', BD: 'x----x' } });
  P({ id: 'L3-15', level: 3, cat: 'worship', style: 'Hymn 6/8', title: '6/8 lilt (carol or lullaby feel)', ts: '6/8', grid: 8, bpm: [40, 58],
    tracks: { HH: 'x--x--', SN: '---x--', BD: 'x-----' },
    tip: 'Very light. Hi-hat only on the two big beats. Suits Silent Night–style carols.' });
  P({ id: 'L3-16', level: 3, cat: 'worship', style: 'Hymn 9/8', title: '9/8 hymn feel', ts: '9/8', grid: 8, bpm: [44, 62],
    tracks: { HH: 'xxxxxxxxx', SN: '------x--', BD: 'x--------' },
    tip: 'Three big beats, each a triplet. Common in older gospel hymns written in 9/8.' });
  P({ id: 'L3-17', level: 3, cat: 'reading', title: 'Reading: syncopation', ts: '4/4', grid: 8, bpm: [60, 110],
    tracks: { SN: 'x--x--x-|-x-x-xx-|x-x--xx-|-xx-x---' }, tip: 'Count every “&” aloud; feel the notes that fall between beats.' });

  /* ============================ LEVEL 4 ============================ */
  P({ id: 'L4-01', level: 4, cat: 'advanced', style: 'Odd meter', title: '5/4 groove (felt 3 + 2)', ts: '5/4', grid: 8, bpm: [70, 140],
    tracks: { HH: 'xxxxxxxxxx', SN: '----x---x-', BD: 'x-----x---' } });
  P({ id: 'L4-02', level: 4, cat: 'advanced', style: 'Odd meter', title: '7/8 groove (2 + 2 + 3)', ts: '7/8', grid: 8, groups: [2, 2, 3], bpm: [140, 240],
    tracks: { HH: 'xxxxxxx', SN: '--x---x', BD: 'x---x--' }, tip: 'Count “1 2, 1 2, 1 2 3” — or “quick, quick, slow”.' });
  P({ id: 'L4-03', level: 4, cat: 'advanced', style: 'Linear', title: 'Linear fill: R L K', ts: '4/4', grid: 16, bpm: [60, 110],
    tracks: { CR: 'x---------------|----------------', HH: '--x-x-x-x-x-x-x-|----------------', SN: '----x-------x---|xx-------x------', T1: '----------------|---xx-----x-x---', T2: '----------------|------xx-----x--', BD: 'x-------x-------|--x--x--x--x--xx' },
    stick: '- - - - - - - - - - - - - - - - | R L K R L K R L K R L K R L K K',
    tip: 'No two limbs strike together. Groups of three across a 4/4 bar create a rolling, cross-rhythmic sound.' });
  P({ id: 'L4-04', level: 4, cat: 'advanced', style: 'Linear', title: 'Linear groove', ts: '4/4', grid: 16, bpm: [60, 100],
    tracks: { HH: '-xx--x-x-xx--x-x', SN: '---gX------gX---', BD: 'x-----x-x-----x-' } });
  P({ id: 'L4-05', level: 4, cat: 'advanced', style: 'Polyrhythm', title: 'Polyrhythm 3 against 2', ts: '4/4', grid: 12, groups: [2, 2], bpm: [60, 120],
    tracks: { HH: 'x-x-x-x-x-x-', BD: 'x--x--x--x--' }, tip: 'Hands: quarter-note triplets. Feet: quarter notes. Say “Pass the gol-den but-ter”.' });
  P({ id: 'L4-06', level: 4, cat: 'advanced', style: 'Polyrhythm', title: 'Polyrhythm 4 against 3', ts: '3/4', grid: 16, bpm: [50, 100],
    tracks: { HH: 'x---x---x---', BD: 'x--x--x--x--' }, tip: 'Hands on the three quarter notes; kick on four evenly spaced dotted eighths.' });
  P({ id: 'L4-07', level: 4, cat: 'advanced', style: 'Polyrhythm', title: 'Hemiola: 3/4 over 6/8', ts: '6/8', grid: 8, bpm: [50, 80],
    tracks: { HH: 'x-x-x-', BD: 'x--x--' } });
  P({ id: 'L4-08', level: 4, cat: 'advanced', style: 'Rudimental groove', title: 'Paradiddle groove', ts: '4/4', grid: 16, bpm: [60, 100],
    tracks: { HH: 'x-xx-x--x-xx-x--', SN: '-g--X-gg-g--X-gg', BD: 'x-------x-------' }, stick: 'R L R R L R L L R L R R L R L L',
    tip: 'Right hand on the hi-hat, left hand on the snare; accents fall on 2 and 4 by themselves.' });
  P({ id: 'L4-09', level: 4, cat: 'advanced', style: 'Rudimental groove', title: 'Flam accents around the toms', ts: '4/4', grid: 12, bpm: [50, 96],
    tracks: { SN: 'fxx------fxx', T1: '---fxx------', T2: '------fxx---' }, stick: 'lR L R rL R L lR L R rL R L' });
  P({ id: 'L4-10', level: 4, cat: 'advanced', style: 'Gospel chops (tasteful)', title: 'Sextuplet fill: R L K', ts: '4/4', grid: 24, bpm: [56, 90],
    tracks: {
      CR: 'x-----------------------|------------------------',
      HH: '---x--x--x--x--x--x--x--|------------------------',
      SN: '------x-----------x-----|xx-xx-------------------',
      T1: '------------------------|------xx-xx-------------',
      T2: '------------------------|------------xx-xx-xx-xx-',
      BD: 'x-----------x-----------|--x--x--x--x--x--x--x--x' },
    stick: '- - - - - - - - - - - - - - - - - - - - - - - - | R L K R L K R L K R L K R L K R L K R L K R L K' });
  P({ id: 'L4-11', level: 4, cat: 'advanced', style: 'Pedal technique', title: 'Single-pedal 16th doubles', ts: '4/4', grid: 16, bpm: [60, 100],
    tracks: { HH: 'x-x-x-x-x-x-x-x-', SN: '----x-------x---', BD: 'xx-----xx-------' }, tip: 'Heel–toe or slide technique. Both notes even in volume.' });
  P({ id: 'L4-12', level: 4, cat: 'advanced', style: 'Displacement', title: 'Rock beat displaced by one 16th', ts: '4/4', grid: 16, bpm: [60, 100],
    tracks: { HH: '-x-x-x-x-x-x-x-x', SN: '-----x-------x--', BD: '-x-------x------' },
    tip: 'Keep the click on the beat while the groove sits one sixteenth late. Superb for internal time.' });
  P({ id: 'L4-13', level: 4, cat: 'advanced', style: 'Groupings', title: 'Groups of three across 4/4', ts: '4/4', grid: 16, bpm: [60, 110],
    tracks: { SN: 'Xxx'.repeat(16), BD: 'x---'.repeat(12) }, stick: alt(48),
    tip: 'The accent pattern realigns with beat 1 only every third bar.' });

  /* ======================= LEVEL 5: SERVICE TOOLKIT ======================= */
  P({ id: 'W-01', level: 5, cat: 'worship', style: 'Service toolkit', title: 'Count-in: “1 — 2 — | 1 2 3 4”', ts: '4/4', grid: 4, bpm: [60, 140], loop: false,
    tracks: { HH: 'x-x-|xxxx' }, tip: 'Two bars of count-in let everyone feel the tempo before the first note.' });
  P({ id: 'W-02', level: 5, cat: 'worship', style: 'Service toolkit', title: 'Gentle entry: kick and hi-hat foot only', ts: '4/4', grid: 8, bpm: [60, 90],
    tracks: { BD: 'x-------', HP: '--x---x-' }, tip: 'A heartbeat under a quiet verse. Almost felt rather than heard.' });
  P({ id: 'W-03', level: 5, cat: 'worship', style: 'Service toolkit', title: 'Ritardando ending to a final hit', ts: '4/4', grid: 8, bpm: [60, 90], loop: false,
    tracks: { SN: 'x-------|--------', T1: '--x-----|--------', T2: '----x-x-|--------', CR: '--------|x-------', BD: '--------|x-------' },
    tip: 'Watch the leader and slow down together. The last hit happens when the leader’s hand falls, not before.' });
  P({ id: 'W-04', level: 5, cat: 'worship', style: 'Service toolkit', title: 'Big 3/4 for a final verse', ts: '3/4', grid: 8, bpm: [76, 104],
    tracks: { CR: 'x-----', HH: '-xxxxx', SN: '--x-x-', BD: 'x---x-' } });
  P({ id: 'W-05', level: 5, cat: 'worship', style: 'Service toolkit', title: 'Anthem groove: floor tom and backbeat', ts: '4/4', grid: 8, bpm: [66, 96],
    tracks: { T2: 'xx-xxx-x', SN: '--x---x-', BD: 'x-x-x-x-' }, tip: 'Right hand on Tom 2, left hand on the snare. Majestic, for a lifted final verse.' });

  /* ============================ RUDIMENTS ============================ */
  const R = [];
  const RU = (num, name, family, essential, p) => {
    const pat = Object.assign({ id: 'R' + String(num).padStart(2, '0'), level: essential ? 2 : 4, cat: 'rudiment', title: num + '. ' + name, ts: '4/4', bpm: [60, 120] }, p);
    pat.tracks = { SN: p.sn };
    delete pat.sn;
    R.push({ num, name, family, essential, id: pat.id });
    L.push(pat);
  };
  RU(1, 'Single Stroke Roll', 'Roll rudiments', true, { grid: 16, sn: 'x'.repeat(16), stick: alt(16), bpm: [60, 160] });
  RU(2, 'Single Stroke Four', 'Roll rudiments', true, { grid: 12, sn: 'xxxX--xxxX--', stick: 'R L R L - - L R L R - -', bpm: [60, 140] });
  RU(3, 'Single Stroke Seven', 'Roll rudiments', false, { grid: 12, sn: 'xxxxxxX-----|xxxxxxX-----', stick: 'R L R L R L R - - - - - | L R L R L R L - - - - -', bpm: [60, 130] });
  RU(4, 'Multiple Bounce Roll (buzz)', 'Roll rudiments', true, { grid: 8, sn: 'zzzzzzzz', stick: alt(8), bpm: [60, 100] });
  RU(5, 'Triple Stroke Roll', 'Roll rudiments', false, { grid: 12, sn: 'x'.repeat(12), stick: 'R R R L L L R R R L L L', bpm: [50, 110] });
  RU(6, 'Double Stroke Open Roll', 'Roll rudiments', true, { grid: 16, sn: 'x'.repeat(16), stick: 'R R L L R R L L R R L L R R L L', bpm: [50, 140] });
  RU(7, 'Five Stroke Roll', 'Roll rudiments', true, { grid: 16, sn: 'xxxxX---xxxxX---', stick: 'R R L L R - - - L L R R L - - -', bpm: [50, 120] });
  RU(8, 'Six Stroke Roll', 'Roll rudiments', false, { grid: 16, sn: 'XxxxxX--XxxxxX--', stick: 'R L L R R L - - R L L R R L - -', bpm: [50, 120] });
  RU(9, 'Seven Stroke Roll', 'Roll rudiments', false, { grid: 16, sn: 'xxxxxxX-xxxxxxX-', stick: 'R R L L R R L - L L R R L L R -', bpm: [50, 110] });
  RU(10, 'Nine Stroke Roll', 'Roll rudiments', true, { grid: 16, sn: 'xxxxxxxxX-------|xxxxxxxxX-------', stick: 'R R L L R R L L R - - - - - - - | L L R R L L R R L - - - - - - -', bpm: [50, 110] });
  RU(11, 'Ten Stroke Roll', 'Roll rudiments', false, { grid: 16, sn: 'xxxxxxxxXX------', stick: 'R R L L R R L L R L - - - - - -', bpm: [50, 110] });
  RU(12, 'Eleven Stroke Roll', 'Roll rudiments', false, { grid: 16, sn: 'xxxxxxxxxxX-----', stick: 'R R L L R R L L R R L - - - - -', bpm: [50, 110] });
  RU(13, 'Thirteen Stroke Roll', 'Roll rudiments', false, { grid: 16, sn: 'xxxxxxxxxxxxX---', stick: 'R R L L R R L L R R L L R - - -', bpm: [50, 110] });
  RU(14, 'Fifteen Stroke Roll', 'Roll rudiments', false, { grid: 16, sn: 'xxxxxxxxxxxxxxX-', stick: 'R R L L R R L L R R L L R R L -', bpm: [50, 110] });
  RU(16, 'Single Paradiddle', 'Diddle rudiments', true, { grid: 16, sn: 'XxxxXxxxXxxxXxxx', stick: 'R L R R L R L L R L R R L R L L', bpm: [60, 140] });
  RU(17, 'Double Paradiddle', 'Diddle rudiments', true, { grid: 12, sn: 'XxxxxxXxxxxx', stick: 'R L R L R R L R L R L L', bpm: [50, 120] });
  RU(18, 'Triple Paradiddle', 'Diddle rudiments', false, { grid: 16, sn: 'XxxxxxxxXxxxxxxx', stick: 'R L R L R L R R L R L R L R L L', bpm: [50, 120] });
  RU(19, 'Single Paradiddle-Diddle', 'Diddle rudiments', true, { grid: 12, sn: 'XxxxxxXxxxxx', stick: 'R L R R L L R L R R L L', bpm: [50, 130] });
  RU(20, 'Flam', 'Flam rudiments', true, { grid: 8, sn: 'f-f-f-f-', stick: 'lR - rL - lR - rL -', bpm: [50, 110] });
  RU(21, 'Flam Accent', 'Flam rudiments', true, { grid: 12, sn: 'fxxfxxfxxfxx', stick: 'lR L R rL R L lR L R rL R L', bpm: [50, 120] });
  RU(22, 'Flam Tap', 'Flam rudiments', true, { grid: 16, sn: 'fxfxfxfxfxfxfxfx', stick: 'lR R rL L lR R rL L lR R rL L lR R rL L', bpm: [50, 110] });
  RU(23, 'Flamacue', 'Flam rudiments', false, { grid: 16, sn: 'fXxxf---fXxxf---', stick: 'lR L R L lR - - - rL R L R rL - - -', bpm: [50, 100] });
  RU(24, 'Flam Paradiddle', 'Flam rudiments', true, { grid: 16, sn: 'fxxxfxxxfxxxfxxx', stick: 'lR L R R rL R L L lR L R R rL R L L', bpm: [50, 110] });
  RU(26, 'Flam Paradiddle-Diddle', 'Flam rudiments', false, { grid: 12, sn: 'fxxxxxfxxxxx', stick: 'lR L R R L L rL R L L R R', bpm: [50, 110] });
  RU(28, 'Swiss Army Triplet', 'Flam rudiments', false, { grid: 12, sn: 'fxxfxxfxxfxx', stick: 'lR R L lR R L lR R L lR R L', bpm: [50, 120] });
  RU(31, 'Drag (Ruff)', 'Drag rudiments', true, { grid: 8, sn: 'd-d-d-d-', stick: 'llR - rrL - llR - rrL -', bpm: [50, 110] });
  RU(32, 'Single Drag Tap', 'Drag rudiments', true, { grid: 8, sn: 'dxdxdxdx', stick: 'llR L rrL R llR L rrL R', bpm: [50, 110] });
  RU(33, 'Double Drag Tap', 'Drag rudiments', false, { grid: 12, sn: 'ddxddxddxddx', stick: 'llR llR L rrL rrL R llR llR L rrL rrL R', bpm: [44, 96] });
  RU(34, 'Lesson 25', 'Drag rudiments', false, { grid: 16, sn: 'dxX-dxX-dxX-dxX-', stick: 'llR L R - rrL R L - llR L R - rrL R L -', bpm: [50, 110] });
  RU(36, 'Drag Paradiddle #1', 'Drag rudiments', false, { ts: '6/8', grid: 8, sn: 'Xdxxx-Xdxxx-', stick: 'R llR L R R - L rrL R L L -', bpm: [36, 70] });
  RU(38, 'Single Ratamacue', 'Drag rudiments', true, { grid: 12, sn: 'dxxX--dxxX--', stick: 'llR L R L - - rrL R L R - -', bpm: [50, 110] });

  /* All 40 PAS International Drum Rudiments, names only (for the reference chart) */
  DM.RUDIMENT_NAMES = [
    [1, 'Single Stroke Roll', 'Roll'], [2, 'Single Stroke Four', 'Roll'], [3, 'Single Stroke Seven', 'Roll'],
    [4, 'Multiple Bounce Roll', 'Roll'], [5, 'Triple Stroke Roll', 'Roll'], [6, 'Double Stroke Open Roll', 'Roll'],
    [7, 'Five Stroke Roll', 'Roll'], [8, 'Six Stroke Roll', 'Roll'], [9, 'Seven Stroke Roll', 'Roll'],
    [10, 'Nine Stroke Roll', 'Roll'], [11, 'Ten Stroke Roll', 'Roll'], [12, 'Eleven Stroke Roll', 'Roll'],
    [13, 'Thirteen Stroke Roll', 'Roll'], [14, 'Fifteen Stroke Roll', 'Roll'], [15, 'Seventeen Stroke Roll', 'Roll'],
    [16, 'Single Paradiddle', 'Diddle'], [17, 'Double Paradiddle', 'Diddle'], [18, 'Triple Paradiddle', 'Diddle'],
    [19, 'Single Paradiddle-Diddle', 'Diddle'], [20, 'Flam', 'Flam'], [21, 'Flam Accent', 'Flam'], [22, 'Flam Tap', 'Flam'],
    [23, 'Flamacue', 'Flam'], [24, 'Flam Paradiddle', 'Flam'], [25, 'Single Flammed Mill', 'Flam'],
    [26, 'Flam Paradiddle-Diddle', 'Flam'], [27, 'Pataflafla', 'Flam'], [28, 'Swiss Army Triplet', 'Flam'],
    [29, 'Inverted Flam Tap', 'Flam'], [30, 'Flam Drag', 'Flam'], [31, 'Drag', 'Drag'], [32, 'Single Drag Tap', 'Drag'],
    [33, 'Double Drag Tap', 'Drag'], [34, 'Lesson 25', 'Drag'], [35, 'Single Dragadiddle', 'Drag'],
    [36, 'Drag Paradiddle #1', 'Drag'], [37, 'Drag Paradiddle #2', 'Drag'], [38, 'Single Ratamacue', 'Drag'],
    [39, 'Double Ratamacue', 'Drag'], [40, 'Triple Ratamacue', 'Drag'],
  ];

  DM.patterns = L;
  DM.P = Object.fromEntries(L.map((p) => [p.id, p]));
  DM.rudiments = R;
  DM.CATS = {
    technique: 'Technique', reading: 'Reading', groove: 'Groove', fill: 'Fill', phrase: 'Phrase', coordination: 'Coordination',
    worship: 'Worship & service', style: 'Style', advanced: 'Advanced', rudiment: 'Rudiment',
  };
})(typeof window !== 'undefined' ? window : globalThis);
