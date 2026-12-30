// S01E01 Act Two: The Deep. Genesis 1:1-5, told faithfully; the family are witnesses only.
// The Map floats like a raft on an endless dark ocean. The Spirit of God is shown only as moving golden light
// on the water. "Let there be light" floods the world from everywhere at once, with no sun and no source.
import * as THREE from 'three';
import { std } from '../kit.js';

export const set = 'deep';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const D2R = Math.PI / 180;

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, tok) => Math.max(0, L[n].words.findIndex(w => w[0].includes(tok)));
  // word timings for a verse card that starts `lead` seconds before word a of line n
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);

  // ---------------------------------------------------------------- props and blocking
  const bible = new THREE.Group();
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.034, 0.18), std('#1d1a22', 0.55)); bible.add(cover);
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.026, 0.172), new THREE.MeshStandardMaterial({ color: '#e8c86a', roughness: 0.3, metalness: 0.6 }));
  pages.position.x = 0.006; bible.add(pages);
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.002, 0.07), std('#b3141b', 0.5)); ribbon.position.set(0.02, -0.01, -0.12); bible.add(ribbon);
  bible.traverse(o => { o.castShadow = true; });
  set.root.add(bible);
  S.prop('bible', bible);

  const E = [0.62, -0.05], B = [-0.6, 0.02], G = [0.02, 0.28], SL = [0.4, 0.5], TR = [-0.32, 0.5];
  S.place('eternity', E[0], E[1], -12);
  S.place('blessing', B[0], B[1], 14);
  S.place('grace', G[0], G[1], 4);
  S.place('selah', SL[0], SL[1], -20);
  S.place('truth', TR[0], TR[1], 10);
  S.pose(['eternity', 'blessing', 'grace'], 'crouch', { t: 0, blend: 0 });
  S.pose('truth', 'alert', { t: 0, blend: 0 });
  S.pose('blessing', 'holdBook', { t: 1.4, blend: 0.6 });
  S.pose(['eternity', 'grace'], 'stand', { t: 1.2, blend: 0.7 });
  S.hold('bible', 'blessing', 'L', { t: 0, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.face(['eternity', 'blessing', 'grace'], 'awe', { t: 0, blend: 0 });
  const FAR = [0, 1.2, 30];
  S.look(['eternity', 'blessing', 'grace', 'selah', 'truth'], FAR, { t: 0 });
  S.look('grace', [-6, 2, 20], { t: 2.2 }).look('eternity', [8, 1.5, 22], { t: 2.6 });

  // channels used by the set every frame
  S.key('light', 0, { t: 0 }).key('divide', 0, { t: 0 }).key('under', 0, { t: 0 }).key('flash', 0, { t: 0 });
  S.key('shimA', 0, { t: 0 }).key('shimX', -16, { t: 0 }).key('shimZ', 22, { t: 0 }).key('shimD', 0, { t: 0 });

  // ---------------------------------------------------------------- 0:00 silence, an endless dark sea
  S.sfx('wind_low', { t: 0, gain: 0.45, dur: 150 });
  S.cam({ pos: [7.5, 3.4, 13.5], look: [0, 0.1, 0], fov: 32, to: { pos: [5.6, 2.6, 10.4], look: [0, 0.3, 0] } }, { t: 0 });
  // "In the beginning God created the heaven and the earth."
  S.at(3.4);
  const l67 = S.line(67, { gap: 0.5 });
  // Blessing can't help himself
  const l68 = S.line(68, { cam: { frame: 'blessing', size: 'MCU', side: 18, height: -0.04 }, face: 'whisper', energy: 0.8 });
  S.face('blessing', 'joy', { t: l68.t0 + 0.5 }).face('blessing', 'whisper', { t: l68.t0 + word(68, wi(68, 'When')) });
  S.gest('blessing', 'pushGlasses', { t: l68.t0 + 0.2, dur: 0.7 });
  S.gfx('fact', { t: l68.t0 + word(68, wi(68, 'bara')) - 0.2, dur: 6.2, title: 'HEBREW: "BARA" = CREATE', value: 1, count: 0.01,
    fmt: () => 'bārā', sub: 'In the Bible, only God is ever the one who does it.' });
  S.cam({ two: ['eternity', 'blessing'], size: 'MS', side: 0, height: 0.05 }, { t: l68.t0 + word(68, wi(68, 'Only')) - 0.15 });
  const l69 = S.line(69, { cam: { frame: 'eternity', size: 'MCU', side: -15 }, face: 'awe', energy: 0.6, gap: 0.25 });
  const l70 = S.line(70, { face: 'sheepish', energy: 0.7 });
  S.gest('eternity', 'shake', { t: l70.t0 + 0.1, dur: 1.0, amt: 0.6 });

  // "And the earth was without form, and void ... And the Spirit of God moved upon the face of the waters."
  const l71 = S.at(S.cursor + 0.3).line(71, { look: false, cam: { pos: [0.15, 1.08, -1.7], look: [0, 0.6, 12], fov: 42, to: { pos: [0.1, 1.0, -1.45] } } });
  const tS = l71.t0 + word(71, wi(71, 'Spirit'));
  S.music('cue:spirit', { t: tS - 1.0, gain: 0.42, fadeIn: 2.5 });
  S.key('shimA', 0, { t: tS - 0.3 }).key('shimA', 1, { t: tS - 0.3, dur: 2.2 });
  S.key('shimX', -10, { t: tS - 0.3 }).key('shimX', 14, { t: tS - 0.3, dur: 13.3, ease: 'linear' });
  S.look(['eternity', 'blessing', 'grace'], [-6, 0, 22], { t: tS }).look(['eternity', 'blessing', 'grace', 'selah', 'truth'], [2, 0, 22], { t: tS + 4 });
  S.sfx('magic_shimmer', { t: tS + 0.2, gain: 0.35 });
  // down at the water: the golden shimmer glides across the deep like wind you can see
  S.cam({ pos: [3.4, 0.16, 10.5], look: [-3, 0.05, 22], fov: 40, to: { pos: [3.0, 0.2, 11.2], look: [1, 0.1, 22] } }, { t: l71.t0 + word(71, wi(71, 'moved')) - 0.1 });
  S.face(['grace'], 'fear', { t: l71.t1 - 0.5 });

  // Grace presses against Selah
  S.move('grace', SL[0] - 0.3, SL[1] - 0.02, { t: l71.t1 - 1.0, dur: 0.8, yaw: 20 });
  S.pose('grace', { ...{}, armR: W('world', [SL[0] - 0.02, 0.52, SL[1] - 0.02], [0.6, -1, -0.4], [0, -90, 0]), rootYrel: -0.02 }, { t: l71.t1 - 0.2, blend: 0.6 });
  const l72 = S.at(l71.t1 + 0.6).line(72, { cam: { two: ['grace', 'selah'], size: 'MCU', side: 0, height: 0.02 }, face: 'fear', energy: 0.5 });
  S.look('selah', [0.0, 0.7, 1.0], { t: l72.t0 + 0.3 });
  const l73 = S.line(73, { cam: { frame: 'selah', size: 'MCU', side: -18 }, face: 'calm', gap: 0.2 });
  const tLook = l73.t0 + word(73, wi(73, 'Look'));
  S.look(['selah', 'grace', 'eternity', 'blessing', 'truth'], [12, 0, 22], { t: tLook - 0.1 });
  // the shimmer turns and comes straight at them, and passes right under the Map
  const tA = tLook + 0.4, tU = tA + 3.6;
  S.key('shimX', 12, { t: tA }).key('shimZ', 22, { t: tA }).key('shimD', 0, { t: tA })
    .key('shimD', -122, { t: tA, dur: 0.8 }).key('shimX', 0, { t: tA, dur: 3.6, ease: 'in' }).key('shimZ', 0, { t: tA, dur: 3.6, ease: 'in' })
    .key('shimX', -9, { t: tU, dur: 3.5, ease: 'out' }).key('shimZ', -15, { t: tU, dur: 3.5, ease: 'out' }).key('shimA', 0, { t: tU + 1.5, dur: 2.5 });
  S.cam({ pos: [-2.8, 2.2, -3.4], look: [4, -0.2, 10], fov: 50, to: { pos: [-2.4, 1.9, -2.9] } }, { t: tA });
  S.look(['selah', 'grace', 'eternity', 'blessing', 'truth'], [4, 0, 6], { t: tA + 1.2 }).look(['grace', 'eternity', 'blessing', 'truth'], [0.5, -0.3, 1.4], { t: tU - 0.6 });
  S.key('under', 0, { t: tU - 0.9 }).key('under', 1, { t: tU - 0.9, dur: 0.9 }).key('under', 0, { t: tU + 1.8, dur: 2.2 });
  S.sfx('heavenly_choir_chord', { t: tU - 0.8, gain: 0.35 }).sfx('magic_sparkle_down', { t: tU - 0.3, gain: 0.3 });
  S.face('grace', 'awe', { t: tU - 0.7 }).face(['eternity', 'blessing'], 'awe', { t: tU - 0.5 });
  S.cam({ frame: 'grace', size: 'CU', side: 10, height: -0.06, push: 0.08 }, { t: tU - 0.7 });
  S.gest('truth', 'wag', { t: tU, dur: 2.5 });

  // "God was already here. 'The darkness hideth not from thee.' He sees in the dark like it's noon."
  const l74 = S.at(tU + 1.9).line(74, { cam: { two: ['selah', 'grace'], size: 'MCU', side: 20, height: 0.0 }, face: 'calm' });
  S.look('selah', [0.05, 0.72, 1.0], { t: l74.t0 }).look('grace', [0.45, 0.45, 0.75], { t: l74.t0 + 0.2 });
  const q74 = wi(74, '"The');
  S.gfx('verse', { t: l74.t0 + word(74, q74) - 0.3, dur: word(74, q74 + 6) - word(74, q74) + 2.2, text: 'The darkness hideth not from thee.', ref: 'Psalm 139:12', words: vw(74, q74, q74 + 6, 0.3) });
  S.face('grace', 'thinking', { t: l74.t1 - 0.6 });
  const l75 = S.line(75, { cam: { frame: 'grace', size: 'CU', side: -12, push: 0.06 }, face: 'brave', energy: 0.5, gap: 1.2 });
  S.gfx('verse', { t: l75.t0 - 0.3, dur: l75.t1 - l75.t0 + 1.0, text: 'The darkness hideth not from thee.', ref: 'Psalm 139:12', words: vw(75, 0, 6, 0.3) });
  S.music('stop', { t: l75.t1 + 0.3, fadeOut: 2.5 });

  // ---------------------------------------------------------------- "And God said," ... HOLD ... "Let there be light:"
  S.cam({ pos: [0.45, 0.32, 2.6], look: [0.05, 1.5, -1.5], fov: 52, to: { pos: [0.4, 0.34, 2.35] } }, { t: S.cursor - 0.2 });
  S.look(['eternity', 'blessing', 'grace', 'selah', 'truth'], [0, 9, -6], { t: S.cursor + 0.6 });
  S.face(['eternity', 'blessing', 'grace'], 'awe', { t: S.cursor + 0.4 });
  const l76 = S.line(76, { look: false, gap: 0.1 });
  // three full seconds of stillness: a very slow push on Grace's face
  S.cam({ frame: 'grace', size: 'CU', side: 4, height: -0.04, push: 0.1, fov: 24 }, { t: l76.t1 + 0.6 });
  S.sfx('cymbal_swell_reveal', { t: l76.t1 + 0.9, gain: 0.32 });
  S.at(l76.t1 + 3.0);
  const l77 = S.line(77, { look: false, gap: 0 });
  const tL = l77.t1 - 0.02;
  // LIGHT. From everywhere at once.
  // the sky blazes past full (white), then settles into gold
  S.key('light', 0, { t: tL }).key('light', 1.8, { t: tL, dur: 0.3, ease: 'out' }).key('light', 1, { t: tL + 0.35, dur: 1.8, ease: 'inOut' });
  S.sfx('heavenly_choir_chord', { t: tL + 0.02, gain: 0.5 }).sfx('timpani_roll_hit', { t: tL - 1.6, gain: 0.35 });
  S.key('flash', 0, { t: tL - 0.01 }).key('flash', 0.95, { t: tL - 0.01, dur: 0.06 }).key('flash', 0, { t: tL + 0.08, dur: 1.1, ease: 'out' });
  S.music('cue:light', { t: tL - 0.03, gain: 0.62, fadeIn: 0.01 });
  S.sfx('whoosh', { t: tL, gain: 0.6, rate: 0.6 });
  S.cam({ pos: [0.25, 0.62, 3.3], look: [0, 0.55, 0], fov: 50, to: { pos: [0.25, 0.7, 3.6] } }, { t: tL });
  // the kids are blown backward onto the Map, squinting and laughing; Truth tumbles head over tail
  const back = 0.55;
  for (const [n, P, d] of [['eternity', E, 0.12], ['blessing', B, 0.05], ['grace', [SL[0] - 0.3, SL[1] - 0.02], 0.0]]) {
    S.move(n, P[0] + (n === 'eternity' ? 0.15 : n === 'blessing' ? -0.15 : -0.1), P[1] - back, { t: tL + 0.04 + d, dur: 0.38, yaw: 0, mode: 'slide' });
    S.pose(n, 'sitFloor', { t: tL + 0.06 + d, blend: 0.25 });
    S.face(n, 'surprised', { t: tL + 0.02 });
    S.face(n, 'joy', { t: tL + 1.1 + d * 3 });
  }
  S.move('selah', SL[0] + 0.05, SL[1] - 0.25, { t: tL + 0.05, dur: 0.5, yaw: 0, mode: 'slide' });
  S.move('truth', TR[0] - 0.1, TR[1] - 0.75, { t: tL + 0.04, dur: 0.6, yaw: 10, mode: 'slide' });
  S.look(['eternity', 'blessing', 'grace', 'selah', 'truth'], null, { t: tL + 0.1 });
  const tumble = [tL + 0.05, tL + 0.75];

  // "and there was light."  The ocean is liquid gold. No sun anywhere.
  S.at(tL + 1.35);
  S.cam({ pos: [2.9, 0.32, 5.6], look: [-0.4, 1.9, -5], fov: 52, to: { pos: [2.3, 0.3, 4.6], look: [-0.3, 2.1, -5] } });
  const l78 = S.line(78, { look: false, gap: 0.5 });
  S.look('eternity', [1, 8, 6], { t: l78.t1 + 0.2 }).look('eternity', [-3, 5, 9], { t: l78.t1 + 1.6 });
  const l79 = S.line(79, { cam: { frame: 'eternity', size: 'MCU', side: -20, height: 0.05 }, face: 'joy', energy: 1.2, look: false });
  S.gest('eternity', 'lookUp', { t: l79.t0 + 0.2, dur: 1.4 });
  // Grace is on her feet, twirling, arms flung wide
  const Gp = [SL[0] - 0.4, SL[1] - back - 0.02];
  S.pose('grace', 'stand', { t: l79.t1 - 0.9, blend: 0.4 });
  S.move('grace', Gp[0] - 0.15, Gp[1] + 0.25, { t: l79.t1 - 0.6, dur: 0.6 });
  const tw = l79.t1 + 0.1;
  S.pose('grace', { armL: W('chest', [0.5, 0.18, 0.12], [0, -1, -0.5], [0, -10, 0]), armR: W('chest', [-0.5, 0.18, 0.12], [0, -1, -0.5], [0, 10, 0]) }, { t: tw, blend: 0.3 });
  const GT = [Gp[0] - 0.15, Gp[1] + 0.25];
  for (let k = 1; k <= 8; k++) S.turn('grace', k * 90, { t: tw + (k - 1) * 0.36, dur: 0.36 });
  S.look('grace', null, { t: tw });
  S.face('grace', 'joy', { t: tw });
  // Truth runs joyful circles around her
  S.pose('truth', 'stand', { t: tw - 0.3, blend: 0.3 });
  for (let k = 0; k <= 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 2.2;
    S.move('truth', GT[0] + Math.cos(a) * 0.62, GT[1] + Math.sin(a) * 0.62, { t: tw + 0.1 + k * 0.36, dur: 0.36, mode: 'run' });
  }
  S.gest('truth', 'wag', { t: tw, dur: 3.5 });
  S.cam({ pos: [GT[0] + 0.3, 0.95, GT[1] + 2.3], look: [GT[0], 0.55, GT[1]], fov: 44, orbit: 0, to: { pos: [GT[0] - 0.3, 0.9, GT[1] + 2.05] } }, { t: tw - 0.15 });
  const l80 = S.at(tw + 0.2).line(80, { look: false, face: 'joy', energy: 1.3 });
  S.sfx('dog_bark', { t: tw + 1.0, gain: 0.35 }).sfx('dog_bark2', { t: tw + 2.4, gain: 0.3 });
  // then she stops. Looks up. Around. Up again. Frowns.
  const tStop = tw + 8 * 0.36;
  S.at(Math.max(S.cursor, tStop + 0.1));
  S.pose('grace', 'stand', { t: tStop - 0.1, blend: 0.4 });
  S.look('grace', [GT[0], 8, GT[1] - 4], { t: tStop + 0.2 }).look('grace', [-6, 2, 6], { t: tStop + 0.9 }).look('grace', [5, 2, 6], { t: tStop + 1.4 }).look('grace', [GT[0], 9, GT[1] - 2], { t: tStop + 1.9 });
  S.face('grace', 'thinking', { t: tStop + 0.9 }).face('grace', 'worried', { t: tStop + 1.9 });
  S.cam({ frame: 'grace', size: 'MCU', side: 8, height: -0.08 }, { t: tStop - 0.1 });
  S.pose('truth', 'sit', { t: tStop + 0.3, blend: 0.4 });
  S.at(tStop + 2.4);
  const l81 = S.line(81, { look: false, energy: 0.8 });
  S.look('grace', 'blessing', { t: l81.t1 - 0.3 });
  // Blessing flips through his Bible, fast
  S.pose('blessing', 'holdBook', { t: l81.t0, blend: 0.5 });
  S.move('blessing', -1.0, 0.12, { t: l81.t0 - 0.3, dur: 0.6, yaw: 40 });
  const l82 = S.line(82, { cam: { frame: 'blessing', size: 'MCU', side: -28, height: 0.02 }, face: 'thinking', energy: 1.1 });
  for (const k of [0, 2, 4]) S.sfx('page_flip', { t: l82.t0 + word(82, k), gain: 0.5 }).gest('blessing', 'tinker', { t: l82.t0 + word(82, k), dur: 0.5, amt: 0.6 });
  S.face('blessing', 'surprised', { t: l82.t0 + word(82, wi(82, 'Day')) - 0.2 });
  S.gfx('fact', { t: l82.t0 + word(82, wi(82, 'Day')) - 0.15, dur: 4.6, title: 'GENESIS 1:14-19', value: 4, count: 0.9, fmt: (v) => 'DAY ' + Math.max(1, Math.round(v)), sub: 'God makes the sun, the moon and the stars on Day Four.' });
  S.pose('eternity', 'stand', { t: l82.t0, blend: 0.6 });
  const l83 = S.line(83, { cam: { frame: 'eternity', size: 'MCU', side: -14 }, face: 'frustrated', energy: 0.9 });
  S.gest('eternity', 'shrugG', { t: l83.t0 + 0.4, dur: 1.0 });

  // Selah: "It has one."
  S.pose('blessing', 'stand', { t: l83.t1, blend: 0.6 });
  const l84 = S.line(84, { cam: { frame: 'selah', size: 'MCU', side: 12, height: -0.16 }, face: 'calm' });
  S.look('selah', [1.5, 4, 7], { t: l84.t0 }).look('selah', 'eternity', { t: l84.t0 + word(84, wi(84, 'doesn')) - 0.2 });
  const q84 = wi(84, '"God');
  S.gfx('verse', { t: l84.t0 + word(84, q84) - 0.3, dur: word(84, q84 + 11) - word(84, q84) + 1.4, text: 'God is light, and in him is no darkness at all.', ref: '1 John 1:5', words: vw(84, q84, q84 + 11, 0.3) });
  S.cam({ group: ['eternity', 'blessing', 'grace', 'selah'], size: 'MWS', side: 10, height: 0.1 }, { t: l84.t0 + word(84, wi(84, 'doesn')) - 0.15 });
  S.cam({ frame: 'selah', size: 'MCU', side: 14 }, { t: l84.t0 + word(84, wi(84, 'needs')) - 0.6 });
  // Blessing flips all the way to the last page
  S.pose('blessing', 'holdBook', { t: l84.t1 - 0.8, blend: 0.4 });
  const l85 = S.line(85, { cam: { frame: 'blessing', size: 'MCU', side: -32, push: 0.08 }, face: 'joy', energy: 1.0 });
  S.sfx('page_flip', { t: l85.t0 - 0.6, gain: 0.5 }).sfx('page_flip', { t: l85.t0 - 0.3, gain: 0.45 });
  const q85 = wi(85, '"They');
  S.gfx('verse', { t: l85.t0 + word(85, q85) - 0.3, dur: l85.t1 - l85.t0 - word(85, q85) + 1.5, text: 'They need no candle, neither light of the sun; for the Lord God giveth them light.', ref: 'Revelation 22:5', words: vw(85, q85, 99, 0.3) });
  // Eternity puts it together
  const l86 = S.line(86, { cam: { frame: 'eternity', size: 'MCU', side: -10, push: 0.1 }, face: 'thinking', energy: 0.7 });
  const l87 = S.line(87, { cam: { frame: 'eternity', size: 'CU', side: -6, push: 0.05 }, face: 'awe', energy: 0.7 });
  const l88 = S.line(88, { cam: { frame: 'selah', size: 'MCU', side: 16 }, face: 'happy', energy: 0.8, gap: 0.6 });
  S.gest('selah', 'headTilt', { t: l88.t0 + 0.2, dur: 1.2 });
  // a beat for the children watching to answer out loud: Selah turns and asks us
  const tQ = l88.t1 + 0.05, SQ = [SL[0] + 0.05, SL[1] - 0.25];
  S.cam({ pos: [SQ[0] - 0.16, 0.47, SQ[1] + 1.0], look: [SQ[0] - 0.02, 0.45, SQ[1]], fov: 26, to: { pos: [SQ[0] - 0.14, 0.47, SQ[1] + 0.86] } }, { t: tQ });
  S.look('selah', [SQ[0] - 0.16, 0.5, SQ[1] + 1.0], { t: tQ - 0.1 });
  S.face('selah', 'happy', { t: tQ });
  S.sfx('chime', { t: tQ + 0.35, gain: 0.22 });
  S.at(tQ + 2.3);

  // "And God saw the light, that it was good: and God divided the light from the darkness."
  S.music('cue:divide', { t: S.cursor - 0.2, gain: 0.45, fadeIn: 1.5 });
  S.cam({ pos: [0.0, 4.2, 9.5], look: [0, 1.6, -12], fov: 54, to: { pos: [0, 3.4, 8.0] } }, { t: S.cursor - 0.1 });
  const l89 = S.line(89, { look: false });
  const tD = l89.t0 + word(89, wi(89, 'divided')) - 0.3;
  S.key('divide', 0, { t: tD }).key('divide', 1, { t: tD, dur: 5.5, ease: 'inOut' });
  for (const n of ['eternity', 'blessing', 'grace', 'selah', 'truth']) S.turn(n, 180, { t: l89.t0 + 0.6 + (n.length % 3) * 0.15, dur: 0.8 });
  S.look(['eternity', 'blessing', 'grace', 'selah', 'truth'], [0, 4, -20], { t: l89.t0 + 0.8 });
  S.face(['eternity', 'blessing', 'grace'], 'awe', { t: l89.t0 + 1 });
  S.pose(['blessing'], 'stand', { t: l89.t0, blend: 0.5 });
  // wide from behind them: light on one side, dark on the other, calm as breathing
  S.cam({ pos: [0.2, 1.5, 3.2], look: [0, 1.4, -10], fov: 58, to: { pos: [0.2, 1.4, 2.6] } }, { t: tD + 1.4 });
  S.at(Math.max(S.cursor, tD + 5.6));
  const l90 = S.line(90, { cam: { frame: 'eternity', size: 'MCU', side: 30, height: 0.02 }, face: 'awe', energy: 0.6, look: false });
  S.look('eternity', [3, 3, -20], { t: l90.t0 + 0.2 });
  // "Come. There's a place in the margin I think you'll love, Eternity."
  const l91 = S.line(91, { cam: { frame: 'selah', size: 'MS', side: -10 }, face: 'happy' });
  S.look('selah', 'eternity', { t: l91.t0 }).look('eternity', 'selah', { t: l91.t0 + 0.3 });
  S.face('eternity', 'joy', { t: l91.t0 + word(91, wi(91, 'love')) });
  S.move('selah', -2.6, 0.0, { t: l91.t1 - 0.6, dur: 2.6, yaw: -90 });
  S.move('eternity', -2.0, 0.2, { t: l91.t1 - 0.2, dur: 2.2, yaw: -90 });
  S.cam({ pos: [-3.3, 0.9, 1.4], look: [-1.2, 0.6, 0.1], fov: 46 }, { t: l91.t1 + 0.1 });
  S.key('mapPulse', 0, { t: 0 }).key('mapPulse', 1, { t: l91.t1, dur: 1.0 });
  S.gfx('wash', { t: l91.t1 + 1.6, dur: 1.6, in: 0.9, out: 0.01, color: '#fff1c4' });
  S.sfx('whoosh', { t: l91.t1 + 1.9, gain: 0.7 }).sfx('harp_gliss_up', { t: l91.t1 + 1.4, gain: 0.5 });
  S.at(l91.t1 + 2.6);
  S.music('stop', { t: S.cursor, fadeOut: 0.5 });

  // ---------------------------------------------------------------- every frame
  S.after((t, Sc) => {
    const st = set.state;
    st.light = Sc.val('light', t, 0); st.divide = Sc.val('divide', t, 0); st.under = Sc.val('under', t, 0); st.flash = Sc.val('flash', t, 0);
    st.mapPulse = Sc.val('mapPulse', t, 0);
    st.shim = [Sc.val('shimX', t, 0), Sc.val('shimZ', t, 22), Sc.val('shimA', t, 0), Sc.val('shimD', t, 0)];
    set.update(t);
    // Truth tumbles head over tail
    if (t > tumble[0] && t < tumble[1] + 0.3) {
      const u = Math.min(1, (t - tumble[0]) / (tumble[1] - tumble[0]));
      const a = -u * Math.PI * 2, r = 0.2;
      const root = chars.truth.root;
      root.position.y += Math.sin(Math.PI * u) * 0.35 + r * (1 - Math.cos(a));
      root.position.z += -r * Math.sin(a) * 0.3;
      root.rotateX(a);
    }
  });
  S.end();
}
