// S01E02 Act Four, by the doors: Mr. Baxter in his raincoat, tool bag over his shoulder, about to climb onto the roof
// in the last of the drizzle. "Mr. Baxter? Could we pray for you before you go up?" He blinks, takes off his cap: "I'd
// like that." The family gathers round; Grace takes his hand without asking. Dad prays, simply. "Amen." The cap goes
// back on: "Best start I've had all week." He hits the push bar and the daylight and the rain come in.
//
// [[His own faith isn't stated. They pray for him because he serves them. Keep it natural and unforced.]]
import * as THREE from 'three';
import { ROW_Z, GYM, rosette, toolBag, workCap } from '../sets/gym.js';
import { POSES } from '../acting.js';

export const set = 'gym';
export const episode = 's01e02';
export const cast = ['dad', 'mom', 'eternity', 'blessing', 'grace', 'truth', 'baxter'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const yawTo = (a, b) => THREE.MathUtils.radToDeg(Math.atan2(b[0] - a[0], b[1] - a[1]));
const FAM = ['dad', 'mom', 'eternity', 'blessing', 'grace'];

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  set.root.updateMatrixWorld(true);

  // ---------------------------------------------------------------- the circle by the doors
  const C = [GYM.x1 - 2.15, -0.6], R = 0.72;
  const ring = (deg, r = R) => [C[0] + r * Math.cos(deg * Math.PI / 180), C[1] + r * Math.sin(deg * Math.PI / 180)];
  const SPOT = { baxter: ring(0), grace: ring(-52), blessing: ring(-108), dad: ring(180), eternity: ring(125), mom: ring(62), truth: ring(-80, 0.98) };
  const BX = SPOT.baxter, DOOR = [GYM.x1 - 0.32, C[1]];
  // where they arrive (Dad out front)
  const ARR = { dad: [C[0] - 0.4, C[1] - 0.05], mom: [C[0] - 0.85, C[1] + 0.48], eternity: [C[0] - 1.05, C[1] - 0.55], blessing: [C[0] - 1.25, C[1] + 0.05],
    grace: [C[0] - 0.75, C[1] - 0.72], truth: [C[0] - 1.1, C[1] - 0.98] };
  const START = Object.fromEntries(Object.entries(ARR).map(([n, p]) => [n, [p[0] - 2.2, p[1] + 0.25]]));
  for (const n of [...FAM, 'truth']) S.place(n, START[n][0], START[n][1], 90);
  S.place('baxter', BX[0], BX[1], 90);
  S.face(FAM, 'happy', { t: 0, blend: 0 }).face('baxter', 'focused', { t: 0, blend: 0 });
  S.look(FAM, 'baxter', { t: 0.3 }).look('baxter', [DOOR[0], 1.2, DOOR[1]], { t: 0 });
  S.key('cap', 1, { t: 0 });

  // props: his tool bag, his cap (the one he takes off), Blessing's ribbon and Truth's rosette
  const bag = toolBag(), blue = rosette(), gold = rosette({ r: 0.1, color: '#E8B020', rim: '#fff1b0', text: ['★ ★ ★', 'PARTICIPANT'], ink: '#7a4a00', tails: 2.0 });
  const capCol = chars.baxter && chars.baxter.meshes.cap ? '#' + chars.baxter.meshes.cap.material.color.getHexString() : '#2f4a6a';
  const cap = workCap(capCol);
  set.root.add(bag, blue, gold, cap);
  S.prop('bag', bag).prop('blue', blue).prop('gold', gold).prop('cap', cap).prop('pan', set.pan);
  S.hold('bag', 'baxter', 'chest', { t: 0, off: [0.2, -0.12, -0.16], rot: [0, 90, 10] });
  S.hold('blue', 'blessing', 'chest', { t: 0, off: [0.07, 0.07, 0.15] });
  S.hold('gold', 'truth', 'chest', { t: 0, off: [0, -0.02, 0.17] });
  S.put('cap', [0, -5, 0], [0, 0, 0], { t: 0 });
  S.put('pan', [0, -5, 0], [0, 0, 0], { t: 0 });

  // the room, and the rain outside the doors
  S.sfx('rain_loop', { t: 0, gain: 0.1, dur: 60 });

  // ---------------------------------------------------------------- 1. across the gym
  S.cam({ pos: [C[0] - 1.6, 1.45, C[1] + 2.4], look: [C[0] + 0.3, 1.05, C[1]], fov: 46, to: { pos: [C[0] - 1.3, 1.42, C[1] + 2.2] } }, { t: 0 });
  for (const [n, d] of [['dad', 0], ['mom', 0.15], ['grace', 0.1], ['eternity', 0.25], ['blessing', 0.3], ['truth', 0.2]]) {
    S.move(n, ARR[n][0], ARR[n][1], { t: 0.1 + d, dur: 1.9, yaw: yawTo(ARR[n], BX) });
  }
  S.sfx('footsteps_wood', { t: 0.1, dur: 2.0, gain: 0.25 });
  // pulling on his raincoat
  S.pose('baxter', { ...POSES.stand, armR: W('chest', [-0.12, 0.2, 0.08], [0.5, -1, -0.3], [0, -60, 0]), armL: W('chest', [0.1, 0.1, 0.1], [0.5, -1, 0.2], [0, -60, 0]) }, { t: 0, blend: 0 });
  S.gest('baxter', 'shrugG', { t: 0.4, dur: 0.8 }).sfx('rustle', { t: 0.3, gain: 0.3 });
  S.pose('baxter', 'stand', { t: 1.3, blend: 0.5 });

  // ---------------------------------------------------------------- 2. "Mr. Baxter? Could we pray for you before you go up?"
  const l120 = S.at(2.3).line(120, { look: false, face: 'calm', energy: 0.55, cam: { ots: ['baxter', 'dad'], back: 0.5, wide: 0.3, height: 0.0, fov: 32 } });
  S.turn('baxter', ARR.dad, { t: at(l120, 120, /Could/i) - 0.3, dur: 0.6 }).look('baxter', 'dad', { t: at(l120, 120, /Could/i) - 0.3 });
  S.face('baxter', 'surprised', { t: at(l120, 120, /pray/i) });
  // he blinks; then he takes off his cap
  const BXCAM = { ots: ['dad', 'baxter'], back: 0.5, wide: 0.3, height: 0.02, fov: 30 };
  S.cam(BXCAM, { t: l120.t1 + 0.15 });
  const tCap = l120.t1 + 1.1;
  S.face('baxter', 'sheepish', { t: tCap - 0.5 });
  S.pose('baxter', { ...POSES.stand, armL: W('eyes', [0.03, 0.2, 0.07], [0.5, -1, 0.2], [0, -60, 0]) }, { t: tCap - 0.35, blend: 0.3 });
  S.key('cap', 0, { t: tCap });
  S.hold('cap', 'baxter', 'L', { t: tCap, off: [0, -0.02, 0.07], rot: [-90, 0, 0] });
  S.pose('baxter', { ...POSES.stand, head: [6, 0, 0], armL: W('chest', [0.04, -0.06, 0.2], [0.5, -1, 0.2], [0, -80, 0]) }, { t: tCap + 0.25, blend: 0.45 });
  S.sfx('rustle', { t: tCap, gain: 0.18, rate: 1.4 });
  const l121 = S.at(tCap + 1.0).line(121, { who: 'baxter', look: false, face: 'happy', energy: 0.45 });

  // ---------------------------------------------------------------- 3. the family gathers round; Grace takes his hand
  const tG = l121.t1 + 0.35;
  for (const [n, d] of [['dad', 0.1], ['mom', 0], ['grace', 0.05], ['eternity', 0.2], ['blessing', 0.15], ['truth', 0.25]]) {
    S.move(n, SPOT[n][0], SPOT[n][1], { t: tG + d, dur: 1.1, yaw: yawTo(SPOT[n], C) });
  }
  S.turn('baxter', C, { t: tG + 0.2, dur: 0.5 });
  S.cam({ pos: [C[0] - 0.2, 2.9, C[1] + 2.6], look: [C[0], 0.8, C[1]], fov: 46, to: { pos: [C[0] - 0.45, 2.95, C[1] + 2.45] } }, { t: tG - 0.1 });
  const B3 = new THREE.Vector3(BX[0], 0, BX[1]), G3 = new THREE.Vector3(SPOT.grace[0], 0, SPOT.grace[1]);
  const H = B3.clone().lerp(G3, 0.45); H.y = 0.76;
  const out = new THREE.Vector3(H.x - C[0], 0, H.z - C[1]).normalize();
  H.addScaledVector(out, 0.02);
  const tHand = tG + 1.4;
  S.look('grace', 'baxter', { t: tG + 0.9 });
  S.pose('grace', { ...POSES.stand, armL: W('world', [H.x, H.y, H.z], [-0.5, -1, 0.2], [0, 80, 0]) }, { t: tHand, blend: 0.3 });
  S.pose('baxter', { ...POSES.stand, chest: [8, 0, -5], head: [6, 0, 0], armR: W('world', [H.x, H.y + 0.03, H.z], [0.5, -1, 0.2], [0, -80, 0]), armL: W('chest', [0.04, -0.06, 0.2], [0.5, -1, 0.2], [0, -80, 0]) }, { t: tHand + 0.1, blend: 0.3 });
  S.look('baxter', 'grace', { t: tHand + 0.2 }).face('baxter', 'happy', { t: tHand + 0.4 });

  // ---------------------------------------------------------------- 4. the prayer (simple and warm)
  const tPr = tHand + 1.5;
  S.music('cue:prayer', { t: tPr - 1.4, gain: 0.18, fadeIn: 2.0, fadeOut: 3.0, dur: 21 });
  // the room hushes a little for the prayer
  S.sfx('gym_walla', { t: 0, gain: 0.2, dur: tPr - 0.6 }).sfx('gym_walla', { t: tPr - 0.9, gain: 0.08, dur: 40 });
  const bowed = { neck: [16, 0, 0], head: [12, 0, 0] };
  S.pose(['dad', 'mom', 'eternity', 'blessing'], { ...POSES.pray, neck: [12, 0, 0], head: [16, 0, 0] }, { t: tPr - 0.5, blend: 0.6 });
  S.pose('grace', { ...POSES.stand, ...bowed, armL: W('world', [H.x, H.y, H.z], [-0.5, -1, 0.2], [0, 80, 0]) }, { t: tPr - 0.5, blend: 0.6 });
  S.pose('baxter', { ...POSES.stand, ...bowed, chest: [8, 0, -5], armR: W('world', [H.x, H.y + 0.03, H.z], [0.5, -1, 0.2], [0, -80, 0]), armL: W('chest', [0.04, -0.06, 0.2], [0.5, -1, 0.2], [0, -80, 0]) }, { t: tPr - 0.3, blend: 0.6 });
  S.pose('truth', 'bow', { t: tPr - 0.2, blend: 0.5 });
  S.look([...FAM, 'baxter'], null, { t: tPr - 0.6 });
  S.face([...FAM, 'baxter'], 'prayer', { t: tPr - 0.4, blend: 0.5 });
  const l122 = S.at(tPr).line(122, { look: false, beats: false, energy: 0.5 });
  S.face('dad', 'prayer', { t: l122.t0, blend: 0.3 });
  // from above, the circle turning slowly
  S.cam({ pos: [C[0] + 0.35, 3.7, C[1] + 1.05], look: [C[0], 0.55, C[1]], fov: 50, to: { pos: [C[0] - 0.4, 3.7, C[1] + 1.0] } }, { t: tPr - 0.6 });
  // "Keep his feet steady on that roof": his face, eyes closed
  S.cam({ pos: [C[0] + 0.12, 1.32, C[1] + 0.24], look: [BX[0], 1.5, BX[1]], fov: 34, to: { pos: [C[0] + 0.2, 1.33, C[1] + 0.2] } }, { t: at(l122, 122, /Keep/i) - 0.25 });
  // "keep him safe in the rain": her small hand in his
  const HC = H.clone().addScaledVector(out, -0.72); HC.y = H.y + 0.2;
  S.cam({ pos: [HC.x, HC.y, HC.z], look: [H.x, H.y + 0.03, H.z], fov: 38, to: { pos: [HC.x + out.x * 0.08, HC.y, HC.z + out.z * 0.08] } }, { t: at(l122, 122, /keep/i, 17) - 0.25 });
  // "and bless him today. In Jesus' name, amen.": across the circle, the doors behind him
  const WIDE = { pos: [C[0] - 1.9, 2.0, C[1] + 0.5], look: [C[0] + 0.55, 1.0, C[1] - 0.1], fov: 40 };
  S.cam(WIDE, { t: at(l122, 122, /bless/i) - 0.3 });
  const l123 = S.at(l122.t1 + 0.2).line(123, { who: ['dad', 'mom', 'eternity', 'blessing', 'grace', 'baxter'], look: false, beats: false, energy: 0.5 });
  const tUp = l123.t1 + 0.2;
  S.pose(['dad', 'mom', 'eternity', 'blessing'], 'stand', { t: tUp, blend: 0.6 });
  S.pose('truth', 'sit', { t: tUp + 0.2, blend: 0.5 });
  S.face(FAM, 'happy', { t: tUp, blend: 0.5 });
  S.look(FAM, 'baxter', { t: tUp + 0.2 });

  // ---------------------------------------------------------------- 5. the cap goes back on
  const tOn = tUp + 0.6;
  S.cam(BXCAM, { t: tUp + 0.1 });
  S.face('baxter', 'happy', { t: tUp });
  S.look('baxter', 'dad', { t: tUp + 0.2 });
  S.pose('baxter', { ...POSES.stand, chest: [8, 0, -5], armR: W('world', [H.x, H.y + 0.03, H.z], [0.5, -1, 0.2], [0, -80, 0]), armL: W('eyes', [0.03, 0.2, 0.07], [0.5, -1, 0.2], [0, -60, 0]) }, { t: tOn - 0.35, blend: 0.35 });
  S.put('cap', [0, -5, 0], [0, 0, 0], { t: tOn, hide: true });
  S.key('cap', 1, { t: tOn });
  S.pose('baxter', { ...POSES.stand, chest: [8, 0, -5], armR: W('world', [H.x, H.y + 0.03, H.z], [0.5, -1, 0.2], [0, -80, 0]) }, { t: tOn + 0.25, blend: 0.4 });
  // "Best start I've had all week." (moved)
  const l124 = S.at(tOn + 0.55).line(124, { who: 'baxter', look: false, face: 'happy', energy: 0.5 });
  S.gest('baxter', 'nod', { t: l124.t1 - 0.2, dur: 0.6, amt: 0.6 });
  S.face('grace', 'joy', { t: l124.t1 });

  // ---------------------------------------------------------------- 6. out into the rain
  const tGo = l124.t1 + 0.6;
  S.pose('grace', 'stand', { t: tGo, blend: 0.4 });
  // a hand on her head, then he goes
  const GH = [SPOT.grace[0] + 0.04, 1.06, SPOT.grace[1] + 0.02];
  S.pose('baxter', { ...POSES.stand, armR: W('world', GH, [0.5, -1, 0.2], [0, -80, 0]) }, { t: tGo, blend: 0.3 });
  S.face('grace', 'joy', { t: tGo + 0.2 }).gest('grace', 'bounce', { t: tGo + 0.4, dur: 0.6, amt: 0.4 });
  S.pose('baxter', 'stand', { t: tGo + 0.8, blend: 0.4 });
  S.cam({ pos: [C[0] + 0.4, 1.4, C[1] + 2.3], look: [DOOR[0] - 0.6, 1.15, DOOR[1] - 0.2], fov: 42 }, { t: tGo + 0.6 });
  S.move('baxter', DOOR[0] - 0.45, DOOR[1], { t: tGo + 1.0, dur: 1.2, yaw: 90 });
  S.sfx('footsteps_wood', { t: tGo + 1.0, dur: 1.2, gain: 0.3, rate: 0.9 });
  S.look(FAM, 'baxter', { t: tGo + 1.0 });
  S.gest('grace', 'wave', { t: tGo + 1.4, dur: 1.6 }).gest('blessing', 'wave', { t: tGo + 1.6, dur: 1.3 });
  const tPush = tGo + 2.3;
  S.pose('baxter', { ...POSES.stand, chest: [8, 0, 0], armR: W('world', [DOOR[0] + 0.15, 1.0, DOOR[1] - 0.25], [0.5, -1, 0.2], [0, -80, 0]), armL: W('world', [DOOR[0] + 0.15, 1.0, DOOR[1] + 0.25], [0.5, -1, 0.2], [0, -80, 0]) }, { t: tPush - 0.25, blend: 0.25 });
  S.sfx('door_open', { t: tPush, gain: 0.5 }).sfx('rain_loop', { t: tPush + 0.1, gain: 0.35, dur: 2.0 }).sfx('wind_soft', { t: tPush + 0.1, gain: 0.3, dur: 2.0 });
  S.gfx('wash', { t: tPush + 0.05, dur: 1.4, in: 0.35, out: 0.6, color: '#e6edf4', amt: 0.95 });
  S.at(tPush + 1.4).end();

  // ---------------------------------------------------------------- every frame
  if (chars.baxter && chars.baxter.meshes.shirt) { const m = chars.baxter.meshes.shirt; m.material = m.material.clone(); m.material.color.set('#F2C230'); }
  S.after((t, Sc) => {
    if (set.crowd) for (const i of [1, 3]) if (set.crowd[i]) set.crowd[i].root.visible = false;
    if (chars.baxter && chars.baxter.meshes.cap) chars.baxter.meshes.cap.visible = Sc.val('cap', t, 1) > 0.5;
    set.clear(0.85, t);
    set.lamp.userData.set({ glow: 0.6, rainbow: 0, sweep: 0, spark: -1, smoke: -1, flicker: 0.3, t });
  });
}
