// S01E01 Act Three: the path to the door home. Evening falls, the page begins to turn, and Drakon rises out of the
// ink with Doubt, Fear and Pride. Four lies, four truths from Scripture; the kids hold hands; "the evening and the
// morning were the first day" and the first morning floods the Margins. Drakon sinks away. Come. Home.
// Villain rule: they stand in the margins, off the page. They cannot touch what God did; they can only lie.
import * as THREE from 'three';
import { std, glowSprite, smooth, clamp, lerp } from '../kit.js';
import { inkSmoke } from '../props.js';
import { flashlight } from '../sets/livingroom.js';

export const set = 'path';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah', 'drakon', 'doubt', 'fear', 'pride'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const verse = (l, n, re0, re1, text, ref, tail = 1.6, from = 0) => {
    const a = wi(n, re0, from), b = wi(n, re1, a) + 1;
    S.gfx('verse', { t: l.t0 + word(n, a) - 0.3, dur: word(n, b - 1) - word(n, a) + tail + 0.6, text, ref, words: vw(n, a, b, 0.3) });
  };
  const has = (n) => !!chars[n];
  const KIDS = ['grace', 'eternity', 'blessing', 'selah'];
  const BAD = ['drakon', 'doubt', 'fear', 'pride'];
  const DOOR = [set.DX, 1.5, 0];

  // ---------------------------------------------------------------- props
  const bible = new THREE.Group();
  bible.add(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.034, 0.18), std('#1d1a22', 0.55)));
  const pg = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.026, 0.172), new THREE.MeshStandardMaterial({ color: '#e8c86a', roughness: 0.3, metalness: 0.6 })); pg.position.x = 0.006; bible.add(pg);
  const bGlow = glowSprite('#ffd86a', 0.5, 0); bGlow.position.set(0.0, 0.05, 0); bible.add(bGlow);
  set.root.add(bible); S.prop('bible', bible);
  const torch = flashlight(); set.root.add(torch); S.prop('torch', torch);
  const smoke = inkSmoke({ n: 22, color: '#2a1a44', area: [4.2, 3.4], seed: 5, size: 1.6 }); set.root.add(smoke);
  const bootSmoke = inkSmoke({ n: 12, color: '#24163c', area: [1.6, 0.35], seed: 8, size: 0.55 }); set.root.add(bootSmoke);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshStandardMaterial({ color: '#120a24', roughness: 0.05, metalness: 0.6 }));
  puddle.rotation.x = -Math.PI / 2; puddle.position.set(3.1, 0.05, 2.75); set.root.add(puddle);

  // ---------------------------------------------------------------- blocking
  const K0 = { grace: [-5.0, 0.4], eternity: [-5.35, -0.35], blessing: [-5.9, 0.2], selah: [-4.6, -0.05], truth: [-4.45, 0.45] };
  for (const [n, [x, z]] of Object.entries(K0)) S.place(n, x, z, 90);
  S.hold('bible', 'blessing', 'L', { t: 0, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.pose('blessing', 'holdBook', { t: 0, blend: 0 });
  S.hold('torch', 'eternity', 'R', { t: 0, off: [0.02, -0.05, 0.03], rot: [0, 90, 0] });
  S.place('drakon', 2.9, 0, -90, { y: -4.6 });
  S.place('doubt', 6.5, -9, -120).place('fear', 5.0, 9.5, -60).place('pride', 8.5, 8.5, -100);
  let tRap = 1e9;
  S.key('eve', 0.0, { t: 0 }).key('turn', 0, { t: 0 }).key('ink', 0, { t: 0 }).key('morning', 0, { t: 0 });

  // ---------------------------------------------------------------- 0:00 the page of Day One at evening
  S.gfx('wash', { t: 0, dur: 1.0, in: 0.01, out: 0.9, color: '#fff3d6' });
  S.music('cue:margins', { t: 0.1, gain: 0.22, fadeIn: 0.5, dur: 14, fadeOut: 3 });
  S.cam({ pos: [-9.0, 3.3, 3.6], look: [-1.5, 0.4, -2.6], fov: 48, to: { pos: [-8.2, 3.0, 3.1] } }, { t: 0 });
  S.look(KIDS, [-1.5, 0.2, -3.6], { t: 0.6 });
  S.face(KIDS, 'awe', { t: 0.4 });
  const l144 = S.at(1.0).line(144, { face: 'calm', look: false });
  S.key('eve', 0.35, { t: l144.t0 + 0.5, dur: 6 });
  // the page begins to turn
  const tT = l144.t1 + 0.3;
  S.cam({ pos: [-2.4, 1.3, 0.6], look: [2.8, 0.9, -3.9], fov: 46 }, { t: tT });
  S.key('turn', 0.32, { t: tT + 0.2, dur: 3.5 });
  S.sfx('page_flip', { t: tT + 0.2, gain: 0.5, rate: 0.6 }).sfx('creak', { t: tT + 0.6, gain: 0.25 });
  S.look(KIDS, [3, 1.0, -4], { t: tT + 0.4 }).face(['grace', 'blessing'], 'worried', { t: tT + 1.0 });
  S.at(tT + 1.7);
  const l145 = S.line(145, { cam: { frame: 'selah', size: 'MS', side: -24, height: 0.1 }, face: 'focused', energy: 1.0 });
  S.look('selah', 'grace', { t: l145.t0 }).look('selah', DOOR, { t: at(l145, 145, /door/i) });
  S.cam({ pos: [-4.0, 1.3, 0.7], look: DOOR, fov: 26 }, { t: at(l145, 145, /door/i) - 0.2 });
  S.cam({ frame: 'selah', size: 'MS', side: -24, height: 0.1 }, { t: at(l145, 145, /go/i) - 0.3 });

  // ---------------------------------------------------------------- they run; the ink spills; Drakon rises
  let t = l145.t1 + 0.15;
  const K1 = { truth: [-0.5, 0.75], selah: [-0.9, -0.45], grace: [-1.35, 0.8], eternity: [-1.75, -0.6], blessing: [-2.6, 0.3] };
  for (const [n, [x, z]] of Object.entries(K1)) S.move(n, x, z, { t: t + (n === 'truth' ? 0 : 0.15 + (n.length % 3) * 0.1), dur: 2.4, mode: 'run', yaw: 90 });
  S.look(KIDS, DOOR, { t });
  S.face(KIDS, 'focused', { t });
  S.cam({ pos: [-4.2, 1.0, 4.4], look: [-4.0, 0.8, 0], fov: 44, to: { pos: [-0.8, 1.0, 4.6], look: [-0.4, 0.9, 0] } }, { t });
  S.sfx('whoosh', { t: t + 0.2, gain: 0.3 });
  const tInk = t + 1.6;
  S.key('ink', 1, { t: tInk, dur: 1.3, ease: 'out' }).sfx('drakon_breath', { t: tInk, gain: 0.55 });
  S.music('cue:drakon', { t: tInk, gain: 0.34, fadeIn: 0.5, fadeOut: 3 });
  S.face(KIDS, 'scared', { t: tInk + 0.5 }).look(KIDS, [2.9, 0.1, 0], { t: tInk + 0.3 });
  S.gest(['grace', 'eternity', 'blessing'], 'flinch', { t: tInk + 0.4, dur: 0.6 });
  S.pose('truth', 'growl', { t: tInk + 0.6, blend: 0.3 }).sfx('dog_growl', { t: tInk + 0.8, gain: 0.45 });
  S.cam({ pos: [-2.9, 0.55, 1.35], look: [2.8, 1.6, 0.0], fov: 52 }, { t: tInk + 0.15 });
  const tRise = tInk + 1.0;
  S.move('drakon', 2.9, 0, { t: tRise, dur: 2.8, mode: 'slide', y: 0, yaw: -90 });
  S.key('smokeAmt', 0, { t: 0 }).key('smokeAmt', 1, { t: tRise, dur: 1.5 });
  S.face('drakon', 'mischief', { t: tRise });
  S.look('drakon', 'grace', { t: tRise + 1.2 });
  S.cam({ pos: [-1.4, 0.45, 1.6], look: [2.9, 3.3, 0.0], fov: 54, to: { pos: [-1.6, 0.4, 1.75], look: [2.9, 3.6, 0.0] } }, { t: tRise + 0.9 });
  S.sfx('timpani_roll_hit', { t: tRise + 2.6, gain: 0.45 });
  S.look(KIDS, 'drakon', { t: tRise + 1.2 });
  S.at(tRise + 2.6);
  const l146 = S.line(146, { cam: { frame: 'drakon', size: 'CU', side: 18, height: -0.15 }, face: 'mischief', energy: 0.8, look: false });
  // the raptors slink out of the shadows
  t = l146.t1 + 0.2;
  tRap = t;
  S.move('doubt', 1.7, -1.8, { t: t - 1.2, dur: 3.4, yaw: [-1.6, 0] });
  S.move('fear', 1.3, 2.0, { t: t - 1.0, dur: 3.1, yaw: [-1.4, 0.4] });
  S.move('pride', 3.0, 2.3, { t: t - 1.0, dur: 3.5, yaw: [3.1, 2.75] });
  S.sfx('sneaky_tiptoe', { t, gain: 0.4 });
  S.pose('pride', { neck: [28, 0, 0], head: [26, 0, 0] }, { t: t + 2.5, blend: 0.6 }).look('pride', [3.1, 0, 2.75], { t: t + 2.4 });
  S.look('doubt', 'blessing', { t: t + 1.5 }).look('fear', 'grace', { t: t + 1.5 });
  S.face(['doubt', 'fear', 'pride'], 'mischief', { t });
  S.cam({ pos: [-0.3, 2.1, 3.4], look: [2.2, 1.2, 0.2], fov: 56 }, { t: t - 0.05 });
  S.at(t + 1.9);
  const l147 = S.line(147, { cam: { frame: 'grace', size: 'MCU', side: 20, height: -0.02 }, face: 'scared', energy: 0.5, to: 'drakon' });
  S.pose('grace', 'scared', { t: l147.t0, blend: 0.4 });
  // Eternity steps in front: all bravado
  t = l147.t1 + 0.1;
  S.move('eternity', -0.8, -0.05, { t, dur: 0.9, yaw: 90 });
  S.face('eternity', 'brave', { t });
  S.at(t + 0.5);
  const l148 = S.line(148, { cam: { frame: 'eternity', size: 'MS', side: 24 }, energy: 1.2, to: 'drakon' });
  S.pose('eternity', { armR: W('world', [0.0, 1.35, -0.12], [0.3, -1, 0.3], [0, -90, 0]) }, { t: l148.t1 - 0.4, blend: 0.25 });
  const clicks = [l148.t1 + 0.2, l148.t1 + 0.9, l148.t1 + 1.15];
  clicks.forEach(c => S.sfx('click_switch', { t: c, gain: 0.6 }));
  S.cam({ pos: [-0.1, 1.45, 0.75], look: [-0.45, 1.3, -0.15], fov: 38 }, { t: clicks[0] - 0.3 });
  S.face('eternity', 'surprised', { t: clicks[1] }).look('eternity', [0.0, 1.32, -0.1], { t: clicks[0] + 0.2 });
  S.at(clicks[2] + 0.5);
  const l149 = S.line(149, { cam: { frame: 'eternity', size: 'MCU', side: 30 }, face: 'sheepish', energy: 0.6, look: false });
  S.pose('eternity', 'stand', { t: l149.t0, blend: 0.5 });
  const l150 = S.line(150, { cam: { frame: 'grace', size: 'MCU', side: 22 }, face: 'worried', energy: 0.7, to: 'eternity', gap: 0.2 });
  const l151 = S.line(151, { cam: { frame: 'eternity', size: 'MCU', side: 30 }, face: 'sad', energy: 0.5, to: 'grace' });
  // the great engineer
  S.key('eve', 0.6, { t: l151.t1, dur: 8 });
  S.music('cue:menace', { t: S.cursor - 0.2, gain: 0.2, fadeIn: 1.2, loop: true });
  const l152 = S.line(152, { cam: { frame: 'drakon', size: 'MS', side: 28, height: -0.6 }, face: 'mischief', energy: 0.8, look: false });
  S.cam({ frame: 'drakon', size: 'CU', side: 20, height: -0.1 }, { t: at(l152, 152, /No/) - 0.3 });
  S.pose('drakon', { neck: [14, 0, 0], head: [8, 0, 0] }, { t: l152.t0, blend: 0.8 });

  // ---------------------------------------------------------------- Fear: darting from shadow to shadow
  t = S.cursor;
  const fearPts = [[0.4, 2.5], [1.7, 1.1], [0.2, 1.6], [1.2, 2.7], [0.6, 1.9]];
  fearPts.forEach((p, i) => S.move('fear', p[0], p[1], { t: t + i * 0.62, dur: 0.45, mode: 'run', yaw: [-1.4, 0.4] }));
  fearPts.forEach((p, i) => S.sfx('whoosh', { t: t + i * 0.62, gain: 0.18, rate: 1.6 }));
  const l153 = S.line(153, { cam: { pos: [-1.8, 1.4, 3.6], look: [0.9, 1.1, 1.8], fov: 50 }, face: 'fear', energy: 1.6, look: false });
  S.cam({ frame: 'grace', size: 'MCU', side: 30 }, { t: l153.t1 - 0.6 });
  S.face('grace', 'scared', { t: l153.t1 - 0.5 });
  // Doubt circles Blessing
  const BL = K1.blessing;
  t = S.cursor;
  const circ = [0, 1, 2, 3, 4, 5].map(k => { const a = -1.2 + k * 0.95; return [BL[0] + Math.cos(a) * 1.25, BL[1] + Math.sin(a) * 1.25]; });
  S.move('doubt', circ[0][0], circ[0][1], { t: t - 0.8, dur: 1.0, yaw: BL });
  circ.slice(1).forEach((p, i) => S.move('doubt', p[0], p[1], { t: t + 0.3 + i * 1.5, dur: 1.4, yaw: BL }));
  S.pose('blessing', 'holdBook', { t, blend: 0.4 });
  const l154 = S.line(154, { cam: { pos: [-2.2, 1.25, 3.2], look: [-2.55, 1.0, 0.3], fov: 44 }, face: 'mischief', energy: 1.0, look: false });
  S.look('doubt', 'blessing', { t: l154.t0 }).look('blessing', 'doubt', { t: l154.t0 + 0.3 });
  S.face('blessing', 'worried', { t: l154.t0 + 2.0 });
  S.cam({ frame: 'blessing', size: 'MCU', side: -34 }, { t: at(l154, 154, /Maybe/i) - 0.3 });
  S.cam({ frame: 'doubt', size: 'MCU', side: -14 }, { t: at(l154, 154, /happened/i) - 0.5 });
  S.cam({ frame: 'blessing', size: 'MCU', side: -34 }, { t: l154.t1 - 0.8 });
  S.face('blessing', 'sad', { t: l154.t1 - 0.6 });
  // LIE DETECTED
  t = l154.t1 + 0.1;
  S.gfx('lie', { t, dur: 1.7 }).sfx('lie_buzz', { t, gain: 0.5 });
  S.gest('truth', 'bark', { t: t + 0.1, dur: 0.4 }).sfx('dog_growl', { t: t + 0.1, gain: 0.5 });
  // he looks down at the Map in his hands: three words glow under his thumb
  S.look('blessing', [BL[0] + 0.25, 0.9, BL[1]], { t: t + 1.2 });
  S.key('bGlow', 0, { t: 0 }).key('bGlow', 1, { t: t + 1.5, dur: 0.6 });
  S.sfx('magic_shimmer', { t: t + 1.5, gain: 0.35 });
  S.cam({ pos: [BL[0] + 0.55, 1.25, BL[1] + 0.35], look: [BL[0] + 0.15, 0.95, BL[1]], fov: 40 }, { t: t + 1.3 });
  S.at(t + 2.8);
  S.music('stop', { t: S.cursor - 0.3, fadeOut: 0.8 });
  const l155 = S.line(155, { cam: { frame: 'blessing', size: 'MCU', side: 14, height: 0.02 }, face: 'calm', energy: 0.5, gap: 0.5, look: false });
  S.look('blessing', 'doubt', { t: l155.t1 + 0.2 }).face('blessing', 'brave', { t: l155.t1 + 0.2 });
  const l156 = S.line(156, { cam: { frame: 'blessing', size: 'MS', side: 24 }, face: 'brave', energy: 1.7, look: false, to: 'doubt' });
  S.music('cue:brave', { t: at(l156, 156, /written/i) - 0.9, gain: 0.26, fadeIn: 0.05 });
  verse(l156, 156, /And/, /light/, 'And God said, Let there be light: and there was light.', 'Genesis 1:3', 0.8, 2);
  S.pose('blessing', { armR: W('chest', [-0.35, 0.65, 0.5], [0, -1, 0], [0, -90, 0]) }, { t: at(l156, 156, /SAID/) - 0.3, blend: 0.25 });
  S.cam({ frame: 'blessing', size: 'MCU', side: 18, height: 0.02 }, { t: at(l156, 156, /didn't/i) - 0.3 });
  // Doubt yelps, stumbles backward and trips over his own tail
  const tYelp = at(l156, 156, /SAID/) + 0.35;
  S.sfx('screech', { t: tYelp, gain: 0.35, rate: 1.3 }).sfx('bonk', { t: tYelp + 0.7, gain: 0.45 });
  const dPos = circ[circ.length - 1];
  S.move('doubt', dPos[0] - (BL[0] - dPos[0]) * 0.8, dPos[1] - (BL[1] - dPos[1]) * 0.8, { t: tYelp, dur: 0.7, mode: 'slide', yaw: BL });
  S.face('doubt', 'surprised', { t: tYelp });
  const trip = [tYelp + 0.4, tYelp + 0.85];
  S.cam({ frame: 'doubt', size: 'MWS', side: -20 }, { t: tYelp - 0.1 });
  // BUSTED 2/4
  t = Math.max(l156.t1, trip[1]) + 0.2;
  S.cam({ pos: [-3.6, 1.5, 2.8], look: [-1.2, 1.0, 0.0], fov: 50 }, { t });
  S.gfx('busted', { t, dur: 2.0, sub: 'LIE #2: "It all just happened by itself."' });
  S.gfx('score', { t: t + 0.4, dur: 3.6, n: 2, tick: 0.7 });
  S.sfx('timpani_roll_hit', { t, gain: 0.45 }).sfx('ding_correct', { t: t + 1.1, gain: 0.45 });
  S.face(['grace', 'eternity'], 'happy', { t: t + 0.2 }).pose('blessing', 'holdBook', { t: t + 0.2, blend: 0.4 });
  S.at(t + 2.6);

  // ---------------------------------------------------------------- Pride: you never needed them
  t = S.cursor;
  S.pose('pride', 'stand', { t: t - 0.6, blend: 0.5 });
  S.move('pride', 0.25, 0.65, { t: t - 0.6, dur: 2.0, yaw: [-0.8, -0.05] });
  S.look('pride', 'eternity', { t: t + 0.2 });
  S.music('cue:menace', { t: S.cursor - 0.6, offset: 10, gain: 0.18, fadeIn: 0.8, loop: true });
  const l157 = S.line(157, { cam: { frame: 'pride', size: 'MCU', side: -24 }, face: 'proud', energy: 0.9, look: false });
  S.look('eternity', 'pride', { t: l157.t0 + 0.3 }).face('eternity', 'thinking', { t: l157.t0 + 0.4 }).face('eternity', 'focused', { t: at(l157, 157, /alone/i) });
  S.cam({ frame: 'eternity', size: 'MCU', side: 42, fov: 32 }, { t: at(l157, 157, /fast/i) - 0.2 });
  S.cam({ frame: 'pride', size: 'MCU', side: -24 }, { t: at(l157, 157, /alone/i) - 0.5 });
  S.cam({ frame: 'eternity', size: 'CU', side: 26 }, { t: at(l157, 157, /needed/i) - 0.3 });
  t = l157.t1 + 0.1;
  S.gfx('lie', { t, dur: 1.7 }).sfx('lie_buzz', { t, gain: 0.5 });
  S.gest('truth', 'bark', { t: t + 0.1, dur: 0.4 }).sfx('dog_growl', { t: t + 0.1, gain: 0.5 });
  S.music('stop', { t: t + 0.4, fadeOut: 1.2 });
  // the most important acting in the episode: a long beat with no music. He decides.
  t += 1.9;
  // no music, but never dead air: a low wind, Eternity's heartbeat, Truth's whimper as he presses to Grace, the hug
  S.sfx('wind_low', { t: t - 1.4, gain: 0.22, dur: 8.2 });
  S.sfx('heartbeat', { t: t + 0.3, gain: 0.35 }).sfx('heartbeat', { t: t + 1.35, gain: 0.3 }).sfx('heartbeat', { t: t + 4.6, gain: 0.22 });
  S.sfx('dog_whine', { t: t + 2.5, gain: 0.4 }).sfx('rustle', { t: t + 3.0, gain: 0.3 });
  S.look('eternity', DOOR, { t }).face('eternity', 'thinking', { t });
  S.cam({ frame: 'eternity', size: 'CU', side: 40, height: 0.0 }, { t: t - 0.1 });
  // over his shoulder: the glowing door, and Drakon and the raptors standing between him and it
  // (a straight look at the door from Eternity's eyes is all Drakon's legs: he stands on that line)
  S.cam({ pos: [-2.4, 1.6, -1.6], look: [4.0, 2.0, 0.5], fov: 48, to: { pos: [-2.2, 1.6, -1.45] } }, { t: t + 1.0 });
  S.look('eternity', 'blessing', { t: t + 2.2 });
  S.cam({ frame: 'blessing', size: 'MCU', side: -26 }, { t: t + 2.2 });
  S.face('blessing', 'sad', { t: t + 2.2 }).look('blessing', 'eternity', { t: t + 2.0 });
  S.move('truth', K1.grace[0] + 0.25, K1.grace[1] + 0.12, { t: t + 2.4, dur: 0.6, yaw: 90 });
  S.pose('grace', 'hug', { t: t + 3.0, blend: 0.5 }).face('grace', 'scared', { t: t + 3.0 });
  S.look('eternity', 'grace', { t: t + 3.3 });
  // his point of view: looking down at his scared little sister with Truth pressed to her (the auto-framed shot had Pride's arm across her face)
  S.cam({ pos: [-0.93, 1.47, 0.17], look: [-1.28, 0.66, 0.84], fov: 38, to: { fov: 34 } }, { t: t + 3.3 });
  S.cam({ frame: 'eternity', size: 'CU', side: 36 }, { t: t + 4.8 });
  S.face('eternity', 'sad', { t: t + 4.9 });
  S.at(t + 5.6);
  const l158 = S.line(158, { face: 'calm', energy: 0.4, gap: 0.6, look: false });
  S.turn('eternity', [K1.blessing[0], K1.blessing[1]], { t: l158.t1 + 0.1, dur: 0.6 }).look('eternity', 'blessing', { t: l158.t1 + 0.1 });
  S.pose('grace', 'stand', { t: l158.t1, blend: 0.6 });
  const l159 = S.line(159, { cam: { two: ['eternity', 'blessing'], size: 'MS', side: 8 }, face: 'sad', energy: 0.6, to: 'blessing' });
  S.cam({ frame: 'eternity', size: 'MCU', side: 22 }, { t: at(l159, 159, /trying/i) - 0.3 });
  S.music('cue:selah', { t: l159.t1, gain: 0.2, fadeIn: 3, fadeOut: 2, dur: 20 });
  const l160 = S.line(160, { cam: { frame: 'eternity', size: 'CU', side: 22 }, face: 'sad', energy: 0.7, to: 'blessing', gap: 0.5 });
  S.face('eternity', 'happy', { t: at(l160, 160, /each/i) });
  S.face('blessing', 'surprised', { t: l160.t0 + 0.4 }).face('blessing', 'happy', { t: l160.t1 + 0.2 });
  const l161 = S.line(161, { cam: { frame: 'blessing', size: 'MCU', side: -20 }, face: 'happy', energy: 0.8, to: 'eternity' });
  verse(l161, 161, /Two/i, /one/i, 'Two are better than one.', 'Ecclesiastes 4:9', 1.8);
  const l162 = S.line(162, { cam: { two: ['eternity', 'blessing'], size: 'MS', side: 10 }, face: 'happy', energy: 0.7, to: 'blessing' });
  S.gest('eternity', 'nod', { t: l162.t0 + 0.2, dur: 0.6 });
  // Pride shrieks; his reflection cracks; he scuttles away
  t = l162.t1 + 0.25;
  S.sfx('screech', { t, gain: 0.45, rate: 1.1 }).sfx('spark_pop', { t: t + 0.1, gain: 0.5 });
  S.face('pride', 'angry', { t }).gest('pride', 'flinch', { t, dur: 0.5 });
  S.move('pride', 7.5, 7.0, { t: t + 0.6, dur: 1.6, mode: 'run' });
  S.key('crack', 0, { t: 0 }).key('crack', 1, { t: t + 0.1, dur: 0.2 });
  S.cam({ frame: 'pride', size: 'MWS', side: -70 }, { t: t - 0.1 });
  S.cam({ pos: [-3.6, 1.5, 2.8], look: [-1.0, 1.0, 0.0], fov: 50 }, { t: t + 1.2 });
  S.gfx('busted', { t: t + 1.2, dur: 2.0, sub: 'LIE #3: "Real geniuses work alone."' });
  S.gfx('score', { t: t + 1.6, dur: 3.6, n: 3, tick: 0.7 });
  S.sfx('timpani_roll_hit', { t: t + 1.2, gain: 0.45 }).sfx('ding_correct', { t: t + 2.3, gain: 0.45 });
  S.at(t + 3.6);

  // ---------------------------------------------------------------- Drakon: Enough.
  S.music('stop', { t: S.cursor - 0.4, fadeOut: 0.6 });
  S.music('cue:tension', { t: S.cursor, gain: 0.26, fadeIn: 0.4, fadeOut: 2 });
  const l163 = S.line(163, { cam: { frame: 'drakon', size: 'CU', side: 10, height: -0.1 }, face: 'angry', energy: 0.9, look: false, gap: 0.4 });
  S.key('eve', 0.92, { t: l163.t0, dur: 5 });
  // he lowers his enormous head toward Grace; smoke curls round her yellow boots
  const GR = K1.grace;
  t = l163.t1 + 0.2;
  S.move('drakon', 2.3, 0.35, { t, dur: 2.2, mode: 'slide', yaw: [GR[0], GR[1]] });
  S.pose('drakon', { spine: [13, 0, 0], chest: [14, 0, 0], neck: [14, 0, 0], head: [-6, 0, 0], rootYrel: -0.15 }, { t, blend: 2.0 });
  S.look('drakon', 'grace', { t });
  S.key('boot', 0, { t: 0 }).key('boot', 1, { t: t + 0.4, dur: 2.0 });
  S.sfx('drakon_breath', { t: t + 0.3, gain: 0.5 });
  S.cam({ pos: [GR[0] - 0.95, 0.42, GR[1] + 0.8], look: [GR[0], 0.22, GR[1]], fov: 42, to: { pos: [GR[0] - 0.8, 0.45, GR[1] + 0.68] } }, { t: t + 0.1 });
  S.cam({ pos: [-0.3, 1.35, 4.4], look: [-0.1, 1.55, 0.4], fov: 50 }, { t: t + 1.6 });
  S.look('grace', 'drakon', { t: t + 0.5 }).face('grace', 'scared', { t: t + 0.6 });
  S.at(t + 2.6);
  const l164 = S.line(164, { cam: { pos: [-0.95, 1.85, 2.5], look: [-0.1, 2.15, 0.62], fov: 36 }, face: 'mischief', energy: 0.5, look: false });
  S.cam({ pos: [GR[0] + 0.85, 0.95, GR[1] + 0.75], look: [GR[0], 0.86, GR[1]], fov: 40 }, { t: at(l164, 164, /Nobody/i) - 0.2 });
  // low and in front of the lowered head, his eyes down on Grace (and on us); the camera here before sat under his snout
  S.cam({ pos: [-1.6, 1.25, 1.35], look: [-0.15, 2.1, 0.62], fov: 34, to: { pos: [-1.45, 1.32, 1.27], fov: 32 } }, { t: at(l164, 164, /God/) - 0.5 });
  t = l164.t1 + 0.1;
  S.gfx('lie', { t, dur: 1.7 }).sfx('lie_buzz', { t, gain: 0.5 });
  S.gest('truth', 'bark', { t: t + 0.1, dur: 0.4 }).sfx('dog_growl', { t: t + 0.15, gain: 0.55 });
  // Grace is shaking. Truth presses against her legs. She closes her eyes.
  S.cam({ pos: [GR[0] + 0.85, 0.95, GR[1] + 0.75], look: [GR[0], 0.86, GR[1]], fov: 40 }, { t: t + 1.0 });
  S.key('shake', 0, { t: 0 }).key('shake', 1, { t: t + 0.6, dur: 0.4 }).key('shake', 0.3, { t: t + 4.0, dur: 1.0 });
  S.face('grace', 'prayer', { t: t + 1.9, blend: 0.5 });
  S.at(t + 2.5);
  S.music('cue:hope', { t: S.cursor - 0.6, gain: 0.13, fadeIn: 1.2 });
  const l165 = S.line(165, { face: 'prayer', energy: 0.35, look: false });
  verse(l165, 165, /What/i, /thee/i, 'What time I am afraid, I will trust in thee.', 'Psalm 56:3', 1.4);
  S.key('shake', 0, { t: l165.t1, dur: 1.0 });
  // she opens her eyes and looks straight up into the acid-gold eye
  t = l165.t1 + 0.4;
  S.face('grace', 'brave', { t }).look('grace', 'drakon', { t });
  S.cam({ pos: [GR[0] - 0.55, 0.8, GR[1] + 0.35], look: [-0.1, 2.15, 0.62], fov: 50 }, { t: t - 0.1 });
  S.at(t + 0.9);
  const l166 = S.line(166, { cam: { pos: [GR[0] + 0.85, 0.92, GR[1] + 0.75], look: [GR[0], 0.88, GR[1]], fov: 40 }, face: 'brave', energy: 0.8, look: false });
  verse(l166, 166, /The/, /thee/i, 'The darkness hideth not from thee.', 'Psalm 139:12', 1.2);
  S.cam({ pos: [GR[0] + 0.65, 0.92, GR[1] + 0.55], look: [GR[0], 0.9, GR[1]], fov: 36 }, { t: at(l166, 166, /God/) - 0.3 });
  // WOOF!
  t = l166.t1 + 0.15;
  S.gest('truth', 'bark', { t, dur: 0.5, amt: 1.5 }).gest('truth', 'pounce', { t: t + 0.05, dur: 0.6 }).sfx('dog_bark', { t: t + 0.05, gain: 0.9 });
  S.cam({ frame: 'truth', size: 'MCU', side: 30, height: 0.05 }, { t: t - 0.1 });
  S.gest('drakon', 'flinch', { t: t + 0.15, dur: 0.6 });
  S.at(t + 1.1);
  const l168 = S.line(168, { cam: { pos: [GR[0] + 1.1, 1.0, GR[1] + 1.4], look: [GR[0], 0.85, GR[1]], fov: 44 }, face: 'brave', energy: 1.2, look: false });
  const l169 = S.line(169, { cam: { pos: [GR[0] - 1.0, 0.5, GR[1] - 1.7], look: [GR[0] + 0.4, 1.1, GR[1]], fov: 50, to: { pos: [GR[0] - 0.9, 0.48, GR[1] - 1.55] } }, face: 'brave', energy: 1.5, look: false });
  S.pose('grace', 'point', { t: l169.t0 - 0.1, blend: 0.3 }).turn('grace', [-1.5, -3.6], { t: l169.t0 - 0.2, dur: 0.4 }).look('grace', [-1.5, 0.2, -3.6], { t: l169.t0 - 0.1 });
  const tNamed = at(l169, 169, /^named/i), RISE = 15.0, tRiseM = Math.max(l166.t0 - 0.3, tNamed - RISE);
  S.music('cue:rise', { t: tRiseM, offset: tRiseM - (tNamed - RISE), gain: 0.28, fadeIn: 0.6 });
  S.music('cue:triumph', { t: tNamed, gain: 0.3, fadeIn: 0.01 });
  verse(l169, 169, /The/, /Night/i, 'And the darkness he called Night.', 'Genesis 1:5', 1.0);
  S.look('grace', 'drakon', { t: at(l169, 169, /His/) - 0.2 }).turn('grace', 90, { t: at(l169, 169, /His/) - 0.2, dur: 0.4 }).pose('grace', 'handsOnHips', { t: at(l169, 169, /His/), blend: 0.3 });
  S.cam({ frame: 'grace', size: 'MCU', side: 28 }, { t: at(l169, 169, /His/) - 0.3 });
  t = l169.t1 + 0.15;
  S.gfx('busted', { t, dur: 2.0, sub: 'LIE #4: "In the dark, not even God can see you."' });
  S.gfx('score', { t: t + 0.4, dur: 3.8, n: 4, tick: 0.7 });
  S.sfx('timpani_roll_hit', { t, gain: 0.5 }).sfx('ding_correct', { t: t + 1.1, gain: 0.5 }).sfx('crowd_cheer_small', { t: t + 1.1, gain: 0.3 });
  S.pose('drakon', { spine: [6, 0, 0], chest: [4, 0, 0], neck: [6, 0, 0], head: [-4, 0, 0], rootYrel: -0.1 }, { t: t + 0.1, blend: 0.8 });
  S.cam({ pos: [-3.4, 1.6, 2.6], look: [0.4, 1.4, 0.0], fov: 54 }, { t: t - 0.05 });
  S.at(t + 2.4);
  // Selah: James 4:7
  const l170 = S.line(170, { cam: { frame: 'selah', size: 'MS', side: -24, height: 0.1 }, face: 'calm', energy: 0.9, look: false });
  S.look('selah', 'drakon', { t: l170.t0 });
  verse(l170, 170, /Submit/i, /you/i, 'Submit yourselves therefore to God. Resist the devil, and he will flee from you.', 'James 4:7', 1.2, 0);
  S.pose('grace', 'stand', { t: l170.t0, blend: 0.5 });
  // the three kids grab hands: Blessing and Grace on either side of Eternity
  t = l170.t1 + 0.2;
  const HP = { e: [-1.2, -0.05], g: [-1.2, 0.72], b: [-1.2, -0.82] };
  S.move('eternity', HP.e[0], HP.e[1], { t, dur: 0.8, yaw: 90 }); S.move('grace', HP.g[0], HP.g[1], { t, dur: 0.8, yaw: 90 }); S.move('blessing', HP.b[0], HP.b[1], { t, dur: 0.9, yaw: 90 });
  S.move('truth', -0.65, 0.35, { t: t + 0.2, dur: 0.8, yaw: 90 }); S.move('selah', -0.7, -0.4, { t: t + 0.2, dur: 0.8, yaw: 90 });
  const HG = [HP.e[0] + 0.12, 0.74, (HP.e[1] + HP.g[1]) / 2], HB = [HP.e[0] + 0.12, 0.84, (HP.e[1] + HP.b[1]) / 2];
  S.pose('eternity', { armR: W('world', HG, [0, -1, 0.5], [0, -20, -90]), armL: W('world', HB, [0, -1, 0.5], [0, 20, 90]) }, { t: t + 0.8, blend: 0.4 });
  S.pose('grace', { armL: W('world', HG, [0, -1, 0.5], [0, 20, 90]) }, { t: t + 0.8, blend: 0.4 });
  S.pose('blessing', { armR: W('world', HB, [0, -1, 0.5], [0, -20, -90]) }, { t: t + 0.8, blend: 0.4 });
  S.hold('bible', 'blessing', 'L', { t: t + 0.8, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.look(['eternity', 'grace', 'blessing'], 'drakon', { t: t + 0.8 });
  S.face(['eternity', 'grace', 'blessing'], 'brave', { t: t + 0.6 });
  S.cam({ pos: [-3.8, 0.9, 0.0], look: [-1.2, 0.95, -0.05], fov: 48, to: { pos: [-3.4, 0.95, 0.0] } }, { t: t + 0.1 });
  S.at(t + 1.5);
  const l171 = S.line(171, { cam: { pos: [1.2, 0.9, 0.3], look: [-1.2, 1.05, -0.05], fov: 46 }, energy: 1.5, look: false });
  S.cam({ pos: [-3.2, 0.5, 0.6], look: [1.6, 2.6, 0.2], fov: 56 }, { t: at(l171, 171, /not/i) - 0.3 });

  // ---------------------------------------------------------------- the evening and the morning were the first day
  const l172 = S.line(172, { face: 'calm', look: false });
  const tM = at(l172, 172, /morning/i) - 0.1;
  S.key('morning', 1, { t: tM, dur: 2.2, ease: 'out' });
  S.key('flash', 0, { t: 0 }).key('flash', 0.45, { t: tM, dur: 0.2 }).key('flash', 0, { t: tM + 0.2, dur: 1.4 });
  S.music('stop', { t: tM - 0.3, fadeOut: 0.3 });
  S.music('cue:light', { t: tM, gain: 0.34, fadeIn: 0.01, fadeOut: 3, dur: 26 });
  S.sfx('heavenly_choir_chord', { t: tM, gain: 0.3 });
  S.cam({ pos: [-6.0, 1.6, 3.8], look: [1.6, 1.4, -0.6], fov: 56, to: { pos: [-5.4, 1.9, 3.3] } }, { t: l172.t0 - 0.1 });
  S.key('smokeAmt', 0, { t: tM + 0.3, dur: 2.5 }).key('smokeDrift', 0, { t: 0 }).key('smokeDrift', 6, { t: tM + 0.2, dur: 4.0, ease: 'in' });
  S.key('boot', 0, { t: tM, dur: 1.2 }).key('ink', 0, { t: tM + 0.5, dur: 3.0 });
  S.face(['eternity', 'grace', 'blessing'], 'joy', { t: tM + 0.4 }).face(['selah'], 'happy', { t: tM + 0.4 });
  S.pose('drakon', { spine: [-16, 0, 0], chest: [-12, 0, 0], neck: [-10, 0, 0], head: [-14, 0, 0], arms: W('chest', [0.4, 0.5, 0.5], [1, 0, 0], [0, -40, 0]) }, { t: tM + 0.2, blend: 0.4 });
  S.face('drakon', 'angry', { t: tM + 0.2 }).gest('drakon', 'flinch', { t: tM + 0.1, dur: 0.6 });
  S.sfx('drakon_breath', { t: tM + 0.4, gain: 0.45 });
  // raptors scatter
  S.move('doubt', 7.0, -7.5, { t: tM + 0.5, dur: 1.8, mode: 'run' }); S.move('fear', 6.0, 8.0, { t: tM + 0.3, dur: 1.5, mode: 'run' });
  S.at(tM + 2.0);
  // Drakon sinks into the shadows
  const l173 = S.line(173, { cam: { frame: 'drakon', size: 'MCU', side: 14, height: -0.05 }, face: 'angry', energy: 0.8, look: false });
  S.move('drakon', 4.6, 0.0, { t: l173.t0 + 1.0, dur: l173.t1 - l173.t0 + 0.8, mode: 'slide', y: -4.8, yaw: -90 });
  S.cam({ pos: [-1.6, 1.3, 2.4], look: [3.6, 1.2, 0.0], fov: 50 }, { t: at(l173, 173, /two/i) - 0.2 });
  S.key('smokeAmt', 0.8, { t: l173.t0 + 0.6, dur: 0.6 }).key('smokeAmt', 0, { t: l173.t1, dur: 1.0 });
  S.look(['eternity', 'grace', 'blessing'], [4.4, 0.2, 0], { t: l173.t1 });
  S.pose(['eternity', 'grace', 'blessing'], 'stand', { t: l173.t1 + 0.4, blend: 0.5 });
  // Selah: he can't touch what God did
  const l174 = S.line(174, { cam: { frame: 'selah', size: 'MS', side: 20, height: 0.1 }, face: 'calm', energy: 0.8, gap: 0.5 });
  S.look(['eternity', 'grace', 'blessing'], 'selah', { t: l174.t0 + 0.2 });
  const l175 = S.line(175, { cam: { frame: 'selah', size: 'MS', side: 20, height: 0.1 }, face: 'happy', energy: 0.8, gap: 0.2 });
  S.look('selah', DOOR, { t: l175.t0 + 0.5 });
  // hand in hand, they leap through the door
  t = l175.t1 + 0.2;
  const run = { eternity: [set.DX - 0.2, -0.05], grace: [set.DX - 0.2, 0.55], blessing: [set.DX - 0.2, -0.65], truth: [set.DX - 0.1, 0.25], selah: [set.DX - 0.1, -0.3] };
  S.pose('eternity', { armR: W('chest', [-0.5, -0.45, 0.15], [0, -1, 0.5], [0, -20, -90]), armL: W('chest', [0.5, -0.45, 0.15], [0, -1, 0.5], [0, 20, 90]) }, { t: t - 0.2, blend: 0.3 });
  S.pose('grace', { armL: W('chest', [0.5, -0.25, 0.15], [0, -1, 0.5], [0, 20, 90]) }, { t: t - 0.2, blend: 0.3 }).pose('blessing', { armR: W('chest', [-0.5, -0.4, 0.15], [0, -1, 0.5], [0, -20, -90]) }, { t: t - 0.2, blend: 0.3 });
  for (const [n, [x, z]] of Object.entries(run)) S.move(n, x, z, { t: t + (n === 'truth' ? 0 : 0.1), dur: 3.0, mode: 'run', yaw: 90 });
  S.look(KIDS, DOOR, { t });
  S.cam({ pos: [-3.6, 1.35, 1.3], look: [2.0, 1.0, 0.0], fov: 50, to: { pos: [4.6, 1.35, 1.1], look: [set.DX + 1, 1.4, 0.0] } }, { t });
  S.sfx('whoosh', { t: t + 2.6, gain: 0.6 }).sfx('harp_gliss_up', { t: t + 2.4, gain: 0.5 });
  S.gfx('wash', { t: t + 2.4, dur: 1.3, in: 0.6, out: 0.01, color: '#ffffff' });
  S.at(t + 3.7);

  // ---------------------------------------------------------------- every frame
  const v = new THREE.Vector3();
  S.after((tt, Sc) => {
    const st = set.state;
    st.eve = Sc.val('eve', tt, 0); st.turn = Sc.val('turn', tt, 0); st.ink = Sc.val('ink', tt, 0); st.morning = Sc.val('morning', tt, 0);
    set.update(tt);
    stage.grade.uniforms.flash.value = Sc.val('flash', tt, 0);
    bGlow.material.opacity = Sc.val('bGlow', tt, 0) * (0.8 + 0.2 * Math.sin(tt * 6));
    // smoke round Drakon, and curling round Grace's boots
    if (has('drakon')) {
      const d = chars.drakon.root.position;
      smoke.position.set(d.x + 0.2, Math.max(0.9, d.y + 1.5), d.z);
      smoke.userData.update(tt, Sc.val('smokeAmt', tt, 0), Sc.val('smokeDrift', tt, 0));
    }
    const g = chars.grace.root.position;
    bootSmoke.position.set(g.x, 0.14, g.z + 0.05);
    bootSmoke.userData.update(tt, Sc.val('boot', tt, 0) * (1 - Sc.val('morning', tt, 0)), 0);
    // Grace trembles
    const sh = Sc.val('shake', tt, 0);
    if (sh > 0) { chars.grace.root.position.x += Math.sin(tt * 47) * 0.006 * sh; chars.grace.root.rotation.z = Math.sin(tt * 39) * 0.012 * sh; }
    // Doubt trips over his own tail
    if (has('doubt') && tt > trip[0]) {
      const u = smooth(trip[0], trip[1], tt) * (1 - smooth(trip[1] + 1.4, trip[1] + 2.2, tt));
      chars.doubt.root.rotateX(-1.25 * u); chars.doubt.root.position.y -= 0.25 * u;
    }
    puddle.material.color.set(Sc.val('crack', tt, 0) > 0.5 ? '#2a1a3a' : '#120a24');
    puddle.visible = tt > tRap - 1.0 && (Sc.val('crack', tt, 0) < 0.99 || Math.sin(tt * 60) > 0);
  });
  S.end();
}
