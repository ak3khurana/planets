// S01E01 Memory Verse Song: "In the Beginning" (Genesis 1:1, KJV). The Memory Meadow in the Margins. Ground-shaking
// footsteps: Eb the elephant arrives, glasses on his head. Then the whole crew sings the verse with the actions:
// "In the beginning" arms sweep wide, clap clap; "God created" point up, clap clap; "the heaven" hands high, whoosh;
// "and the earth" stomp stomp; "Genesis one, one!" Then the whole verse, and Eb's PAAARP.
import * as THREE from 'three';

export const set = 'margins';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'echo', 'pemba', 'olive', 'zeke', 'mei', 'joey', 'soar', 'dusty', 'kami', 'eb'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const BPM = 112, BEAT = 60 / BPM, INTRO = 4;
// the lead sheet's melody (beats from the first sung note) and the syllables sung on it
const MEL = [0, 0.5, 1, 1.5, 2.5, 5.5, 6.5, 7, 7.5, 10, 10.5, 11.5, 13.5, 14, 14.5, 17.5, 18, 18.5, 19.5, 20.5,
  24, 24.5, 25, 25.5, 26.5, 27, 28, 28.5, 29, 29.5, 30, 31, 31.5, 32, 32.5];
const LYR = [['In', 'the', 'be-', 'gin-', 'ning'], ['God', 'cre-', 'a-', 'ted'], ['the', 'heav-', 'en'], ['and', 'the', 'earth!'],
  ['Gen-', 'e-', 'sis', 'one,', 'one!'], ['In', 'the', 'be-', 'gin-', 'ning', 'God', 'cre-', 'a-', 'ted'], ['the', 'heav-', 'en', 'and', 'the', 'earth!']];

