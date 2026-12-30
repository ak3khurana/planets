// S01E01 The Margins: the kids step off the page into golden border-country. Echo the macaw dive-bombs onto
// Eternity's head, and the Ark Crew roll call: each animal arrives its own way and its continent lights up on the
// spinning golden globe. Then: "to the LAB!"
import * as THREE from 'three';
import { std, glowSprite, smooth, clamp, lerp } from '../kit.js';

export const set = 'margins';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah', 'echo', 'pemba', 'olive', 'zeke', 'mei', 'joey', 'soar', 'dusty'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const GLOBE = [0, 2.25, -3.2];

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const has = (n) => !!chars[n];

  // the edge of the page they step off
  const page = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 5), [std('#e9d4a0', 0.9), std('#e9d4a0', 0.9), new THREE.MeshStandardMaterial({ color: '#f3e3bd', roughness: 0.9, emissive: new THREE.Color('#ffd98a'), emissiveIntensity: 0.25 }), std('#c9a86a', 0.9), std('#e9d4a0', 0.9), std('#e9d4a0', 0.9)]);
  page.position.set(0.5, 0.0, 7.6); page.receiveShadow = true; page.castShadow = true; set.root.add(page);
  const pageGlow = glowSprite('#ffd98a', 6, 0.35); pageGlow.position.set(0.5, 0.3, 5.3); set.root.add(pageGlow);
  // Mei's bamboo
  const bamboo = new THREE.Group();
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.45, 8), std('#7aa84a', 0.6)); bamboo.add(stalk);
  for (const y of [-0.1, 0.08]) { const n = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.006, 6, 12), std('#5a8a3a', 0.6)); n.rotation.x = Math.PI / 2; n.position.y = y; bamboo.add(n); }
  const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.16), new THREE.MeshStandardMaterial({ color: '#5aa84a', side: THREE.DoubleSide })); lf.position.set(0.04, 0.22, 0); lf.rotation.z = -0.6; bamboo.add(lf);
  set.root.add(bamboo); S.prop('bamboo', bamboo); bamboo.visible = has('mei');

  // ---------------------------------------------------------------- blocking
  const K = { grace: [-1.0, 1.95], eternity: [1.35, 2.2], blessing: [-2.05, 2.35], selah: [0.15, 2.9], truth: [-0.45, 1.6] };
  const CREW = { pemba: [-2.75, -0.5], olive: [-1.95, -0.95], zeke: [-0.85, -1.35], mei: [0.35, -1.4], joey: [1.45, -1.15], soar: [2.4, -0.8], dusty: [3.25, -0.3] };
  // kids start up on the page
  const start = { grace: [-0.4, 6.6], eternity: [0.7, 6.9], blessing: [-1.4, 7.0], selah: [0.0, 7.4], truth: [0.15, 6.4] };
  for (const [n, [x, z]] of Object.entries(start)) S.place(n, x, z, 180, { y: 0.25 });
  // the crew wait off stage
  S.place('pemba', -9, -0.5, 90); S.place('olive', -6, -6, 150, { y: 4 }); S.place('zeke', 9, -1.4, -90); S.place('mei', -7, -3, 60);
  S.place('joey', -8, -1.2, 90); S.place('soar', 11, -9, -120, { y: 6 }); S.place('dusty', 6.8, 0.2, -90);
  S.place('echo', 9, -12, -40, { y: 9 });
  S.face(['grace', 'eternity', 'blessing'], 'awe', { t: 0, blend: 0 });
  S.look(['grace', 'eternity', 'blessing', 'selah', 'truth'], [0, 2.5, -6], { t: 0 });
  S.pose('mei', 'stand', { t: 0, blend: 0 });

  // ---------------------------------------------------------------- 0:00 stepping off the page
  S.music('cue:margins', { t: 0, gain: 0.34, fadeIn: 0.8 });
  S.sfx('magic_shimmer', { t: 0.1, gain: 0.35 });
  S.cam({ pos: [0.4, 1.05, 3.4], look: [0.1, 0.9, 6.6], fov: 44, to: { pos: [0.3, 1.0, 3.1] } }, { t: 0 });
  for (const [n, [x, z]] of Object.entries(K)) S.move(n, x, z, { t: 0.6 + (n.length % 3) * 0.25, dur: 2.4, yaw: 180, y: 0 });
  S.look('grace', [-6, 2.5, -4], { t: 2.0 }).look('eternity', [6, 3.5, -6], { t: 2.3 }).look('blessing', [-8, 3, -8], { t: 2.5 });
  S.gest('truth', 'wag', { t: 1.0, dur: 3 });
  // wide: hand-painted golden hills, giant letters like ancient ruins, the globe
  S.cam({ pos: [-2.0, 3.1, 7.6], look: [0.6, 1.2, -4], fov: 50, to: { pos: [-1.4, 2.8, 6.6] } }, { t: 2.7 });
  // SCREEEECH! Echo dive-bombs out of the sky and lands on Eternity's head
  const tE = 4.5, tLand = tE + 1.6;
  S.sfx('screech', { t: tE - 0.2, gain: 0.55 }).sfx('whoosh', { t: tE + 0.7, gain: 0.6, rate: 1.3 });
  S.move('echo', 3.2, -2, { t: tE, dur: 0.8, y: 4.2 });
  S.move('echo', K.eternity[0], K.eternity[1], { t: tE + 0.8, dur: 0.8, y: 2.2 });
  for (let k = 0; k < 6; k++) S.pose('echo', k % 2 ? 'stand' : 'cheer', { t: tE + k * 0.27, blend: 0.12 });
  S.pose('echo', 'stand', { t: tLand, blend: 0.3 });
  S.look(['grace', 'blessing', 'eternity', 'selah', 'truth'], 'echo', { t: tE + 0.3 });
  S.cam({ frame: 'eternity', size: 'MS', side: 12, height: 0.25 }, { t: tE + 0.9 });
  S.face('eternity', 'surprised', { t: tLand - 0.1 }).gest('eternity', 'flinch', { t: tLand - 0.05, dur: 0.5 });
  S.sfx('flap', { t: tLand - 0.4, gain: 0.5 });
  const onHead = [tLand, null];

  const l92 = S.at(tLand + 0.3).line(92, { cam: { pos: [K.eternity[0] + 0.6, 1.3, K.eternity[1] - 3.1], look: [K.eternity[0], 1.62, K.eternity[1]], fov: 42 }, face: 'joy', energy: 1.3, noLook: ['eternity'] });
  S.pose('echo', 'cheer', { t: l92.t0, blend: 0.3 }).pose('echo', 'stand', { t: l92.t1 - 0.4, blend: 0.4 });
  S.look('eternity', [K.eternity[0] + 0.3, 3.6, K.eternity[1] - 1.4], { t: l92.t0 + 0.3 }).face('eternity', 'sheepish', { t: l92.t0 + 1.2 });
  const l93 = S.line(93, { cam: { pos: [-0.4, 1.0, 0.8], look: [-1.0, 1.0, 1.95], fov: 40 }, face: 'joy', to: 'echo', energy: 1.1, gap: 0.15 });
  S.gest('grace', 'bounce', { t: l93.t0, dur: 0.6 });
  const l94 = S.line(94, { cam: { pos: [K.eternity[0] - 0.45, 1.45, K.eternity[1] - 2.3], look: [K.eternity[0], 1.68, K.eternity[1]], fov: 42 }, face: 'mischief', energy: 1.2, gap: 0.25, noLook: ['eternity'] });
  const l95 = S.line(95, { face: 'angry', energy: 1.0, gap: 0.35, noLook: ['eternity'] });
  S.gest('echo', 'shake', { t: l95.t0, dur: 0.6 });
  S.face('grace', 'mischief', { t: l95.t1 }).gest('grace', 'tilt', { t: l95.t1, dur: 0.6 });
  const l96 = S.line(96, { face: 'sheepish', energy: 0.7, gap: 0.3, noLook: ['eternity'] });
  // "ARK CREW! ROLL CALL!" Echo flies up onto the globe to emcee
  const l97 = S.line(97, { cam: { pos: [1.4, 1.6, 4.6], look: [0.2, 1.8, -1.6], fov: 46 }, face: 'joy', energy: 1.5, gap: 0.2 });
  const tUp = l97.t1 - 0.6;
  onHead[1] = tUp;
  S.move('echo', 1.0, 0.0, { t: tUp, dur: 0.5, y: 3.4 }); S.move('echo', GLOBE[0], GLOBE[2], { t: tUp + 0.5, dur: 0.6, y: 3.42, yaw: 0 });
  for (let k = 0; k < 4; k++) S.pose('echo', k % 2 ? 'stand' : 'cheer', { t: tUp + k * 0.27, blend: 0.12 });
  S.pose('echo', 'stand', { t: tUp + 1.1, blend: 0.3 });
  S.sfx('flap', { t: tUp, gain: 0.5 });
  S.music('stop', { t: l97.t0, fadeOut: 0.6 });
  S.music('cue:rollcall', { t: l97.t1 - 0.1, gain: 0.36, fadeIn: 0.05 });
  S.look(['grace', 'eternity', 'blessing', 'selah', 'truth'], 'echo', { t: tUp + 0.2 });
  S.face(['eternity'], 'joy', { t: tUp });

  // the roll call: each animal comes in its own way; the globe turns its continent toward us and lights it
  const LINEUP = { pos: [0.1, 1.95, 4.9], look: [0.25, 0.55, -1.0], fov: 46 };
  const globeCam = { pos: [0.25, 2.55, -0.35], look: [GLOBE[0], GLOBE[1] + 0.05, GLOBE[2]], fov: 44, to: { pos: [0.2, 2.5, -0.6] } };
  const REACT = { pos: [-0.35, 1.25, -0.4], look: [-0.4, 1.15, 2.2], fov: 54 };
  S.key('litAmt', 0, { t: 0 }).key('face', 0, { t: 0 });
  const lits = [];
  const callout = (who, n, cont, color, place, extra = {}) => {
    const l = S.line(n, { cam: extra.cam || { frame: who, size: extra.size || 'MCU', side: extra.side ?? 8, height: extra.height ?? 0 }, face: extra.face || 'joy', energy: extra.energy ?? 1.2, gap: extra.gap ?? 0.25, look: false });
    S.look(['grace', 'eternity', 'blessing', 'selah'], who, { t: l.t0 - 0.2 });
    if (who !== 'echo') S.look(who, [0.1, 1.25, 2.4], { t: l.t0 - 0.35 });
    const tg = l.t0 + (extra.tagAt ?? 0.4);
    S.gfx('name', { t: tg, dur: extra.tagDur ?? 2.6, text: who === 'echo' ? 'ECHO' : who.toUpperCase(), place: cont.toUpperCase(), color });
    S.sfx('ding_correct', { t: tg, gain: 0.3 });
    lits.push([tg, cont]);
    if (L[n].dur > 3) { S.cam(globeCam, { t: tg + 0.55 }); S.cam(extra.cam || { frame: who, size: extra.size || 'MCU', side: (extra.side ?? 8) + 14, height: extra.height ?? 0 }, { t: tg + 1.9 }); }
    S.key('litAmt', 0, { t: tg - 0.05 }).key('litAmt', 1, { t: tg, dur: 0.35 }).key('litAmt', 0, { t: tg + 2.8, dur: 0.5 });
    return l;
  };
  // PEMBA belly-slides in
  let t = S.cursor + 0.3;
  S.cam(LINEUP, { t: t - 0.1 });
  S.pose('pemba', { hips: [-78, 0, 0], neck: [-40, 0, 0], head: [-30, 0, 0], arms: W('chest', [0.22, -0.05, -0.15], [1, -1, 0], [0, 0, 0]), rootYrel: -0.62 }, { t: 0, blend: 0 });
  S.move('pemba', CREW.pemba[0], CREW.pemba[1], { t, dur: 1.5, yaw: 90, mode: 'slide' });
  S.sfx('slide', { t, gain: 0.5 });
  S.pose('pemba', 'cheer', { t: t + 1.5, blend: 0.25 }).turn('pemba', 15, { t: t + 1.5, dur: 0.3 }).gest('pemba', 'popUp', { t: t + 1.45, dur: 0.5 });
  S.at(t + 1.9);
  callout('pemba', 98, 'Antarctica', '#2a7fc0', 'Antarctica', { side: 12 });
  S.pose('pemba', 'stand', { t: S.cursor - 0.6, blend: 0.4 });
  // OLIVE flutters down and swivels her head right round
  t = S.cursor + 0.1;
  S.cam(LINEUP, { t: t - 0.1 });
  S.move('olive', CREW.olive[0], CREW.olive[1], { t, dur: 1.2, y: 0, yaw: 0 });
  for (let k = 0; k < 4; k++) S.pose('olive', k % 2 ? 'stand' : 'cheer', { t: t + k * 0.28, blend: 0.12 });
  S.pose('olive', 'stand', { t: t + 1.2, blend: 0.3 }).sfx('flap', { t, gain: 0.4 });
  S.at(t + 1.4);
  const l99 = callout('olive', 99, 'Europe', '#1F9D55', 'Europe', { side: 6, size: 'MCU', gap: 0.1 });
  S.pose('olive', { neck: [0, 60, 0], head: [0, 100, 0] }, { t: l99.t0 + 0.1, blend: 0.35 }).pose('olive', 'stand', { t: l99.t0 + 0.75, blend: 0.35 });
  S.look('olive', 'echo', { t: S.cursor });
  // ZEKE trots in
  t = S.cursor + 0.1;
  S.cam(LINEUP, { t: t - 0.1 });
  S.key('vis.zeke', 0, { t: 0 }).key('vis.zeke', 1, { t: t - 0.2 });
  S.move('zeke', CREW.zeke[0], CREW.zeke[1], { t, dur: 1.6, mode: 'run', yaw: 0 });
  S.cam({ frame: 'blessing', size: 'MCU', side: -10, height: 0.02 }, { t: t + 0.8 }).face('blessing', 'awe', { t: t + 0.7 }).look('blessing', 'zeke', { t: t + 0.6 });
  S.at(t + 1.7);
  const l101 = callout('zeke', 101, 'Africa', '#1d1b3a', 'Africa', { side: 18, size: 'MS', face: 'proud' });
  S.gest('zeke', 'shake', { t: l101.t0 + word(101, 7), dur: 0.8 });
  // MEI wanders in chewing bamboo, and falls asleep standing up
  t = S.cursor + 0.1;
  S.cam(LINEUP, { t: t - 0.1 });
  S.hold('bamboo', 'mei', 'R', { t: 0, off: [0, -0.04, 0.04], rot: [0, 0, 20] });
  S.key('vis.mei', 0, { t: 0 }).key('vis.mei', 1, { t: t - 0.2 });
  S.move('mei', CREW.mei[0], CREW.mei[1], { t, dur: 1.7, yaw: 0 });
  S.cam({ frame: 'grace', size: 'MCU', side: 10, height: 0.02 }, { t: t + 0.9 }).face('grace', 'joy', { t: t + 0.9 }).look('grace', 'mei', { t: t + 0.7 });
  S.at(t + 1.7);
  const l102 = callout('mei', 102, 'Asia', '#1F9D55', 'Asia', { side: 10, size: 'MS', height: 0.1, face: 'calm', energy: 0.5, gap: 0.1 });
  S.face('mei', 'prayer', { t: l102.t1 - 0.2, blend: 0.6 }).pose('mei', { head: [26, 0, 6], neck: [10, 0, 0] }, { t: l102.t1 - 0.2, blend: 0.8 });
  S.line(103, { energy: 0.3, look: false, gap: 0.3 });
  S.face(['grace', 'blessing'], 'happy', { t: S.cursor - 0.5 });
  // JOEY bounces in, overshoots off-screen, and bounces back
  t = S.cursor + 0.1;
  S.cam(LINEUP, { t: t - 0.1 });
  const hop = (x0, x1, t0, n) => { for (let k = 0; k < n; k++) { S.gest('joey', 'hop', { t: t0 + k * 0.42, dur: 0.42, amt: 1.4 }); S.sfx('boing', { t: t0 + k * 0.42, gain: 0.35, rate: 1 + (k % 2) * 0.1 }); } S.move('joey', x1, CREW.joey[1], { t: t0, dur: n * 0.42, yaw: x1 > x0 ? 90 : -90 }); return t0 + n * 0.42; };
  let tj = hop(-8, 9, t, 5);
  S.cam(REACT, { t: tj + 0.2 }).face(['grace', 'blessing', 'eternity'], 'happy', { t: tj });
  S.look(['grace', 'blessing', 'eternity'], [6, 1, 0], { t: tj }).look(['grace', 'blessing', 'eternity'], [2, 1, -1], { t: tj + 0.9 });
  S.cam(LINEUP, { t: tj + 1.0 });
  tj = hop(9, CREW.joey[0], tj + 0.4, 3);
  S.turn('joey', 0, { t: tj, dur: 0.3 });
  S.at(tj + 0.2);
  callout('joey', 104, 'Australia', '#E8343B', 'Australia', { side: -8 });
  S.gest('truth', 'bark', { t: tj - 0.6, dur: 0.4 }).sfx('dog_bark2', { t: tj - 0.55, gain: 0.3 });
  // SOAR: a grand wings-wide entrance... and bonk, into a giant letter O
  t = S.cursor + 0.1;
  S.cam({ pos: [2.2, 2.0, 2.6], look: [4.4, 2.6, -4.2], fov: 52 }, { t: t - 0.1 });
  S.pose('soar', { armL: W('chest', [1, 0.1, 0], [0, 1, -1], [0, 0, 0]), armR: W('chest', [-1, 0.1, 0], [0, 1, -1], [0, 0, 0]) }, { t: 0, blend: 0 });
  S.move('soar', 4.45, -4.05, { t, dur: 1.6, y: 2.2 });
  S.sfx('whoosh', { t: t + 0.6, gain: 0.5 }).sfx('bonk', { t: t + 1.6, gain: 0.8 });
  S.move('soar', 4.1, -3.6, { t: t + 1.6, dur: 0.5, y: 0 });
  S.pose('soar', 'stand', { t: t + 1.65, blend: 0.2 }).face('soar', 'surprised', { t: t + 1.6 });
  S.move('soar', CREW.soar[0], CREW.soar[1], { t: t + 2.0, dur: 1.0, yaw: -10 });
  S.face(['grace', 'blessing', 'eternity'], 'surprised', { t: t + 1.6 });
  S.cam(REACT, { t: t + 1.85 }).gest(['grace', 'blessing'], 'flinch', { t: t + 1.6, dur: 0.5 });
  S.at(t + 2.9);
  const l105 = callout('soar', 105, 'North America', '#1d1b3a', 'North America', { side: 10, face: 'sheepish', energy: 0.7 });
  S.gest('soar', 'tilt', { t: l105.t0 + 0.3, dur: 1.2 });
  S.face(['grace', 'blessing', 'eternity'], 'happy', { t: l105.t0 });
  // DUSTY stands at the edge and will not move
  S.cam({ pos: [1.6, 1.3, 1.9], look: [5.2, 0.9, 0.0], fov: 44 }, { t: S.cursor - 0.1 });
  const l106 = S.line(106, { face: 'frustrated', energy: 1.4, look: false, gap: 0.35 });
  S.look(['grace', 'eternity', 'blessing', 'selah', 'truth'], 'dusty', { t: l106.t0 });
  S.pose('grace', 'pray', { t: l106.t1, blend: 0.4 }).face('grace', 'happy', { t: l106.t1 });
  const l107 = S.line(107, { cam: { frame: 'grace', size: 'MCU', side: -30, height: -0.04 }, energy: 0.6, gap: 0.2 });
  S.move('dusty', CREW.dusty[0], CREW.dusty[1], { t: l107.t1 + 0.1, dur: 1.4, mode: 'run', yaw: 0 });
  S.cam({ pos: [2.0, 1.2, 2.2], look: [3.6, 0.8, -0.4], fov: 46 }, { t: l107.t1 + 0.05 });
  S.at(l107.t1 + 1.25);
  callout('dusty', 108, 'Middle East', '#8a5a2a', 'Middle East', { side: 0, size: 'MS', face: 'calm', energy: 0.6 });
  S.pose('grace', 'stand', { t: S.cursor - 1, blend: 0.4 });
  // ECHO: South America!
  callout('echo', 109, 'South America', '#C0161D', 'South America', { cam: { frame: 'echo', size: 'MCU', side: 6, height: 0.05 }, face: 'joy', energy: 1.6 });
  S.pose('echo', 'cheer', { t: S.cursor - 5, blend: 0.3 }).pose('echo', 'stand', { t: S.cursor - 0.5, blend: 0.4 });
  // Grace spins: "Animals from everywhere!"
  const tSp = S.cursor;
  S.pose('grace', { armL: W('chest', [0.5, 0.18, 0.12], [0, -1, -0.5], [0, -10, 0]), armR: W('chest', [-0.5, 0.18, 0.12], [0, -1, -0.5], [0, 10, 0]) }, { t: tSp - 0.2, blend: 0.3 });
  for (let k = 1; k <= 4; k++) S.turn('grace', 180 + k * 90, { t: tSp + (k - 1) * 0.4, dur: 0.4 });
  S.cam({ pos: [-0.65, 1.15, 0.15], look: [-1.0, 1.0, 1.95], fov: 50 }, { t: tSp - 0.1 });
  S.at(tSp + 0.2);
  S.line(110, { face: 'joy', look: false, energy: 1.3, gap: 0.4 });
  S.pose('grace', 'stand', { t: S.cursor, blend: 0.4 });
  // "Now... to the LAB!"
  const l111 = S.line(111, { cam: { frame: 'echo', size: 'MS', side: -10, height: 0.1 }, face: 'joy', energy: 1.4 });
  S.pose('echo', 'point', { t: l111.t0 + 0.6, blend: 0.3 });
  S.music('stop', { t: l111.t1, fadeOut: 0.8 });
  S.gfx('wash', { t: l111.t1 + 0.1, dur: 1.2, in: 0.7, out: 0.01, color: '#dff2ff' });
  S.sfx('whoosh', { t: l111.t1 + 0.2, gain: 0.6 }).sfx('xylo_run_up', { t: l111.t1, gain: 0.5 });
  S.at(l111.t1 + 1.25);

  // ---------------------------------------------------------------- every frame
  const v = new THREE.Vector3();
  S.after((tt, Sc) => {
    let lit = null; for (const [t0, c] of lits) if (tt >= t0 - 0.1) lit = c;
    set.state.lit = lit; set.state.litAmt = Sc.val('litAmt', tt, 0);
    set.state.spin = tt * 0.6; set.state.face = set.state.litAmt > 0.02 ? 0.25 : null;
    set.update(tt);
    if (has('echo')) chars.echo.root.scale.setScalar(0.72);
    // Echo rides on Eternity's head
    if (has('echo') && tt >= onHead[0] && tt < onHead[1]) {
      const e = chars.eternity; e.root.updateMatrixWorld(true);
      e.bones.head.getWorldPosition(v);
      chars.echo.root.position.set(v.x, v.y + 0.2, v.z);
      chars.echo.root.rotation.y = e.root.rotation.y + 0.35;
    }
    pageGlow.material.opacity = 0.35 * (1 - smooth(3, 6, tt));
  });
  S.end();
}
