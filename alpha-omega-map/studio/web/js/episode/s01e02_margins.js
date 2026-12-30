// S01E02 The Margins: Pemba's ice shelf. The kids arrive shivering on a bright shelf of ice above dark water. Pemba
// belly-slides in and bowls Eternity over ("STRIKE!"), then teaches them the emperor huddle: the ones in the middle
// get warm, the ones on the outside take the wind, and everybody takes turns. The huddle turns like a slow wheel,
// Eternity ends up on the outside, and Lie #2 ("Yours is the only project that matters") is busted with
// Philippians 2:4. Then: most of the world's fresh water is frozen right here. "Want to see where clouds come from?"
import * as THREE from 'three';
import { glowSprite } from '../kit.js';
import { POSES } from '../acting.js';

export const set = 'ice';
export const episode = 's01e02';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah', 'pemba'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re) => l.t0 + word(n, wi(n, re));
  const ALL = ['eternity', 'blessing', 'grace', 'selah', 'truth'];
  const KIDS = ['eternity', 'blessing', 'grace'];
  const pol = (c, r, deg) => [c[0] + r * Math.cos(deg * Math.PI / 180), c[1] + r * Math.sin(deg * Math.PI / 180)];

  // ---------------------------------------------------------------- props: the snow spray behind Pemba's slide
  const spray = [];
  for (let i = 0; i < 14; i++) { const s = glowSprite('#ffffff', 0.25 + (i % 4) * 0.08, 0); s.material.depthWrite = false; set.root.add(s); spray.push(s); }

  // ---------------------------------------------------------------- blocking
  // arriving: looking out to sea, shivering
  const E = [-0.55, 0.15], B = [0.05, 0.62], G = [0.5, 0.78], TR = [0.2, 1.15], SL = [0.95, 0.9];
  const PH = [E[0] - 0.45, E[1]];   // where Pemba's slide stops, at Eternity's feet
  S.place('eternity', E[0], E[1], 180);
  S.place('blessing', B[0], B[1], 168);
  S.place('grace', G[0], G[1], 186);
  S.place('truth', TR[0], TR[1], 170);
  S.place('selah', SL[0], SL[1], 196);
  S.place('pemba', -16, E[1] + 0.02, 90);
  const hugSelf = { ...POSES.stand, chest: [6, 0, 0], neck: [6, 0, 0], armL: W('chest', [0.09, -0.04, 0.15], [0.6, -1, 0.2], [0, 40, 0]), armR: W('chest', [-0.09, -0.02, 0.16], [-0.6, -1, 0.2], [0, -40, 0]) };
  S.pose(KIDS, hugSelf, { t: 0, blend: 0 });
  S.pose('truth', 'cower', { t: 0, blend: 0 }).pose('selah', 'stand', { t: 0, blend: 0 });
  S.pose('pemba', { hips: [-78, 0, 0], neck: [-40, 0, 0], head: [-30, 0, 0], arms: W('chest', [0.22, -0.05, -0.15], [1, -1, 0], [0, 0, 0]), rootYrel: -0.62 }, { t: 0, blend: 0 });
  S.face(KIDS, 'worried', { t: 0, blend: 0 }).face('grace', 'scared', { t: 0, blend: 0 }).face('selah', 'happy', { t: 0, blend: 0 });
  S.look(KIDS, [0, 2, -30], { t: 0 }).look('selah', [4, 1.5, -20], { t: 0 }).look('truth', [-3, 0.5, -10], { t: 0 });

  // channels
  S.key('shiver', 1, { t: 0 }).key('shiverE', 1, { t: 0 }).key('fall', 0, { t: 0 }).key('flip', 0, { t: 0 }).key('spray', 0, { t: 0 }).key('wind', 0.55, { t: 0 });

  // ---------------------------------------------------------------- 0:00 out of the light onto the ice
  S.gfx('wash', { t: 0, dur: 1.2, in: 0.01, out: 1.1, color: '#eaf6ff' });
  S.sfx('wind_low', { t: 0, gain: 0.45, dur: 80 }).sfx('wind_soft', { t: 0.2, gain: 0.35, dur: 80 }).sfx('ocean_calm', { t: 0, gain: 0.22, dur: 80 });
  S.sfx('whoosh', { t: 0.3, gain: 0.45, rate: 0.6 });
  // from out over the water: the white shelf, the blue cliff, four small figures on top, gold country behind
  S.cam({ pos: [-3.6, 0.9, -8.4], look: [0.3, 0.55, 0.4], fov: 34, to: { pos: [-3.1, 1.0, -7.6] } }, { t: 0 });
  // the cold: the kids from the sea side, hugging themselves
  const tC = 3.4;
  S.cam({ pos: [0.15, 1.02, -2.2], look: [0.15, 0.92, 0.55], fov: 48, to: { pos: [0.12, 1.0, -2.0] } }, { t: tC });
  S.sfx('chatter', { t: tC + 0.3, gain: 0.35 }).sfx('dog_whine', { t: tC + 0.9, gain: 0.25 });
  S.gest('eternity', 'shake', { t: tC + 0.5, dur: 0.6, amt: 0.4 });

  // ---------------------------------------------------------------- the whoop, getting closer
  const tW = tC + 2.3;
  const l51 = S.at(tW).line(51, { look: false, gap: 0 });
  S.look(ALL, [-14, 0.6, 0], { t: tW + 0.25 });
  S.face(KIDS, 'surprised', { t: tW + 0.3 });
  S.pose('truth', 'alert', { t: tW + 0.2, blend: 0.3 });
  // down at snow level: something comes rocketing along the ice straight at us
  const tS = tW + 0.75, tHit = tS + 2.1;
  S.move('pemba', PH[0], PH[1], { t: tS, dur: tHit - tS, yaw: 90, mode: 'slide' });
  S.key('spray', 1, { t: tS, dur: 0.2 }).key('spray', 0, { t: tHit + 0.1, dur: 0.4 });
  S.sfx('slide', { t: tS, gain: 0.6, dur: 2.2 }).sfx('whoosh', { t: tHit - 0.6, gain: 0.5, rate: 1.2 });
  S.cam({ pos: [-0.5, 0.24, 0.78], look: [-10, 0.2, 0.1], fov: 38, to: { look: [-5, 0.2, 0.12] } }, { t: tS });
  S.turn('eternity', -90, { t: tS + 0.9, dur: 0.4 });
  // side-on: STRIKE. Eternity goes down like a bowling pin
  S.cam({ pos: [-0.3, 0.75, -2.3], look: [-0.45, 0.55, 0.3], fov: 46 }, { t: tHit - 0.7 });
  S.face('eternity', 'gasp', { t: tHit - 0.4 });
  S.key('fall', 1, { t: tHit, dur: 0.5, ease: 'in' });
  S.sfx('pins', { t: tHit, gain: 0.7 }).sfx('bonk', { t: tHit + 0.5, gain: 0.35 });
  S.pose('pemba', { ...POSES.stand, arms: POSES.cheer.arms }, { t: tHit + 0.05, blend: 0.25 });
  S.key('flip', 1, { t: tHit + 0.05, dur: 0.35 });
  S.gest(['grace', 'blessing'], 'flinch', { t: tHit + 0.05, dur: 0.5 });
  S.face(['grace', 'blessing'], 'surprised', { t: tHit + 0.05 });
  S.look(['grace', 'blessing', 'truth', 'selah'], 'pemba', { t: tHit + 0.2 });

  // ---------------------------------------------------------------- "STRIKE! Hello!": upside down, delighted
  const l52 = S.at(tHit + 0.85).line(52, { look: false, face: 'joy', energy: 1.3,
    cam: { pos: [PH[0] - 1.12, 0.98, PH[1] + 0.05], look: [PH[0] - 0.82, 0.12, PH[1]], fov: 44 } });
  S.music('cue:ice', { t: l52.t0 - 0.2, gain: 0.3, fadeIn: 0.3, fadeOut: 2.5, dur: 62 });
  S.sfx('crowd_cheer_small', { t: l52.t0 + 0.1, gain: 0.3 });
  S.look('pemba', null, { t: l52.t0 });
  // up he pops, and Eternity gets up too
  const tUp = at(l52, 52, /must/i) - 0.5;
  S.key('flip', 0, { t: tUp, dur: 0.3 });
  S.gest('pemba', 'popUp', { t: tUp, dur: 0.5 }).sfx('boing', { t: tUp + 0.05, gain: 0.35 });
  S.turn('pemba', 90, { t: tUp + 0.3, dur: 0.3 });
  S.key('fall', 0, { t: tUp + 0.4, dur: 0.9, ease: 'inOut' });
  S.face('eternity', 'sheepish', { t: tUp + 0.6 });
  S.cam({ pos: [-0.4, 0.62, -1.35], look: [-0.85, 0.5, 0.2], fov: 44 }, { t: tUp - 0.05 });
  S.look('pemba', 'grace', { t: tUp + 0.4 });
  // "I'm Pemba, from Antarctica!"
  const tName = at(l52, 52, /Pemba/i) - 0.4;
  S.cam({ pos: [PH[0] + 0.12, 0.6, PH[1] - 1.3], look: [PH[0] + 0.15, 0.56, PH[1] + 0.2], fov: 38 }, { t: tName });
  S.turn('pemba', 180, { t: tName, dur: 0.3 });
  S.look('pemba', null, { t: tName });
  S.gfx('name', { t: tName + 0.3, dur: 2.6, text: 'PEMBA', place: 'Emperor penguin · Antarctica', color: '#2a7fc0' });
  S.pose('pemba', 'cheer', { t: tName + 0.2, blend: 0.3 });
  S.sfx('magic_sparkle_down', { t: tName + 0.35, gain: 0.3 });
  const tWon = at(l52, 52, /Cold/i) - 0.2;
  S.pose('pemba', 'stand', { t: tWon, blend: 0.4 });
  S.gest('pemba', 'spinHop', { t: at(l52, 52, /WONDERFUL/i) - 0.2, dur: 1.0 }).sfx('xylo_run_up', { t: at(l52, 52, /WONDERFUL/i) - 0.1, gain: 0.3 });
  S.cam({ pos: [-0.25, 0.85, -2.3], look: [-0.3, 0.6, 0.35], fov: 46 }, { t: tWon });
  S.turn('pemba', 125, { t: tWon + 0.1, dur: 0.4 });
  S.look(KIDS, 'pemba', { t: tWon });

  // ---------------------------------------------------------------- Grace: "How are you not f-f-freezing?"
  const l53 = S.at(l52.t1 + 0.35).line(53, { cam: { frame: 'grace', size: 'MCU', side: -18, height: 0.04 }, face: 'scared', energy: 0.9 });
  S.sfx('chatter', { t: l53.t0 - 0.1, gain: 0.45 });
  S.look('grace', 'pemba', { t: l53.t0 });

  // ---------------------------------------------------------------- "Huddle up, everybody!"
  const l54 = S.at(l53.t1 + 0.3).line(54, { cam: { pos: [PH[0] + 0.82, 0.6, PH[1] - 0.57], look: [PH[0], 0.55, PH[1]], fov: 40 }, face: 'happy', energy: 1.2 });
  S.gest('pemba', 'wag', { t: l54.t0 + 0.2, dur: 1.0 });
  const tHud = at(l54, 54, /Huddle/i) - 0.3;
  // the huddle: Eternity squashed in the middle, the others in a ring, Pemba out on the windward edge
  const HC = [-0.1, 0.55], R = 0.43;
  const ring0 = { grace: -45, blessing: 45, truth: 135, selah: 225 };
  const P0 = { eternity: HC, pemba: [HC[0] - 0.86, HC[1]] };
  for (const [n, d] of Object.entries(ring0)) P0[n] = pol(HC, R, d);
  S.cam({ pos: [1.5, 1.35, 2.6], look: [-0.15, 0.6, 0.5], fov: 44, to: { pos: [1.35, 1.3, 2.35] } }, { t: tHud + 0.3 });
  for (const n of ['eternity', 'blessing', 'grace', 'truth', 'selah']) {
    S.move(n, P0[n][0], P0[n][1], { t: tHud + 0.2 + (n.length % 3) * 0.12, dur: 0.9, yaw: n === 'eternity' ? 20 : HC });
  }
  S.move('pemba', P0.pemba[0], P0.pemba[1], { t: tHud + 0.5, dur: 1.2, yaw: -90 });
  S.sfx('footsteps_wood', { t: tHud + 0.3, gain: 0.15, rate: 1.4 }).sfx('sneaky_tiptoe', { t: tHud + 0.3, gain: 0.2 });
  const squeeze = { ...hugSelf, spine: [8, 0, 0] };
  S.pose(KIDS, squeeze, { t: tHud + 1.0, blend: 0.4 });
  S.pose('truth', 'stand', { t: tHud + 1.0, blend: 0.4 });
  S.look(['grace', 'blessing'], 'eternity', { t: tHud + 1.2 }).look('truth', 'pemba', { t: tHud + 1.2 }).look('selah', 'pemba', { t: tHud + 1.4 });
  S.look('eternity', 'pemba', { t: tHud + 1.4 });

  // ---------------------------------------------------------------- "At home, thousands of us..."
  const l55 = S.at(l54.t1 + 0.35).line(55, { look: false, face: 'proud', energy: 1.0,
    cam: { pos: [-1.75, 0.7, 1.55], look: [-0.6, 0.55, 0.5], fov: 42, to: { pos: [-1.6, 0.68, 1.35] } } });
  S.look('pemba', [-12, 1.0, 0.6], { t: l55.t0 + 0.4 });
  S.key('wind', 1, { t: l55.t0 + 1.0, dur: 1.5 }).sfx('whoosh', { t: l55.t0 + 1.2, gain: 0.5, rate: 0.6 }).sfx('wind_low', { t: l55.t0 + 1.0, gain: 0.4, dur: 10 });
  const tMid = at(l55, 55, /middle/i) - 0.3;
  S.cam({ pos: [HC[0] + 0.3, 1.95, HC[1] + 1.0], look: [HC[0], 1.3, HC[1]], fov: 40 }, { t: tMid });
  S.key('shiverE', 0, { t: tMid + 0.4, dur: 1.5 });
  S.look('eternity', [HC[0] + 0.4, 2.2, HC[1] + 3], { t: tMid - 0.1 });
  S.face('eternity', 'calm', { t: tMid + 0.5 }).face('eternity', 'happy', { t: tMid + 1.4 });
  const tOut = at(l55, 55, /outside/i) - 0.3;
  S.cam({ pos: [P0.pemba[0] - 0.75, 0.48, P0.pemba[1] + 0.55], look: [P0.pemba[0] + 0.05, 0.55, P0.pemba[1] + 0.05], fov: 40 }, { t: tOut });
  S.face('pemba', 'brave', { t: tOut + 0.2 });
  S.look('pemba', [-12, 0.7, -0.5], { t: tOut });

  // ---------------------------------------------------------------- Eternity: "That's not fair on the ones on the outside."
  const l56 = S.at(l55.t1 + 0.3).line(56, { cam: { pos: [HC[0] - 0.6, 1.72, HC[1] + 0.2], look: [HC[0], 1.42, HC[1]], fov: 38 }, face: 'worried', energy: 0.9 });
  S.look('eternity', 'pemba', { t: l56.t0 });

  // ---------------------------------------------------------------- "That's why we take TURNS!": the huddle turns like a slow wheel
  const l57 = S.at(l56.t1 + 0.3).line(57, { look: false, face: 'joy', energy: 1.25, cam: { pos: [P0.pemba[0] - 0.8, 0.6, P0.pemba[1] - 0.2], look: [P0.pemba[0], 0.6, P0.pemba[1]], fov: 40 } });
  S.look('pemba', null, { t: l57.t0 }).turn('pemba', -90, { t: l57.t0, dur: 0.3 });
  const tTurn = at(l57, 57, /shuffles/i) - 0.4;
  S.cam({ pos: [HC[0] + 0.02, 3.6, HC[1] + 0.9], look: [HC[0], 0, HC[1] + 0.05], fov: 44 }, { t: tTurn - 0.2 });
  S.sfx('sneaky_tiptoe', { t: tTurn, gain: 0.3 }).sfx('xylo_run_up', { t: tTurn + 0.3, gain: 0.22 }).sfx('xylo_run_down', { t: tTurn + 1.7, gain: 0.22 });
  for (const [n, d] of Object.entries(ring0)) {
    const a = pol(HC, R, d + 45), b = pol(HC, R, d + 90);
    S.move(n, a[0], a[1], { t: tTurn, dur: 1.1, yaw: HC });
    S.move(n, b[0], b[1], { t: tTurn + 1.2, dur: 1.1, yaw: HC });
  }
  const P1 = { eternity: [HC[0] - 0.86, HC[1]], pemba: HC };
  S.move('eternity', HC[0] - 0.35, HC[1] + 0.42, { t: tTurn, dur: 1.1, yaw: 160 }); S.move('eternity', P1.eternity[0], P1.eternity[1], { t: tTurn + 1.2, dur: 1.1, yaw: -90 });
  S.move('pemba', HC[0] - 0.45, HC[1] - 0.38, { t: tTurn, dur: 1.1, yaw: 40 }); S.move('pemba', HC[0], HC[1], { t: tTurn + 1.2, dur: 1.1, yaw: 90 });
  S.gest(['eternity', 'blessing', 'grace'], 'bounce', { t: tTurn + 0.1, dur: 0.5, amt: 0.4 });
  S.gest(['eternity', 'blessing', 'grace'], 'bounce', { t: tTurn + 1.3, dur: 0.5, amt: 0.4 });
  // now Pemba's warm in the middle and Eternity takes the wind
  S.key('shiverE', 1, { t: tTurn + 2.3, dur: 0.6 });
  S.cam({ pos: [-1.8, 1.25, 0.3], look: [-0.96, 1.28, 0.55], fov: 40 }, { t: tTurn + 2.4 });
  S.face('eternity', 'surprised', { t: tTurn + 2.4 }).face('pemba', 'happy', { t: tTurn + 2.4 });
  S.look('eternity', [-12, 1.2, 0.5], { t: tTurn + 2.5 });

  // ---------------------------------------------------------------- "And nobody in a huddle is the only one who matters."
  const l58 = S.at(l57.t1 + 0.3).line(58, { look: false, face: 'happy', energy: 1.0,
    cam: { pos: [P1.eternity[0] - 0.39, 1.42, P1.eternity[1] - 0.43], look: [HC[0], 0.6, HC[1]], fov: 36 } });
  S.look('pemba', 'eternity', { t: l58.t0 - 0.2 }).look('eternity', 'pemba', { t: l58.t0 + 0.3 });
  S.face('eternity', 'thinking', { t: l58.t0 + 0.8 });
  // Truth: one happy bark. BUSTED.
  const tB = l58.t1 + 0.35;
  S.gest('truth', 'bark', { t: tB, dur: 0.4 }).sfx('dog_bark', { t: tB, gain: 0.45 });
  const TT = pol(HC, R, 225);
  S.turn('truth', 175, { t: tB - 0.45, dur: 0.3 }).look('truth', [TT[0] + 0.1, 0.45, TT[1] - 2], { t: tB - 0.45 });
  S.cam({ pos: [TT[0] + 0.1, 0.42, TT[1] - 0.72], look: [TT[0], 0.34, TT[1]], fov: 40 }, { t: tB - 0.25 });
  const tBust = tB + 0.6;
  S.gfx('busted', { t: tBust, dur: 2.0, sub: 'LIE #2: "Yours is the only project that matters."' });
  S.gfx('score', { t: tBust + 0.4, dur: 4.2, n: 1, tick: 0.7 });
  S.sfx('timpani_roll_hit', { t: tBust, gain: 0.5 }).sfx('ding_correct', { t: tBust + 1.1, gain: 0.5 }).sfx('crowd_cheer_small', { t: tBust + 0.2, gain: 0.35 });
  S.gest('truth', 'spinHop', { t: tBust + 0.6, dur: 0.9 }).sfx('dog_bark2', { t: tBust + 0.9, gain: 0.3 });
  S.cam({ pos: [-0.55, 1.15, 2.1], look: [-0.68, 1.0, 0.7], fov: 36 }, { t: tBust + 1.6 });
  const tV = tBust + 2.1;
  S.gfx('verse', { t: tV, dur: 6.2, text: 'Look not every man on his own things, but every man also on the things of others.', ref: 'Philippians 2:4' });
  S.sfx('page_turn', { t: tV, gain: 0.3 });
  // Eternity glances at Blessing, still pale and quiet in the huddle, and nudges his little brother with his shoulder
  const BL = pol(HC, R, 135);
  S.face('blessing', 'sad', { t: tBust + 1.6 });
  S.look('blessing', [BL[0] + 0.3, 0.4, BL[1] + 0.6], { t: tBust + 1.6 });
  S.look('eternity', 'blessing', { t: tV + 0.6 });
  S.face('eternity', 'calm', { t: tV + 0.7 });
  const tNudge = tV + 1.8;
  S.move('eternity', P1.eternity[0] + 0.12, P1.eternity[1] + 0.03, { t: tNudge, dur: 0.25, yaw: [BL[0], BL[1]] }); S.move('eternity', P1.eternity[0], P1.eternity[1], { t: tNudge + 0.35, dur: 0.35, yaw: [BL[0], BL[1]] });
  S.gest('blessing', 'tilt', { t: tNudge + 0.2, dur: 0.6 });
  S.look('blessing', 'eternity', { t: tNudge + 0.4 });
  S.face('blessing', 'sheepish', { t: tNudge + 0.9 }).face('eternity', 'happy', { t: tNudge + 0.9 });
  S.cam({ pos: [-0.58, 1.15, -0.62], look: [-0.6, 1.05, 0.75], fov: 34 }, { t: tNudge + 0.5 });

  // ---------------------------------------------------------------- "Most of the world's fresh water is frozen right here!"
  // Pemba hops out of the middle to the front, toward the sea, and shows off his ice
  const PF = [HC[0] + 0.05, HC[1] - 0.9];
  S.move('pemba', PF[0], PF[1], { t: tV + 5.6, dur: 0.8, yaw: 180 });
  const l59 = S.at(tV + 6.4).line(59, { look: false, face: 'proud', energy: 1.15, cam: { pos: [PF[0] + 0.3, 0.58, PF[1] - 1.15], look: [PF[0] - 0.05, 0.6, PF[1] + 0.3], fov: 42 } });
  S.key('wind', 0.5, { t: l59.t0, dur: 2 });
  S.key('shiver', 0.4, { t: l59.t0, dur: 2 }).key('shiverE', 0.4, { t: l59.t0, dur: 2 });
  S.gest('pemba', 'hop', { t: l59.t0 + 0.4, dur: 0.5 }).sfx('bonk', { t: l59.t0 + 0.7, gain: 0.2 });
  S.pose('pemba', 'present', { t: at(l59, 59, /frozen/i) - 0.2, blend: 0.4 });
  S.gfx('fact', { t: at(l59, 59, /fresh/i) - 0.3, dur: 5.4, title: "PEMBA'S FACT", value: 70, unit: '%', count: 1.4, sub: "Antarctica's ice holds about 70% of all the fresh water on Earth!" });
  // the great white shelf from out over the water
  const tRound = at(l59, 59, /round/i) - 0.6;
  S.cam({ pos: [2.2, 1.2, -6.4], look: [-0.2, 0.3, 0.4], fov: 34, to: { pos: [1.7, 1.5, -5.9] } }, { t: tRound });
  const tHey = at(l59, 59, /Hey/i) - 0.2;
  S.pose('pemba', 'point', { t: tHey, blend: 0.3 });
  S.look('pemba', 'eternity', { t: tHey }).turn('pemba', -45, { t: tHey, dur: 0.4 });
  S.cam({ pos: [PF[0] - 1.0, 0.62, PF[1] - 0.03], look: [PF[0], 0.58, PF[1]], fov: 40 }, { t: tHey - 0.05 });
  S.look(KIDS, 'pemba', { t: tHey + 0.2 });

  // ---------------------------------------------------------------- "Do I EVER."
  const l60 = S.at(l59.t1 + 0.25).line(60, { cam: { frame: 'eternity', size: 'CU', side: 24, height: 0.02 }, face: 'joy', energy: 1.3 });
  S.pose('eternity', 'fists', { t: l60.t0 - 0.1, blend: 0.25 });
  S.gest('eternity', 'popUp', { t: l60.t0 + 0.1, dur: 0.5 });
  S.key('shiverE', 0, { t: l60.t0 - 0.2, dur: 0.3 });
  S.sfx('whoosh', { t: l60.t1 + 0.4, gain: 0.6 }).sfx('harp_gliss_up', { t: l60.t1 + 0.2, gain: 0.4 });
  S.gfx('wash', { t: l60.t1 + 0.4, dur: 1.0, in: 0.6, out: 0.01, color: '#eaf6ff' });
  S.at(l60.t1 + 1.4);
  S.music('stop', { t: S.cursor, fadeOut: 0.4 });

  // ---------------------------------------------------------------- every frame
  const tmp = new THREE.Vector3();
  const shiverers = ['grace', 'blessing', 'eternity', 'truth'];
  S.after((t, Sc) => {
    const st = set.state;
    st.wind = Sc.val('wind', t, 0.5);
    set.update(t);
    // shivering: a quick small tremble of the whole body
    const sv = Sc.val('shiver', t, 0), sE = Sc.val('shiverE', t, 0);
    shiverers.forEach((n, i) => {
      const a = (n === 'eternity' ? sE : sv) * (n === 'truth' ? 1.4 : 1);
      if (a < 0.01 || !chars[n]) return;
      const root = chars[n].root;
      root.rotation.y += Math.sin(t * 52 + i * 2.1) * 0.012 * a;
      root.position.x += Math.sin(t * 61 + i) * 0.0035 * a;
    });
    // Eternity goes down like a bowling pin, pivoting on his heels, and gets back up
    const fall = Sc.val('fall', t, 0);
    if (fall > 0.001) { const r = chars.eternity.root; r.rotateX(-fall * Math.PI / 2 * 0.98); r.position.y += 0.1 * fall; }
    // Pemba ends up on his back, feet in the air
    const flip = Sc.val('flip', t, 0);
    if (flip > 0.001) { const r = chars.pemba.root; r.rotateX(-flip * 1.62); r.position.y += 0.22 * flip; }
    // a spray of snow kicked up behind the slide
    const sp = Sc.val('spray', t, 0);
    chars.pemba.root.getWorldPosition(tmp);
    spray.forEach((s, i) => {
      const k = ((t * 3.2 + i / spray.length) % 1);
      s.position.set(tmp.x - 0.25 - k * 0.9, 0.05 + Math.sin(k * Math.PI) * (0.12 + (i % 3) * 0.06), tmp.z + Math.sin(i * 2.3) * 0.18 * k);
      s.material.opacity = sp * (1 - k) * 0.8;
    });
  });
  S.end();
}
