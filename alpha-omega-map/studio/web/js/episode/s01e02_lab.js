// S01E02 The Lab, weather day: Eternity's cloud tank (a sea, a heat-lamp sun, a tray of ice on the lid) makes vapor,
// then a cloud, then rain. Blessing quotes Ecclesiastes 1:7 despite himself. One puffy cloud weighs about a hundred
// elephants, which deeply offends Eb. Blessing's poster verse (Job 26:8) writes itself on the chalkboard. Eb can't
// find the glasses on his own head, then gives the memory verse, Psalm 19:1. Then the Selah Stop quiz with Echo.
import * as THREE from 'three';
import { smooth, lerp } from '../kit.js';
import { POSES } from '../acting.js';
import { TANK, BOARD } from '../sets/lab2.js';

export const set = 'lab2';
export const episode = 's01e02';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah', 'eb', 'echo'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const KIDS = ['eternity', 'blessing', 'grace'];
  const ALL = ['eternity', 'blessing', 'grace', 'selah', 'truth'];
  // tank-local (x along the bench, z out of the tank's front) to world
  const c = Math.cos(TANK.ry), s = Math.sin(TANK.ry);
  const TL = (lx, lz) => [TANK.pos[0] + lx * c + lz * s, TANK.pos[2] - lx * s + lz * c];
  const TY = TANK.pos[1];
  const TP = (lx, lz, y) => { const q = TL(lx, lz); return [q[0], y, q[1]]; };
  const tankYaw = Math.atan2(-s, -c) * 180 / Math.PI;   // facing into the tank's front
  const TC = TL(TANK.x0, 0), ICE = TL(TANK.x0 - 0.22, 0), WARM = TL(TANK.x0 + 0.25, 0);

  // ---------------------------------------------------------------- blocking: round the cloud tank
  const P = { grace: TL(-0.2, 0.5), eternity: TL(0.95, 0.5), blessing: TL(-0.95, 1.25), truth: TL(-0.5, 0.95), selah: TL(-0.6, 1.65) };
  const STOOL = 0.4;
  for (const [n, p] of Object.entries(P)) S.place(n, p[0], p[1], tankYaw, n === 'grace' ? { y: STOOL } : {});
  // a sturdy little two-step stool, so a six-year-old can see into the tank
  const stool = new THREE.Group(), stM = new THREE.MeshStandardMaterial({ color: '#3fa9e0', roughness: 0.5 }), trM = new THREE.MeshStandardMaterial({ color: '#f6c445', roughness: 0.6 });
  for (const [y, z, dd] of [[STOOL - 0.025, -0.04, 0.3], [STOOL * 0.5 - 0.02, 0.14, 0.14]]) {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, dd), stM); top.position.set(0, y, z); stool.add(top);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.006, dd - 0.04), trM); tread.position.set(0, y + 0.028, z); stool.add(tread);
  }
  for (const sx of [-1, 1]) { const side = new THREE.Mesh(new THREE.BoxGeometry(0.03, STOOL, 0.42), stM); side.position.set(sx * 0.2, STOOL / 2, 0.03); stool.add(side); }
  stool.position.set(P.grace[0], 0, P.grace[1]); stool.rotation.y = tankYaw * Math.PI / 180; stage.scene.add(stool);
  S.turn('eternity', [P.blessing[0] * 0.5 + P.grace[0] * 0.5, P.blessing[1] * 0.5 + P.grace[1] * 0.5 + 0.6], { t: 0, dur: 0.01 });
  S.place('eb', 30, 8, -90, { y: 40 });
  S.place('echo', 30, 0, -90, { y: 40 });
  S.pose(KIDS, 'stand', { t: 0, blend: 0 }).pose('truth', 'alert', { t: 0, blend: 0 }).pose('selah', 'stand', { t: 0, blend: 0 }).pose('eb', 'stand', { t: 0, blend: 0 });
  S.face(KIDS, 'happy', { t: 0, blend: 0 }).face('eternity', 'joy', { t: 0, blend: 0 });
  S.look(['grace', 'blessing', 'selah', 'truth'], [TC[0], TY + 0.3, TC[1]], { t: 0 });
  S.look('eternity', 'grace', { t: 0 });
  // Grace up on her toes, leaning in to the glass
  const nose = { ...POSES.stand, spine: [14, 0, 0], chest: [8, 0, 0], neck: [6, 0, 0], armL: W('world', TP(-0.36, 0.27, TY + 0.36), [0.4, -1, 0.3]), armR: W('world', TP(-0.04, 0.27, TY + 0.36), [-0.4, -1, 0.3]), rootYrel: 0.04 };

  S.key('lamp', 0, { t: 0 }).key('vapor', 0, { t: 0 }).key('cloud', 0, { t: 0 }).key('rain', 0, { t: 0 }).key('chalk', 0, { t: 0 }).key('show', 0, { t: 0 }).key('shake', 0, { t: 0 }).key('glasses', 1, { t: 0 });

  // ---------------------------------------------------------------- 0:00 Eternity in his element
  S.gfx('wash', { t: 0, dur: 1.0, in: 0.01, out: 0.9, color: '#eaf6ff' });
  S.sfx('electric_hum', { t: 0, dur: 210, gain: 0.04 }).sfx('magic_shimmer', { t: 0.2, gain: 0.3 });
  S.cam({ pos: [TC[0] - 0.9, 1.55, TC[1] + 3.1], look: [TC[0] + 0.15, 1.05, TC[1]], fov: 42, to: { pos: [TC[0] - 0.75, 1.5, TC[1] + 2.75] } }, { t: 0 });
  // he flips on the heat lamp
  const tOn = 1.6;
  S.pose('eternity', { ...POSES.stand, armR: W('world', TP(0.62, 0.15, TY + 0.98), [-0.3, -1, 0.4]) }, { t: tOn - 0.5, blend: 0.4 });
  S.look('eternity', [WARM[0] + 0.2, TY + 0.95, WARM[1]], { t: tOn - 0.6 });
  S.sfx('click_switch', { t: tOn, gain: 0.5 }).sfx('electric_hum', { t: tOn, gain: 0.14, dur: 3 });
  S.key('lamp', 1, { t: tOn, dur: 0.25 });
  S.pose('eternity', 'present', { t: tOn + 0.6, blend: 0.4 });

  // "Okay. This is the sea, and this is the sun..."
  const l61 = S.at(tOn + 0.9).line(61, { look: false, face: 'joy', energy: 1.2,
    cam: { pos: TP(1.35, 2.05, 1.32), look: [P.eternity[0] - 0.25, 1.15, P.eternity[1]], fov: 40 } });
  S.look('eternity', [TC[0], TY + 0.1, TC[1]], { t: at(l61, 61, /sea/i) - 0.2 }).look('eternity', [WARM[0] + 0.15, TY + 0.95, WARM[1]], { t: at(l61, 61, /sun/i) - 0.2 });
  S.pose('eternity', 'point', { t: at(l61, 61, /sea/i) - 0.3, blend: 0.3 });
  // the sea, the sun: close on the tank as the vapor starts to rise
  const tWarm = at(l61, 61, /warms/i) - 0.3;
  S.cam({ pos: TP(0.78, 1.2, TY + 0.72), look: TP(-0.15, 0, TY + 0.24), fov: 42, to: { pos: TP(0.7, 1.05, TY + 0.68) } }, { t: tWarm });
  S.key('vapor', 1, { t: tWarm + 0.6, dur: 2.5 });
  S.sfx('sizzle', { t: tWarm + 0.4, gain: 0.08, dur: 4 });
  const tEvap = at(l61, 61, /EVAPORATION/i);
  S.gfx('name', { t: tEvap - 0.1, dur: 2.4, text: 'EVAPORATION!', place: 'warm water rises as invisible vapor', color: '#e8812a' });
  S.sfx('xylo_run_up', { t: tEvap, gain: 0.28 });
  S.pose('eternity', 'cheer', { t: tEvap, blend: 0.25 }).pose('eternity', 'present', { t: tEvap + 0.9, blend: 0.4 });

  // "Up high it's colder... CONDENSATION."
  const l62 = S.at(l61.t1 + 0.3).line(62, { look: false, face: 'focused', energy: 1.1,
    cam: { pos: TP(-0.35, 0.95, TY + 0.66), look: [ICE[0], TY + 0.5, ICE[1]], fov: 36 } });
  S.look('eternity', [ICE[0], TY + 0.62, ICE[1]], { t: l62.t0 });
  S.key('cloud', 1, { t: l62.t0 + 1.2, dur: 4.5, ease: 'inOut' });
  S.sfx('magic_shimmer', { t: l62.t0 + 2.0, gain: 0.25 });
  const tCond = at(l62, 62, /CONDENSATION/i);
  S.gfx('name', { t: tCond - 0.1, dur: 2.4, text: 'CONDENSATION!', place: 'cold air turns vapor into droplets', color: '#5a6a8a' });
  S.sfx('chime', { t: tCond, gain: 0.3 });
  S.cam({ pos: TP(0.12, 0.3, 1.42), look: [P.eternity[0], 1.4, P.eternity[1]], fov: 40 }, { t: tCond - 0.3 });
  S.pose('eternity', 'cheer', { t: tCond, blend: 0.25 }).pose('eternity', 'present', { t: tCond + 0.9, blend: 0.4 });

  // Grace, nose to the glass: "There's a cloud in the box!" (seen from inside the tank's far side)
  S.pose('grace', nose, { t: l62.t1 - 0.6, blend: 0.5 });
  S.look('grace', [ICE[0], TY + 0.5, ICE[1]], { t: l62.t1 - 0.5 });
  const l63 = S.at(l62.t1 + 0.35).line(63, { look: false, face: 'joy', energy: 1.3,
    cam: { pos: TP(-0.22, -0.8, TY + 0.36), look: [P.grace[0], STOOL + 0.86, P.grace[1]], fov: 36 } });
  S.gest('grace', 'bounce', { t: l63.t0 + 0.2, dur: 0.5, amt: 0.4 });

  // "When the drops get big and heavy, they fall. PRECIPITATION."
  const l64 = S.at(l63.t1 + 0.3).line(64, { look: false, face: 'joy', energy: 1.15,
    cam: { pos: TP(-0.3, -0.78, TY + 0.32), look: TP(-0.4, 0.1, TY + 0.25), fov: 40 } });
  S.pose('grace', 'stand', { t: l64.t0 + 0.2, blend: 0.6 });
  const tFall = at(l64, 64, /fall/i) - 0.2;
  S.key('rain', 1, { t: tFall, dur: 0.6 });
  S.sfx('rain_loop', { t: tFall, gain: 0.12, dur: 9 });
  const tPrec = at(l64, 64, /PRECIPITATION/i);
  S.gfx('name', { t: tPrec - 0.1, dur: 2.4, text: 'PRECIPITATION!', place: 'big heavy drops fall as rain', color: '#2a7fc0' });
  S.sfx('xylo_run_down', { t: tPrec, gain: 0.28 });
  S.cam({ pos: [TC[0] - 0.6, 1.5, TC[1] + 2.6], look: [TC[0] + 0.2, 1.1, TC[1] + 0.2], fov: 44 }, { t: at(l64, 64, /collects/i) - 0.3 });
  S.look(['grace', 'selah', 'truth'], [ICE[0], TY + 0.2, ICE[1]], { t: tFall });

  // Blessing, quietly, despite himself: Ecclesiastes 1:7
  const q65 = wi(65, /^All$/i), e65 = wi(65, /Ecclesiastes/i);
  const l65 = S.at(l64.t1 + 0.7).line(65, { look: false, face: 'calm', energy: 0.55,
    cam: { frame: 'blessing', size: 'MCU', side: 18, height: 0.03 } });
  S.look('blessing', [TC[0], TY + 0.35, TC[1]], { t: l65.t0 - 0.3 });
  S.gfx('verse', { t: l65.t0 + word(65, q65) - 0.3, dur: word(65, e65) - word(65, q65) + 1.6, text: 'All the rivers run into the sea; yet the sea is not full; unto the place from whence the rivers come, thither they return again.', ref: 'Ecclesiastes 1:7', words: vw(65, q65, e65, 0.3) });
  S.music('cue:lab', { t: 0.1, gain: 0.24, fadeIn: 0.6, fadeOut: 2.0, dur: l65.t0 + 0.6 });
  S.music('cue:wonder', { t: l65.t0 + 0.4, gain: 0.16, fadeIn: 1.5, fadeOut: 2.0, dur: L[65].dur });
  S.look(['eternity', 'grace', 'selah', 'truth'], 'blessing', { t: l65.t0 + 1.5 });
  S.face('eternity', 'surprised', { t: l65.t0 + 1.6 }).face('grace', 'surprised', { t: l65.t0 + 1.8 });
  S.cam({ pos: TP(-1.05, -0.45, 1.3), look: [P.blessing[0] * 0.6 + P.grace[0] * 0.4, 1.0, P.blessing[1] * 0.6 + P.grace[1] * 0.4], fov: 46 }, { t: at(l65, 65, /thither/i) - 0.2 });
  S.cam({ frame: 'blessing', size: 'CU', side: 12, height: 0.03 }, { t: at(l65, 65, /Somebody/i) - 0.3 });
  S.face('blessing', 'thinking', { t: at(l65, 65, /Somebody/i) });

  // "YES. That."
  const l66 = S.at(l65.t1 + 0.3).line(66, { look: false, face: 'joy', energy: 1.5, cam: { frame: 'eternity', size: 'MCU', side: -16, height: 0.04 } });
  S.look('eternity', 'blessing', { t: l66.t0 - 0.2 });
  S.pose('eternity', { ...POSES.point, armR: W('world', [P.blessing[0], 1.25, P.blessing[1]], [0.3, -1, 0.3], [0, -80, 0]) }, { t: l66.t0 - 0.1, blend: 0.2 }).pose('eternity', 'stand', { t: l66.t1 + 0.9, blend: 0.4 });
  S.gest('eternity', 'hop', { t: l66.t0, dur: 0.5 });
  S.face('blessing', 'sheepish', { t: l66.t0 + 0.4 });
  // the four-step circle
  S.gfx('cycle', { t: l66.t1 + 0.2, dur: 5.0 }).sfx('harp_gliss_up', { t: l66.t1 + 0.3, gain: 0.3 }).sfx('ding_correct', { t: l66.t1 + 2.2, gain: 0.2 });
  S.cam({ pos: [TC[0] - 0.9, 1.6, TC[1] + 3.3], look: [TC[0] - 0.2, 1.05, TC[1]], fov: 46, to: { pos: [TC[0] - 0.8, 1.55, TC[1] + 3.0] } }, { t: l66.t1 + 0.2 });
  S.face(KIDS, 'happy', { t: l66.t1 + 0.5 });

  // "One puffy cloud can hold about five hundred tonnes of water."
  const l67 = S.at(l66.t1 + 5.3).line(67, { look: false, face: 'joy', energy: 1.2, cam: { pos: TP(0.5, 1.5, 1.42), look: [P.eternity[0], 1.3, P.eternity[1]], fov: 40 } });
  S.look('eternity', 'grace', { t: l67.t0 });
  S.music('cue:lab', { t: l66.t0 - 0.1, offset: 30, gain: 0.24, fadeIn: 0.3, fadeOut: 0.15, dur: l67.t1 + 0.4 - (l66.t0 - 0.1) });
  S.pose('eternity', 'gameShow', { t: at(l67, 67, /wild/i), blend: 0.3 }).pose('eternity', 'present', { t: at(l67, 67, /hold/i), blend: 0.4 });
  S.gfx('fact', { t: at(l67, 67, /five/i) - 0.3, dur: 5.6, title: 'ONE PUFFY CLOUD', value: 500, unit: 'tonnes', count: 1.3, sub: 'of water: as heavy as about 100 elephants!' });
  S.face(['grace', 'blessing'], 'surprised', { t: at(l67, 67, /elephants/i) });

  // THUD. Eb leans in through the Lab door, deeply offended
  const tThud = l67.t1 + 0.4;
  S.sfx('timpani_roll_hit', { t: tThud, gain: 0.6 }).sfx('bonk', { t: tThud, gain: 0.25, rate: 0.4 }).sfx('thunder_far', { t: tThud, gain: 0.25 });
  S.key('shake', 1, { t: tThud, dur: 0.05 }).key('shake', 0, { t: tThud + 0.05, dur: 0.6 });
  S.gest(['grace', 'blessing', 'eternity'], 'flinch', { t: tThud + 0.05, dur: 0.5 });
  S.gest('truth', 'bark', { t: tThud + 0.4, dur: 0.4 }).sfx('dog_bark2', { t: tThud + 0.4, gain: 0.3 });
  S.look(ALL, [7.6, 1.6, 0], { t: tThud + 0.2 });
  S.place('eb', 8.7, 0.05, -90, { t: tThud - 0.2 });
  S.pose('eb', { head: [-12, 0, 0], trunk1: [-45, 0, 0], trunk2: [-35, 0, 0], trunk3: [-25, 0, 0] }, { t: tThud - 0.2, blend: 0 });
  const l68 = S.at(tThud + 0.7).line(68, { look: false, face: 'frustrated', energy: 1.4,
    cam: { pos: [5.35, 1.5, 0.7], look: [7.55, 1.62, 0.0], fov: 38, to: { pos: [5.6, 1.5, 0.62] } } });
  S.look('eb', [P.eternity[0], 1.4, P.eternity[1]], { t: l68.t0 - 0.2 });
  S.gest('eb', 'shake', { t: at(l68, 68, /Floating/i), dur: 0.7 });
  // "Spread out into drops so tiny that rising air holds them up."
  const l69 = S.at(l68.t1 + 0.3).line(69, { look: false, face: 'happy', energy: 1.0, cam: { frame: 'eternity', size: 'MCU', side: 20, height: 0.04 } });
  S.look('eternity', [7.6, 1.6, 0], { t: l69.t0 - 0.2 });
  S.pose('eternity', { ...POSES.stand, armL: W('chest', [0.35, 0.1, 0.35], [0, -1, 0]), armR: W('chest', [-0.35, 0.1, 0.35], [0, -1, 0]) }, { t: l69.t0 + 0.3, blend: 0.4 }).pose('eternity', 'stand', { t: l69.t1 + 0.3, blend: 0.5 });

  // Blessing stares at his poster verse, now written on the chalkboard: Job 26:8
  const BP = [BOARD.pos[0] + 0.35, BOARD.pos[2] + 1.05];
  const tBoard = l69.t1 + 0.2;
  S.move('blessing', BP[0], BP[1], { t: tBoard, dur: 1.6, yaw: [BOARD.pos[0] + 0.2, BOARD.pos[2]] });
  S.look('blessing', [BOARD.pos[0] + 0.35, BOARD.y + 0.15, BOARD.pos[2]], { t: tBoard + 0.6 });
  S.key('chalk', 1, { t: tBoard + 0.6, dur: 2.6 });
  S.music('cue:cloud', { t: tBoard, gain: 0.2, fadeIn: 1.5, fadeOut: 2.0, dur: L[70].dur + L[71].dur + 11 });
  S.sfx('magic_sparkle_down', { t: tBoard + 0.6, gain: 0.3 }).sfx('pat_paper', { t: tBoard + 0.8, gain: 0.2, dur: 2.2 });
  S.cam({ pos: [BOARD.pos[0] + 1.25, 1.35, BOARD.pos[2] + 2.3], look: [BOARD.pos[0] + 0.15, 1.35, BOARD.pos[2]], fov: 40, to: { pos: [BOARD.pos[0] + 1.1, 1.35, BOARD.pos[2] + 2.0] } }, { t: tBoard + 0.2 });
  S.look(['grace', 'eternity', 'selah', 'truth'], 'blessing', { t: tBoard + 0.8 });
  S.place('eb', 30, 8, -90, { t: tBoard + 0.5, y: 40 });
  S.pose('eb', 'stand', { t: tBoard + 0.5, blend: 0 });
  const l70 = S.at(tBoard + 3.4).line(70, { look: false, face: 'calm', energy: 0.7,
    cam: { pos: [BP[0] + 0.5, 1.42, BP[1] + 0.62], look: [BOARD.pos[0] + 0.5 * Math.cos(BOARD.ry), 1.5, BOARD.pos[2] - 0.5 * Math.sin(BOARD.ry)], fov: 40 } });
  S.gfx('verse', { t: l70.t0 - 0.3, dur: L[70].dur + 0.9, text: 'He bindeth up the waters in his thick clouds; and the cloud is not rent under them.', ref: 'Job 26:8', words: vw(70, 0, L[70].words.length, 0.3) });
  // "'Rent' means torn..."
  const l71 = S.at(l70.t1 + 0.4).line(71, { look: false, face: 'awe', energy: 0.6,
    cam: { frame: 'blessing', size: 'MCU', side: 12, height: 0.03 } });
  S.turn('blessing', [BP[0] + 0.4, BP[1] + 1.2], { t: l71.t0 - 0.3, dur: 0.5 });
  S.look('blessing', null, { t: l71.t0 - 0.2 });
  S.face('blessing', 'thinking', { t: l71.t0 }).face('blessing', 'awe', { t: at(l71, 71, /holds/i) });
  // try it at home
  const tTry = l71.t1 + 0.4;
  S.gfx('tryit', { t: tTry, dur: 6.2, y: 0.2, lines: ['Put a little water in a zip-top bag and seal it.', 'Tape it to a sunny window, with a grown-up.', 'Watch for clouds and rain inside!'] });
  S.sfx('magic_sparkle_down', { t: tTry, gain: 0.35 });
  S.cam({ pos: [TC[0] - 0.4, TY + 0.4, TC[1] + 1.1], look: [TC[0], TY + 0.32, TC[1]], fov: 40, to: { pos: [TC[0] - 0.2, TY + 0.42, TC[1] + 0.95] } }, { t: tTry });

  // ---------------------------------------------------------------- Eb: the verse! (and his glasses)
  // Eb (a quadruped: his face is ~1.1 m ahead of his root) faces -x; the family stands in an arc round his face
  const EB = [1.45, -0.55], EBY = -70, ed = [Math.sin(EBY * Math.PI / 180), Math.cos(EBY * Math.PI / 180)], ep = [ed[1], -ed[0]];
  const F = [EB[0] + ed[0] * 1.1, EB[1] + ed[1] * 1.1];
  const AR = (a, b) => [F[0] + ed[0] * a + ep[0] * b, F[1] + ed[1] * a + ep[1] * b];
  const AP = (a, b, y) => { const q = AR(a, b); return [q[0], y, q[1]]; };
  const G2 = AR(0.95, -0.2), E2 = AR(1.05, 0.9), B2 = AR(0.8, -0.85), T2 = AR(0.65, -0.5), S2 = AR(1.3, 0.15);
  const tEb = tTry + 3.0;
  S.place('eb', EB[0], EB[1], EBY, { t: tEb });
  for (const [n, q] of [['grace', G2], ['eternity', E2], ['blessing', B2], ['truth', T2], ['selah', S2]]) S.place(n, q[0], q[1], [F[0], F[1]], { t: tEb });
  S.pose(['grace', 'eternity', 'blessing'], 'stand', { t: tEb, blend: 0 });
  S.look(ALL, [F[0], 1.65, F[1]], { t: tEb });
  S.face(KIDS, 'happy', { t: tEb });
  const EBCAM = { pos: AP(2.2, -0.35, 1.42), look: [F[0] - ed[0] * 0.1, 1.62, F[1] - ed[1] * 0.1], fov: 40 };
  const EBCU = { pos: AP(1.45, -0.25, 1.5), look: [F[0], 1.66, F[1]], fov: 36 };
  const l72 = S.at(tTry + 6.4).line(72, { look: false, face: 'proud', energy: 1.2, cam: { ...EBCAM, to: { pos: AP(2.0, -0.3, 1.44) } } });
  S.sfx('drumroll', { t: l72.t0 - 0.3, gain: 0.15, dur: 0.8 });
  S.look('eb', [G2[0], 1.0, G2[1]], { t: l72.t0 - 0.3 });
  S.pose('eb', { trunk1: [-30, 0, 0], trunk2: [-30, 0, 0], trunk3: [-20, 0, 0], head: [-8, 0, 0] }, { t: l72.t0, blend: 0.4 });
  S.gest('eb', 'nod', { t: at(l72, 72, /never/i), dur: 0.6 });
  // he feels about with his trunk for his glasses; they're up on his head the whole time
  const l73 = S.at(l72.t1 + 0.35).line(73, { look: false, face: 'worried', energy: 0.9, cam: EBCU });
  S.pose('eb', { trunk1: [10, -25, 0], trunk2: [20, -30, 0], head: [6, 12, 0] }, { t: l73.t0, blend: 0.4 }).pose('eb', { trunk1: [10, 25, 0], trunk2: [20, 30, 0], head: [6, -12, 0] }, { t: l73.t0 + 0.9, blend: 0.4 });
  S.look('eb', null, { t: l73.t0 });
  // "Your head!"
  const l74 = S.at(l73.t1 + 0.2).line(74, { look: false, face: 'joy', energy: 1.4,
    cam: { pos: AP(0.15, -0.95, 1.05), look: [G2[0], 0.85, G2[1]], fov: 40 } });
  S.pose('grace', { ...POSES.point, armR: W('world', [F[0] - ed[0] * 0.2, 2.15, F[1] - ed[1] * 0.2], [0.5, -1, 0], [0, -80, 0]) }, { t: l74.t0 - 0.15, blend: 0.2 }).pose('grace', 'stand', { t: l74.t1 + 1.0, blend: 0.5 });
  S.look('grace', [F[0], 2.0, F[1]], { t: l74.t0 - 0.2 });
  S.gest('grace', 'hop', { t: l74.t0, dur: 0.4, amt: 0.5 });
  // "Exactly where I left them." The trunk reaches up and tips them down onto his nose
  S.pose('eb', { trunk1: [-70, 0, 0], trunk2: [-55, 0, 0], trunk3: [-45, 0, 0], head: [-6, 0, 0] }, { t: l74.t1, blend: 0.4 });
  const l75 = S.at(l74.t1 + 0.35).line(75, { look: false, face: 'proud', energy: 0.8, cam: EBCU });
  S.key('glasses', 0, { t: l75.t0 - 0.1, dur: 0.5, ease: 'inOut' });
  S.pose('eb', 'stand', { t: l75.t0 + 0.5, blend: 0.5 });
  S.sfx('boing', { t: l75.t0 + 0.3, gain: 0.15, rate: 1.4 });
  // Psalm 19:1, warmly, slowly, to the kids
  const e76 = wi(76, /Psalm/i);
  const l76 = S.at(l75.t1 + 0.5).line(76, { look: false, face: 'calm', energy: 0.7, cam: { ...EBCAM, to: { pos: AP(1.75, -0.3, 1.46) } } });
  S.look('eb', [G2[0], 1.0, G2[1]], { t: l76.t0 - 0.2 });
  S.gfx('memory', { t: l76.t0 - 0.3, dur: word(76, e76) + 2.2, text: 'The heavens declare the glory of God; and the firmament sheweth his handywork.', ref: 'Psalm 19:1', words: vw(76, 0, e76, 0.3) });
  S.sfx('heavenly_choir_chord', { t: l76.t0 - 0.2, gain: 0.18 });
  // "every cloud and every blue sky": low and wide, everyone looks up
  S.cam({ pos: AP(-0.15, 0, 3.0), look: AP(0.85, 0, 0.8), fov: 56 }, { t: at(l76, 76, /Every/i) - 0.3 });
  S.face(KIDS, 'awe', { t: at(l76, 76, /Every/i) });
  S.look([...KIDS, 'eb'], [F[0] - ed[0] * 0.6, 5, F[1] - ed[1] * 0.6], { t: at(l76, 76, /cloud/i) });
  S.pose('eb', { head: [-14, 0, 0], trunk1: [-20, 0, 0], trunk2: [-30, 0, 0] }, { t: at(l76, 76, /cloud/i), blend: 0.5 });
  // Grace tries it
  const GCAM = { pos: AP(0.2, -1.0, 1.0), look: [G2[0], 0.85, G2[1]], fov: 34 };
  const l77 = S.at(l76.t1 + 0.4).line(77, { look: false, face: 'focused', energy: 0.8, cam: GCAM });
  S.look('grace', [F[0], 1.65, F[1]], { t: l77.t0 - 0.3 }).look('eb', [G2[0], 1.0, G2[1]], { t: l77.t0 - 0.3 });
  S.pose('eb', 'stand', { t: l77.t0, blend: 0.5 });
  S.pose('grace', 'thinkChin', { t: l77.t0, blend: 0.4 });
  const l78 = S.at(l77.t1 + 0.2).line(78, { look: false, face: 'happy', energy: 0.7, cam: EBCU });
  S.gest('eb', 'nod', { t: l78.t0 + 0.3, dur: 0.6 });
  const l79 = S.at(l78.t1 + 0.3).line(79, { look: false, face: 'focused', energy: 0.7, cam: { ...GCAM, fov: 28 } });
  S.gest('grace', 'nod', { t: l79.t0, dur: 0.6 });
  S.pose('grace', 'stand', { t: l79.t1 + 0.3, blend: 0.4 });

  // ---------------------------------------------------------------- SELAH STOP: Echo swoops in and lands on the chalkboard
  const tEcho = l79.t1 + 0.6;
  const PERCH = [BOARD.pos[0], BOARD.y + BOARD.h / 2 + 0.06, BOARD.pos[2] + 0.02];
  S.music('cue:memory', { t: l75.t1, gain: 0.16, fadeIn: 1.2, fadeOut: 1.5, dur: tEcho - l75.t1 });
  S.sfx('screech', { t: tEcho - 0.2, gain: 0.5 }).sfx('flap', { t: tEcho + 0.5, gain: 0.45 });
  S.place('echo', 6.5, 1.5, -100, { t: tEcho - 0.05, y: 3.0 });
  S.move('echo', 1.0, -1.0, { t: tEcho, dur: 0.7, y: 2.7 }); S.move('echo', PERCH[0], PERCH[2], { t: tEcho + 0.7, dur: 0.6, y: PERCH[1], yaw: 15 });
  for (let k = 0; k < 5; k++) S.pose('echo', k % 2 ? 'stand' : 'cheer', { t: tEcho + k * 0.26, blend: 0.12 });
  S.cam({ pos: [0.6, 1.5, 1.8], look: [-0.6, 2.0, -2.2], fov: 50 }, { t: tEcho - 0.1 });
  S.look([...ALL, 'eb'], 'echo', { t: tEcho + 0.3 });
  // everyone lines up in front of the board
  const Q = { blessing: [-2.15, -1.65], grace: [-1.6, -1.35], truth: [-1.1, -1.25], selah: [-0.65, -1.3], eternity: [-0.1, -1.55], eb: [0.75, -2.05] };
  for (const [n, [x, z]] of Object.entries(Q)) S.move(n, x, z, { t: tEcho + 0.6, dur: 1.2, yaw: n === 'eb' ? -20 : 8 });
  S.key('show', 1, { t: tEcho + 1.4, dur: 0.3 });
  S.music('cue:quiz', { t: tEcho + 1.4, gain: 0.42, fadeIn: 0.01, fadeOut: 0.4 });
  const QF = [Q.eb[0] + Math.sin(-20 * Math.PI / 180) * 1.1, Q.eb[1] + Math.cos(-20 * Math.PI / 180) * 1.1];   // Eb's face in the line-up
  const QCAM = { pos: [-0.85, 1.6, 2.7], look: [-0.8, 1.3, -1.8], fov: 50 };
  const EYE = [QCAM.pos[0], QCAM.pos[1] + 0.1, QCAM.pos[2]];
  S.at(tEcho + 1.5);
  const l80 = S.line(80, { cam: { frame: 'echo', size: 'MCU', side: 0, height: 0.04 }, face: 'joy', energy: 1.6, look: false });
  S.look('echo', EYE, { t: l80.t0 }).pose('echo', 'cheer', { t: l80.t0, blend: 0.2 }).pose('echo', 'stand', { t: l80.t1 - 0.3, blend: 0.4 });
  S.cam(QCAM, { t: l80.t0 + 2.2 });
  S.face([...KIDS, 'eb'], 'joy', { t: l80.t0 + 0.6 });
  S.gfx('wash', { t: l80.t0 + 2.15, dur: 0.25, in: 0.05, out: 0.2, color: '#ffffff', amt: 0.5 });
  const QKIDS = ['grace', 'eternity', 'blessing', 'selah', 'eb'];

  // three questions: question line, countdown with everyone looking at YOU, reveal + confetti, answer + verse
  const QS = [
    { q: 81, a: 82, text: 'What did God call the firmament?', opts: ['the Sea', 'Heaven', 'the Lid'], ans: 1, ring: 5,
      verse: ['And God called the firmament Heaven.', 'Genesis 1:8'] },
    { q: 83, a: 84, text: 'What did the firmament divide?', opts: ['day from night', 'the waters below from the waters above', 'land from sea'], ans: 1, ring: 5,
      verse: ['And God made the firmament, and divided the waters which were under the firmament from the waters which were above the firmament: and it was so.', 'Genesis 1:7'] },
    { q: 85, a: 86, text: 'About how heavy is the water in one puffy cloud?', opts: ['a bucket of water', 'a swimming pool', 'about 100 elephants'], ans: 2, ring: 7 },
  ];
  S.at(S.cursor + 0.1);
  QS.forEach((qq, i) => {
    const lq = S.line(qq.q, { cam: { frame: 'echo', size: 'MCU', side: i % 2 ? -8 : 8, height: 0.04 }, face: 'joy', energy: 1.4, look: false, gap: 0 });
    S.look('echo', EYE, { t: lq.t0 });
    const q0 = lq.t0 + Math.min(word(qq.q, 2), 1.2) - 0.25;
    S.cam(QCAM, { t: q0 + 0.05 });
    const t5 = lq.t1 + 0.25, tR = t5 + qq.ring;
    const dur = tR + 0.6 + L[qq.a].dur + 0.6 - q0;
    S.gfx('quiz', { t: q0, dur, q: qq.text, options: qq.opts, answer: qq.ans, ringAt: t5 - q0, ring: qq.ring, reveal: tR - q0, title: `SELAH STOP! QUESTION ${i + 1}` });
    S.sfx('whoosh', { t: q0, gain: 0.35, rate: 1.2 });
    S.music('cue:think', { t: t5, gain: 0.4, fadeIn: 0.01, fadeOut: 0.3, dur: qq.ring + 0.3 });
    S.look([...QKIDS, 'truth', 'echo'], EYE, { t: t5 + 0.1 });
    S.face(QKIDS, 'thinking', { t: t5 + 0.1 }).face('echo', 'mischief', { t: t5 });
    S.pose('grace', 'thinkChin', { t: t5 + 0.3, blend: 0.4 }).pose('blessing', 'thinkChin', { t: t5 + 0.6, blend: 0.4 }).pose('eternity', 'armsCrossed', { t: t5 + 0.5, blend: 0.4 });
    S.pose('eb', i === 2 ? { head: [14, -8, 0], trunk1: [18, 0, 0], trunk2: [12, 0, 0] } : { head: [4, 10, 0], trunk1: [-25, 0, 0], trunk2: [-40, 0, 0], trunk3: [-30, 0, 0] }, { t: t5 + 0.4, blend: 0.4 });
    S.gest('truth', 'headTilt', { t: t5 + 1.2, dur: 1.4 }).gest('selah', 'nod', { t: t5 + 2.5, dur: 0.8 });
    S.cam({ ...QCAM, to: { pos: [-0.85, 1.55, 2.3] } }, { t: t5 });
    // Shorts (9:16): the question-three line-up from low and close, faces in the band between the question and the answers
    if (i === 2) S.vcam({ pos: [-0.85, 2.05, 1.95], look: [-0.72, 0.7, -1.5], fov: 62, to: { pos: [-0.83, 2.0, 1.7] } }, { t: q0 + 0.05, until: tR + 0.6 });
    // reveal
    S.gfx('confetti', { t: tR, dur: 3.2 });
    S.sfx('ding_correct', { t: tR, gain: 0.6 }).sfx('crowd_cheer_small', { t: tR + 0.05, gain: 0.45 }).sfx('cymbal_swell_reveal', { t: tR - 0.6, gain: 0.25 });
    S.face([...QKIDS, 'echo'], 'joy', { t: tR });
    if (i === 2) S.face('eb', 'sad', { t: tR });
    S.pose(['grace', 'eternity', 'blessing', 'echo'], 'cheer', { t: tR + 0.05, blend: 0.2 }).pose(['grace', 'eternity', 'blessing', 'echo'], 'stand', { t: tR + 1.2, blend: 0.5 });
    if (i < 2) S.pose('eb', 'stand', { t: tR + 0.2, blend: 0.5 });
    S.gest('truth', 'bark', { t: tR + 0.3, dur: 0.4 }).sfx('dog_bark', { t: tR + 0.3, gain: 0.45 }).gest('selah', 'hop', { t: tR + 0.1, dur: 0.5 });
    S.at(tR + 0.6);
    const ans = qq.a === 82 ? 'grace' : qq.a === 84 ? 'blessing' : 'eb';
    const la = S.line(qq.a, { face: i === 2 ? 'sad' : 'joy', energy: i === 2 ? 0.5 : 1.3, look: false, gap: 0.6,
      cam: ans === 'eb' ? { pos: [QF[0] - 0.35, 1.55, QF[1] + 1.55], look: [QF[0], 1.6, QF[1]], fov: 36 } : { frame: ans, size: 'MCU', side: 10, height: 0.04 } });
    S.look(ans, EYE, { t: la.t0 - 0.2 });
    if (qq.verse) S.gfx('verse', { t: la.t1 + 0.1, dur: 3.6, text: qq.verse[0], ref: qq.verse[1] }), S.sfx('page_turn', { t: la.t1 + 0.1, gain: 0.25 });
    S.cam(QCAM, { t: la.t1 + 0.15 });
    S.look(QKIDS, 'echo', { t: la.t1 + 0.4 });
    if (qq.verse) S.at(la.t1 + 3.4);
  });
  // "Hundred elephants! Hundred elephants! Elephants!"
  const l87 = S.at(S.cursor - 0.1).line(87, { cam: { frame: 'echo', size: 'MCU', side: 6, height: 0.04 }, face: 'joy', energy: 1.6, look: false, gap: 0 });
  S.pose('echo', 'cheer', { t: l87.t0, blend: 0.2 }).pose('echo', 'stand', { t: l87.t1, blend: 0.4 });
  S.look('echo', 'eb', { t: l87.t0 + 0.3 });
  S.cam({ pos: [QF[0] - 0.6, 1.45, QF[1] + 2.2], look: [QF[0] - 0.1, 1.5, QF[1]], fov: 42 }, { t: at(l87, 87, /elephants/i, 4) - 0.4 });
  S.gest('eb', 'shake', { t: at(l87, 87, /elephants/i, 4) - 0.2, dur: 0.8 });
  S.pose('eb', 'stand', { t: at(l87, 87, /elephants/i, 4) + 0.6, blend: 0.6 });
  S.key('show', 0, { t: l87.t1 + 0.2, dur: 0.8 });

  // Selah steps to the Lab door. Beyond it, a path runs out across the ice toward the glowing door home.
  const SD = [7.3, 0.25];
  S.place('selah', SD[0], SD[1], -95, { t: l87.t1 + 0.2 });
  S.pose('selah', 'stand', { t: l87.t1 + 0.2, blend: 0 });
  for (const n of ['grace', 'eternity', 'blessing', 'truth']) S.turn(n, [SD[0], SD[1]], { t: l87.t1 + 0.4, dur: 0.5 });
  S.look([...ALL.filter(n => n !== 'selah'), 'eb', 'echo'], 'selah', { t: l87.t1 + 0.4 });
  S.face(KIDS, 'calm', { t: l87.t1 + 0.4 });
  S.music('cue:selah', { t: l87.t1 + 0.4, gain: 0.26, fadeIn: 1.0, fadeOut: 1.5, dur: 9 });
  const l88 = S.at(l87.t1 + 0.9).line(88, { look: false, face: 'calm', energy: 0.7,
    cam: { pos: [SD[0] - 1.35, 0.62, SD[1] + 0.35], look: [SD[0], 0.45, SD[1]], fov: 38 } });
  S.look('selah', [0, 1.1, -1.3], { t: l88.t0 - 0.2 });
  S.turn('selah', 90, { t: l88.t1 + 0.2, dur: 0.6 });
  S.cam({ pos: [3.6, 1.2, -0.6], look: [SD[0] + 1.5, 0.8, SD[1]], fov: 44, to: { pos: [4.2, 1.15, -0.45] } }, { t: l88.t1 + 0.2 });
  S.sfx('whoosh', { t: l88.t1 + 0.9, gain: 0.5 }).sfx('wind_low', { t: l88.t1 + 0.6, gain: 0.3, dur: 2 });
  S.gfx('wash', { t: l88.t1 + 0.9, dur: 1.1, in: 0.7, out: 0.01, color: '#eaf6ff' });
  S.at(l88.t1 + 2.0);
  S.music('stop', { t: S.cursor, fadeOut: 0.4 });

  // ---------------------------------------------------------------- every frame
  const glasses = chars.eb && chars.eb.meshes.glasses;
  S.after((t, Sc) => {
    const st = set.state;
    for (const k of ['lamp', 'vapor', 'cloud', 'rain', 'chalk', 'show']) st[k] = Sc.val(k, t, 0);
    set.update(t);
    if (chars.echo) chars.echo.root.scale.setScalar(0.72);
    // Eb's reading glasses, perched up on top of his head until he finds them
    if (glasses) { const g = Sc.val('glasses', t, 1); glasses.position.set(0, 0.25 * g, -0.09 * g); }
    // the THUD: a quick jolt of the camera
    const sh = Sc.val('shake', t, 0);
    if (sh > 0.001) { const cam = stage.camera; cam.position.x += Math.sin(t * 97) * 0.03 * sh; cam.position.y += Math.sin(t * 131) * 0.03 * sh; }
  });
  S.end();
}
