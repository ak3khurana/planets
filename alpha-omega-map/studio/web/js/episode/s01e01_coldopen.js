// S01E01 cold open: the Sunrise Lamp, the countdown, the pop, and the city going dark.
import * as THREE from 'three';
import { booklet, SPOTS } from '../sets/livingroom.js';
import { glowSprite, canvasTex } from '../kit.js';

export const set = 'livingroom';
export const cast = ['eternity', 'grace', 'blessing', 'dad', 'mom', 'truth'];

const D2R = Math.PI / 180;
// Euler degrees that turn an object's +Y axis to point along (to - from)
function aim(from, to) {
  const d = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const e = new THREE.Euler().setFromQuaternion(q);
  return [e.x / D2R, e.y / D2R, e.z / D2R];
}
const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });

export async function build(S, { stage, set }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const LAMP = SPOTS.lamp; // base of the lamp on the bench
  const lampTop = [LAMP.x, LAMP.y + 0.12, LAMP.z];

  // ---------------------------------------------------------------- props
  const batteries = new THREE.Group();
  for (const dx of [-0.012, 0.012]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.05, 14), new THREE.MeshStandardMaterial({ color: '#2b2b2b', roughness: 0.4, metalness: 0.3 }));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0086, 0.0086, 0.016, 14), new THREE.MeshStandardMaterial({ color: '#c8742a', roughness: 0.3, metalness: 0.7 }));
    cap.position.y = 0.017; b.add(cap); b.position.x = dx; batteries.add(b);
  }
  set.root.add(batteries);
  const book = booklet(); set.root.add(book);
  const dish = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.012), new THREE.MeshStandardMaterial({ color: '#e9e2d0', roughness: 0.95,
    map: canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#efe8d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f7fbf'; for (let y = 10; y < h; y += 28) c.fillRect(0, y, w, 6); }) }));
  dish.castShadow = true; set.root.add(dish);
  const stool = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#b07a45', roughness: 0.6 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.28), wood); seat.position.y = 0.23; stool.add(seat);
  for (const sx of [-0.14, 0.14]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.23, 0.26), wood); leg.position.set(sx, 0.115, 0); stool.add(leg); }
  stool.traverse(o => { o.castShadow = true; o.receiveShadow = true; });
  const STOOL = [1.62, -1.28];
  stool.position.set(STOOL[0], 0, STOOL[1]); set.root.add(stool);
  const smoke = glowSprite('#d8d2c8', 0.05, 0); smoke.material.blending = THREE.NormalBlending; set.root.add(smoke);
  S.prop('iron', set.iron).prop('torch', set.torch).prop('cloth', set.cloth).prop('bat', batteries).prop('book', book).prop('dish', dish);

  // ---------------------------------------------------------------- blocking
  const ET = [1.25, -1.42];
  S.place('eternity', ET[0], ET[1], 180);
  S.place('grace', 2.5, -1.85, -40);
  S.place('truth', 2.3, -0.55, -70);
  S.place('blessing', -0.45, -0.55, [ET[0], ET[1]]);
  S.place('dad', -2.62, 0.27, 76, { y: S.seatY('dad', 0.56) });
  S.place('mom', -3.3, -1.68, 70);
  S.pose('dad', 'sit', { t: 0, blend: 0 }).pose('mom', 'leanDoor', { t: 0, blend: 0 }).pose('blessing', 'holdBook', { t: 0, blend: 0 });
  S.pose('grace', 'crouch', { t: 0, blend: 0 }).pose('truth', 'sit', { t: 0, blend: 0 });
  S.face('dad', 'calm', { t: 0, blend: 0 }).face('mom', 'happy', { t: 0, blend: 0 }).face('blessing', 'neutral', { t: 0, blend: 0 });
  S.face('eternity', 'focused', { t: 0, blend: 0 }).face('grace', 'mischief', { t: 0, blend: 0 });
  S.hold('book', 'blessing', 'L', { t: 0, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.hold('dish', 'mom', 'chest', { t: 0, off: [-0.12, 0.17, 0.02], rot: [10, 0, 8] });
  S.put('cloth', [0, -5, 0], [0, 0, 0], { t: 0 });
  S.put('bat', [0, -5, 0], [0, 0, 0], { t: 0 });
  S.look('blessing', [ET[0], 1.0, ET[1] - 0.3], { t: 0 });
  S.look('mom', 'eternity', { t: 0 }).look('dad', 'eternity', { t: 0 });

  // the iron is placed in the world and Eternity's hand follows it
  const ironAt = (tip, back) => ({ pos: back, rot: aim(back, tip) });
  const solder1 = ironAt([LAMP.x + 0.02, LAMP.y + 0.08, LAMP.z + 0.05], [LAMP.x + 0.17, LAMP.y + 0.13, LAMP.z + 0.2]);
  const rest = ironAt([1.7, 0.9, -2.08], [1.55, 0.885, -2.05]);
  S.put('iron', solder1.pos, solder1.rot, { t: 0 });
  const handOnIron = (o) => W('world', [o.pos[0] + 0.02, o.pos[1] - 0.025, o.pos[2] + 0.05], [0.6, -1, -0.2], [20, -60, 0]);
  S.pose('eternity', { spine: [10, 0, 0], chest: [10, 0, 0], neck: [6, 0, 0], head: [8, 0, 0], armR: handOnIron(solder1),
    armL: W('world', [LAMP.x - 0.16, LAMP.y + 0.04, LAMP.z + 0.3], [0.6, -1, -0.1], [10, -80, 0]) }, { t: 0, blend: 0 });

  // ---------------------------------------------------------------- 0:00 macro: solder touches the wire
  S.music('cue:workshop', { t: 0, gain: 0.32, fadeIn: 0.2 });
  S.sfx('rain_loop', { t: 0, gain: 0.35, dur: 60 });
  S.sfx('sizzle', { t: 0.35, gain: 0.7 });
  S.every((t) => {
    const k = THREE.MathUtils.clamp((t - 0.4) / 2.2, 0, 1);
    smoke.visible = k > 0 && k < 1;
    smoke.position.set(LAMP.x + 0.03 + 0.03 * Math.sin(t * 3), LAMP.y + 0.1 + k * 0.22, LAMP.z + 0.06);
    smoke.scale.setScalar(0.03 + k * 0.09);
    smoke.material.opacity = Math.sin(Math.PI * k) * 0.45;
  });
  S.cam({ pos: [LAMP.x - 0.24, LAMP.y + 0.17, LAMP.z + 0.2], look: [LAMP.x + 0.03, LAMP.y + 0.09, LAMP.z + 0.02], fov: 30,
    to: { pos: [LAMP.x - 0.2, LAMP.y + 0.16, LAMP.z + 0.16] } }, { t: 0 });

  // 0:02 pull back: Eternity, loupe down, tongue out
  S.at(2.0);
  S.cam({ pos: [1.06, 1.0, -2.0], look: [1.22, 1.3, -1.5], fov: 40, to: { pos: [1.02, 1.06, -2.16], look: [1.24, 1.36, -1.45] } });
  S.put('iron', rest.pos, rest.rot, { t: 2.3, dur: 0.5 });
  S.pose('eternity', { spine: [6, 0, 0], chest: [6, 0, 0], head: [10, 0, 0], armR: handOnIron(rest),
    armL: W('world', [1.72, 0.97, -1.8], [0.6, -1, 0], [0, -80, 0]) }, { t: 2.3, blend: 0.5 });
  S.look('eternity', [1.72, 0.92, -1.82], { t: 2.3 });
  // grab the flashlight, pop the batteries, snap them into the lamp
  S.hold('torch', 'eternity', 'L', { t: 2.9, off: [0.0, -0.05, 0.04], rot: [0, 90, 80] });
  S.pose('eternity', { spine: [4, 0, 0], head: [12, 0, 0], armL: W('chest', [0.1, -0.2, 0.42], [0.6, -1, -0.2], [0, -70, 0]),
    armR: W('chest', [0.06, -0.12, 0.44], [0.6, -1, -0.2], [0, -80, 0]) }, { t: 3.0, blend: 0.4 });
  S.look('eternity', null, { t: 3.0 });
  S.at(3.25).line(1, { gain: 0.85, beats: false });
  S.hold('bat', 'eternity', 'R', { t: 3.7, off: [0, -0.06, 0.03], rot: [0, 0, 90] });
  S.sfx('click_switch', { t: 3.7, gain: 0.5 });
  S.pose('eternity', { spine: [8, 0, 0], head: [16, 0, 0], armL: W('chest', [0.16, -0.32, 0.4], [0.6, -1, -0.2], [0, -70, 0]),
    armR: W('world', [LAMP.x + 0.06, LAMP.y + 0.12, LAMP.z + 0.12], [0.6, -1, -0.2], [0, -60, 0]) }, { t: 4.0, blend: 0.4 });
  S.put('bat', [LAMP.x, LAMP.y + 0.05, LAMP.z], [0, 0, 0], { t: 4.45, hide: true });
  S.sfx('click_switch', { t: 4.45, gain: 0.8 });
  S.put('torch', [1.75, 0.91, -1.82], [0, 23, 0], { t: 4.6 });
  S.look('eternity', lampTop, { t: 3.95 });

  // 0:05 "Last wire... aaand... done."
  S.at(4.9);
  S.cam({ pos: [1.4, 0.98, -2.2], look: [1.22, 1.3, -1.5], fov: 44, to: { pos: [1.36, 1.0, -2.12] } });
  S.gest('eternity', 'flipLoupe', { t: 4.9, dur: 0.8 });
  S.face('eternity', 'focused', { t: 4.9 });
  const solder2 = ironAt([LAMP.x - 0.01, LAMP.y + 0.1, LAMP.z + 0.05], [LAMP.x + 0.14, LAMP.y + 0.16, LAMP.z + 0.2]);
  S.put('iron', solder2.pos, solder2.rot, { t: 5.3, dur: 0.5 });
  S.pose('eternity', { spine: [10, 0, 0], chest: [8, 0, 0], head: [6, 0, 0], armR: handOnIron(solder2),
    armL: W('world', [LAMP.x - 0.07, LAMP.y + 0.05, LAMP.z + 0.06], [0.6, -1, -0.1], [10, -80, 0]) }, { t: 5.3, blend: 0.5 });
  const l2 = S.at(5.2).line(2, { beats: false });
  S.sfx('sizzle', { t: l2.t0 + word(2, 2), gain: 0.55 });
  S.put('iron', rest.pos, rest.rot, { t: l2.t1 - 0.3, dur: 0.45 });
  S.pose('eternity', { chest: [-4, 0, 0], head: [-4, 0, 0], armR: W('hips', [0.36, 0.1, -0.02], [1, 0.1, -0.5], [0, -60, -30]) }, { t: l2.t1 - 0.25, blend: 0.4 });
  S.face('eternity', 'proud', { t: l2.t1 - 0.4 });

  // 0:08 Grace pops up like a jack-in-the-box (into the bottom of a waist-up frame)
  S.at(l2.t1 + 0.15);
  const tPop = S.cursor;
  S.cam({ pos: [2.05, 1.26, 0.25], look: [1.85, 1.18, -1.6], fov: 36 }, { t: tPop - 0.35 });
  S.pose('grace', 'stand', { t: tPop, blend: 0.18 });
  S.gest('grace', 'popUp', { t: tPop - 0.1, dur: 0.7 });
  S.sfx('whoosh', { t: tPop, gain: 0.35, rate: 1.4 });
  S.face('grace', 'joy', { t: tPop });
  S.look('grace', 'eternity', { t: tPop }).look('eternity', 'grace', { t: tPop + 0.15 });
  S.turn('eternity', 65, { t: tPop + 0.25, dur: 0.45 });
  S.face('eternity', 'surprised', { t: tPop + 0.1 });
  const l3 = S.at(tPop + 0.45).line(3, { rate: 1.28, beats: false });
  S.gest('grace', 'bounce', { t: l3.t0, dur: l3.t1 - l3.t0 });
  S.face('eternity', 'happy', { t: l3.t0 + 1.2 });
  const l4 = S.line(4, { cam: { frame: 'eternity', size: 'MCU', side: 10, fov: 34 }, face: 'proud', gap: 0.1 });
  S.gest('eternity', 'nod', { t: l4.t0, dur: 0.6 });

  // Truth barks and spins
  const tT = S.cursor;
  S.cam({ frame: 'truth', size: 'MWS', side: 0, height: 0.1, fov: 36 }, { t: tT });
  S.pose('truth', 'stand', { t: tT, blend: 0.2 });
  S.gest('truth', 'bark', { t: tT + 0.1, dur: 0.35 }).sfx('dog_bark', { t: tT + 0.12 });
  S.gest('truth', 'spinHop', { t: tT + 0.45, dur: 0.9 }).gest('truth', 'wag', { t: tT + 0.3, dur: 1.6 });
  S.gest('truth', 'bark', { t: tT + 1.35, dur: 0.35 }).sfx('dog_bark2', { t: tT + 1.37 });
  S.look('truth', 'eternity', { t: tT });
  S.wait(1.75);

  // 0:15 game-show host
  const tG = S.cursor;
  S.turn('eternity', [-1.0, -0.2], { t: tG - 0.3, dur: 0.4 });
  S.pose('eternity', 'gameShow', { t: tG - 0.15, blend: 0.3 });
  S.face('eternity', 'joy', { t: tG - 0.15 });
  S.put('cloth', lampTop.map((v, i) => (i === 1 ? LAMP.y : v)), [0, 0, 0], { t: tG + 1.0 }); // draped while we look at the family
  S.music('cue:fanfare', { t: tG - 0.1, gain: 0.35 });
  const l5 = S.line(5, { cam: { frame: 'eternity', size: 'MS', side: -10, height: -0.15, fov: 34 }, beats: false });
  S.cam({ frame: 'mom', size: 'MCU', side: 18, fov: 32 }, { t: l5.t0 + word(5, 3) - 0.1 });
  S.gest('mom', 'wave', { t: l5.t0 + word(5, 3), dur: 0.8, amt: 0.6 });
  S.cam({ frame: 'dad', size: 'MS', side: -20, height: 0.05, fov: 34 }, { t: l5.t0 + word(5, 4) - 0.1 });
  S.gest('dad', 'drumroll', { t: l5.t0 + word(5, 4) - 0.1, dur: 2.2 }).sfx('drumroll', { t: l5.t0 + word(5, 4) - 0.05, gain: 0.5 });
  S.face('dad', 'joy', { t: l5.t0 + word(5, 4) });
  S.cam({ frame: 'blessing', size: 'MCU', side: 15, fov: 32 }, { t: l5.t0 + word(5, 5) - 0.1 });
  S.gest('blessing', 'pushGlasses', { t: l5.t0 + word(5, 5) + 0.05, dur: 0.7 });
  S.face('blessing', 'happy', { t: l5.t0 + word(5, 5) });
  S.cam({ frame: 'truth', size: 'MCU', side: 0, fov: 32 }, { t: l5.t0 + word(5, 6) - 0.1 });
  S.gest('truth', 'headTilt', { t: l5.t0 + word(5, 7), dur: 1.0 });
  S.look('truth', 'eternity', { t: l5.t0 });

  // "For the science fair tomorrow... and for one small person..."
  S.pose('eternity', 'present', { t: S.cursor, blend: 0.5 });
  S.face('eternity', 'happy', { t: S.cursor });
  const l6 = S.line(6, { cam: { group: ['eternity', 'grace', 'blessing'], size: 'MWS', facing: -30, side: 0, height: 0.25, fov: 40, push: 0.12, auto: false } });
  const tSmall = l6.t0 + word(6, 7);
  S.cam({ frame: 'grace', size: 'MCU', side: 0, fov: 32, push: 0.1 }, { t: tSmall - 0.1 });
  S.pose('grace', 'pointSelf', { t: tSmall, blend: 0.3 }).face('grace', 'joy', { t: tSmall });
  S.gest('grace', 'bounce', { t: tSmall + 0.4, dur: 1.2, amt: 0.6 });
  S.look('grace', null, { t: tSmall + 0.1 });
  // Blessing comes over to the bench while Eternity sets up the reveal
  S.move('blessing', 0.4, -1.2, { t: l6.t1 - 0.6, dur: 2.2, yaw: [LAMP.x, LAMP.z] });
  S.move('eternity', 1.0, -1.08, { t: l6.t1 - 0.3, dur: 0.6, yaw: [LAMP.x, LAMP.z] });

  // "I give you... the SUNRISE LAMP!" seen from the lamp's side of the bench
  S.pose('grace', 'stand', { t: l6.t1, blend: 0.5 }).look('grace', lampTop, { t: l6.t1 });
  S.move('grace', STOOL[0], STOOL[1], { t: l6.t1 - 0.2, dur: 1.0, yaw: [LAMP.x, LAMP.z], y: 0.25 });
  S.gest('grace', 'hop', { t: l6.t1 + 0.3, dur: 0.5 });
  S.turn('eternity', [LAMP.x, LAMP.z], { t: S.cursor - 0.2, dur: 0.4 });
  S.pose('eternity', { armR: W('world', [LAMP.x + 0.02, LAMP.y + 0.22, LAMP.z + 0.1], [0.6, -1, 0], [0, -60, 0]), armL: W('upperarm.%', [0.45, -0.4, 0.45]) }, { t: S.cursor, blend: 0.5 });
  const LAMPCAM = { pos: [LAMP.x - 0.06, LAMP.y + 0.24, LAMP.z - 0.25], look: [1.02, 1.26, -1.25], fov: 62 };
  const l7 = S.line(7, { cam: { ...LAMPCAM, to: { pos: [LAMP.x - 0.06, LAMP.y + 0.26, LAMP.z - 0.2] } }, beats: false });
  const tWhip = l7.t0 + word(7, 4) - 0.1;
  S.hold('cloth', 'eternity', 'R', { t: tWhip - 0.15, off: [0, -0.1, 0.02], rot: [0, 0, 0] });
  S.gest('eternity', 'whip', { t: tWhip, dur: 0.9 }).sfx('whoosh', { t: tWhip + 0.05, gain: 0.7 });
  S.put('cloth', [2.6, 0.06, -0.5], [80, 40, 0], { t: tWhip + 0.55, dur: 0.55, arc: 0.5 });
  S.pose('eternity', 'cheer', { t: tWhip + 0.3, blend: 0.35 }).face('eternity', 'joy', { t: tWhip });
  S.cam({ pos: [LAMP.x - 0.38, LAMP.y + 0.3, LAMP.z + 0.42], look: [LAMP.x, LAMP.y + 0.1, LAMP.z], fov: 34, to: { pos: [LAMP.x - 0.3, LAMP.y + 0.25, LAMP.z + 0.34] } }, { t: tWhip + 0.2 });
  S.sfx('chime', { t: tWhip + 0.3, gain: 0.5 });

  const l8 = S.at(l7.t1 + 0.35).line(8, { cam: { pos: [1.32, 1.12, -2.1], look: [1.62, 1.08, -1.3], fov: 30 }, face: 'awe', look: false });
  S.pose('eternity', 'handsOnHips', { t: l8.t0, blend: 0.5 }).look('eternity', 'grace', { t: l8.t0 });
  S.pose('blessing', { head: [4, 0, 0], arms: W('chest', [0.17, -0.12, 0.5], [0.6, -1, -0.3], [0, -60, 0]) }, { t: S.cursor, blend: 0.4 });
  S.turn('blessing', [1.0, -1.08], { t: S.cursor - 0.3, dur: 0.4 });
  const l9 = S.line(9, { cam: { frame: 'blessing', size: 'MCU', side: -40, fov: 32 }, face: 'worried', to: 'eternity' });
  S.face('blessing', 'sheepish', { t: l9.t1 });
  S.turn('eternity', [0.4, -1.2], { t: l9.t1 - 0.4, dur: 0.4 });
  const l10 = S.at(l9.t1 + 0.05).line(10, { cam: { frame: 'eternity', size: 'MCU', side: 0, fov: 32 }, face: 'proud', to: 'blessing' });
  S.gest('eternity', 'shake', { t: l10.t0 + word(10, 3), dur: 0.7, amt: 0.5 });
  S.pose('eternity', 'point', { t: l10.t0 + word(10, 9) - 0.2, blend: 0.3 }).face('eternity', 'joy', { t: l10.t0 + word(10, 9) });

  // Countdown, from the lamp's point of view
  S.at(l10.t1 + 0.2);
  S.turn('eternity', [LAMP.x, LAMP.z], { t: S.cursor - 0.3, dur: 0.3 });
  S.turn('blessing', [LAMP.x, LAMP.z], { t: S.cursor - 0.3, dur: 0.3 });
  S.pose(['eternity', 'grace', 'blessing'], 'leanIn', { t: S.cursor - 0.1, blend: 0.4 });
  S.look(['eternity', 'grace', 'blessing', 'dad', 'mom', 'truth'], lampTop, { t: S.cursor });
  S.face(['eternity', 'grace', 'blessing'], 'awe', { t: S.cursor });
  S.music('cue:countdown', { t: S.cursor - 0.2, gain: 0.35 });
  const l11 = S.line(11, { cam: { ...LAMPCAM, to: { pos: [LAMP.x + 0.02, LAMP.y + 0.28, LAMP.z - 0.12] } }, look: false, beats: false });
  // Click. The lamp blooms; a rainbow sweeps the ceiling.
  const tOn = l11.t1 + 0.25;
  S.sfx('click_switch', { t: tOn, gain: 0.9 }).sfx('chime', { t: tOn + 0.1, gain: 0.7 });
  S.music('cue:wonder', { t: tOn, gain: 0.42 });
  S.key('glow', 0, { t: 0 }).key('glow', 1, { t: tOn, dur: 1.2, ease: 'out' });
  S.key('rainbow', 0, { t: 0 }).key('rainbow', 1, { t: tOn + 0.8, dur: 1.2 });
  S.key('sweep', -1.3, { t: 0 }).key('sweep', 1.3, { t: tOn + 0.8, dur: 7, ease: 'linear' });
  S.face(['eternity', 'grace', 'blessing', 'dad', 'mom'], 'joy', { t: tOn + 0.3 });
  S.cam({ ...LAMPCAM, pos: [LAMP.x + 0.02, LAMP.y + 0.26, LAMP.z - 0.1], to: { pos: [LAMP.x + 0.02, LAMP.y + 0.32, LAMP.z - 0.25] } }, { t: tOn - 0.1 });
  S.cam({ pos: [0.9, 0.55, 1.6], look: [0.9, 2.3, -1.2], fov: 62, to: { pos: [0.7, 0.5, 1.4], look: [0.6, 2.4, -1.0] } }, { t: tOn + 1.6 });
  S.look(['eternity', 'grace', 'blessing', 'dad', 'mom'], [0.6, 2.7, -0.8], { t: tOn + 1.6 });
  S.pose(['eternity', 'grace', 'blessing'], 'stand', { t: tOn + 0.6, blend: 0.8 });
  S.turn('eternity', 20, { t: tOn + 1.4, dur: 0.6 });
  S.pose('mom', 'stand', { t: tOn + 1.0, blend: 0.8 });
  const l12 = S.at(tOn + 2.6).line(12, { cam: { frame: 'grace', size: 'MCU', side: 0, height: 0.05, fov: 32 }, face: 'awe', look: false });
  S.turn('grace', 0, { t: tOn + 1.6, dur: 0.6 });
  S.pose('grace', 'armsUp', { t: l12.t0, blend: 0.4 });
  // Truth chases the rainbow
  const tC = l12.t1 + 0.2;
  S.cam({ pos: [-0.6, 0.45, 1.7], look: [1.2, 0.35, -0.3], fov: 50, to: { pos: [-0.4, 0.5, 1.6], look: [0.0, 0.4, -0.4] }, shake: 1 }, { t: tC });
  S.pose('truth', 'alert', { t: tC - 0.3, blend: 0.3 });
  S.look('truth', [1.2, 2.6, -0.8], { t: tC - 0.3 });
  const p1 = S.move('truth', 1.4, 0.2, { t: tC, mode: 'run', dur: 0.7 });
  S.gest('truth', 'pounce', { t: p1 - 0.2, dur: 0.55 }).sfx('dog_bark', { t: p1, gain: 0.8 });
  const p2 = S.move('truth', 0.3, 0.55, { t: p1 + 0.35, mode: 'run', dur: 0.8 });
  S.gest('truth', 'pounce', { t: p2 - 0.2, dur: 0.55 });
  const p3 = S.move('truth', -0.4, -0.2, { t: p2 + 0.3, mode: 'slide', dur: 0.7, yaw: 200 });
  S.sfx('dog_bark2', { t: p3 - 0.3, gain: 0.7 });
  S.look('truth', [0.0, 2.7, -1.2], { t: p2 });
  S.at(p3 + 0.3);
  // Dad: "Eternity. That's beautiful."
  const l13 = S.line(13, { cam: { frame: 'dad', size: 'MCU', side: -15, fov: 32 }, face: 'happy', to: 'eternity' });
  S.face('eternity', 'proud', { t: l13.t0 + 0.6 }).look('eternity', 'dad', { t: l13.t0 + 0.2 });
  // flicker, hum, bzzt
  const tF = l13.t1 + 0.3;
  S.key('flicker', 0, { t: 0 }).key('flicker', 0.85, { t: tF, dur: 0.6 });
  S.sfx('electric_hum', { t: tF, gain: 0.6 });
  S.cam({ pos: [LAMP.x - 0.4, LAMP.y + 0.22, LAMP.z + 0.5], look: [LAMP.x, LAMP.y + 0.1, LAMP.z], fov: 30, to: { pos: [LAMP.x - 0.32, LAMP.y + 0.19, LAMP.z + 0.4] } }, { t: tF });
  S.music('stop', { t: tF, fadeOut: 0.5 });
  S.look(['grace', 'blessing'], lampTop, { t: tF + 0.1 });
  S.face(['grace', 'blessing'], 'worried', { t: tF + 0.2 });
  const l14 = S.at(tF + 1.1).line(14, { cam: { frame: 'eternity', size: 'MCU', side: 0, fov: 32, push: 0.1 }, face: 'sheepish', to: 'dad' });
  S.pose('eternity', 'shrug', { t: l14.t0 + word(14, 3) - 0.2, blend: 0.3 });
  S.sfx('electric_hum', { t: l14.t0 + 0.6, gain: 0.5 });

  // POP! and KRA-KOOOM: the whole city goes dark
  const tP = l14.t1 + 0.25;
  S.cam({ pos: [LAMP.x - 0.3, LAMP.y + 0.18, LAMP.z + 0.36], look: [LAMP.x, LAMP.y + 0.16, LAMP.z], fov: 32 }, { t: tP - 0.1 });
  S.sfx('spark_pop', { t: tP, gain: 1.0 });
  S.key('spark', -1, { t: 0 }).key('spark', 0, { t: tP }).key('spark', 1, { t: tP, dur: 0.6, ease: 'linear' }).key('spark', -1, { t: tP + 0.61 });
  S.key('smoke', -1, { t: 0 }).key('smoke', 0, { t: tP }).key('smoke', 1, { t: tP, dur: 1.8, ease: 'linear' }).key('smoke', -1, { t: tP + 1.81 });
  S.key('glow', 0, { t: tP }).key('rainbow', 0, { t: tP }).key('flicker', 0, { t: tP });
  S.gest(['eternity', 'grace', 'blessing'], 'flinch', { t: tP, dur: 0.8 });
  const tK = tP + 0.55;
  S.sfx('thunder_crack', { t: tK, gain: 1.0 });
  S.key('flash', 0, { t: 0 }).key('flash', 1, { t: tK }).key('flash', 0.15, { t: tK, dur: 0.18 }).key('flash', 0.8, { t: tK + 0.22 }).key('flash', 0, { t: tK + 0.22, dur: 0.5 });
  S.key('power', 1, { t: 0 }).key('power', 0, { t: tK + 0.02 });
  S.key('blackoutT', -1, { t: 0 }).key('blackoutT', 0, { t: tK + 0.35 }).key('blackoutT', 6, { t: tK + 0.35, dur: 6, ease: 'linear' });
  S.key('jolt', 0, { t: 0 }).key('jolt', 1, { t: tK }).key('jolt', 0, { t: tK, dur: 0.45 });
  S.cam({ pos: [1.6, 1.25, 2.6], look: [-1.3, 1.55, -2.6], fov: 50, to: { pos: [1.4, 1.22, 2.2] } }, { t: tK - 0.02 });
  S.face(['eternity', 'grace', 'blessing', 'dad', 'mom'], 'fear', { t: tK + 0.05 });
  S.look(['eternity', 'grace', 'blessing', 'dad', 'mom', 'truth'], [-1.2, 1.5, -2.6], { t: tK + 0.4 });
  S.pose('grace', 'scared', { t: tK + 0.05, blend: 0.25 }).pose('truth', 'cower', { t: tK + 0.05, blend: 0.3 });
  S.pose(['eternity', 'blessing'], 'stand', { t: tK + 0.05, blend: 0.4 });
  S.sfx('dog_whine', { t: tK + 1.2, gain: 0.5 });
  S.sfx('thunder_far', { t: tK + 3.0, gain: 0.45 });
  S.music('cue:tension', { t: tK + 1.2, gain: 0.3, fadeIn: 1.5 });
  // hold the domino blackout, then silence and rain
  S.turn('grace', [1.0, -1.08], { t: tK + 3.0, dur: 0.5 });
  S.turn('eternity', [1.62, -1.28], { t: tK + 3.2, dur: 0.5 });
  const l15 = S.at(tK + 3.6).line(15, { cam: { frame: 'grace', size: 'CU', side: 0, height: 0.14, fov: 32 }, face: 'fear', to: 'eternity', energy: 0.5 });
  S.look('eternity', lampTop, { t: l15.t1 + 0.1 }).look('eternity', [-1.2, 1.5, -2.6], { t: l15.t1 + 0.6 }).look('eternity', lampTop, { t: l15.t1 + 1.1 });
  S.cam({ frame: 'eternity', size: 'MCU', side: 0, fov: 32, push: 0.18 }, { t: l15.t1 });
  S.face('eternity', 'sheepish', { t: l15.t1 + 0.5 });
  const l16 = S.at(l15.t1 + 1.6).line(16, { face: 'sheepish', look: false, energy: 0.5 });
  S.gest('eternity', 'shrugG', { t: l16.t0, dur: 0.8 });
  S.music('cue:maybe', { t: l16.t1 + 0.05, gain: 0.5, fadeIn: 0.01 });
  S.at(l16.t1 + 0.7);
  S.end();

  // ---------------------------------------------------------------- per-frame set state
  S.every((t, Sc) => {
    const st = set.state;
    st.power = Sc.val('power', t, 1);
    st.flash = Sc.val('flash', t, 0);
    st.blackoutT = Sc.val('blackoutT', t, -1);
    set.lamp.userData.set({ glow: Sc.val('glow', t, 0), rainbow: Sc.val('rainbow', t, 0), sweep: Sc.val('sweep', t, 0),
      spark: Sc.val('spark', t, -1), smoke: Sc.val('smoke', t, -1), flicker: Sc.val('flicker', t, 0), t });
  });
}
