// S01E02 Memory Verse Song: "The Heavens Declare" (Psalm 19:1, KJV). The Memory Meadow in the Margins. Eb conducts
// with his trunk (Echo perched on his head), the crew does the actions, and Pemba belly-slides through the chorus:
// "The heavens" arms sweep up and wide, WHOOSH; "declare" hands cupped round the mouth; "the glory of God" point up,
// point, point; "and the firmament" arms spread flat like a sky (spread it wide!); "sheweth his handywork" hands out,
// fingers wiggling like rain (pitter-patter); "Psalm nineteen, one!" stomp. Then the whole verse, Echo's echo, and
// Eb's PAAARP. It can also be released by itself as a Short.
import * as THREE from 'three';
import { POSES } from '../acting.js';

export const set = 'margins';
export const episode = 's01e02';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'echo', 'pemba', 'olive', 'zeke', 'mei', 'joey', 'soar', 'dusty', 'kami', 'eb'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const BPM = 112, BEAT = 60 / BPM, INTRO = 4;
// the lead sheet's melody (beats from the first sung note) and the syllables sung on it
const MEL = [0, 0.5, 1.5, 3.5, 4, 7.5, 8, 8.5, 9, 9.5, 12.5, 13, 13.5, 14.5, 15, 18.5, 19, 19.5, 20, 20.5, 21,
  24.5, 25.5, 26, 26.5, 32, 32.5, 33.5, 34, 34.5, 35.5, 36, 36.5, 37, 37.5, 39, 39.5, 40, 40.5, 41, 42, 42.5, 43, 43.5, 44, 44.5];
const LYR = [['The', 'heav-', 'ens', 'de-', 'clare'], ['the', 'glo-', 'ry', 'of', 'God!'], ['And', 'the', 'fir-', 'ma-', 'ment'],
  ['shew-', 'eth', 'his', 'han-', 'dy-', 'work!'], ['Psalm', 'nine-', 'teen,', 'one!'],
  ['The', 'heav-', 'ens', 'de-', 'clare', 'the', 'glo-', 'ry', 'of', 'God;'], ['and', 'the', 'fir-', 'ma-', 'ment', 'shew-', 'eth', 'his', 'han-', 'dy-', 'work!']];
