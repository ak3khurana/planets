// S01E02 Act Two: the waters, the second day. Genesis 1:6-8, word for word; the family are witnesses only.
// The Map floats like a raft inside a cloud that is sitting on the sea. "Let there be a firmament": the lid of mist
// lifts away and the expanse opens out to the horizon, and the wind comes for the first time. God called the
// firmament Heaven. Evening, then morning. Then Blessing notices that Day Two doesn't say "good", and Selah shows
// what honest Bible reading does with a question the text doesn't answer: notice, wonder, keep reading.
import * as THREE from 'three';
import { std, glowSprite } from '../kit.js';
import { POSES } from '../acting.js';

export const set = 'waters';
export const episode = 's01e02';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re) => l.t0 + word(n, wi(n, re));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const ALL = ['eternity', 'blessing', 'grace', 'selah', 'truth'];
  const KIDS = ['eternity', 'blessing', 'grace'];

  // ---------------------------------------------------------------- props
  // Blessing's Bible, open: two page blocks in a shallow V on a dark cover, a red ribbon
  const bible = new THREE.Group();
  const coverM = std('#1d1a22', 0.55), pageM = new THREE.MeshStandardMaterial({ color: '#f3ead2', roughness: 0.75 });
  for (const s of [-1, 1]) {
    const half = new THREE.Group(); half.rotation.z = s * 0.16;
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.006, 0.18), coverM); c.position.set(s * 0.065, 0, 0); half.add(c);
    const pg = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.016, 0.17), pageM); pg.position.set(s * 0.063, 0.011, 0); half.add(pg);
    bible.add(half);
  }
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.002, 0.08), std('#b3141b', 0.5)); ribbon.position.set(0.01, 0.022, 0.07); bible.add(ribbon);
  bible.traverse(o => { o.castShadow = true; });
  set.root.add(bible); S.prop('bible', bible);
  // the puff of mist Grace's hand disappears into
  const puff = glowSprite('#ffffff', 0.4, 0); puff.material.depthWrite = false; set.root.add(puff);
  const puff2 = glowSprite('#ffffff', 0.7, 0); puff2.material.depthWrite = false; set.root.add(puff2);

  // ---------------------------------------------------------------- blocking
  const E = [0.62, -0.08], B = [-0.62, 0.0], G = [0.02, 0.28], SL = [0.42, 0.5], TR = [-0.3, 0.52];
  S.place('eternity', E[0], E[1], -14);
  S.place('blessing', B[0], B[1], 16);
  S.place('grace', G[0], G[1], 4);
  S.place('selah', SL[0], SL[1], -24);
  S.place('truth', TR[0], TR[1], 12);
  S.pose(KIDS, 'stand', { t: 0, blend: 0 });
  S.pose('blessing', 'holdBook', { t: 0, blend: 0 });
  S.hold('bible', 'blessing', 'chest', { t: 0, off: [0, -0.2, 0.34], rot: [-30, 0, 0] });
  S.pose('truth', 'alert', { t: 0, blend: 0 });
  S.face(KIDS, 'awe', { t: 0, blend: 0 });
  S.look(['eternity', 'blessing', 'selah', 'truth'], [3, 1.2, 14], { t: 0 }).look('grace', [-4, 1.6, 10], { t: 0 });
  S.look('eternity', [-6, 1.4, 6], { t: 1.6 }).look('truth', [5, 0.4, 8], { t: 1.2 }).look('blessing', [1, 2.2, 6], { t: 2.0 });

  // channels the set reads every frame
  S.key('lift', 0, { t: 0 }).key('wind', 0, { t: 0 }).key('tod', 0, { t: 0 }).key('flash', 0, { t: 0 }).key('mapPulse', 0, { t: 0 });
  S.key('puff', 0, { t: 0 }).key('lie', 0, { t: 0 });

  // ---------------------------------------------------------------- 0:00 out of the gold, into the cloud
  S.gfx('wash', { t: 0, dur: 1.3, in: 0.01, out: 1.2, color: '#fff1c4' });
  S.sfx('harp_gliss_down', { t: 0.05, gain: 0.35 });
  S.sfx('ocean_calm', { t: 0.2, gain: 0.34, dur: 140 });
  S.sfx('wind_soft', { t: 0.4, gain: 0.12, dur: 30 });
  S.music('cue:cloud', { t: 0.6, gain: 0.34, fadeIn: 2.0, fadeOut: 3.0, dur: 26 });
  // wide and low over the water: a little raft of light under a ceiling of mist
  S.cam({ pos: [5.2, 1.05, 6.4], look: [0, 0.95, 0], fov: 36, to: { pos: [4.1, 1.0, 5.0], look: [0, 1.0, 0] } }, { t: 0 });

  // Grace reaches up; her hand vanishes into the mist
  const tReach = 3.0;
  S.pose('grace', { ...POSES.stand, head: [-16, 0, 0], armR: POSES.cheer.arms, rootYrel: 0.04 }, { t: tReach, blend: 0.6 });
  S.look('grace', [G[0] - 0.1, 1.9, G[1] + 0.1], { t: tReach - 0.2 });
  S.key('puff', 1, { t: tReach + 0.2, dur: 0.8 });
  S.sfx('magic_shimmer', { t: tReach + 0.5, gain: 0.12, rate: 0.7 });
  S.cam({ pos: [G[0] + 0.62, 0.98, G[1] + 1.75], look: [G[0] + 0.02, 1.2, G[1]], fov: 46, to: { pos: [G[0] + 0.56, 0.98, G[1] + 1.6] } }, { t: tReach - 0.3 });
  const l30 = S.at(tReach + 1.1).line(30, { look: false, face: 'awe', energy: 0.7, beats: false });
  S.face('grace', 'joy', { t: l30.t1 - 0.3 });
  S.pose('grace', 'stand', { t: l30.t1 + 0.2, blend: 0.6 });
  S.key('puff', 0, { t: l30.t1 + 0.1, dur: 0.8 });
  // "It's Day Two." (a whisper)
  const l31 = S.at(l30.t1 + 0.5).line(31, { cam: { frame: 'blessing', size: 'MCU', side: 16, height: 0.02 }, face: 'whisper', energy: 0.5 });
  S.look('blessing', [0, 1.9, 3], { t: l31.t0 - 0.3 });

  // silence: only the slow sea
  const tSea = l31.t1 + 0.4;
  S.cam({ pos: [-5.6, 0.35, 4.6], look: [0, 0.75, 0], fov: 34, to: { pos: [-5.1, 0.38, 4.2] } }, { t: tSea });
  S.look(ALL, [0, 1.2, 12], { t: tSea + 0.3 });
  S.face(KIDS, 'calm', { t: tSea + 0.3 });

  // ---------------------------------------------------------------- "And God said, Let there be a firmament..."
  S.at(tSea + 2.0);
  const l32 = S.line(32, { look: false, gap: 0 });
  S.music('cue:expanse', { t: l32.t0 + 0.8, gain: 0.5, fadeIn: 3.0, fadeOut: 3.0, dur: 34 });
  // among them, looking up into the lid: their faces at the bottom of frame
  S.cam({ pos: [0.18, 0.48, 1.55], look: [0.05, 2.5, -1.2], fov: 62, to: { pos: [0.16, 0.46, 1.42] } }, { t: l32.t0 - 0.1 });
  S.look(ALL, [0, 6, -1], { t: l32.t0 + 0.6 });
  S.face(KIDS, 'awe', { t: l32.t0 + 0.6 });

  // a deep sound, like a breath going out across the whole world; then the lid of mist rises
  const tBr = l32.t1 + 0.35, tLift = tBr + 0.5;
  S.sfx('whoosh', { t: tBr, gain: 0.85, rate: 0.32 }).sfx('wind_low', { t: tBr + 0.1, gain: 0.3, dur: 9 });
  S.sfx('timpani_roll_hit', { t: tBr + 0.2, gain: 0.25 });
  S.key('lift', 0, { t: tLift }).key('lift', 0.14, { t: tLift, dur: 2.6, ease: 'in' }).key('lift', 1, { t: tLift + 2.6, dur: 7.5, ease: 'inOut' });
  // A: looking straight up as it rises and opens
  S.cam({ pos: [0.2, 0.45, 1.5], look: [0.1, 3.6, -0.4], fov: 66, to: { pos: [0.2, 0.42, 1.45], look: [0.1, 3.8, -0.2] } }, { t: tLift - 0.1 });
  S.gest(['grace', 'eternity'], 'lookUp', { t: tLift + 0.6, dur: 1.6 });
  // B: from out on the water, low, as the opening runs away to the horizon
  S.cam({ pos: [8.5, 0.55, 10.5], look: [0, 2.2, -6], fov: 50, to: { pos: [11.5, 1.6, 14.5], look: [0, 3.0, -8] } }, { t: tLift + 3.4 });
  // the wind comes for the first time
  const tWind = tLift + 3.0;
  S.key('wind', 1, { t: tWind, dur: 2.2, ease: 'in' }).key('wind', 0.45, { t: tWind + 9, dur: 4 }).key('wind', 0.18, { t: tWind + 22, dur: 6 });
  S.sfx('wind_low', { t: tWind - 0.2, gain: 0.55, dur: 12 }).sfx('whoosh', { t: tWind, gain: 0.7, rate: 0.7 }).sfx('wind_soft', { t: tWind + 1, gain: 0.3, dur: 26 });
  for (const [n, P, s] of [['eternity', E, 1], ['blessing', B, -1], ['grace', G, 1]]) {
    S.pose(n, { ...POSES.stand, spine: [-6, 0, 0], chest: [-4, 0, 0], head: [-8, 0, 0], arms: POSES.armsUp.arms }, { t: tWind + 0.3, blend: 0.5 });
  }
  S.pose('blessing', 'holdBook', { t: tWind + 0.3, blend: 0.5 });
  S.face(KIDS, 'joy', { t: tWind + 0.4 });
  S.pose('truth', 'cower', { t: tWind + 0.2, blend: 0.3 }).pose('truth', 'alert', { t: tWind + 2.4, blend: 0.5 });
  S.sfx('dog_bark2', { t: tWind + 2.6, gain: 0.3 });
  // C: high and far: one small raft of light, sea to the edge of the world, sky opening over it
  S.cam({ pos: [3, 12, 22], look: [0, 1.5, -12], fov: 58, to: { pos: [4, 16, 28], look: [0, 3, -16] } }, { t: tLift + 6.2 });

  // "And God made the firmament, and divided the waters ... and it was so."
  const l33 = S.at(tLift + 6.6).line(33, { look: false, gap: 0 });
  S.pose(KIDS, 'stand', { t: l33.t0 + 1.5, blend: 0.8 });
  S.pose('blessing', 'holdBook', { t: l33.t0 + 1.5, blend: 0.8 });
  // D: down at the water between the two: the waters below, the waters above, and the bright space between
  S.cam({ pos: [-3.2, 0.12, 6.8], look: [1.0, 1.9, -12], fov: 54, to: { pos: [-3.0, 0.16, 6.2] } }, { t: at(l33, 33, /above/i) - 0.3 });
  S.cam({ group: KIDS, size: 'MWS', side: 0, height: 0.25 }, { t: l33.t1 - 1.8 });
  S.look(ALL, [0, 9, -10], { t: l33.t0 + 0.4 });

  // ---------------------------------------------------------------- "There's room! There's AIR!"
  const tSpin = l33.t1 + 0.35;
  S.pose('eternity', { ...POSES.stand, chest: [-6, 0, 0], head: [-14, 0, 0], armL: W('chest', [0.55, 0.22, 0.1], [0, -1, -0.5], [0, -10, 0]), armR: W('chest', [-0.55, 0.22, 0.1], [0, -1, -0.5], [0, 10, 0]) }, { t: tSpin - 0.2, blend: 0.35 });
  S.look('eternity', null, { t: tSpin });
  for (let k = 1; k <= 6; k++) S.turn('eternity', -14 + k * 60, { t: tSpin + (k - 1) * 0.42, dur: 0.42 });
  S.turn('eternity', -14 + 380, { t: tSpin + 6 * 0.42, dur: 0.5 });
  S.cam({ pos: [E[0] + 0.1, 0.62, E[1] + 1.7], look: [E[0], 1.32, E[1]], fov: 44, to: { pos: [E[0] + 0.05, 0.6, E[1] + 1.55] } }, { t: tSpin - 0.15 });
  const l34 = S.at(tSpin + 0.2).line(34, { look: false, face: 'joy', energy: 1.5, beats: false });
  S.face('eternity', 'joy', { t: tSpin });
  S.pose('eternity', 'stand', { t: l34.t1 + 0.1, blend: 0.5 });
  S.look('eternity', [E[0], 8, E[1] - 3], { t: l34.t1 - 0.6 });

  // Blessing: raqia
  const l35 = S.at(l34.t1 + 0.35).line(35, { cam: { frame: 'blessing', size: 'MCU', side: 22, height: 0.02 }, face: 'joy', energy: 1.15 });
  S.look('blessing', 'eternity', { t: l35.t0 });
  S.gest('blessing', 'pushGlasses', { t: l35.t0 + 0.1, dur: 0.6 });
  S.gfx('fact', { t: at(l35, 35, /raqia/i) - 0.2, dur: 5.6, title: 'HEBREW: "RAQIA" = FIRMAMENT', value: 1, count: 0.01,
    fmt: () => 'rāqîaʿ', sub: 'Something spread out, like gold hammered so thin it goes on and on.' });
  S.cam({ frame: 'blessing', size: 'CU', side: 18, push: 0.05 }, { t: at(l35, 35, /Like/i) - 0.2 });

  // Eternity: "But what's holding all that water up there? There's no beam! There's no bracket!"
  const l36 = S.at(l35.t1 + 0.3).line(36, { look: false, face: 'frustrated', energy: 1.2, beats: false });
  S.pose('eternity', { ...POSES.stand, armR: W('world', [E[0] + 0.05, 2.25, E[1] + 0.02], [0.6, -0.2, -1], [0, -80, 0]) }, { t: l36.t0 - 0.1, blend: 0.4 });
  S.look('eternity', [E[0], 9, E[1]], { t: l36.t0 });
  S.cam({ pos: [E[0] + 0.55, 0.42, E[1] + 1.0], look: [E[0], 1.75, E[1] - 0.2], fov: 52, to: { pos: [E[0] + 0.5, 0.44, E[1] + 0.92] } }, { t: l36.t0 - 0.2 });
  S.gest('eternity', 'shrugG', { t: at(l36, 36, /beam/i), dur: 0.9 });
  S.pose('eternity', 'stand', { t: l36.t1 + 0.1, blend: 0.5 });

  // Selah: "What holds it is what made it. God said, 'Let there be,' and it was so."
  const l37 = S.at(l36.t1 + 0.45).line(37, { cam: { pos: [0.95, 0.45, 0.15], look: [SL[0] - 0.04, 0.42, SL[1] - 0.06], fov: 40, to: { pos: [0.9, 0.45, 0.18] } }, face: 'calm' });
  S.turn('selah', [E[0], E[1]], { t: l37.t0 - 0.5, dur: 0.45 });
  S.look('selah', 'eternity', { t: l37.t0 }).look('eternity', 'selah', { t: l37.t0 + 0.3 });
  S.look('selah', [0.4, 8, -4], { t: at(l37, 37, /God/i) });
  S.face('eternity', 'thinking', { t: l37.t0 + 1 }).face('eternity', 'awe', { t: l37.t1 - 0.4 });
  const q37 = wi(37, /^and$/i, 6);
  S.gfx('verse', { t: l37.t0 + word(37, q37) - 0.3, dur: l37.t1 - l37.t0 - word(37, q37) + 1.6, text: 'And it was so.', ref: 'Genesis 1:7', words: vw(37, q37, 99, 0.3) });

  // ---------------------------------------------------------------- "And God called the firmament Heaven."
  const l38 = S.at(l37.t1 + 0.6).line(38, { look: false, gap: 0 });
  S.cam({ pos: [-1.6, 0.32, 2.2], look: [1.5, 5.5, -10], fov: 60, to: { pos: [-1.5, 0.3, 2.0], look: [1.6, 6.0, -10] } }, { t: l38.t0 - 0.2 });
  S.look(ALL, [1, 12, -10], { t: l38.t0 + 0.2 });

  // Grace lies down flat on the Map like a plank, arms out, and looks straight up
  const tLie = l38.t1 + 0.25;
  S.pose('grace', { ...POSES.stand, armL: W('chest', [0.55, 0.12, 0.0], [0, 0, -1], [0, -10, 0]), armR: W('chest', [-0.55, 0.12, 0.0], [0, 0, -1], [0, 10, 0]) }, { t: tLie - 0.2, blend: 0.3 });
  S.turn('grace', 0, { t: tLie - 0.4, dur: 0.3 });
  S.key('lie', 1, { t: tLie, dur: 0.55, ease: 'in' });
  S.sfx('footsteps_wood', { t: tLie + 0.55, gain: 0.25, dur: 0.25, rate: 0.6 }).sfx('xylo_run_down', { t: tLie + 0.05, gain: 0.25 });
  S.look('grace', null, { t: tLie - 0.2 });
  S.face('grace', 'joy', { t: tLie + 0.6 });
  S.cam({ pos: [G[0] + 1.3, 0.62, G[1] + 0.9], look: [G[0], 0.35, G[1] - 0.3], fov: 44 }, { t: tLie - 0.35 });
  // top down, right over her face, the sky behind the camera
  const lieHead = [G[0], G[1] - 0.95];
  S.cam({ pos: [lieHead[0] + 0.02, 0.95, lieHead[1] + 0.3], look: [lieHead[0], 0.05, lieHead[1] + 0.12], fov: 42, to: { pos: [lieHead[0] + 0.02, 0.86, lieHead[1] + 0.28] } }, { t: tLie + 1.0 });
  const l39 = S.at(tLie + 1.4).line(39, { look: false, face: 'thinking', energy: 0.6 });
  const l40 = S.at(l39.t1 + 0.5).line(40, { look: false, face: 'joy', energy: 1.3 });
  S.gest('truth', 'wag', { t: l40.t0, dur: 2.5 });
  S.move('truth', lieHead[0] - 0.32, lieHead[1] + 0.25, { t: l39.t0, dur: 1.2, yaw: [lieHead[0], lieHead[1]] });

  // ---------------------------------------------------------------- evening, then morning
  const tEve = l40.t1 + 0.6;
  S.music('cue:evening', { t: tEve - 0.3, gain: 0.42, fadeIn: 1.0, fadeOut: 2.5, dur: 17 });
  S.key('tod', 0, { t: tEve }).key('tod', 1, { t: tEve, dur: 2.6, ease: 'linear' }).key('tod', 2, { t: tEve + 2.6, dur: 2.6, ease: 'linear' });
  S.cam({ pos: [6.5, 3.4, 9.5], look: [0, 0.8, 0], fov: 34, to: { pos: [5.5, 2.8, 8.2] } }, { t: tEve });
  // while it darkens, they all settle down on the Map; Grace sits up
  S.key('lie', 0, { t: tEve + 1.0, dur: 0.6 });
  S.pose('grace', 'sitFloor', { t: tEve + 1.0, blend: 0.6 });
  const BS = [-0.55, 0.2], ES = [0.6, 0.15], TS = [0.05, 0.85], SS = [-0.9, 0.55], SB = [-0.72, 0.86];
  S.move('blessing', BS[0], BS[1], { t: tEve + 0.8, dur: 0.8, yaw: 60 });
  S.move('eternity', ES[0], ES[1], { t: tEve + 0.7, dur: 0.8, yaw: -60 });
  S.move('truth', TS[0], TS[1], { t: tEve + 0.4, dur: 1.0, yaw: -20 });
  S.move('selah', SS[0], SS[1], { t: tEve + 0.5, dur: 1.2, yaw: 70 });
  S.pose(['eternity'], 'sitFloor', { t: tEve + 1.6, blend: 0.8 });
  S.pose('blessing', { ...POSES.sitFloor, head: [4, 0, 0], arms: POSES.holdBook.arms }, { t: tEve + 1.7, blend: 0.8 });
  S.pose('truth', 'lie', { t: tEve + 1.5, blend: 0.6 });
  S.pose('selah', 'lie', { t: tEve + 1.8, blend: 0.6 });
  S.look(ALL, [0, 4, -12], { t: tEve + 1.6 });
  S.face(KIDS, 'calm', { t: tEve + 1.5 });
  // the blue of evening: the family from behind, small against the deepening sky
  S.cam({ pos: [0.2, 1.1, 3.6], look: [0, 1.6, -10], fov: 50, to: { pos: [0.2, 1.15, 3.2] } }, { t: tEve + 3.2 });
  const l41 = S.at(tEve + 5.4).line(41, { look: false, gap: 0 });
  const tMorn = at(l41, 41, /morning/i) - 0.3;
  S.key('tod', 3, { t: tMorn, dur: 3.2, ease: 'inOut' });
  S.sfx('harp_gliss_up', { t: tMorn + 0.2, gain: 0.25 });
  S.cam({ pos: [-7, 1.6, 7], look: [0, 1.0, 0], fov: 34, to: { pos: [-6.2, 1.5, 6.2] } }, { t: tMorn - 0.05 });

  // ---------------------------------------------------------------- "It doesn't say 'good.'"
  // the circle's cameras
  const C_B = { pos: [-0.08, 0.46, 1.12], look: [BS[0] + 0.02, 0.56, BS[1]], fov: 34 };
  const C_E = { pos: [0.17, 0.68, 0.89], look: [ES[0], 0.62, ES[1]], fov: 36 };
  const C_S = { pos: [0.0, 0.62, 0.75], look: [SS[0] + 0.04, 0.42, SS[1]], fov: 36 };
  const C_2 = { pos: [0.05, 0.62, 0.95], look: [(BS[0] + SB[0]) / 2, 0.5, (BS[1] + SB[1]) / 2], fov: 40 };
  const C_OTS = { pos: [-0.2, 0.52, 0.62], look: [SB[0], 0.44, SB[1] - 0.05], fov: 38 };
  S.hold('bible', 'blessing', 'chest', { t: tEve + 1.6, off: [0, -0.2, 0.32], rot: [-50, 0, 0] });
  S.look(ALL, null, { t: l41.t1 + 0.2 });
  S.look('blessing', [BS[0] + 0.3, 0.42, BS[1] + 0.17], { t: l41.t1 + 0.3 });
  const l42 = S.at(l41.t1 + 0.8).line(42, { cam: { ...C_B, to: { pos: [-0.1, 0.46, 1.02] } }, face: 'thinking', energy: 0.9 });
  for (const k of [0.1, 0.55, 1.0]) S.sfx('page_flip', { t: l42.t0 + k, gain: 0.45 });
  S.gest('blessing', 'tinker', { t: l42.t0, dur: 1.2, amt: 0.5 });
  const q42 = wi(42, /^God$/i);
  S.gfx('verse', { t: l42.t0 + word(42, q42) - 0.3, dur: word(42, wi(42, /^But$/i)) - word(42, q42) + 0.4, text: 'And God saw the light, that it was good.', ref: 'Genesis 1:4', words: vw(42, q42, wi(42, /^But$/i), 0.3) });
  S.look('eternity', 'blessing', { t: l42.t0 + 0.5 }).look('grace', 'blessing', { t: l42.t0 + 0.8 }).look('selah', 'blessing', { t: l42.t0 + 1.0 });
  const l43 = S.at(l42.t1 + 0.3).line(43, { cam: { ...C_B, fov: 28, to: { fov: 26 } }, face: 'worried', energy: 0.8 });
  S.gest('blessing', 'tinker', { t: l43.t0, dur: 0.8, amt: 0.4 });
  S.sfx('page_flip', { t: l43.t0 - 0.2, gain: 0.4 });
  // "Did He forget?"
  const l44 = S.at(l43.t1 + 0.35).line(44, { cam: { ...C_E }, face: 'worried', energy: 0.8 });
  // Selah: "God doesn't forget anything." Then, to Blessing, warm
  S.pose('selah', 'stand', { t: l44.t1 - 0.4, blend: 0.6 });
  const l45 = S.at(l44.t1 + 0.3).line(45, { cam: { ...C_S }, face: 'calm' });
  S.look('selah', 'eternity', { t: l45.t0 });
  const l46 = S.at(l45.t1 + 0.35).line(46, { cam: { ...C_2 }, face: 'happy' });
  S.look('selah', 'blessing', { t: l46.t0 - 0.2 }).look('blessing', 'selah', { t: l46.t0 });
  S.move('selah', SB[0], SB[1], { t: l45.t1 - 0.1, dur: 0.9, yaw: [BS[0], BS[1]] });
  S.face('blessing', 'happy', { t: at(l46, 46, /good/i) });
  // "So why isn't it there?"
  const l47 = S.at(l46.t1 + 0.3).line(47, { cam: { ...C_B, fov: 32 }, face: 'thinking', energy: 0.8 });
  // the heart of it: don't make up an answer God didn't give
  S.music('cue:think', { t: l47.t1 - 0.2, gain: 0.3, fadeIn: 1.5, fadeOut: 2.0, dur: 14 });
  const l48 = S.at(l47.t1 + 0.4).line(48, { cam: { ...C_OTS, to: { pos: [-0.22, 0.52, 0.66] } }, face: 'calm', energy: 0.8 });
  S.cam({ ...C_2, fov: 34 }, { t: at(l48, 48, /wonder/i) - 0.5 });
  S.face('blessing', 'awe', { t: at(l48, 48, /wonder/i) });
  // Blessing closes the Bible slowly. It's the best answer he's ever heard.
  const l49 = S.at(l48.t1 + 0.5).line(49, { cam: { ...C_B, pos: [-0.14, 0.5, 0.9], look: [BS[0], 0.6, BS[1]], fov: 30 }, face: 'happy', energy: 0.8 });
  S.sfx('book_close', { t: l49.t0 - 0.35, gain: 0.4 });
  S.hold('bible', 'blessing', 'chest', { t: l49.t0 - 0.4, off: [0, -0.22, 0.3], rot: [-70, 0, 0] });
  S.face('blessing', 'joy', { t: l49.t1 - 0.3 });

  // "Come. Someone at the edge of the ice has been waiting all morning to meet you."
  S.pose(KIDS, 'stand', { t: l49.t1 + 0.1, blend: 0.8 });
  S.pose('blessing', 'holdBook', { t: l49.t1 + 0.1, blend: 0.8 });
  S.pose('truth', 'alert', { t: l49.t1 + 0.2, blend: 0.6 });
  const l50 = S.at(l49.t1 + 0.6).line(50, { cam: { pos: [-0.06, 0.52, 0.5], look: [SB[0], 0.44, SB[1]], fov: 38, to: { pos: [-0.12, 0.5, 0.54] } }, face: 'happy' });
  S.look('selah', 'grace', { t: l50.t0 });
  S.look(KIDS, 'selah', { t: l50.t0 + 0.3 });
  S.face(KIDS, 'joy', { t: at(l50, 50, /ice/i) });
  S.cam({ pos: [3.0, 1.35, 3.8], look: [-0.1, 0.55, 0.2], fov: 36, to: { pos: [2.6, 1.25, 3.3] } }, { t: l50.t1 + 0.1 });
  S.key('mapPulse', 1, { t: l50.t1, dur: 1.0 });
  S.gfx('wash', { t: l50.t1 + 1.3, dur: 1.6, in: 0.9, out: 0.01, color: '#eaf6ff' });
  S.sfx('whoosh', { t: l50.t1 + 1.6, gain: 0.7 }).sfx('harp_gliss_up', { t: l50.t1 + 1.1, gain: 0.5 });
  S.at(l50.t1 + 2.3);
  S.music('stop', { t: S.cursor, fadeOut: 0.5 });

  // ---------------------------------------------------------------- every frame
  const gHand = new THREE.Vector3();
  S.after((t, Sc) => {
    const st = set.state;
    st.lift = Sc.val('lift', t, 0); st.wind = Sc.val('wind', t, 0); st.tod = Sc.val('tod', t, 0);
    st.flash = Sc.val('flash', t, 0); st.mapPulse = Sc.val('mapPulse', t, 0);
    set.update(t);
    // the puff of mist around Grace's raised hand
    const pf = Sc.val('puff', t, 0);
    const hand = chars.grace.bones['hand.R'] || chars.grace.bones.head;
    hand.getWorldPosition(gHand);
    puff.position.set(gHand.x, gHand.y + 0.03, gHand.z + 0.1);
    puff2.position.set(gHand.x + 0.1, gHand.y + 0.24, gHand.z - 0.02);
    puff.material.opacity = 0.92 * pf; puff2.material.opacity = 0.55 * pf;
    const mc = set.lights.hemi.color; puff.material.color.copy(mc); puff2.material.color.copy(mc);
    // Grace falls back flat like a plank, pivoting on her heels
    const lie = Sc.val('lie', t, 0);
    if (lie > 0.001) {
      const root = chars.grace.root;
      root.rotateX(-lie * Math.PI / 2);
      root.position.y += 0.07 * lie;
    }
  });
  S.end();
}
