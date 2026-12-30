// S01E02 Act Three, part two: home. Under the bleachers the gold fades: not a second has passed. They scramble out;
// both leaks are dripping faster. "Five minutes, scientists!" Fear explodes out from under the bleachers and swarms
// Blessing in shrieking circles (LIE #4). Grace, half its height, plants her yellow boots between them: Psalm 19:1.
// Blessing looks up, past the stain, through the high windows: the drizzle is breaking into big white clouds. He laughs.
// Fear bolts. Then Eternity moves: Mom's roasting pan goes under the drip above Blessing's poster, and his own lamp
// takes the rain. "It runs on batteries. It'll dry. Your clouds won't." LIES BUSTED 4/4.
//
// Staging (Act One's rule): the row is the stage; every camera is placed by hand.
import * as THREE from 'three';
import { SPOTS, ROW_Z, GYM, BL } from '../sets/gym.js';
import { POSES } from '../acting.js';
import { glowSprite, smooth, clamp, lerp } from '../kit.js';

export const set = 'gym';
export const episode = 's01e02';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'fear'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const G = 9.8;
const Z = ROW_Z;

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  set.root.updateMatrixWorld(true);
  const fall = (y) => Math.sqrt(2 * (GYM.h - y) / G);
  const drip = (tHit, x, z, y, o = {}) => { set.drip(tHit - fall(y), { x, z, y, size: o.size ?? 1.4 }); if (o.sfx !== false) S.sfx(o.sfx || 'plink', { t: tHit, gain: o.gain ?? 0.35, rate: o.rate ?? 1 }); };
  const KIDS = ['eternity', 'blessing', 'grace'];
  const ALL = ['eternity', 'blessing', 'grace', 'truth'];

  // ---------------------------------------------------------------- the places (as Act One left them)
  const ET0 = [-1.0, Z + 0.62], GR0 = [-0.12, Z + 0.7], TR0 = [0.36, Z + 0.84];
  const BM = [2.05, Z + 0.85];
  const GAP = [0.63, Z + 0.55];
  const UG = [0.62, -5.58], UT = [0.95, -5.66], UE = [0.08, -6.42], UB = [1.12, -6.38], SAT = [0.62, -6.95];
  const LAMP = SPOTS.lamp.clone(), DOME = LAMP.clone().add(new THREE.Vector3(0, 0.12, 0));
  const right = set.posters.blessing.userData.right; right.updateMatrixWorld(true);
  const CORNER = right.localToWorld(new THREE.Vector3(0.45 / 2 - 0.05, 0.9 / 2 - 0.05, 0.01));
  const PAN0 = [SPOTS.eternityTable.x + 0.2, 0.745, Z + 0.12];

  S.prop('pan', set.pan);
  S.put('pan', PAN0, [0, 4, 0], { t: 0 });
  for (const [n, p] of [['grace', UG], ['truth', UT], ['eternity', UE], ['blessing', UB]]) S.place(n, p[0], p[1], [SAT[0], SAT[1]]);
  S.pose(['grace', 'eternity', 'blessing'], 'kneel', { t: 0, blend: 0 });
  S.place('fear', 2.3, BL.front - 0.5, -12, { y: -1.28 });
  S.key('vis.fear', 0, { t: 0 });
  S.face(KIDS, 'awe', { t: 0, blend: 0 });
  S.look(ALL, [SAT[0], 0.15, SAT[1]], { t: 0 });
  S.key('under', 1, { t: 0 }).key('gold', 1, { t: 0 }).key('gold', 0, { t: 0.3, dur: 1.6 });
  S.key('curl', 0.82, { t: 0 }).key('clear', 0, { t: 0 }).key('flick', 0, { t: 0 }).key('fill', 0, { t: 0 }).key('swarm', 0, { t: 0 });

  // the room: walla and rain carry on
  S.sfx('gym_walla', { t: 0, gain: 0.3, dur: 120 }).sfx('rain_loop', { t: 0, gain: 0.14, dur: 120 });

  // ---------------------------------------------------------------- 1. under the bleachers: not a second has passed
  S.gfx('wash', { t: 0, dur: 1.1, in: 0.01, out: 1.0, color: '#fff1c4' });
  S.sfx('magic_sparkle_down', { t: 0.1, gain: 0.35 });
  // from the back of the hollow, looking out at their faces; the gym glows beyond them
  S.cam({ pos: [0.6, 0.72, -8.25], look: [0.62, 0.6, -5.9], fov: 48, to: { pos: [0.62, 0.72, -8.05] } }, { t: 0 });
  S.look('grace', [UG[0], 0.02, UG[1] + 0.1], { t: 0.6 });   // gold dust on her boots
  S.look('eternity', 'blessing', { t: 0.9 }).look('blessing', 'eternity', { t: 1.1 });
  S.face(KIDS, 'surprised', { t: 1.0 });
  S.gest('eternity', 'nod', { t: 1.6, dur: 0.5 });
  // scramble out
  const tOut = 2.2;
  S.sfx('rustle', { t: tOut, gain: 0.35 }).sfx('slide', { t: tOut + 0.3, gain: 0.25 });
  S.pose(['grace', 'eternity', 'blessing'], 'crouch', { t: tOut - 0.2, blend: 0.3 });
  for (const [n, d] of [['grace', 0], ['truth', 0.1], ['blessing', 0.25], ['eternity', 0.35]]) S.move(n, 0.6 + d, BL.front + 0.2, { t: tOut + d, dur: 0.5, mode: 'run' });
  // out on the gym floor: they pop up through the gap between the tables
  const tUp = tOut + 0.5;
  S.key('under', 0, { t: tUp - 0.02 });
  S.cam({ pos: [1.35, 1.05, Z + 3.0], look: [0.7, 0.75, Z - 0.2], fov: 50, to: { pos: [1.25, 1.08, Z + 2.8] } }, { t: tUp });
  const exits = [['grace', GR0, 0], ['truth', TR0, 0.2], ['blessing', BM, 0.45], ['eternity', ET0, 0.7]];
  for (const [n, p, d] of exits) {
    S.place(n, GAP[0], Z - 0.35, 0, { t: tUp - 0.01 });
    S.move(n, GAP[0] + (p[0] - GAP[0]) * 0.15, GAP[1], { t: tUp + d, dur: 0.45, mode: 'run' });
    S.move(n, p[0], p[1], { t: tUp + d + 0.45, dur: 0.6 + Math.abs(p[0] - GAP[0]) * 0.35, mode: 'run', yaw: [p[0], Z + 2] });
    if (n !== 'truth') S.pose(n, 'stand', { t: tUp + d + 0.3, blend: 0.3 });
  }
  S.look(ALL, null, { t: tUp });
  S.face(KIDS, 'worried', { t: tUp + 1.2 });
  // the leaks, faster now
  const tLeak = tUp + 1.0;
  S.look(ALL, [0.05, GYM.h, Z], { t: tLeak + 0.2 });
  // Blessing's corner, curling
  const tC = tLeak + 1.9;
  S.cam({ pos: [CORNER.x - 0.72, CORNER.y - 0.06, CORNER.z + 0.72], look: [CORNER.x - 0.12, CORNER.y - 0.12, CORNER.z], fov: 34, to: { pos: [CORNER.x - 0.64, CORNER.y - 0.06, CORNER.z + 0.62] } }, { t: tC });
  S.key('curl', 0.92, { t: tC + 0.4, dur: 1.4 });
  S.sfx('rustle', { t: tC + 0.5, gain: 0.18, rate: 1.4 });
  // a drop runs down the glass of the Sunrise Lamp; it flickers
  const tL = tC + 1.9;
  S.cam({ pos: [LAMP.x + 0.42, LAMP.y + 0.3, LAMP.z + 0.52], look: [LAMP.x, LAMP.y + 0.12, LAMP.z], fov: 34, to: { pos: [LAMP.x + 0.38, LAMP.y + 0.28, LAMP.z + 0.46] } }, { t: tL });
  drip(tL + 0.6, LAMP.x - 0.02, LAMP.z + 0.05, DOME.y + 0.1, { sfx: 'plink_glass', gain: 0.4, size: 2.2 });
  S.key('flick', 0.35, { t: tL + 0.65, dur: 0.1 }).key('flick', 0.05, { t: tL + 1.2, dur: 0.6 });

  // ---------------------------------------------------------------- 2. "Five minutes, scientists!"
  const tPA = tL + 1.9;
  S.sfx('pa_chime', { t: tPA, gain: 0.35 });
  const l95 = S.at(tPA + 1.0).line(95, { look: false, beats: false, fx: 'pa' });
  S.cam({ pos: [0.55, 1.2, Z + 2.7], look: [0.6, 1.25, Z + 0.4], fov: 52 }, { t: tPA + 0.1 });
  S.look(ALL, [3.7, 3.9, -8.6], { t: tPA + 0.3 });
  S.face(KIDS, 'worried', { t: tPA + 0.5 }).face('blessing', 'scared', { t: l95.t1 });

  // ---------------------------------------------------------------- 3. FEAR
  const tFe = l95.t1 + 0.4;
  S.key('vis.fear', 1, { t: tFe - 0.02 });
  S.place('fear', 2.0, BL.front + 0.1, 160, { t: tFe - 0.02, y: 0 });
  S.pose('fear', { spine: [20, 0, 0], neck: [12, 0, 0], head: [-6, 0, 0] }, { t: tFe - 0.02, blend: 0 });
  S.sfx('screech', { t: tFe, gain: 0.45, rate: 1.4 }).sfx('whoosh', { t: tFe, gain: 0.6, rate: 1.3 }).sfx('timpani_roll_hit', { t: tFe, gain: 0.3 });
  S.music('cue:tension', { t: tFe, gain: 0.34, fadeIn: 0.1, fadeOut: 1.5, dur: 11.4 });
  S.key('swarm', 1, { t: tFe + 0.25, dur: 0.4 });
  // circling: one lap every 0.9 s, a whoosh each time it passes behind him
  for (let k = 0; k < 13; k++) S.sfx('whoosh', { t: tFe + 0.6 + k * 0.9, gain: 0.22, rate: 1.5 + 0.1 * (k % 3) });
  S.cam({ pos: [BM[0] - 1.15, 1.15, BM[1] + 2.1], look: [BM[0] + 0.05, 1.0, BM[1] + 0.2], fov: 50 }, { t: tFe - 0.1 });
  S.pose('blessing', 'handsFace', { t: tFe + 0.4, blend: 0.25 });
  S.face('blessing', 'scared', { t: tFe + 0.3 });
  S.look('blessing', [BM[0] - 0.2, 0.2, BM[1] + 0.5], { t: tFe + 0.6 });
  S.look(['grace', 'eternity', 'truth'], 'blessing', { t: tFe + 0.3 });
  S.face(['grace', 'eternity'], 'scared', { t: tFe + 0.3 });
  const l96 = S.at(tFe + 0.8).line(96, { look: false, beats: false, energy: 1.6 });
  // close on Blessing, shrinking, Fear's blur whipping past
  S.cam({ pos: [BM[0] + 0.5, 0.74, BM[1] + 0.95], look: [BM[0], 1.0, BM[1]], fov: 38, to: { pos: [BM[0] + 0.45, 0.72, BM[1] + 0.85], fov: 34 } }, { t: at(l96, 96, /Give/i) - 0.3 });
  S.pose('blessing', { ...POSES.handsFace, spine: [10, 0, 0], neck: [5, 0, 0] }, { t: at(l96, 96, /Give/i), blend: 0.5 });
  // GRRRRR: Truth
  const tGr = at(l96, 96, /hopeless/i);
  const TG = [BM[0] - 1.15, BM[1] + 0.45];
  S.move('truth', TG[0], TG[1], { t: tGr - 1.4, dur: 0.7, mode: 'run', yaw: [BM[0], TG[1]] });
  S.pose('truth', 'growl', { t: tGr - 0.6, blend: 0.2 }).sfx('dog_growl', { t: tGr - 0.4, gain: 0.6 });
  S.look('truth', 'fear', { t: tGr - 0.6 });
  S.gfx('lie', { t: l96.t1 + 0.2, dur: 1.8, sub: 'LIE #4: "It\'s hopeless."' }).sfx('lie_buzz', { t: l96.t1 + 0.2, gain: 0.5 });
  S.cam({ pos: [TG[0] + 0.45, 0.5, TG[1] + 1.55], look: [TG[0] + 0.6, 0.74, TG[1] - 0.2], fov: 52 }, { t: l96.t1 - 0.6 });

  // ---------------------------------------------------------------- 4. Grace plants her yellow boots
  const tGo = l96.t1 + 1.9;
  const FS = [BM[0] + 0.1, BM[1] + 1.4], GG = [BM[0] + 0.02, BM[1] + 0.62];
  S.key('swarm', 0, { t: tGo + 0.6, dur: 0.5, ease: 'out' });
  S.place('fear', FS[0], FS[1], [GG[0], GG[1]], { t: tGo });
  S.move('grace', GG[0], GG[1], { t: tGo, dur: 1.0, yaw: [FS[0], FS[1]] });
  S.sfx('footsteps_wood', { t: tGo, dur: 1.0, gain: 0.3, rate: 1.4 });
  S.look('grace', 'fear', { t: tGo + 0.2 });
  S.face('grace', 'brave', { t: tGo + 0.3 });
  S.pose('grace', 'fists', { t: tGo + 1.0, blend: 0.25 });
  S.gest('grace', 'hop', { t: tGo + 1.05, dur: 0.3, amt: 0.4 }).sfx('footsteps_wood', { t: tGo + 1.2, dur: 0.35, gain: 0.45, rate: 0.8 });
  S.pose('truth', 'stand', { t: tGo + 0.4, blend: 0.4 });
  S.look('fear', 'grace', { t: tGo + 1.1 });
  S.pose('fear', { spine: [30, 0, 0], neck: [20, 0, 0], head: [-14, 0, 0] }, { t: tGo + 1.1, blend: 0.3 });
  // the wide two-shot in profile: a six-year-old, half Fear's height, standing her ground
  S.cam({ pos: [GG[0] - 2.1, 0.95, (GG[1] + FS[1]) / 2 + 0.1], look: [GG[0] + 0.05, 0.95, (GG[1] + FS[1]) / 2], fov: 42 }, { t: tGo + 0.2 });
  const e97 = L[97].words.length;
  const l97 = S.at(tGo + 1.7).line(97, { look: false, face: 'brave', energy: 1.15,
    cam: { pos: [GG[0] + 0.75, 0.72, GG[1] + 0.55], look: [GG[0], 0.86, GG[1]], fov: 40 } });
  S.gfx('verse', { t: l97.t0 - 0.3, dur: L[97].dur + 1.0, text: 'The heavens declare the glory of God; and the firmament sheweth his handywork.', ref: 'Psalm 19:1', words: vw(97, 0, e97, 0.3) });
  // over her shoulder, up at it: Fear flinching from a six-year-old
  S.cam({ frame: 'fear', size: 'MCU', side: 25, height: -0.3, fov: 42 }, { t: at(l97, 97, /firmament/i) - 0.3 });
  S.gest('fear', 'flinch', { t: at(l97, 97, /glory/i), dur: 0.35 }).gest('fear', 'shake', { t: at(l97, 97, /firmament/i), dur: 0.6 });
  S.gest('fear', 'flinch', { t: at(l97, 97, /handywork/i), dur: 0.4 });

  // ---------------------------------------------------------------- 5. Blessing looks up: the sky is clearing
  const tLook = l97.t1 + 0.4;
  S.pose('blessing', 'stand', { t: tLook - 0.2, blend: 0.6 });
  S.face('blessing', 'surprised', { t: tLook });
  S.look('blessing', [BM[0] - 0.6, 5.0, GYM.z0], { t: tLook + 0.3 });
  S.key('clear', 1, { t: tLook + 0.4, dur: 5.0, ease: 'inOut' });
  S.music('cue:wonder', { t: tLook + 0.3, gain: 0.3, fadeIn: 2.0, fadeOut: 2.0, dur: 13 });
  S.sfx('harp_gliss_up', { t: tLook + 0.6, gain: 0.3 });
  // his eyes: past the stain, through the high windows
  S.cam({ pos: [BM[0] - 0.4, 1.5, Z - 0.75], look: [BM[0] - 1.0, 4.7, GYM.z0], fov: 44, to: { look: [BM[0] - 1.1, 5.0, GYM.z0], fov: 38 } }, { t: tLook + 0.5 });
  // and his face, from down behind his table, as the light comes in
  S.cam({ pos: [BM[0] - 0.28, 0.98, Z + 0.24], look: [BM[0] - 0.02, 1.22, BM[1]], fov: 42, to: { pos: [BM[0] - 0.26, 0.98, Z + 0.28] } }, { t: tLook + 4.0 });
  S.face('blessing', 'awe', { t: tLook + 2.0 });
  // "'The heavens declare'... even the leaky ones." (the start of a laugh)
  const l98 = S.at(tLook + 5.2).line(98, { look: false, face: 'happy', energy: 0.8 });
  S.look('blessing', 'grace', { t: at(l98, 98, /even/i) - 0.2 });
  S.turn('grace', [BM[0], BM[1]], { t: l98.t0 + 0.4, dur: 0.5 }).look('grace', 'blessing', { t: l98.t0 + 0.4 });
  S.face('grace', 'happy', { t: l98.t1 });
  // "It's a CLOUD poster, Grace. And it's raining on it..." (laughing for real)
  const l99 = S.at(l98.t1 + 0.3).line(99, { look: false, face: 'joy', energy: 1.4,
    cam: { pos: [BM[0] - 0.35, 1.05, BM[1] + 1.4], look: [BM[0] + 0.02, 1.0, BM[1] + 0.3], fov: 40 } });
  S.pose('blessing', { ...POSES.stand, armR: W('world', [CORNER.x, CORNER.y - 0.1, CORNER.z + 0.05], [0.5, -1, 0.2], [0, -80, 0]) }, { t: at(l99, 99, /CLOUD/i) - 0.1, blend: 0.3 });
  S.pose('blessing', 'stand', { t: at(l99, 99, /raining/i), blend: 0.5 });
  S.gest('blessing', 'bounce', { t: at(l99, 99, /most/i), dur: 1.2, amt: 0.6 });
  S.gest('grace', 'bounce', { t: at(l99, 99, /raining/i), dur: 1.4, amt: 0.7 }).face('grace', 'joy', { t: at(l99, 99, /raining/i) });
  S.pose('grace', 'stand', { t: l99.t0, blend: 0.5 });
  // Fear looks from one to the other, panics, and bolts under the bleachers
  S.look('fear', 'blessing', { t: at(l99, 99, /raining/i) }).look('fear', 'grace', { t: at(l99, 99, /most/i) });
  S.gest('fear', 'shake', { t: at(l99, 99, /most/i) + 0.4, dur: 0.6 });
  const tBolt = l99.t1 + 0.2;
  S.move('fear', 2.3, BL.front - 0.3, { t: tBolt, dur: 0.55, mode: 'run' });
  S.key('vis.fear', 0, { t: tBolt + 0.55 });
  S.sfx('screech', { t: tBolt, gain: 0.3, rate: 1.8 }).sfx('whoosh', { t: tBolt + 0.1, gain: 0.5 });
  S.cam({ pos: [BM[0] - 1.3, 1.2, BM[1] + 2.4], look: [BM[0] + 0.1, 0.9, BM[1] - 0.6], fov: 50 }, { t: tBolt - 0.15 });
  S.look(['grace', 'blessing', 'truth'], [2.3, 0.4, BL.front], { t: tBolt + 0.2 });
  S.gest('truth', 'bark', { t: tBolt + 0.3, dur: 0.4 }).sfx('dog_bark', { t: tBolt + 0.3, gain: 0.4 });
  const tBu = tBolt + 0.9;
  S.gfx('busted', { t: tBu, dur: 2.2, sub: 'LIES #1 & #4: "Everyone will laugh at you." "It\'s hopeless."' });
  S.gfx('verse', { t: tBu + 2.3, dur: 4.2, text: 'There is no fear in love; but perfect love casteth out fear.', ref: '1 John 4:18' });
  S.look(['grace', 'blessing'], 'grace', { t: tBu + 0.4 }).look('grace', 'blessing', { t: tBu + 0.4 });
  S.face(['grace', 'blessing'], 'joy', { t: tBu });

  // ---------------------------------------------------------------- 6. And then Eternity moves (play it small; no swell)
  const tE = tBu + 5.8;
  S.face('eternity', 'thinking', { t: tE - 1.0 });
  S.cam({ pos: [-0.35, 1.25, Z + 2.2], look: [-1.0, 1.0, Z + 0.3], fov: 40 }, { t: tE - 0.6 });
  S.look('eternity', [PAN0[0], PAN0[1], PAN0[2]], { t: tE - 0.4 });
  S.move('eternity', PAN0[0] + 0.05, Z + 0.5, { t: tE, dur: 0.6, yaw: 180 });
  S.pose('eternity', 'holdLamp', { t: tE + 0.6, blend: 0.4 });
  S.hold('pan', 'eternity', 'chest', { t: tE + 0.85, off: [0, -0.26, 0.34], rot: [0, 0, 0] });
  S.sfx('bonk', { t: tE + 0.85, gain: 0.2, rate: 0.8 });
  // he looks at his lamp one last time (from beside it: its glow on his face)
  S.look('eternity', [LAMP.x, LAMP.y + 0.12, LAMP.z], { t: tE + 1.2 });
  S.cam({ frame: 'eternity', size: 'MCU', side: 20, height: -0.25, fov: 34 }, { t: tE + 1.3 });
  S.sfx('heartbeat', { t: tE + 1.4, gain: 0.15 });
  // then carries the pan across; Blessing, Grace and Truth make room
  const BM2 = [BM[0] - 0.5, BM[1] + 0.3], GG2 = [BM[0] - 0.85, BM[1] + 0.7], TR2 = [BM[0] - 1.3, BM[1] + 0.72];
  const EB = [CORNER.x + 0.08, CORNER.z + 0.5], E2 = [BM2[0] + 1.0, BM2[1] + 0.1];
  S.move('eternity', EB[0], EB[1], { t: tE + 2.8, dur: 2.0, yaw: 180 });
  S.look('eternity', [CORNER.x, CORNER.y, CORNER.z], { t: tE + 2.8 });
  S.cam({ pos: [0.9, 1.25, Z + 2.65], look: [0.9, 1.0, Z + 0.45], fov: 52, to: { pos: [1.3, 1.28, Z + 2.65], look: [1.45, 1.1, Z + 0.45] } }, { t: tE + 2.7 });
  S.move('blessing', BM2[0], BM2[1], { t: tE + 3.0, dur: 0.6, yaw: [EB[0], EB[1]] });
  S.move('grace', GG2[0], GG2[1], { t: tE + 3.1, dur: 0.8, yaw: [EB[0], EB[1]] });
  S.move('truth', TR2[0], TR2[1], { t: tE + 3.2, dur: 0.6, yaw: [EB[0], EB[1]] });
  S.look(['grace', 'blessing', 'truth'], 'eternity', { t: tE + 3.3 });
  S.face(['grace', 'blessing'], 'surprised', { t: tE + 3.6 });
  // up it goes: Mom's roasting pan, balanced on top of the poster, right under the drip
  const tDown = tE + 5.2;
  const pq = right.getWorldQuaternion(new THREE.Quaternion());
  const PYAW = THREE.MathUtils.radToDeg(new THREE.Euler().setFromQuaternion(pq, 'YXZ').y);
  const along = new THREE.Vector3(1, 0, 0).applyQuaternion(pq).setY(0).normalize();
  const PAN1 = [CORNER.x - 0.03 * along.x, CORNER.y + 0.055, CORNER.z - 0.03 * along.z];
  const hand = (s) => [PAN1[0] + s * 0.24 * along.x, PAN1[1] + 0.1, PAN1[2] + s * 0.24 * along.z + 0.04];
  S.pose('eternity', { ...POSES.stand, armR: W('world', hand(1), [0.5, -1, 0.2], [0, -80, 0]), armL: W('world', hand(-1), [0.5, -1, 0.2], [0, -80, 0]) }, { t: tDown - 0.5, blend: 0.45 });
  S.put('pan', [EB[0], 0.92, EB[1] - 0.34], [0, 0, 0], { t: tDown - 0.45 });
  S.put('pan', PAN1, [0, PYAW, 0], { t: tDown - 0.44, dur: 0.5, arc: 0.06 });
  S.pose('eternity', 'stand', { t: tDown + 0.35, blend: 0.4 });
  S.sfx('bonk', { t: tDown + 0.05, gain: 0.25, rate: 0.75 });
  S.cam({ pos: [3.35, 1.3, Z + 2.3], look: [2.15, 1.35, Z + 0.45], fov: 44 }, { t: tDown - 0.9 });
  S.move('eternity', E2[0], E2[1], { t: tDown + 0.6, dur: 0.6, yaw: [BM2[0], BM2[1]] });
  S.key('curl', 0.92, { t: tDown }).key('fill', 0.12, { t: tDown + 0.5, dur: 6 }).key('fill', 0.3, { t: tDown + 6.5, dur: 20 });
  // plink... plink... into the pan; the poster is safe
  S.cam({ pos: [PAN1[0] - 0.55, PAN1[1] + 0.38, PAN1[2] + 0.6], look: [PAN1[0], PAN1[1] - 0.06, PAN1[2]], fov: 36 }, { t: tDown + 0.45 });
  for (let k = 0; k < 16; k++) drip(tDown + 1.0 + k * 1.7, PAN1[0], PAN1[2], PAN1[1] + 0.03, { sfx: 'plink', gain: 0.3, rate: 0.82 });
  // and on Eternity's table, the lamp takes the rain
  const tLm = tDown + 3.2;
  S.cam({ pos: [LAMP.x + 0.5, LAMP.y + 0.32, LAMP.z + 0.6], look: [LAMP.x, LAMP.y + 0.14, LAMP.z], fov: 32 }, { t: tLm - 0.3 });
  drip(tLm + 0.3, LAMP.x + 0.02, LAMP.z + 0.04, DOME.y + 0.1, { sfx: 'plink_glass', gain: 0.45, size: 2.4 });
  S.key('flick', 0.6, { t: tLm + 0.35, dur: 0.1 }).key('flick', 0.2, { t: tLm + 0.9, dur: 0.5 });
  drip(tLm + 1.7, LAMP.x - 0.01, LAMP.z + 0.02, DOME.y + 0.1, { sfx: 'plink_glass', gain: 0.4, size: 2.0 });
  S.key('flick', 0.55, { t: tLm + 1.75, dur: 0.1 }).key('flick', 0.35, { t: tLm + 2.2, dur: 0.6 });

  // "Eternity. Your lamp." (quiet; over his big brother's shoulder)
  const l100 = S.at(tLm + 3.0).line(100, { look: false, face: 'worried', energy: 0.45,
    cam: { ots: ['eternity', 'blessing'], back: 0.5, wide: 0.3, height: 0.0, fov: 32 } });
  S.look('blessing', 'eternity', { t: l100.t0 - 0.3 });
  S.look('eternity', 'blessing', { t: l100.t0 + 0.4 });
  // "It runs on batteries. It'll dry." (shrugging; he means it)
  const ECAM = { ots: ['blessing', 'eternity'], back: 0.5, wide: 0.28, height: 0.12, fov: 30 };
  const l101 = S.at(l100.t1 + 0.4).line(101, { look: false, face: 'calm', energy: 0.6, cam: ECAM });
  S.gest('eternity', 'shrugG', { t: l101.t0 + 0.1, dur: 0.9 });
  // "Your clouds won't."
  const l102 = S.at(l101.t1 + 0.6).line(102, { look: false, face: 'happy', energy: 0.55, cam: { ...ECAM, fov: 26, push: 0.15 } });
  S.look('eternity', [CORNER.x, CORNER.y, CORNER.z], { t: l102.t0 - 0.2 }).look('eternity', 'blessing', { t: l102.t1 + 0.2 });
  // Blessing's face: now the music
  const tF = l102.t1 + 0.5;
  S.cam({ pos: [BM2[0] + 0.5, 1.15, BM2[1] + 0.72], look: [BM2[0], 1.12, BM2[1]], fov: 30, to: { pos: [BM2[0] + 0.45, 1.15, BM2[1] + 0.64] } }, { t: tF });
  S.face('blessing', 'awe', { t: tF + 0.2 }).face('blessing', 'happy', { t: tF + 1.6 });
  S.music('cue:home', { t: tF + 0.1, gain: 0.32, fadeIn: 1.5, fadeOut: 2.0, dur: 10 });
  S.gfx('score', { t: tF + 1.8, dur: 4.2, n: 4, tick: 0.7 });
  S.sfx('ding_correct', { t: tF + 2.5, gain: 0.3 });
  S.cam({ pos: [1.8, 1.3, Z + 3.1], look: [1.75, 1.05, Z + 0.6], fov: 46, to: { pos: [1.8, 1.36, Z + 3.4] } }, { t: tF + 3.4 });
  const tEnd = tF + 6.5;
  S.at(tEnd).end();

  // the leaks, all the way through: Blessing's corner (until the pan goes up), the lamp, Grace's table
  for (let tt = tLeak + 0.4; tt < tDown - 0.3; tt += 1.7) drip(tt, CORNER.x, CORNER.z + 0.02, CORNER.y, { sfx: 'pat_paper', gain: 0.25 });
  for (let tt = tLeak + 1.1, k = 0; tt < tEnd; tt += 2.3, k++) if (tt < tLm - 0.8 || tt > tLm + 2.6) drip(tt, LAMP.x + 0.01, LAMP.z + 0.03, DOME.y + 0.07, { sfx: 'plink_glass', gain: 0.2 });
  for (let tt = tLeak + 0.8, k = 0; tt < tEnd; tt += 2.1, k++) drip(tt, 0.05 + 0.15 * Math.sin(k * 2.1), Z + 0.12, 0.565, { gain: 0.14, rate: 1 + 0.1 * (k % 3) });

  // ---------------------------------------------------------------- every frame
  const gold = glowSprite('#ffd36a', 1.6, 0); gold.position.set(SAT[0], 0.3, SAT[1] + 0.2); set.root.add(gold);
  const dust = new THREE.Group(); set.root.add(dust);
  for (let i = 0; i < 14; i++) { const s = glowSprite('#ffe08a', 0.035, 0); s.userData = { a: i * 2.4, r: 0.04 + (i % 4) * 0.03, h: (i % 5) * 0.025 }; dust.add(s); }
  const fearR = new THREE.Vector3();
  S.after((t, Sc) => {
    // under the bleachers, the gold fading
    const u = Sc.val('under', t, 0), gk = Sc.val('gold', t, 0);
    set.under(u);
    if (u > 0.01) { set.lights.underLight.position.set(0.4, 1.15, -5.7); set.lights.underLight.intensity = u * 0.5 + gk * 1.5; }
    gold.material.opacity = gk * 0.5;
    const gb = chars.grace ? chars.grace.root.position : null;
    dust.children.forEach((s, i) => { const d = s.userData; s.material.opacity = gk * (0.5 + 0.5 * Math.sin(t * 9 + i)) * (u > 0.5 ? 1 : 0); if (gb) s.position.set(gb.x + Math.cos(d.a + t) * d.r, 0.03 + d.h + 0.05 * gk, gb.z + Math.sin(d.a + t) * d.r); });
    // the sky through the high windows
    set.clear(Sc.val('clear', t, 0), t);
    // the lamp: lit, then wet and flickering
    set.lamp.userData.set({ glow: 0.8, rainbow: 0, sweep: 0, spark: -1, smoke: -1, flicker: Sc.val('flick', t, 0), t });
    set.posters.blessing.userData.curl(Sc.val('curl', t, 0.82));
    set.pan.userData.fill(Sc.val('fill', t, 0));
    // Fear's swarm: jittery, shrieking ellipses round Blessing
    const sw = Sc.val('swarm', t, 0), fr = chars.fear && chars.fear.root;
    if (fr && sw > 0.001) {
      const a = t * 7.0 + 0.6 * Math.sin(t * 13), rx = 0.95 + 0.08 * Math.sin(t * 17), rz = 0.62 + 0.06 * Math.sin(t * 11);
      fearR.set(BM[0] + Math.cos(a) * rx, 0.05 * Math.abs(Math.sin(t * 21)), BM[1] + 0.32 + Math.sin(a) * rz);
      fr.position.lerp(fearR, sw);
      const yaw = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz);
      fr.rotation.set(0, lerp(fr.rotation.y, yaw, sw), -0.35 * sw);
    }
  });
}