export async function build(S, { stage, set, chars }) {
  const has = (n) => !!chars[n];
  set.globe.visible = false;
  const KIDS = ['grace', 'eternity', 'blessing'];
  const BIRDS = ['echo', 'pemba', 'olive', 'soar'], BIPEDS = ['mei', 'joey'], QUADS = ['zeke', 'dusty', 'kami', 'truth'];
  const SINGERS = [...KIDS, ...BIRDS, ...BIPEDS, 'eb'].filter(has);
  const EB = [0.35, -1.75];
  const P = { grace: [-0.55, 1.25], eternity: [0.8, 1.35], blessing: [-1.65, 1.5], truth: [0.12, 1.65], kami: [1.55, 1.0],
    pemba: [-2.55, 0.35], olive: [-2.0, -0.4], zeke: [-1.45, -1.25], mei: [1.85, -0.85], joey: [2.65, -0.1], soar: [3.0, 0.85], dusty: [-3.15, 1.1] };
  for (const [n, [x, z]] of Object.entries(P)) if (has(n)) S.place(n, x, z, [EB[0] * 0.3, 3.5 + (z - 1)]);
  S.place('eb', EB[0] + 0.4, -10, 0);
  S.place('echo', 2.2, -0.6, -30, { y: 0 });
  S.pose([...KIDS], 'stand', { t: 0, blend: 0 }).pose(['truth', 'zeke', 'dusty', 'kami', 'eb'], 'stand', { t: 0, blend: 0 });
  S.face([...KIDS, ...BIRDS, ...BIPEDS], 'happy', { t: 0, blend: 0 });
  S.look(SINGERS.filter(n => n !== 'eb'), null, { t: 0 });

  // ---------------------------------------------------------------- 0:00 the Memory Meadow; the ground shakes
  S.sfx('wind_soft', { t: 0, gain: 0.25, dur: 52 });
  S.music('cue:margins', { t: 0, gain: 0.18, fadeIn: 0.8, dur: 9, fadeOut: 1.5 });
  S.cam({ pos: [0.1, 2.3, 7.4], look: [0.2, 1.1, -2.5], fov: 48, to: { pos: [0.1, 2.1, 6.6] } }, { t: 0 });
  const tW = 1.2, steps = 7;
  S.move('eb', EB[0], EB[1], { t: tW, dur: steps * 0.62, yaw: 0 });
  for (let i = 0; i < steps; i++) {
    const ts = tW + 0.3 + i * 0.62;
    S.sfx('bonk', { t: ts, gain: 0.55 - i * 0.03, rate: 0.32 }).sfx('timpani_roll_hit', { t: ts, gain: 0.12, rate: 0.5, dur: 0.4 });
    if (i % 2 === 0) S.gest(SINGERS.filter(n => n !== 'eb'), 'hop', { t: ts, dur: 0.3, amt: 0.35 });
  }
  S.look(SINGERS.filter(n => n !== 'eb'), 'eb', { t: tW + 0.6 });
  S.face(KIDS, 'surprised', { t: tW + 0.4 }).face(KIDS, 'joy', { t: tW + 3.4 });
  S.cam({ pos: [1.6, 0.25, -2.8], look: [0.6, 0.7, -6.5], fov: 50, shake: 0.7, to: { pos: [1.5, 0.3, -2.6] } }, { t: tW + 1.2 });
  S.cam({ pos: [0.2, 1.3, 4.0], look: [0.3, 1.1, -1.5], fov: 50, shake: 0.4 }, { t: tW + steps * 0.62 - 0.9 });
  // "Eb never forgets!"
  const tA = tW + steps * 0.62 + 0.3;
  const EBCAM = { pos: [EB[0] + 0.15, 1.45, EB[1] + 2.4], look: [EB[0], 1.75, EB[1]], fov: 42 };
  const l223 = S.at(tA).line(223, { cam: EBCAM, face: 'proud', energy: 1.0, look: false });
  S.pose('eb', { trunk1: [-30, 0, 0], trunk2: [-30, 0, 0], trunk3: [-20, 0, 0], head: [-8, 0, 0] }, { t: l223.t0, blend: 0.4 });
  S.pose('eb', 'stand', { t: l223.t1 + 0.1, blend: 0.5 });
  // "...Has anyone seen my reading glasses?" patting his sides with his trunk
  const l224 = S.line(224, { cam: { ...EBCAM, pos: [EB[0] - 0.4, 1.2, EB[1] + 2.8] }, face: 'worried', energy: 0.8, look: false, gap: 0.2 });
  S.pose('eb', { trunk1: [10, -25, 0], trunk2: [20, -30, 0], head: [6, 12, 0] }, { t: l224.t0, blend: 0.4 }).pose('eb', { trunk1: [10, 25, 0], trunk2: [20, 30, 0], head: [6, -12, 0] }, { t: l224.t0 + 0.9, blend: 0.4 });
  S.gest('eb', 'headTilt', { t: l224.t1 - 0.6, dur: 0.8 });
  // "They're on your HEAD!"
  const l225 = S.line(225, { cam: { pos: [0.2, 1.35, 4.2], look: [0.0, 1.0, 0.8], fov: 50 }, face: 'joy', energy: 1.4, look: false });
  S.pose(KIDS, { armR: W('chest', [-0.12, 0.75, 0.18], [0.3, 1, -0.3], [0, 0, 0]) }, { t: l225.t0 - 0.1, blend: 0.25 });
  S.pose(BIRDS.filter(has), 'point', { t: l225.t0 - 0.1, blend: 0.25 });
  S.look(SINGERS.filter(n => n !== 'eb'), 'eb', { t: l225.t0 - 0.2 });
  // he finds them; a delighted trumpet
  const tG = l225.t1 + 0.2;
  S.cam({ pos: [EB[0] + 1.3, 1.6, EB[1] + 2.6], look: [EB[0], 2.0, EB[1]], fov: 40 }, { t: tG - 0.1 });
  S.pose('eb', { head: [-14, 0, 0], trunk1: [-20, 0, 0], trunk2: [-30, 0, 0] }, { t: tG, blend: 0.3 });
  S.pose('eb', { glasses: [25, 0, 0], trunk1: [-50, 0, 0], trunk2: [-40, 0, 0], trunk3: [-30, 0, 0], head: [-10, 0, 0] }, { t: tG + 0.7, blend: 0.25 });
  S.face('eb', 'joy', { t: tG + 0.6 });
  S.music('cue:trunk', { t: tG + 0.75, gain: 0.45, fadeIn: 0.01, fadeOut: 0.5 });
  S.pose(KIDS, 'stand', { t: tG + 0.3, blend: 0.4 }).pose(BIRDS.filter(has), 'stand', { t: tG + 0.3, blend: 0.4 });
  const l226 = S.at(tG + 2.4).line(226, { cam: EBCAM, face: 'joy', energy: 1.1, look: false });
  S.pose('eb', { glasses: [25, 0, 0] }, { t: l226.t0, blend: 0.5 });
  S.cam({ pos: [0.3, 1.6, 5.4], look: [0.2, 1.0, -1.0], fov: 50 }, { t: l226.t0 + 2.5 });
  S.face(SINGERS, 'joy', { t: l226.t1 - 0.5 });
  // Echo flutters up and perches on Eb's head for the song
  const tPerch0 = l226.t0 + 1.0;
  S.key('perch', 0, { t: 0 }).key('perch', 1, { t: tPerch0, dur: 1.0 });
  S.sfx('flap', { t: tPerch0, gain: 0.35 });

  // ---------------------------------------------------------------- the song
  const tSong = l226.t1 + 0.15;
  S.music('cue:memory', { t: tSong, gain: 0.62, fadeIn: 0.02, fadeOut: 1.0 });
  const bt = (b) => tSong + (b + INTRO) * BEAT;     // song beats from the first sung note
  // lyrics, syllable by syllable
  let k = 0;
  const lines = LYR.map(l => l.map(syl => { const a = MEL[k], b = MEL[k + 1] ?? a + 2; k++; return [syl, bt(a) - tSong, bt(Math.min(b, a + 2)) - tSong]; }));
  S.gfx('lyrics', { t: tSong, dur: bt(38) - tSong, lines });
  // everyone's mouths sing the syllables
  const FR = 24, t0s = bt(MEL[0]) - 0.05, t1s = bt(34.5);
  const n = Math.ceil((t1s - t0s) * FR) + 2, open = new Array(n).fill(0), round = new Array(n).fill(0);
  MEL.forEach((b, i) => {
    const a = bt(b) - t0s, e = (i + 1 < MEL.length ? Math.min(bt(MEL[i + 1]) - t0s, a + 2 * BEAT) : a + 3 * BEAT) - 0.06;
    for (let f = Math.floor(a * FR); f < Math.ceil(e * FR) && f < n; f++) {
      const u = (f / FR - a) / Math.max(0.1, e - a);
      open[f] = Math.round(92 * Math.min(1, u * 8) * (1 - 0.35 * u));
      round[f] = (i % 3 === 1) ? 60 : 15;
    }
  });
  for (const s of SINGERS) if (S.tracks[s]) S.tracks[s].talks.push({ t0: t0s, t1: t1s, line: { open, round }, energy: 0.6, rate: 1 });
  S.face(SINGERS, 'joy', { t: tSong });
  S.look(SINGERS.filter(n => n !== 'eb'), null, { t: tSong });
  // the groove: a bounce on every other beat through the intro
  for (let b = -INTRO; b < 0; b += 2) S.gest([...KIDS, ...QUADS.filter(has)], 'bounce', { t: bt(b), dur: BEAT * 1.6, amt: 0.6 });
  const wide = (who) => ({ armL: W('chest', [0.62, 0.22, 0.22], [0.3, -1, -0.3], [0, -70, 0]), armR: W('chest', [-0.62, 0.22, 0.22], [-0.3, -1, -0.3], [0, -70, 0]) });
  const up1 = { armR: W('chest', [-0.12, 0.78, 0.16], [0.3, 1, -0.3], [0, 0, 0]) };
  const action = (b, kind) => {
    const t = bt(b);
    const hum = [...KIDS, ...BIPEDS.filter(has)], bird = BIRDS.filter(has).filter(n => n !== 'echo');
    if (kind === 'wide') { S.pose(hum, wide(), { t: t - 0.1, blend: 0.3 }); S.pose(bird, 'shrug', { t: t - 0.1, blend: 0.3 }); }
    if (kind === 'clap') { S.gest(hum, 'clap', { t: t - 0.12, dur: BEAT * 0.9 }); S.gest(QUADS.filter(has), 'hop', { t: t - 0.05, dur: BEAT * 0.7, amt: 0.4 }); }
    if (kind === 'up') { S.pose(hum, up1, { t: t - 0.1, blend: 0.25 }); S.pose(bird, 'point', { t: t - 0.1, blend: 0.25 }); }
    if (kind === 'high') { S.pose(hum, 'armsUp', { t: t - 0.1, blend: 0.25 }); S.pose(bird, 'cheer', { t: t - 0.1, blend: 0.25 }); }
    if (kind === 'down') { S.pose([...hum, ...bird], 'stand', { t: t - 0.1, blend: 0.3 }); }
    if (kind === 'stomp') { S.gest([...hum, ...bird, ...QUADS.filter(has), 'eb'], 'hop', { t: t - 0.15, dur: BEAT * 0.8, amt: 0.7 }); }
    if (kind === 'cheer') { S.pose([...hum, ...bird], 'cheer', { t: t - 0.1, blend: 0.3 }); S.gest(QUADS.filter(has), 'spinHop', { t, dur: 1.0 }); }
  };
  action(0, 'wide'); action(3.5, 'clap'); action(4.5, 'clap');
  action(5.5, 'up'); action(8.5, 'clap'); action(9.5, 'clap');
  action(10, 'high'); S.sfx('whoosh', { t: bt(12.4), gain: 0.55 }); S.sfx('magic_shimmer', { t: bt(12.4), gain: 0.25 });
  action(13.5, 'down'); action(15.5, 'stomp'); action(16.5, 'stomp');
  action(17.5, 'up'); action(19.5, 'high'); action(21.5, 'down');
  action(24, 'wide'); action(27, 'up'); action(29.5, 'high'); action(31.5, 'down'); action(32.5, 'stomp'); action(34.5, 'cheer');
  S.pose('eb', { glasses: [25, 0, 0], trunk1: [-40, 0, 0], trunk2: [-40, 0, 0], trunk3: [-30, 0, 0] }, { t: bt(10) - 0.1, blend: 0.3 });
  S.pose('eb', { glasses: [25, 0, 0] }, { t: bt(13.5), blend: 0.3 });
  S.pose('eb', { glasses: [25, 0, 0], trunk1: [-55, 0, 0], trunk2: [-45, 0, 0], trunk3: [-35, 0, 0] }, { t: bt(34.5), blend: 0.3 });
  // cameras: two bars a shot
  const cams = [
    [-INTRO, { pos: [0.1, 1.75, 6.0], look: [0.2, 1.0, -1.0], fov: 52, to: { pos: [0.1, 1.6, 5.2] } }],
    [3, { group: KIDS, size: 'MS', side: 0, height: 0.05 }],
    [9.5, { pos: [-0.6, 1.3, 3.2], look: [-1.5, 0.9, -0.3], fov: 46 }],
    [13.2, { pos: [0.4, 0.5, 3.3], look: [0.3, 1.2, -1.2], fov: 54, shake: 0.8 }],
    [17, { pos: [EB[0] + 0.2, 1.6, EB[1] + 3.0], look: [EB[0], 1.85, EB[1]], fov: 42 }],
    [21.2, { pos: [1.6, 1.4, 3.6], look: [1.8, 0.8, -0.2], fov: 46 }],
    [23.6, { pos: [0.1, 1.9, 6.4], look: [0.2, 1.0, -1.2], fov: 50, to: { pos: [0.1, 1.7, 5.0] } }],
    [29, { group: KIDS, size: 'MS', side: -12, height: 0.05 }],
    [32.2, { pos: [0.2, 2.1, 7.0], look: [0.2, 1.1, -1.0], fov: 50, shake: 0.5, to: { pos: [0.2, 2.6, 8.2] } }],
  ];
  for (const [b, c] of cams) S.cam(c, { t: bt(b) - 0.05 });
  // "PAAARP! One verse down..."
  const tEnd = bt(34.5) + 3 * BEAT;
  S.music('cue:trunk', { t: tEnd + 0.4, gain: 0.5, fadeIn: 0.01, fadeOut: 0.5 });
  const l227 = S.at(tEnd + 0.4).line(227, { cam: { ...EBCAM, pos: [EB[0] + 0.3, 1.5, EB[1] + 2.5] }, face: 'joy', energy: 1.2, look: false });
  S.pose('eb', { glasses: [25, 0, 0], trunk1: [-60, 0, 0], trunk2: [-50, 0, 0], trunk3: [-40, 0, 0], head: [-14, 0, 0] }, { t: l227.t0 - 0.1, blend: 0.25 });
  S.pose('eb', { glasses: [25, 0, 0] }, { t: l227.t0 + 1.4, blend: 0.5 });
  S.pose([...KIDS, ...BIRDS.filter(has), ...BIPEDS.filter(has)], 'stand', { t: l227.t0, blend: 0.5 });
  S.look(SINGERS.filter(n => n !== 'eb'), 'eb', { t: l227.t0 });
  S.face(KIDS, 'surprised', { t: l227.t0 + 2.0 }).face(KIDS, 'joy', { t: l227.t1 });
  S.cam({ pos: [0.1, 1.5, 5.0], look: [0.2, 1.0, -1.0], fov: 50 }, { t: l227.t0 + 1.6 });
  S.gfx('memory', { t: l227.t1 + 0.1, dur: 5.5, text: 'In the beginning God created the heaven and the earth.', ref: 'Genesis 1:1 (KJV)', title: 'MEMORY VERSE' });
  S.sfx('magic_sparkle_down', { t: l227.t1 + 0.1, gain: 0.35 });
  S.cam({ pos: [0.1, 2.0, 6.4], look: [0.2, 1.1, -1.0], fov: 50, to: { pos: [0.1, 2.3, 7.4] } }, { t: l227.t1 + 0.1 });
  S.gest(QUADS.filter(has), 'wag', { t: l227.t1, dur: 4 });
  S.at(l227.t1 + 5.8);
  S.end();

  // Echo on Eb's head
  const tmp = new THREE.Vector3(), e0 = new THREE.Vector3(2.2, 0, -0.6);
  S.after((t, Sc) => {
    const k = Sc.val('perch', t, 0), echo = Sc.chars.echo, eb = Sc.chars.eb;
    if (!echo || !eb) return;
    echo.root.scale.setScalar(1 - 0.25 * k);
    if (k <= 0) return;
    eb.bones.head.getWorldPosition(tmp);
    const hy = tmp.y + 0.55;
    const x = e0.x + (tmp.x - e0.x) * k, z = e0.z + (tmp.z + 0.05 - e0.z) * k, y = (hy) * k + Math.sin(Math.PI * k) * 0.8;
    echo.root.position.set(x, y, z);
    echo.root.rotation.y = eb.root.rotation.y;
  });
}