// how long each syllable is held (beats), for the mouths
const HOLD = { 4: 1.5, 9: 1, 14: 1, 20: 1.5, 24: 1, 34: 1, 45: 3 };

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
  S.place('eb', EB[0], EB[1], 0);
  S.place('echo', 2.2, -0.6, -30, { y: 0 });
  S.pose([...KIDS], 'stand', { t: 0, blend: 0 }).pose(['truth', 'zeke', 'dusty', 'kami', 'eb'], 'stand', { t: 0, blend: 0 });
  S.pose('eb', { glasses: [25, 0, 0] }, { t: 0, blend: 0 });
  S.face([...KIDS, ...BIRDS, ...BIPEDS], 'happy', { t: 0, blend: 0 }).face('eb', 'joy', { t: 0, blend: 0 });
  S.look(SINGERS.filter(n => n !== 'eb'), 'eb', { t: 0 });
  S.key('perch', 1, { t: 0 });

  // ---------------------------------------------------------------- 0:00 Eb lifts his trunk like a baton
  S.sfx('wind_soft', { t: 0, gain: 0.22, dur: 60 });
  const EBCAM = { pos: [EB[0] + 0.15, 1.45, EB[1] + 2.4], look: [EB[0], 1.75, EB[1]], fov: 42 };
  S.cam({ pos: [0.1, 2.0, 7.0], look: [0.2, 1.1, -2.0], fov: 48, to: { pos: [0.1, 1.9, 6.3] } }, { t: 0 });
  const baton = (t, k) => S.pose('eb', { glasses: [25, 0, 0], trunk1: [-45 + 10 * (k % 2), 18 * Math.sin(k * 1.7), 0], trunk2: [-35, 12 * Math.cos(k * 1.3), 0], trunk3: [-25, 0, 0], head: [-8, 0, 0] }, { t, blend: 0.22 });
  S.cam({ ...EBCAM, pos: [EB[0] + 0.5, 1.3, EB[1] + 2.7] }, { t: 1.0 });
  baton(1.2, 0);
  S.sfx('magic_sparkle_down', { t: 1.4, gain: 0.2 });
  S.gest('echo', 'bounce', { t: 1.5, dur: 0.5, amt: 0.6 });

  // ---------------------------------------------------------------- the song
  const tSong = 2.2;
  S.music('cue:memory2', { t: tSong, gain: 0.62, fadeIn: 0.02, fadeOut: 1.0 });
  const bt = (b) => tSong + (b + INTRO) * BEAT;     // song beats from the first sung note
  let k = 0;
  const lines = LYR.map(l => l.map(syl => { const a = MEL[k], b = MEL[k + 1] ?? a + 3; k++; return [syl, bt(a) - tSong, bt(Math.min(b, a + 2)) - tSong]; }));
  S.gfx('lyrics', { t: tSong, dur: bt(50) - tSong, lines });
  // everyone's mouths sing the syllables
  const FR = 24, t0s = bt(MEL[0]) - 0.05, t1s = bt(48);
  const n = Math.ceil((t1s - t0s) * FR) + 2, open = new Array(n).fill(0), round = new Array(n).fill(0);
  MEL.forEach((b, i) => {
    const hold = HOLD[i] ?? Math.min(MEL[i + 1] - b, 1);
    const a = bt(b) - t0s, e = a + hold * BEAT - 0.06;
    for (let f = Math.floor(a * FR); f < Math.ceil(e * FR) && f < n; f++) {
      const u = (f / FR - a) / Math.max(0.1, e - a);
      open[f] = Math.round(92 * Math.min(1, u * 8) * (1 - 0.35 * u));
      round[f] = (i % 3 === 1) ? 60 : 15;
    }
  });
  for (const s of SINGERS) if (S.tracks[s]) S.tracks[s].talks.push({ t0: t0s, t1: t1s, line: { open, round }, energy: 0.6, rate: 1 });
  S.face(SINGERS, 'joy', { t: tSong });
  S.look(SINGERS.filter(n => n !== 'eb'), null, { t: bt(-1) });
  // the groove: a bounce on every other beat through the intro; Eb conducts all the way through
  for (let b = -INTRO; b < 0; b += 2) S.gest([...KIDS, ...QUADS.filter(has)], 'bounce', { t: bt(b), dur: BEAT * 1.6, amt: 0.6 });
  for (let b = -INTRO, i = 1; b < 47; b += 2, i++) baton(bt(b), i);
  const hum = [...KIDS, ...BIPEDS.filter(has)], bird = BIRDS.filter(has).filter(n => n !== 'echo' && n !== 'pemba');
  const wide = { armL: W('chest', [0.62, 0.22, 0.22], [0.3, -1, -0.3], [0, -70, 0]), armR: W('chest', [-0.62, 0.22, 0.22], [-0.3, -1, -0.3], [0, -70, 0]) };
  const sweep = { armL: W('chest', [0.5, 0.6, 0.12], [0.3, -1, -0.3], [0, -40, 0]), armR: W('chest', [-0.5, 0.6, 0.12], [-0.3, -1, -0.3], [0, -40, 0]) };
  const cup = { armL: W('eyes', [0.06, -0.1, 0.1], [1, -1, 0.2], [0, -90, 0]), armR: W('eyes', [-0.06, -0.1, 0.1], [-1, -1, 0.2], [0, -90, 0]), head: [-6, 0, 0] };
  const upR = { armR: W('chest', [-0.12, 0.78, 0.16], [0.3, 1, -0.3], [0, 0, 0]) };
  const upL = { armL: W('chest', [0.12, 0.78, 0.16], [-0.3, 1, -0.3], [0, 0, 0]) };
  const out = { armL: W('chest', [0.22, -0.04, 0.4], [0.3, -1, -0.3], [0, 90, 0]), armR: W('chest', [-0.22, -0.04, 0.4], [-0.3, -1, -0.3], [0, 90, 0]) };
  const action = (b, kind) => {
    const t = bt(b);
    if (kind === 'sweep') { S.pose(hum, sweep, { t: t - 0.1, blend: 0.3 }); S.pose(bird, 'cheer', { t: t - 0.1, blend: 0.3 }); }
    if (kind === 'whoosh') { S.pose(hum, 'armsUp', { t: t - 0.1, blend: 0.2 }); S.gest(QUADS.filter(has), 'hop', { t: t - 0.05, dur: BEAT, amt: 0.5 }); S.sfx('whoosh', { t, gain: 0.5 }); S.sfx('magic_shimmer', { t, gain: 0.22 }); }
    if (kind === 'cup') { S.pose(hum, cup, { t: t - 0.12, blend: 0.25 }); S.pose(bird, 'stand', { t: t - 0.1, blend: 0.3 }); }
    if (kind === 'up') { S.pose(hum, upR, { t: t - 0.1, blend: 0.25 }); S.pose(bird, 'point', { t: t - 0.1, blend: 0.25 }); }
    if (kind === 'upL') { S.pose(hum, upL, { t: t - 0.1, blend: 0.18 }); S.gest(QUADS.filter(has), 'hop', { t: t - 0.05, dur: BEAT * 0.7, amt: 0.4 }); }
    if (kind === 'wide') { S.pose(hum, wide, { t: t - 0.1, blend: 0.35 }); S.pose(bird, 'shrug', { t: t - 0.1, blend: 0.3 }); }
    if (kind === 'out') { S.pose(hum, out, { t: t - 0.1, blend: 0.3 }); S.pose(bird, 'present', { t: t - 0.1, blend: 0.3 }); }
    if (kind === 'rain') { S.gest(hum, 'drumroll', { t: t - 0.05, dur: BEAT * 2 }); S.gest(QUADS.filter(has), 'wag', { t, dur: BEAT * 2 }); }
    if (kind === 'down') { S.pose([...hum, ...bird], 'stand', { t: t - 0.1, blend: 0.3 }); }
    if (kind === 'stomp') { S.gest([...hum, ...bird, ...QUADS.filter(has), 'eb'], 'hop', { t: t - 0.15, dur: BEAT * 0.8, amt: 0.7 }); }
    if (kind === 'cheer') { S.pose([...hum, ...bird], 'cheer', { t: t - 0.1, blend: 0.3 }); S.gest(QUADS.filter(has), 'spinHop', { t, dur: 1.0 }); }
  };
  // first time through, slowly, with every action
  action(0.5, 'sweep'); action(2.5, 'whoosh'); action(3.5, 'cup');
  action(7.5, 'up'); action(10.5, 'upL'); action(11.5, 'up');
  action(12.5, 'wide');
  action(18.5, 'out'); action(22.5, 'rain');
  action(24.5, 'up'); action(26.5, 'whoosh'); action(27.5, 'stomp'); action(28.5, 'cheer');
  // the whole verse
  action(31.6, 'down'); action(32.5, 'sweep'); action(34, 'cup'); action(35.5, 'up'); action(39, 'wide'); action(42, 'out');
  action(44.5, 'cheer'); action(46, 'stomp');
  // Pemba belly-slides through the chorus (once each way), throwing up a spray of glitter-dew
  const BELLY = { hips: [-78, 0, 0], neck: [-40, 0, 0], head: [-30, 0, 0], arms: W('chest', [0.22, -0.05, -0.15], [1, -1, 0], [0, 0, 0]), rootYrel: -0.48 };
  const slide = (b0, b1, x0, x1, z) => {
    const t0 = bt(b0), t1 = bt(b1), yaw = x1 > x0 ? 90 : -90;
    S.move('pemba', x0, z, { t: t0 - 0.7, dur: 0.6, yaw, mode: 'run' });
    S.pose('pemba', BELLY, { t: t0 - 0.1, blend: 0.12 });
    S.move('pemba', x1, z, { t: t0, dur: t1 - t0, yaw, mode: 'slide' });
    S.sfx('slide', { t: t0, gain: 0.45, dur: t1 - t0 + 0.2 }).sfx('xylo_run_up', { t: t0, gain: 0.18 });
    S.pose('pemba', { ...POSES.stand, arms: POSES.cheer.arms }, { t: t1 + 0.05, blend: 0.25 });
    S.gest('pemba', 'hop', { t: t1 + 0.1, dur: 0.4, amt: 0.6 });
  };
  slide(15.0, 18.3, -4.2, 3.9, 2.45);
  S.move('pemba', 3.4, 0.4, { t: bt(19.5), dur: 1.4, yaw: -60 });
  S.pose('pemba', 'stand', { t: bt(21.5), blend: 0.3 });
  slide(38.8, 42.2, 4.2, -3.9, 2.45);
  S.move('pemba', -2.55, 0.35, { t: bt(43.2), dur: 1.2, yaw: 30 });
  S.pose('pemba', 'cheer', { t: bt(44.5), blend: 0.3 });
  // Echo repeats the ends of the lines: a bob on each one
  for (const b of [4, 9.5, 15, 21, 26.5]) S.gest('echo', 'popUp', { t: bt(b + 1), dur: 0.5 });
  // cameras: two bars a shot
  const cams = [
    [-INTRO + 0.2, { pos: [0.1, 1.75, 6.0], look: [0.2, 1.0, -1.0], fov: 52, to: { pos: [0.1, 1.6, 5.2] } }],
    [0.3, { group: KIDS, size: 'MS', side: 0, height: 0.05 }],
    [7.2, { pos: [0.4, 0.5, 3.3], look: [0.3, 1.2, -1.2], fov: 54, shake: 0.6 }],
    [12.2, { pos: [0.2, 1.35, 5.9], look: [0.2, 0.55, 1.4], fov: 52 }],
    [18.3, { group: KIDS, size: 'MS', side: -10, height: 0.0 }],
    [24.2, { pos: [EB[0] + 0.2, 1.6, EB[1] + 3.0], look: [EB[0], 1.85, EB[1]], fov: 42 }],
    [28.3, { pos: [0.2, 2.1, 7.0], look: [0.2, 1.1, -1.0], fov: 50, shake: 0.5 }],
    [31.6, { pos: [0.1, 1.9, 6.4], look: [0.2, 1.0, -1.2], fov: 50, to: { pos: [0.1, 1.7, 5.0] } }],
    [35.4, { group: KIDS, size: 'MS', side: 12, height: 0.05 }],
    [38.6, { pos: [0.5, 1.3, 5.7], look: [0.1, 0.55, 1.5], fov: 50 }],
    [42.4, { pos: [1.6, 1.4, 3.6], look: [1.0, 0.9, -0.2], fov: 46 }],
    [44.3, { pos: [0.2, 2.1, 7.0], look: [0.2, 1.1, -1.0], fov: 50, shake: 0.5, to: { pos: [0.2, 2.6, 8.2] } }],
  ];
  for (const [b, c] of cams) S.cam(c, { t: bt(b) - 0.05 });

  // ---------------------------------------------------------------- "His handywork! His handywork! Handywork!"
  const tEnd = bt(47.5);
  S.pose([...KIDS, ...bird, ...BIPEDS.filter(has)], 'stand', { t: tEnd + 0.4, blend: 0.5 });
  S.pose('eb', { glasses: [25, 0, 0] }, { t: tEnd + 0.3, blend: 0.4 });
  const ECHOCAM = { pos: [EB[0] + 0.55, 2.55, EB[1] + 2.3], look: [EB[0], 2.5, EB[1]], fov: 40 };
  const l131 = S.at(tEnd + 0.6).line(131, { cam: ECHOCAM, face: 'joy', energy: 1.2, look: false });
  for (const d of [0, 1.43, 2.92]) S.gest('echo', 'popUp', { t: l131.t0 + d, dur: 0.45 });
  S.look([...KIDS, ...bird], 'echo', { t: l131.t0 });
  S.face(KIDS, 'happy', { t: l131.t0 + 0.6 });
  // "PAAARP! Two verses down..."
  S.music('cue:trunk', { t: l131.t1 + 0.4, gain: 0.5, fadeIn: 0.01, fadeOut: 0.5 });
  const l132 = S.at(l131.t1 + 0.4).line(132, { cam: { ...EBCAM, pos: [EB[0] + 0.3, 1.5, EB[1] + 2.5] }, face: 'joy', energy: 1.2, look: false });
  S.pose('eb', { glasses: [25, 0, 0], trunk1: [-60, 0, 0], trunk2: [-50, 0, 0], trunk3: [-40, 0, 0], head: [-14, 0, 0] }, { t: l132.t0 - 0.1, blend: 0.25 });
  S.pose('eb', { glasses: [25, 0, 0] }, { t: l132.t0 + 1.4, blend: 0.5 });
  S.look(SINGERS.filter(n => n !== 'eb'), 'eb', { t: l132.t0 });
  S.face(KIDS, 'surprised', { t: l132.t0 + 2.3 }).face(KIDS, 'joy', { t: l132.t1 });
  S.cam({ pos: [0.1, 1.5, 5.0], look: [0.2, 1.0, -1.0], fov: 50 }, { t: l132.t0 + 1.6 });
  S.gest('grace', 'popUp', { t: l132.t0 + 2.5, dur: 0.5 });
  S.gfx('memory', { t: l132.t1 + 0.1, dur: 6.0, text: 'The heavens declare the glory of God; and the firmament sheweth his handywork.', ref: 'Psalm 19:1 (KJV)', title: 'MEMORY VERSE' });
  S.sfx('magic_sparkle_down', { t: l132.t1 + 0.1, gain: 0.35 });
  S.cam({ pos: [0.1, 2.0, 6.4], look: [0.2, 1.1, -1.0], fov: 50, to: { pos: [0.1, 2.3, 7.4] } }, { t: l132.t1 + 0.1 });
  S.gest(QUADS.filter(has), 'wag', { t: l132.t1, dur: 4 });
  S.at(l132.t1 + 6.3);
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
