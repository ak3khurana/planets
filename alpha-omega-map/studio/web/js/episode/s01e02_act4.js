// S01E02 Act Four: judging. Ms. Osei reaches Section C: the stain, the pan, the soggy corner. "A cloud poster... with
// its own rain." Blessing, no fear in him now, tells her everything. She moves on past Eternity's wet, flickering lamp;
// Eternity watches her go and doesn't mind. A little later: a blue HONORABLE MENTION ("It's half yours." "It's all
// yours."), Grace's giant gold PARTICIPANT rosette (Truth wears it), Mom kneeling with 1 John 4:18, Dad beside Eternity
// with Philippians 2:4, the pan full to the brim, and Dad looking across the gym at Mr. Baxter in his raincoat.
//
// Staging (Act One's rule): the row is the stage, adults out on the floor; every camera is placed by hand.
import * as THREE from 'three';
import { SPOTS, ROW_Z, GYM, clipboard, rosette, toolBag } from '../sets/gym.js';
import { POSES } from '../acting.js';

export const set = 'gym';
export const episode = 's01e02';
export const cast = ['dad', 'mom', 'eternity', 'blessing', 'grace', 'truth', 'osei', 'baxter'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const G = 9.8;
const Z = ROW_Z;
const yawTo = (a, b) => THREE.MathUtils.radToDeg(Math.atan2(b[0] - a[0], b[1] - a[1]));

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  set.root.updateMatrixWorld(true);
  const fall = (y) => Math.sqrt(2 * (GYM.h - y) / G);
  const drip = (tHit, x, z, y, o = {}) => { set.drip(tHit - fall(y), { x, z, y, size: o.size ?? 1.4 }); if (o.sfx !== false) S.sfx(o.sfx || 'plink', { t: tHit, gain: o.gain ?? 0.3, rate: o.rate ?? 1 }); };
  const KIDS = ['eternity', 'blessing', 'grace'];

  // ---------------------------------------------------------------- where things are (as Act Three left them)
  const LAMP = SPOTS.lamp.clone(), DOME = LAMP.clone().add(new THREE.Vector3(0, 0.12, 0));
  const right = set.posters.blessing.userData.right; right.updateMatrixWorld(true);
  const CORNER = right.localToWorld(new THREE.Vector3(0.45 / 2 - 0.05, 0.9 / 2 - 0.05, 0.01));
  const pq = right.getWorldQuaternion(new THREE.Quaternion());
  const PYAW = THREE.MathUtils.radToDeg(new THREE.Euler().setFromQuaternion(pq, 'YXZ').y);
  const along = new THREE.Vector3(1, 0, 0).applyQuaternion(pq).setY(0).normalize();
  const PAN1 = [CORNER.x - 0.03 * along.x, CORNER.y + 0.055, CORNER.z - 0.03 * along.z];
  const EB = [CORNER.x + 0.08, CORNER.z + 0.5];
  const DOORS = [GYM.x1 - 1.45, -0.6];

  // judging
  const B0 = [1.45, Z + 0.9], G0 = [0.78, Z + 1.12], T0 = [0.45, Z + 1.28], E0 = [-1.1, Z + 0.75];
  const O1 = [1.62, Z + 1.95], O2 = [-0.95, Z + 1.85], MOM0 = [-0.35, Z + 3.35], DAD0 = [-1.05, Z + 3.15];
  for (const [n, p, f] of [['blessing', B0, [1.6, Z + 3]], ['grace', G0, [1.6, Z + 3]], ['truth', T0, [1.6, Z + 3]], ['eternity', E0, [-0.6, Z + 3]],
    ['mom', MOM0, [0.6, Z + 1]], ['dad', DAD0, [0, Z + 1]]]) S.place(n, p[0], p[1], f);
  S.place('osei', 4.9, Z + 2.15, -90);
  S.place('baxter', DOORS[0] + 0.05, DOORS[1], -90);
  S.face(KIDS, 'happy', { t: 0, blend: 0 }).face(['mom', 'dad'], 'happy', { t: 0, blend: 0 }).face('osei', 'neutral', { t: 0, blend: 0 });
  S.look(['blessing', 'grace'], 'osei', { t: 0.4 }).look(['mom', 'dad', 'eternity'], 'osei', { t: 0.6 });
  S.key('flick', 0.3, { t: 0 }).key('fill', 0.62, { t: 0 }).key('clear', 0.85, { t: 0 });

  // props
  const board = clipboard(), blue = rosette(), gold = rosette({ r: 0.1, color: '#E8B020', rim: '#fff1b0', text: ['★ ★ ★', 'PARTICIPANT'], ink: '#7a4a00', tails: 2.0 }), bag = toolBag();
  set.root.add(board, blue, gold, bag);
  S.prop('board', board).prop('blue', blue).prop('gold', gold).prop('pan', set.pan).prop('bag', bag);
  S.hold('board', 'osei', 'L', { t: 0, off: [0.02, -0.03, 0.06], rot: [-60, 0, 0] });
  S.put('blue', [0, -5, 0], [0, 0, 0], { t: 0 }).put('gold', [0, -5, 0], [0, 0, 0], { t: 0 });
  S.put('pan', PAN1, [0, PYAW, 0], { t: 0 });
  S.hold('bag', 'baxter', 'L', { t: 0, off: [0, -0.32, 0.02], rot: [0, 90, 0] });

  // the room
  S.sfx('gym_walla', { t: 0, gain: 0.26, dur: 140 }).sfx('rain_loop', { t: 0, gain: 0.06, dur: 140 });

  // ---------------------------------------------------------------- 1. Ms. Osei reaches Section C
  S.music('cue:home', { t: 0, gain: 0.2, fadeIn: 0.5, fadeOut: 3.0, dur: 19.6 });
  S.cam({ pos: [1.9, 1.6, Z + 5.3], look: [1.15, 1.05, Z + 0.7], fov: 44, to: { pos: [1.85, 1.52, Z + 4.7] } }, { t: 0 });
  S.move('osei', O1[0], O1[1], { t: 0.2, dur: 2.6, yaw: 180 });
  S.sfx('footsteps_wood', { t: 0.2, dur: 2.6, gain: 0.25 });
  S.pose('blessing', { ...POSES.stand, chest: [-6, 0, 0] }, { t: 1.4, blend: 0.4 });   // standing up straight
  S.gest('grace', 'bounce', { t: 1.6, dur: 1.4, amt: 0.6 }).gest('truth', 'wag', { t: 1.8, dur: 2.0 });
  // she looks up at the stain, down at the pan, and at the one soggy corner
  const OCAM = { pos: [O1[0] + 0.28, 1.3, Z + 1.0], look: [O1[0], 1.55, O1[1]], fov: 36 };
  S.cam(OCAM, { t: 3.0 });
  S.look('osei', [CORNER.x, GYM.h, CORNER.z - 0.3], { t: 3.1 }).face('osei', 'surprised', { t: 3.3 });
  S.look('osei', [PAN1[0], PAN1[1], PAN1[2]], { t: 4.3 });
  S.cam({ pos: [PAN1[0] - 0.5, PAN1[1] + 0.36, PAN1[2] + 0.6], look: [PAN1[0], PAN1[1] - 0.04, PAN1[2]], fov: 34 }, { t: 4.4 });
  drip(4.9, PAN1[0], PAN1[2], PAN1[1] + 0.03, { gain: 0.35, rate: 0.8 });
  S.look('osei', [CORNER.x, CORNER.y - 0.15, CORNER.z], { t: 5.5 });
  S.cam({ pos: [CORNER.x - 0.66, CORNER.y - 0.08, CORNER.z + 0.66], look: [CORNER.x - 0.12, CORNER.y - 0.14, CORNER.z], fov: 34 }, { t: 5.7 });
  S.key('curl', 0.92, { t: 0 });
  // "A cloud poster... with its own rain. Very dedicated."
  const l103 = S.at(7.0).line(103, { who: 'osei', look: false, face: 'happy', energy: 0.8, cam: { ...OCAM, pos: [O1[0] + 0.26, 1.32, Z + 1.1], fov: 33 } });
  S.look('osei', 'blessing', { t: at(l103, 103, /Very/i) - 0.3 });
  S.gest('osei', 'tilt', { t: at(l103, 103, /Very/i), dur: 0.9 });

  // ---------------------------------------------------------------- 2. Blessing tells her everything
  const l104 = S.at(l103.t1 + 0.3).line(104, { look: false, face: 'joy', energy: 1.35,
    cam: { pos: [B0[0] + 0.12, 1.02, Z + 2.0], look: [B0[0], 1.15, B0[1]], fov: 33 } });
  S.look('blessing', 'osei', { t: l104.t0 - 0.3 });
  S.pose('blessing', 'present', { t: at(l104, 104, /puffy/i) - 0.1, blend: 0.35 });
  S.gfx('fact', { t: at(l104, 104, /five/i) - 0.1, dur: 3.1, title: 'ONE PUFFY CUMULUS CLOUD', value: 500, count: 1.0, unit: 'TONNES', sub: 'of water: as heavy as 100 elephants!' });
  S.sfx('xylo_run_up', { t: at(l104, 104, /five/i), gain: 0.18 });
  // "the drops are so tiny": finger and thumb, almost touching
  S.pose('blessing', { ...POSES.stand, armR: W('chest', [0.1, 0.22, 0.3], [0.5, -1, 0.2], [0, -80, 20]) }, { t: at(l104, 104, /drops/i) - 0.1, blend: 0.3 });
  // her face: listening, impressed
  S.cam({ pos: [B0[0] + 0.32, 1.3, B0[1] + 0.45], look: [O1[0] - 0.02, 1.5, O1[1]], fov: 32 }, { t: at(l104, 104, /rising/i) - 0.2 });
  S.face('osei', 'surprised', { t: at(l104, 104, /rising/i) }).gest('osei', 'nod', { t: at(l104, 104, /holds/i, 15), dur: 0.8 });
  S.pose('blessing', { ...POSES.stand, armR: W('chest', [0.18, 0.62, 0.22], [0.5, -1, 0.2], [0, -80, 0]) }, { t: at(l104, 104, /rising/i), blend: 0.35 });
  // "Job wrote...": he points at the verse across the top of his own poster
  S.cam({ pos: [0.9, 1.22, Z + 2.15], look: [1.62, 1.32, Z + 0.35], fov: 40 }, { t: at(l104, 104, /Job/i) - 0.2 });
  S.turn('blessing', [B0[0] + 0.2, Z - 1], { t: at(l104, 104, /Job/i) - 0.1, dur: 0.4 });
  S.pose('blessing', 'point', { t: at(l104, 104, /Job/i), blend: 0.35 });
  S.look('blessing', [1.55, 1.75, Z - 0.2], { t: at(l104, 104, /Job/i) });
  S.gfx('verse', { t: l104.t0 + word(104, 25) - 0.35, dur: word(104, 32) - word(104, 25) + 2.0, text: 'The cloud is not rent under them.', ref: 'Job 26:8', words: vw(104, 25, 32, 0.35) });
  S.turn('blessing', [O1[0], O1[1]], { t: at(l104, 104, /thousands/i) - 0.2, dur: 0.4 });
  S.look('blessing', 'osei', { t: at(l104, 104, /thousands/i) - 0.2 });
  S.pose('blessing', 'present', { t: at(l104, 104, /thousands/i), blend: 0.35 });
  // "...and that's exactly right!": a two-shot in profile
  const TWO = { pos: [3.05, 1.32, (B0[1] + O1[1]) / 2 - 0.05], look: [1.5, 1.28, (B0[1] + O1[1]) / 2], fov: 40 };
  S.cam(TWO, { t: at(l104, 104, /and/i, 33) - 0.15 });
  S.gest('blessing', 'bounce', { t: at(l104, 104, /exactly/i), dur: 0.9, amt: 0.7 });
  S.pose('blessing', 'stand', { t: l104.t1 + 0.1, blend: 0.5 });
  // "That's exactly right." (smiling, writing)
  const l105 = S.at(l104.t1 + 0.35).line(105, { who: 'osei', look: false, face: 'happy', energy: 0.7 });
  S.pose('osei', 'holdBook', { t: l105.t0 + 0.2, blend: 0.4 });
  S.gest('osei', 'tinker', { t: l105.t1 + 0.05, dur: 1.0, amt: 0.5 }).sfx('pat_paper', { t: l105.t1 + 0.1, gain: 0.15, rate: 1.8 });
  S.face('blessing', 'joy', { t: l105.t1 });

  // ---------------------------------------------------------------- 3. Eternity's table: the lamp, wet and half lit
  const tO2 = l105.t1 + 1.1;
  S.pose('osei', 'stand', { t: tO2 - 0.2, blend: 0.4 });
  S.move('osei', O2[0], O2[1], { t: tO2, dur: 2.5, yaw: 180 });
  S.sfx('footsteps_wood', { t: tO2, dur: 2.5, gain: 0.22 });
  S.look(['blessing', 'grace'], 'osei', { t: tO2 + 0.3 });
  S.cam({ pos: [0.5, 1.45, Z + 4.1], look: [0.6, 1.1, Z + 1.2], fov: 44, to: { look: [-0.6, 1.1, Z + 1.2] } }, { t: tO2 - 0.1 });
  const tA = tO2 + 2.5;
  S.look('eternity', 'osei', { t: tO2 + 1.0 }).face('eternity', 'calm', { t: tO2 + 1.5 });
  S.cam({ pos: [0.2, 1.42, Z + 2.95], look: [-1.0, 1.22, Z + 0.6], fov: 40 }, { t: tA - 0.1 });
  S.look('osei', [LAMP.x, LAMP.y + 0.12, LAMP.z], { t: tA + 0.2 });
  S.key('flick', 0.65, { t: tA + 0.75, dur: 0.1 }).key('flick', 0.3, { t: tA + 1.3, dur: 0.5 });
  drip(tA + 0.7, LAMP.x + 0.01, LAMP.z + 0.03, DOME.y + 0.08, { sfx: 'plink_glass', gain: 0.35, size: 2.0 });
  S.cam({ pos: [LAMP.x + 0.5, LAMP.y + 0.32, LAMP.z + 0.6], look: [LAMP.x, LAMP.y + 0.14, LAMP.z], fov: 32 }, { t: tA + 1.0 });
  S.key('flick', 0.6, { t: tA + 2.0, dur: 0.1 }).key('flick', 0.32, { t: tA + 2.5, dur: 0.5 });
  S.sfx('electric_hum', { t: tA + 1.0, dur: 2.0, gain: 0.12 });
  S.cam({ pos: [0.2, 1.42, Z + 2.95], look: [-1.0, 1.22, Z + 0.6], fov: 40 }, { t: tA + 2.6 });
  S.gest('osei', 'tilt', { t: tA + 2.7, dur: 1.0 });
  S.pose('osei', 'holdBook', { t: tA + 3.3, blend: 0.4 }).gest('osei', 'tinker', { t: tA + 3.6, dur: 0.6, amt: 0.4 });
  S.sfx('pat_paper', { t: tA + 3.7, gain: 0.12, rate: 2.0 });
  S.face('osei', 'neutral', { t: tA + 3.0 });
  // and on to the potato clock
  const tOff = tA + 4.6;
  S.pose('osei', 'stand', { t: tOff - 0.2, blend: 0.4 });
  S.move('osei', -3.4, Z + 1.95, { t: tOff, dur: 2.4, yaw: 180 });
  S.sfx('footsteps_wood', { t: tOff, dur: 2.4, gain: 0.18 });
  // Eternity watches her go. He doesn't mind. He really doesn't.
  S.cam({ pos: [E0[0] + 0.05, 1.44, Z + 1.9], look: [E0[0], 1.46, E0[1]], fov: 30, to: { pos: [E0[0] + 0.04, 1.44, Z + 1.75] } }, { t: tOff + 0.6 });
  S.look('blessing', 'eternity', { t: tOff + 1.5 });
  S.look('eternity', 'blessing', { t: tOff + 2.6 });
  S.face('eternity', 'happy', { t: tOff + 3.2, blend: 0.6 }).gest('eternity', 'nod', { t: tOff + 3.5, dur: 0.6, amt: 0.5 });

  // ---------------------------------------------------------------- 4. A LITTLE LATER: ribbons
  const tL = tOff + 5.0;
  S.gfx('wash', { t: tL - 0.25, dur: 0.6, in: 0.25, out: 0.35, color: '#ffffff', amt: 0.85 });
  S.sfx('whoosh', { t: tL - 0.25, gain: 0.35 });
  S.gfx('name', { t: tL + 0.1, dur: 2.2, text: 'A LITTLE LATER...', color: '#F2C230' });
  S.music('cue:fanfare', { t: tL, gain: 0.26, fadeIn: 0.05, fadeOut: 2.0, dur: 7.5 });
  const OR = [1.05, Z + 2.4], BQ = [1.12, Z + 1.68], GR = [0.42, Z + 1.85], TR = [0.12, Z + 1.95];
  const ER = [2.6, Z + 1.12], BR = [ER[0] - 0.74, ER[1] + 0.12];
  const MOMR = [-0.25, Z + 3.3], DADR = [3.75, Z + 2.7];
  const re = (n, p, f) => S.place(n, p[0], p[1], yawTo(p, f), { t: tL - 0.02 });
  re('osei', OR, BQ); re('blessing', BQ, OR); re('grace', GR, OR); re('truth', TR, OR); re('eternity', ER, BQ); re('mom', MOMR, BQ); re('dad', DADR, ER);
  S.pose(['osei', 'blessing', 'grace', 'eternity'], 'stand', { t: tL - 0.02, blend: 0 });
  S.look(['blessing', 'grace', 'truth'], 'osei', { t: tL - 0.02 }).look(['eternity', 'mom', 'dad'], 'blessing', { t: tL - 0.02 }).look('osei', 'blessing', { t: tL - 0.02 });
  S.face(KIDS, 'happy', { t: tL - 0.02, blend: 0 }).face('osei', 'happy', { t: tL - 0.02, blend: 0 });
  S.hold('blue', 'osei', 'R', { t: tL - 0.02, off: [0, -0.06, 0.05], rot: [0, 0, 0] });
  S.hold('gold', 'osei', 'L', { t: tL - 0.02, off: [0.02, -0.12, 0.1], rot: [-10, 0, 0] });
  S.cam({ pos: [2.75, 1.4, Z + 3.6], look: [1.1, 1.05, Z + 1.8], fov: 40 }, { t: tL - 0.25 });
  // the blue ribbon
  S.pose('osei', { ...POSES.stand, chest: [12, 0, 0], armR: W('world', [BQ[0] + 0.12, 0.88, BQ[1] + 0.36], [0.5, -1, 0.2], [0, -80, 0]) }, { t: tL + 0.4, blend: 0.4 });
  S.pose('blessing', { ...POSES.stand, armR: W('world', [BQ[0] + 0.1, 0.86, BQ[1] + 0.3], [0.5, -1, 0.2], [0, -80, 0]) }, { t: tL + 0.75, blend: 0.35 }).face('blessing', 'gasp', { t: tL + 0.6 });
  S.hold('blue', 'blessing', 'R', { t: tL + 1.15, off: [0, -0.06, 0.05], rot: [0, 0, 0] });
  S.pose('osei', 'stand', { t: tL + 1.3, blend: 0.4 });
  S.sfx('crowd_cheer_small', { t: tL + 1.1, gain: 0.3 }).sfx('magic_sparkle_down', { t: tL + 1.15, gain: 0.25 });
  S.face('blessing', 'joy', { t: tL + 1.3 });
  // straight to Eternity
  S.move('blessing', BR[0], BR[1], { t: tL + 1.7, dur: 0.75, mode: 'run', yaw: yawTo(BR, ER) });
  S.look('blessing', 'eternity', { t: tL + 1.6 }).look('eternity', 'blessing', { t: tL + 1.7 });
  S.cam({ pos: [2.25, 1.32, Z + 2.55], look: [2.2, 1.18, (ER[1] + BR[1]) / 2], fov: 40 }, { t: tL + 1.75 });
  const l106 = S.at(tL + 2.75).line(106, { look: false, face: 'joy', energy: 1.0,
    cam: { ots: ['eternity', 'blessing'], back: 0.5, wide: 0.3, height: 0.0, fov: 32 } });
  S.pose('blessing', 'reachOut', { t: l106.t0 - 0.2, blend: 0.3 });
  S.face('eternity', 'surprised', { t: l106.t0 + 0.2 });
  // "It's all yours. It's a good poster." (pinning it back on his cardigan)
  const bf = new THREE.Vector3(ER[0] - BR[0], 0, ER[1] - BR[1]).normalize(), bs = new THREE.Vector3(-bf.z, 0, bf.x);
  const PIN = [BR[0] + bf.x * 0.17 + bs.x * 0.07, 0.98, BR[1] + bf.z * 0.17 + bs.z * 0.07];
  const l107 = S.at(l106.t1 + 0.45).line(107, { look: false, face: 'happy', energy: 0.7,
    cam: { pos: [(ER[0] + BR[0]) / 2 - 0.1, 1.28, BR[1] + 1.25], look: [(ER[0] + BR[0]) / 2 - 0.05, 1.2, (ER[1] + BR[1]) / 2], fov: 34 } });
  S.move('eternity', ER[0] - 0.16, ER[1] + 0.02, { t: l107.t0 - 0.35, dur: 0.4 });
  S.pose('eternity', { ...POSES.stand, chest: [10, 0, 0], armR: W('world', [PIN[0] + bs.x * 0.04, PIN[1] + 0.02, PIN[2] + bs.z * 0.04], [0.5, -1, 0.2], [0, -80, 0]), armL: W('world', [PIN[0] - bs.x * 0.05, PIN[1] - 0.01, PIN[2] - bs.z * 0.05], [0.5, -1, 0.2], [0, -80, 0]) }, { t: l107.t0 - 0.1, blend: 0.4 });
  S.pose('blessing', 'stand', { t: l107.t0, blend: 0.4 });
  S.hold('blue', 'blessing', 'chest', { t: l107.t0 + 0.45, off: [0.07, 0.07, 0.15], rot: [0, 0, 0] });
  S.pose('eternity', 'stand', { t: at(l107, 107, /good/i) - 0.3, blend: 0.4 });
  S.look('eternity', [CORNER.x, CORNER.y - 0.1, CORNER.z], { t: at(l107, 107, /good/i) - 0.2 }).look('eternity', 'blessing', { t: l107.t1 + 0.2 });
  S.face('blessing', 'joy', { t: l107.t1 }).gest('blessing', 'bounce', { t: l107.t1 + 0.1, dur: 0.9, amt: 0.5 });

  // ---------------------------------------------------------------- 5. Grace's rosette (nearly as big as Truth)
  const tG = l107.t1 + 0.8;
  S.turn('osei', [GR[0], GR[1]], { t: tG - 0.4, dur: 0.4 }).look('osei', 'grace', { t: tG - 0.4 });
  S.cam({ pos: [0.2, 1.05, Z + 3.75], look: [0.55, 1.0, Z + 1.95], fov: 40 }, { t: tG - 0.1 });
  S.hold('gold', 'osei', 'R', { t: tG, off: [0, -0.1, 0.12], rot: [0, 0, 0] });
  S.pose('osei', { ...POSES.stand, chest: [14, 0, 0], armR: W('world', [GR[0] + 0.18, 0.85, GR[1] + 0.32], [0.5, -1, 0.2], [0, -80, 0]) }, { t: tG + 0.05, blend: 0.4 });
  S.pose('grace', 'carry', { t: tG + 0.6, blend: 0.3 });
  S.hold('gold', 'grace', 'chest', { t: tG + 0.95, off: [0, 0.0, 0.22], rot: [0, 0, 0] });
  S.pose('osei', 'stand', { t: tG + 1.1, blend: 0.4 });
  S.face('grace', 'gasp', { t: tG + 0.7 }).face('grace', 'joy', { t: tG + 1.3 });
  S.gest('grace', 'spinHop', { t: tG + 1.5, dur: 1.0 }).sfx('boing', { t: tG + 1.6, gain: 0.18, rate: 1.3 });
  S.sfx('crowd_cheer_small', { t: tG + 1.4, gain: 0.25 }).sfx('xylo_run_up', { t: tG + 1.0, gain: 0.2 });
  // ...and Truth wears it
  const tT = tG + 3.0;
  S.turn('grace', [TR[0], TR[1]], { t: tT - 0.4, dur: 0.4 }).look('grace', 'truth', { t: tT - 0.4 });
  S.pose('grace', 'crouch', { t: tT - 0.1, blend: 0.35 });
  S.hold('gold', 'truth', 'chest', { t: tT + 0.4, off: [0, -0.02, 0.17], rot: [0, 0, 0] });
  S.pose('grace', 'stand', { t: tT + 0.9, blend: 0.4 });
  S.pose('truth', 'sit', { t: tT + 0.6, blend: 0.3 }).gest('truth', 'wag', { t: tT + 0.7, dur: 2.2 });
  S.look('truth', [TR[0] + 0.6, 0.6, TR[1] + 1.4], { t: tT + 0.7 });
  S.cam({ pos: [TR[0] + 0.45, 0.45, TR[1] + 1.15], look: [TR[0], 0.3, TR[1]], fov: 40, to: { pos: [TR[0] + 0.42, 0.44, TR[1] + 1.02] } }, { t: tT + 0.5 });
  S.sfx('dog_bark2', { t: tT + 1.2, gain: 0.3 }).sfx('harp_gliss_up', { t: tT + 0.6, gain: 0.18 });
  S.move('osei', 5.8, Z + 5.2, { t: tT + 1.0, dur: 3.5, yaw: 60 });

  // ---------------------------------------------------------------- 6. Mom kneels: 1 John 4:18
  const tM = tT + 3.2;
  const MK = [BR[0], BR[1] + 0.55], E3 = [ER[0] + 0.32, ER[1] - 0.18], D3 = [E3[0] + 0.58, E3[1] + 0.28];
  const GG3 = [BR[0] - 0.62, BR[1] + 0.68], TG3 = [BR[0] - 0.95, BR[1] + 0.78];
  S.move('mom', MK[0], MK[1], { t: tM - 1.6, dur: 1.5, yaw: 180 });
  S.move('eternity', E3[0], E3[1], { t: tM - 1.4, dur: 0.6, yaw: yawTo(E3, BR) });
  S.move('dad', D3[0], D3[1], { t: tM - 1.5, dur: 1.4, yaw: yawTo(D3, BR) });
  S.move('grace', GG3[0], GG3[1], { t: tM - 1.2, dur: 0.9, yaw: yawTo(GG3, BR) });
  S.move('truth', TG3[0], TG3[1], { t: tM - 1.0, dur: 0.8, yaw: yawTo(TG3, BR) });
  S.look(['grace', 'truth', 'eternity', 'dad'], 'blessing', { t: tM - 0.8 });
  S.turn('blessing', [MK[0], MK[1]], { t: tM - 0.5, dur: 0.4 }).look('blessing', 'mom', { t: tM - 0.5 });
  S.look('mom', 'blessing', { t: tM - 1.0 });
  S.pose('mom', 'kneel', { t: tM - 0.1, blend: 0.4 });
  S.cam({ pos: [MK[0] - 0.9, 1.15, MK[1] + 1.05], look: [BR[0], 1.0, (BR[1] + MK[1]) / 2], fov: 40 }, { t: tM - 1.7 });
  // she straightens the ribbon
  const RIB = [BR[0] + 0.07, 0.98, BR[1] + 0.17];
  S.pose('mom', { ...POSES.kneel, armR: W('world', [RIB[0] - 0.03, RIB[1] + 0.03, RIB[2] + 0.04], [0.5, -1, 0.2], [0, -80, 0]), armL: W('world', [RIB[0] + 0.05, RIB[1] - 0.04, RIB[2] + 0.04], [0.5, -1, 0.2], [0, -80, 0]) }, { t: tM + 0.45, blend: 0.35 });
  S.pose('mom', 'kneel', { t: tM + 1.4, blend: 0.4 });
  S.music('cue:light', { t: tM + 0.6, gain: 0.13, fadeIn: 2.5, fadeOut: 3.0, offset: 5.0, dur: 30 });
  const MOMCAM = { ots: ['blessing', 'mom'], back: 0.45, wide: 0.28, height: 0.0, fov: 32 };
  const BLCAM = { ots: ['mom', 'blessing'], back: 0.5, wide: 0.3, height: 0.12, fov: 32 };
  const l108 = S.at(tM + 1.2).line(108, { look: false, face: 'happy', energy: 0.6, cam: MOMCAM });
  const l109 = S.at(l108.t1 + 0.35).line(109, { look: false, face: 'happy', energy: 0.75, cam: BLCAM });
  S.gest('blessing', 'lookUp', { t: at(l109, 109, /looked/i) - 0.1, dur: 1.0 });
  const l110 = S.at(l109.t1 + 0.5).line(110, { look: false, face: 'calm', energy: 0.6, cam: { ...MOMCAM, fov: 29 } });
  S.gfx('verse', { t: l110.t0 - 0.3, dur: L[110].dur + 1.2, text: 'There is no fear in love; but perfect love casteth out fear.', ref: '1 John 4:18', words: vw(110, 0, L[110].words.length, 0.3) });
  // "(tapping his nose) You were loved the whole time. The fear just forgot to tell you."
  const NOSE = [MK[0] + (BR[0] - MK[0]) * 0.0, 1.1, BR[1] + 0.14];
  const l111 = S.at(l110.t1 + 0.4).line(111, { look: false, face: 'happy', energy: 0.65,
    cam: { pos: [BR[0] - 1.15, 1.12, (BR[1] + MK[1]) / 2 + 0.05], look: [BR[0], 1.06, (BR[1] + MK[1]) / 2], fov: 36 } });
  S.pose('mom', { ...POSES.kneel, armR: W('world', NOSE, [0.5, -1, 0.2], [0, -80, 0]) }, { t: l111.t0 - 0.3, blend: 0.22 });
  S.pose('mom', 'kneel', { t: l111.t0 + 0.35, blend: 0.35 });
  S.sfx('plink', { t: l111.t0 - 0.08, gain: 0.2, rate: 1.7 });
  S.gest('blessing', 'flinch', { t: l111.t0 - 0.08, dur: 0.4, amt: 0.4 }).face('blessing', 'joy', { t: l111.t0 });
  S.cam(MOMCAM, { t: at(l111, 111, /The/i, 4) - 0.15 });
  S.face('blessing', 'happy', { t: l111.t1 + 0.2 });

  // ---------------------------------------------------------------- 7. Dad beside Eternity: Philippians 2:4
  const tD = l111.t1 + 0.7;
  S.pose('dad', 'relaxed', { t: tD - 0.5, blend: 0.4 });
  const DCAM2 = { pos: [(E3[0] + D3[0]) / 2 - 0.15, 1.52, E3[1] + 1.55], look: [(E3[0] + D3[0]) / 2, 1.5, (E3[1] + D3[1]) / 2], fov: 36 };
  const l112 = S.at(tD).line(112, { look: false, face: 'happy', energy: 0.5, cam: DCAM2 });
  S.look('dad', 'eternity', { t: l112.t0 + 0.2 }).look('eternity', 'dad', { t: l112.t1 - 0.2 });
  S.turn('eternity', [D3[0], D3[1]], { t: l112.t1 - 0.2, dur: 0.5 });
  const l113 = S.at(l112.t1 + 0.35).line(113, { look: false, face: 'sheepish', energy: 0.5, cam: { ots: ['dad', 'eternity'], back: 0.5, wide: 0.3, height: 0.0, fov: 32 } });
  S.gest('eternity', 'shrugG', { t: l113.t0, dur: 0.8, amt: 0.6 });
  const DADCAM = { ots: ['eternity', 'dad'], back: 0.5, wide: 0.3, height: 0.02, fov: 32 };
  const l114 = S.at(l113.t1 + 0.35).line(114, { look: false, face: 'happy', energy: 0.6, cam: DADCAM });
  const l115 = S.at(l114.t1 + 0.45).line(115, { look: false, face: 'calm', energy: 0.55, cam: { ...DADCAM, fov: 28, push: 0.12 } });
  S.gfx('verse', { t: l115.t0 - 0.3, dur: L[115].dur + 1.2, text: 'Look not every man on his own things, but every man also on the things of others.', ref: 'Philippians 2:4', words: vw(115, 0, L[115].words.length, 0.3) });
  // he smiles, embarrassed; Dad squeezes his shoulder
  const ef = new THREE.Vector3(D3[0] - E3[0], 0, D3[1] - E3[1]).normalize(), es = new THREE.Vector3(-ef.z, 0, ef.x);
  const SH = [E3[0] + ef.x * 0.04 + es.x * 0.17, 1.36, E3[1] + ef.z * 0.04 + es.z * 0.17];
  S.cam(DCAM2, { t: l115.t1 + 0.4 });
  S.face('eternity', 'embarrassed', { t: l115.t1 + 0.3 });
  S.pose('dad', { ...POSES.stand, armR: W('world', SH, [0.5, -1, 0.2], [0, -80, 0]) }, { t: l115.t1 + 0.6, blend: 0.4 });
  S.gest('dad', 'nod', { t: l115.t1 + 1.0, dur: 0.6, amt: 0.5 });
  S.pose('dad', 'relaxed', { t: l115.t1 + 2.0, blend: 0.5 });
  S.face('eternity', 'happy', { t: l115.t1 + 1.6 });

  // ---------------------------------------------------------------- 8. "I'd like my roasting pan back."
  const tP = l115.t1 + 2.3;
  S.pose('mom', 'stand', { t: tP - 0.9, blend: 0.5 });
  S.turn('mom', [E3[0], E3[1]], { t: tP - 0.4, dur: 0.5 }).look('mom', 'eternity', { t: tP - 0.4 });
  const MOMOTS = { ots: ['eternity', 'mom'], back: 0.42, wide: 0.3, height: 0.0, fov: 32 };
  const l116 = S.at(tP).line(116, { look: false, face: 'mischief', energy: 0.8, cam: MOMOTS });
  S.look('eternity', 'mom', { t: l116.t0 + 0.2 });
  // he lifts it down off the poster: it sloshes; it is completely full
  const tLift = l116.t1 + 0.2;
  S.move('eternity', EB[0], EB[1], { t: tLift, dur: 0.55, yaw: 180 });
  S.look('eternity', [PAN1[0], PAN1[1], PAN1[2]], { t: tLift });
  S.cam({ pos: [3.35, 1.32, Z + 2.3], look: [2.2, 1.35, Z + 0.45], fov: 44 }, { t: tLift - 0.1 });
  const hand = (s) => [PAN1[0] + s * 0.24 * along.x, PAN1[1] + 0.1, PAN1[2] + s * 0.24 * along.z + 0.04];
  S.pose('eternity', { ...POSES.stand, armR: W('world', hand(1), [0.5, -1, 0.2], [0, -80, 0]), armL: W('world', hand(-1), [0.5, -1, 0.2], [0, -80, 0]) }, { t: tLift + 0.5, blend: 0.4 });
  S.key('fill', 1.0, { t: tLift + 0.3, dur: 0.4 });
  S.put('pan', PAN1, [0, PYAW, 0], { t: tLift + 1.0 });
  S.put('pan', [EB[0], 0.98, EB[1] - 0.34], [0, 180, 0], { t: tLift + 1.01, dur: 0.6 });
  S.pose('eternity', 'carry', { t: tLift + 1.0, blend: 0.5 });
  S.hold('pan', 'eternity', 'chest', { t: tLift + 1.62, off: [0, -0.2, 0.32], rot: [0, 0, 0] });
  S.sfx('ocean_calm', { t: tLift + 1.05, dur: 0.9, gain: 0.32, rate: 1.5 }).sfx('plink', { t: tLift + 1.3, gain: 0.25, rate: 0.7 });
  S.turn('eternity', [MK[0], MK[1] + 1], { t: tLift + 1.8, dur: 0.6 });
  S.look('eternity', [EB[0], 0.9, EB[1] + 0.3], { t: tLift + 1.9 });   // down at the brimming pan
  S.sfx('ocean_calm', { t: tLift + 1.9, dur: 0.6, gain: 0.22, rate: 1.7 });
  // "...It's had a busy morning."
  const l117 = S.at(tLift + 2.8).line(117, { look: false, face: 'sheepish', energy: 0.45,
    cam: { pos: [EB[0] - 0.12, 1.3, EB[1] + 1.4], look: [EB[0], 1.16, EB[1]], fov: 36 } });
  S.look('eternity', 'mom', { t: l117.t0 + 0.3 });
  // "Then it's had a very useful day." (laughing)
  const l118 = S.at(l117.t1 + 0.35).line(118, { look: false, face: 'joy', energy: 1.0, cam: MOMOTS });
  S.gest('mom', 'bounce', { t: l118.t0 + 0.2, dur: 0.8, amt: 0.4 });
  S.face(['blessing', 'grace'], 'joy', { t: l118.t0 });

  // ---------------------------------------------------------------- 9. "Someone else has had a long, wet morning."
  const DOOR3 = [DOORS[0], 1.35, DOORS[1]];
  const l119 = S.at(l118.t1 + 0.5).line(119, { look: false, face: 'calm', energy: 0.6,
    cam: { pos: [D3[0] - 0.45, 1.6, D3[1] + 1.0], look: [D3[0], 1.62, D3[1]], fov: 32 } });
  S.look('dad', DOOR3, { t: at(l119, 119, /Someone/i) - 0.3 });
  S.gest('dad', 'nod', { t: at(l119, 119, /Someone/i), dur: 0.6 });
  S.look(['mom', 'eternity', 'blessing', 'grace'], DOOR3, { t: l119.t1 - 0.2 });
  // across the gym: Mr. Baxter by the doors, struggling into his raincoat, tool bag at his feet
  const tX = l119.t1 + 0.4;
  S.cam({ pos: [3.4, 1.55, Z + 2.2], look: [DOORS[0], 1.15, DOORS[1]], fov: 24, to: { fov: 20 } }, { t: tX });
  S.pose('baxter', { ...POSES.stand, armR: W('chest', [-0.1, 0.25, -0.2], [0.5, -1, -0.4], [0, -60, 0]), armL: W('chest', [0.05, -0.3, 0.05], [0.5, -1, 0.2], [0, -80, 0]) }, { t: 0, blend: 0 });
  S.pose('baxter', 'stand', { t: tX + 1.0, blend: 0.6 });
  S.gest('baxter', 'shrugG', { t: tX + 1.4, dur: 0.8 });
  S.sfx('rustle', { t: tX + 0.3, gain: 0.3 });
  S.at(tX + 3.2).end();

  // the leaks keep going (the pan, the lamp), slower now
  for (let tt = 9.0; tt < tLift - 0.5; tt += 3.4) drip(tt, PAN1[0], PAN1[2], PAN1[1] + 0.03, { gain: 0.16, rate: 0.85 });
  for (let tt = 11.0; tt < tX; tt += 3.9) if (tt < tA || tt > tA + 3) drip(tt, LAMP.x + 0.01, LAMP.z + 0.03, DOME.y + 0.07, { sfx: 'plink_glass', gain: 0.14 });

  // ---------------------------------------------------------------- every frame
  const raincoat = '#F2C230';
  if (chars.baxter && chars.baxter.meshes.shirt) { const m = chars.baxter.meshes.shirt; m.material = m.material.clone(); m.material.color.set(raincoat); }
  S.after((t, Sc) => {
    // the re-dressed Ms. Osei and Mr. Baxter in the background crowd step out while the real ones are here
    if (set.crowd) for (const i of [1, 3]) if (set.crowd[i]) set.crowd[i].root.visible = false;
    set.clear(Sc.val('clear', t, 0.85), t);
    set.lamp.userData.set({ glow: 0.6, rainbow: 0, sweep: 0, spark: -1, smoke: -1, flicker: Sc.val('flick', t, 0.3), t });
    set.posters.blessing.userData.curl(Sc.val('curl', t, 0.92));
    set.pan.userData.fill(Sc.val('fill', t, 0.62));
  });
}
