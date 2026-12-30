// S01E01 Act One: the blackout. Candles, the prayer, Psalm 56:3, the hurt, Drakon's eyes in the window,
// Grandpa's glowing chest, the Map unrolling, and Selah.
import * as THREE from 'three';
import { SPOTS, booklet, flashlight } from '../sets/livingroom.js';
import { glowSprite, std, smooth, clamp, lerp } from '../kit.js';
import { POSES } from '../acting.js';
import { candle, phoneTorch, drakonEyes, inkSmoke, mapScroll, swirl, hoofprints, MAP_LEN, WAYPOINTS, MAP_W } from '../props.js';

export const set = 'livingroom';
export const cast = ['dad', 'mom', 'eternity', 'blessing', 'grace', 'truth', 'selah'];

const D2R = Math.PI / 180;
const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });

async function partA(S, { stage, set }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const LAMP = SPOTS.lamp;

  // ---------------------------------------------------------------- the room with the power out
  set.state.power = 0; set.state.blackoutT = 99;
  set.lamp.userData.set({ glow: 0, rainbow: 0, sweep: 0, spark: -1, smoke: -1, flicker: 0, t: 0 });
  set.cloth.visible = false;
  // a round coffee table with the family candle
  const CT = [-1.45, 0.42];
  const wood = std('#6b3d22', 0.5);
  const table = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 40), wood); top.position.y = 0.4; table.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.38, 16), wood); leg.position.y = 0.19; table.add(leg);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 30), wood); foot.position.y = 0.015; table.add(foot);
  table.traverse(o => { o.castShadow = o.receiveShadow = true; });
  table.position.set(CT[0], 0, CT[1]); set.root.add(table);
  set.obstacles.push([CT[0] - 0.36, 0, CT[1] - 0.36, CT[0] + 0.36, 0.44, CT[1] + 0.36]);
  const candA = candle({ light: 3.2, decay: 1.3, seed: 1 }); candA.position.set(CT[0], 0.42, CT[1]); set.root.add(candA);
  const candA2 = candle({ h: 0.08, light: 0.0, seed: 5 }); candA2.position.set(CT[0] + 0.12, 0.42, CT[1] + 0.06); set.root.add(candA2);
  const candB = candle({ light: 2.4, seed: 2, h: 0.1, lightY: 0.25 }); candB.position.set(1.92, 0.88, -2.08); set.root.add(candB);
  candA.userData.light.castShadow = true;
  candA.userData.light.shadow.mapSize.set(512, 512); candA.userData.light.shadow.radius = 6; candA.userData.light.shadow.bias = -0.002;
  const phone = phoneTorch({ intensity: 10 }); set.root.add(phone);
  const dadPhone = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.145, 0.009), new THREE.MeshStandardMaterial({ color: '#202634', emissive: new THREE.Color('#9fc4ff'), emissiveIntensity: 0.9 }));
  set.root.add(dadPhone);
  const lighter = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.06, 0.012), std('#c0392b', 0.4)); set.root.add(lighter);
  const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 16), std('#2f6fb0', 0.35, { metalness: 0.4 })); thermos.castShadow = true; set.root.add(thermos);
  const tweezers = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.0015, 0.11, 6), std('#c8ccd2', 0.25, { metalness: 0.9 })); set.root.add(tweezers);
  const book = booklet(); set.root.add(book);
  S.prop('lamp', set.lamp).prop('phone', phone).prop('dadPhone', dadPhone).prop('lighter', lighter).prop('thermos', thermos)
    .prop('tweezers', tweezers).prop('book', book).prop('torch', set.torch);
  const lampSmoke = glowSprite('#cfc8bc', 0.05, 0); lampSmoke.material.blending = THREE.NormalBlending; set.root.add(lampSmoke);

  // Drakon's eyes and ink smoke outside the window
  const eyes = drakonEyes({ spacing: 1.3, size: 0.44 }); eyes.position.set(-1.05, 1.62, -3.05); set.root.add(eyes);
  const ink = inkSmoke({ n: 16, area: [3.0, 1.5], size: 0.8 }); ink.position.set(-1.15, 1.45, -2.72); set.root.add(ink);
  const eyeLight = new THREE.PointLight('#d8c62a', 0, 0, 2); eyeLight.position.set(0, -0.1, 0.2); eyes.add(eyeLight);
  // the cedar chest: a pivot so the lid opens from the back, a warm light inside, and a glow at the keyhole
  const chest = set.chest, lid = chest.userData.lid;
  const pivot = new THREE.Group(); pivot.position.set(0, 0.48, -0.26); chest.add(pivot);
  lid.position.set(0, 0, 0.26); pivot.add(lid);
  const chestLight = new THREE.PointLight('#ffcf6a', 0, 0, 2); chestLight.position.set(0, 0.55, 0.2); chest.add(chestLight);
  const keyGlow = glowSprite('#ffd36a', 0.14, 0); keyGlow.position.set(0, 0.39, 0.27); chest.add(keyGlow);
  const innerGlow = glowSprite('#ffe9a8', 0.4, 0); innerGlow.position.set(0, 0.3, 0); chest.add(innerGlow);
  // the Map: rests in the chest, floats out, and unrolls across the rug toward the room
  const map = mapScroll(); set.root.add(map);
  const MS = [-0.55, -1.32], MDIR = [Math.sin(32 * D2R), Math.cos(32 * D2R)];   // start and direction on the floor
  const mapYaw = Math.atan2(MDIR[0], MDIR[1]) - Math.PI / 2;   // local +X along the Map
  const onMap = (f, across = 0.5) => { const a = f * MAP_LEN, c = (across - 0.5) * MAP_W; return [MS[0] + MDIR[0] * a - MDIR[1] * c, MS[1] + MDIR[1] * a + MDIR[0] * c]; };
  const WP0 = onMap(WAYPOINTS[0][0], WAYPOINTS[0][1]);
  const sw = swirl({ radius: 0.3, height: 0.75 }); sw.position.set(WP0[0], 0.02, WP0[1]); set.root.add(sw);
  const burst = glowSprite('#fff3c8', 1.2, 0); burst.position.set(WP0[0], 0.35, WP0[1]); set.root.add(burst);

  // ---------------------------------------------------------------- the prayer circle around the candle
  const ring = { dad: -80, mom: -8, eternity: 64, blessing: 136, grace: 208 };
  const R = 0.66;
  const RP = {}; for (const [n, a] of Object.entries(ring)) RP[n] = [CT[0] + Math.cos(a * D2R) * R, CT[1] + Math.sin(a * D2R) * R];
  const order = ['dad', 'mom', 'eternity', 'blessing', 'grace'];
  const handH = { dad: 0.86, mom: 0.82, eternity: 0.8, blessing: 0.66, grace: 0.6 };
  const holdHands = {};
  for (let i = 0; i < order.length; i++) {
    const a = order[i], b = order[(i + 1) % order.length];
    const A = RP[a], B = RP[b];
    const mid = [(A[0] + B[0]) / 2 + (CT[0] - (A[0] + B[0]) / 2) * 0.12, (handH[a] + handH[b]) / 2, (A[1] + B[1]) / 2 + (CT[1] - (A[1] + B[1]) / 2) * 0.12];
    for (const [p, q] of [[a, b], [b, a]]) {
      const P = RP[p], Q = RP[q];
      const f = [CT[0] - P[0], CT[1] - P[1]], left = [f[1], -f[0]];
      const side = (Q[0] - P[0]) * left[0] + (Q[1] - P[1]) * left[1] > 0 ? 'L' : 'R';
      holdHands[p] = holdHands[p] || {};
      holdHands[p]['arm' + side] = W('world', mid, [0.6, -1, 0.2], [0, -80, 0]);
    }
  }

  // ---------------------------------------------------------------- opening blocking
  const GR = [-2.58, 0.55], ETs = [-0.35, -0.42];
  S.place('dad', -1.47, -0.16, [CT[0], CT[1]]);
  S.place('mom', -0.5, 0.02, [CT[0], CT[1]]);
  S.place('grace', GR[0], GR[1], 78, { y: S.seatY('grace', 0.5) });
  S.place('truth', GR[0] + 0.05, GR[1] - 0.3, 78, { y: 0.47 });
  S.place('eternity', ETs[0], ETs[1], [CT[0], CT[1]]);
  S.place('blessing', -1.05, 1.25, [CT[0], CT[1]]);
  S.place('selah', 0, -9, 0);
  S.key('vis.selah', 0, { t: 0 });
  S.pose('dad', { ...{}, spine: [10, 0, 0], chest: [6, 0, 0], head: [16, 0, 0], 'thigh.L': [-82, 0, 6], 'shin.L': [84, 0, 0], 'thigh.R': [4, 0, -4], 'shin.R': [92, 0, 0],
    'foot.R': [-30, 0, 0], rootYrel: -0.46, armR: W('world', [CT[0] + 0.0, 0.58, CT[1] - 0.06], [0.6, -1, -0.2], [0, -80, 0]),
    armL: W('world', [CT[0] - 0.12, 0.5, CT[1] - 0.16], [0.6, -1, -0.2], [0, -80, 0]) }, { t: 0, blend: 0 });
  S.pose('mom', { armR: W('chest', [0.12, 0.05, 0.5], [0.6, -1, -0.2], [0, -80, 0]) }, { t: 0, blend: 0 });
  S.pose('grace', { spine: [-4, 0, 0], 'thigh.L': [-88, 0, 4], 'thigh.R': [-88, 0, -4], 'shin.L': [88, 0, 0], 'shin.R': [88, 0, 0],
    arms: W('chest', [0.12, -0.18, 0.42], [1, -0.4, -0.3], [0, -80, 0]) }, { t: 0, blend: 0 });
  S.pose('truth', 'sit', { t: 0, blend: 0 });
  S.pose('eternity', 'holdLamp', { t: 0, blend: 0 });
  S.pose('blessing', 'holdBook', { t: 0, blend: 0 });
  S.face(['dad', 'mom'], 'calm', { t: 0, blend: 0 }).face('grace', 'worried', { t: 0, blend: 0 }).face('eternity', 'sad', { t: 0, blend: 0 }).face('blessing', 'worried', { t: 0, blend: 0 });
  S.hold('lamp', 'eternity', 'chest', { t: 0, off: [0, -0.2, 0.3], rot: [0, 0, 0] });
  S.hold('phone', 'mom', 'R', { t: 0 });   // aimed every frame below
  S.hold('lighter', 'dad', 'R', { t: 0, off: [0, -0.06, 0.03] });
  S.hold('book', 'blessing', 'L', { t: 0, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.put('dadPhone', [0, -5, 0]).put('thermos', [0, -5, 0]).put('tweezers', [0, -5, 0]);
  S.look('dad', [CT[0], 0.5, CT[1]], { t: 0 }).look('eternity', [ETs[0], 0.9, ETs[1] + 0.3], { t: 0 });
  S.look('grace', [CT[0], 0.5, CT[1]], { t: 0 }).look('blessing', [CT[0], 0.5, CT[1]], { t: 0 }).look('mom', [CT[0], 0.5, CT[1]], { t: 0 });
  S.look('truth', 'grace', { t: 0 });

  // ---------------------------------------------------------------- 0:00 a match of light in the dark
  S.sfx('rain_loop', { t: 0, gain: 0.3, dur: 232 });
  S.sfx('thunder_far', { t: 0.2, gain: 0.35 });
  S.key('candleA', 0, { t: 0 }).key('candleA', 1, { t: 1.3, dur: 0.35, ease: 'out' });
  S.sfx('click_switch', { t: 1.15, gain: 0.35 }).sfx('whoosh', { t: 1.28, gain: 0.18, rate: 1.8 });
  S.cam({ pos: [CT[0] + 0.2, 0.6, CT[1] + 0.27], look: [CT[0] - 0.02, 0.53, CT[1] - 0.02], fov: 30, to: { pos: [CT[0] + 0.3, 0.66, CT[1] + 0.42], look: [CT[0] - 0.05, 0.58, CT[1] - 0.05] } }, { t: 0 });
  S.music('cue:candle', { t: 1.4, gain: 0.26, fadeIn: 2 });
  // wide: the family in candle pools, the storm blue window behind
  S.at(3.3);
  S.cam({ pos: [1.25, 1.5, 2.05], look: [-1.55, 0.72, -0.35], fov: 44, to: { pos: [1.05, 1.45, 1.85] } });
  S.put('lighter', [0, -5, 0], [0, 0, 0], { t: 3.4 });
  S.pose('dad', 'phone', { t: 3.0, blend: 0.8 });
  S.hold('dadPhone', 'dad', 'R', { t: 3.6, off: [0.0, -0.07, 0.035], rot: [-10, 0, 90] });
  S.look('dad', null, { t: 3.6 });

  // "Power company says lightning hit the transformer."
  S.at(5.2);
  const l17 = S.line(17, { cam: { frame: 'dad', size: 'MCU', side: -25, fov: 32 }, face: 'calm', look: false, beats: false });
  S.look('eternity', 'dad', { t: l17.t0 + 1.5 }).look('grace', 'dad', { t: l17.t0 + 0.8 }).look('blessing', 'dad', { t: l17.t0 + 0.6 }).look('mom', 'dad', { t: l17.t0 + 0.3 });
  const l18 = S.line(18, { cam: { frame: 'eternity', size: 'MCU', side: 15, fov: 32 }, face: 'sheepish', to: 'dad' });
  S.gest('eternity', 'shrugG', { t: l18.t0, dur: 0.9, amt: 0.5 });
  S.face('eternity', 'happy', { t: l18.t1 - 0.2 });
  S.put('dadPhone', [0, -5, 0], [0, 0, 0], { t: l18.t1 });
  S.pose('dad', 'relaxed', { t: l18.t1, blend: 0.5 });
  const l19 = S.line(19, { cam: { frame: 'dad', size: 'MCU', side: -20, fov: 32 }, face: 'calm', to: 'eternity', gap: 0.5 });
  const l20 = S.line(20, { face: 'calm', to: 'eternity' });
  S.face('dad', 'mischief', { t: l20.t1 - 0.3 });
  // Grace giggles in spite of herself
  S.cam({ frame: 'grace', size: 'MCU', side: 10, fov: 32 }, { t: l20.t1 + 0.1 });
  S.face('grace', 'joy', { t: l20.t1 + 0.2 }).gest('grace', 'bounce', { t: l20.t1 + 0.2, dur: 0.8, amt: 0.4 });
  S.wait(1.1);
  // "But this was me." one last sad puff of smoke from the lamp
  const l21 = S.line(21, { cam: { frame: 'eternity', size: 'MS', side: 20, fov: 32 }, face: 'sad', look: false });
  S.pose('eternity', { head: [16, 0, 0], arms: W('chest', [0.22, 0.02, 0.5], [0.6, -1, -0.2], [0, -60, 0]) }, { t: l21.t0 - 0.2, blend: 0.5 });
  S.hold('lamp', 'eternity', 'chest', { t: l21.t0 - 0.2, off: [0, 0.02, 0.38], rot: [0, 0, 0] });
  S.look('eternity', [ETs[0] + 0.0, 1.35, ETs[1] + 0.4], { t: l21.t0 });
  S.key('lampSmoke', -1, { t: 0 }).key('lampSmoke', 0, { t: l21.t1 - 0.3 }).key('lampSmoke', 1, { t: l21.t1 - 0.3, dur: 2.0, ease: 'linear' });
  S.sfx('spark_pop', { t: l21.t1 - 0.3, gain: 0.12 });
  S.wait(0.6);

  // Mom: "Hey. Before anybody panics..." then the family saying, together
  const l22 = S.line(22, { cam: { frame: 'mom', size: 'MCU', side: 15, fov: 32 }, face: 'calm' });
  S.music('stop', { t: l22.t0, fadeOut: 1.5 });
  const l23 = S.line(23, { cam: { two: ['dad', 'mom'], size: 'MS', side: 0, fov: 36, auto: true }, face: 'happy', look: false });
  S.look('dad', 'mom', { t: l23.t0 - 0.3 }).look('mom', 'dad', { t: l23.t0 - 0.3 });
  S.face(['eternity', 'grace', 'blessing'], 'calm', { t: l23.t0 + 0.4 });

  // everyone gathers around the candle and joins hands
  const tG = l23.t1 + 0.2;
  S.put('lamp', [CT[0] + 0.2, 0.42, CT[1] - 0.12], [0, 30, 0], { t: tG + 0.7 });
  S.pose('eternity', 'stand', { t: tG + 0.5, blend: 0.4 });
  S.pose('grace', 'stand', { t: tG, blend: 0.5 });
  S.move('grace', RP.grace[0], RP.grace[1], { t: tG + 0.1, dur: 1.3, yaw: CT, y: 0 });
  S.move('truth', CT[0] - 0.42, CT[1] - 0.62, { t: tG + 0.2, dur: 1.0, yaw: CT, y: 0 });
  for (const n of ['dad', 'mom', 'eternity', 'blessing']) S.move(n, RP[n][0], RP[n][1], { t: tG + 0.2 + n.length * 0.05, dur: 1.5, yaw: CT });
  S.put('book', [-1.95, 0.02, 1.45], [90, 0, 20], { t: tG + 0.2 });
  S.cam({ pos: [CT[0] + 0.05, 2.45, CT[1] + 0.35], look: [CT[0], 0.3, CT[1]], fov: 48, to: { pos: [CT[0] - 0.08, 2.35, CT[1] + 0.3] } }, { t: tG });
  const tH = tG + 2.0;
  for (const n of order) {
    S.pose(n, { neck: [8, 0, 0], head: [22, 0, 0], ...holdHands[n] }, { t: tH + order.indexOf(n) * 0.12, blend: 0.5 });
    S.look(n, null, { t: tH });
  }
  S.pose('truth', 'lie', { t: tH + 1.2, blend: 0.6 });
  // Mom lowers her phone torch while the family holds hands, so it doesn't blast Grace's dress
  S.key('phoneOn', 0.28, { t: tG + 0.4, dur: 0.8 });
  S.face(order, 'prayer', { t: tH + 0.6, blend: 0.5 });
  S.music('../assets/music/hymn_amazing_grace_piano.wav', { t: tH, gain: 0.22, fadeIn: 2.5 });

  // the prayer: overhead circle turning slowly, the candle, faces, Grace peeking
  S.at(tH + 1.1);
  const l24 = S.line(24, { look: false, beats: false, energy: 0.8,
    cam: { pos: [CT[0] + 0.02, 2.5, CT[1] + 0.25], look: [CT[0], 0.3, CT[1]], fov: 54, to: { pos: [CT[0] - 0.25, 2.5, CT[1] + 0.12] } } });
  S.cam({ pos: [CT[0] + 0.25, 0.5, CT[1] + 0.25], look: [RP.dad[0], 1.45, RP.dad[1]], fov: 40, to: { pos: [CT[0] + 0.2, 0.52, CT[1] + 0.2] } }, { t: l24.t0 + word(24, 6) - 0.1 });
  S.cam({ frame: 'grace', size: 'CU', side: 0, height: -0.06, fov: 32 }, { t: l24.t0 + word(24, 14) - 0.1 });
  S.face('grace', 'worried', { t: l24.t0 + word(24, 14) + 0.2, blend: 0.3 });
  S.look('grace', 'dad', { t: l24.t0 + word(24, 14) + 0.3 });
  S.face('grace', 'prayer', { t: l24.t0 + word(24, 22) - 0.3, blend: 0.3 });
  S.cam({ frame: 'dad', size: 'CU', side: 0, height: -0.12, fov: 32, push: 0.08 }, { t: l24.t0 + word(24, 22) - 0.1 });
  const l25 = S.line(25, { look: false, cam: { pos: [CT[0] + 0.02, 2.5, CT[1] + 0.25], look: [CT[0], 0.3, CT[1]], fov: 54 } });
  S.face(order, 'calm', { t: l25.t1 + 0.1 });
  S.music('stop', { t: l25.t1, fadeOut: 2.0 });
  for (const n of order) S.pose(n, 'stand', { t: l25.t1 + 0.3, blend: 0.6 });

  // Grace opens her eyes. She is honest.
  const l26 = S.at(l25.t1 + 0.8).line(26, { cam: { frame: 'grace', size: 'MCU', side: 0, fov: 32, auto: false }, face: 'worried', to: 'mom', energy: 0.7 });
  // Mom kneels to her level
  const GK = [RP.grace[0] + 0.42, RP.grace[1] + 0.12];
  S.move('mom', GK[0], GK[1], { t: l26.t1 - 0.4, dur: 1.2, yaw: RP.grace });
  // as she comes over, cut to the overhead of the prayer circle, so she never walks through Grace's close-up camera
  const GM = [(RP.grace[0] + GK[0]) / 2, (RP.grace[1] + GK[1]) / 2];
  S.cam({ pos: [GM[0] + 0.2, 2.4, GM[1] + 0.3], look: [GM[0], 0.5, GM[1]], fov: 46, to: { pos: [GM[0] + 0.12, 2.3, GM[1] + 0.22] } }, { t: l26.t1 - 0.45 });
  S.pose('mom', 'kneel', { t: l26.t1 + 0.6, blend: 0.6 });
  // Dad gives Mom room (and clears the edge of her close-ups)
  S.move('dad', RP.dad[0] + 0.28, RP.dad[1] - 0.38, { t: l26.t1 + 0.2, dur: 1.1, yaw: [GK[0], GK[1]] });
  S.turn('grace', [GK[0], GK[1]], { t: l26.t1, dur: 0.6 });
  S.look('mom', 'grace', { t: l26.t1 }).look('grace', 'mom', { t: l26.t1 + 0.4 });
  const l27 = S.at(l26.t1 + 1.5).line(27, { cam: { ots: ['grace', 'mom'], back: 0.55, wide: 0.4, height: 0.02, fov: 34 }, face: 'calm', look: false });
  const l28 = S.line(28, { cam: { ots: ['grace', 'mom'], back: 0.5, wide: 0.36, height: 0.0, fov: 30, push: 0.1 }, face: 'happy', look: false, beats: false, gap: 0.5 });
  S.gfx('verse', { t: l28.t0 - 0.3, dur: (l28.t1 - l28.t0) + 0.9, text: 'What time I am afraid, I will trust in thee.', ref: 'Psalm 56:3', words: L[28].words.map(w => [w[0], w[1] + 0.3, w[2] + 0.3]) });
  const l29 = S.line(29, { cam: { ots: ['mom', 'grace'], back: 0.5, wide: 0.48, height: 0.06, fov: 30 }, face: 'thinking', look: false });
  S.gfx('verse', { t: l29.t0 - 0.2, dur: (l29.t1 - l29.t0) + 0.8, text: 'What time I am afraid, I will trust in thee.', ref: 'Psalm 56:3', words: L[29].words.map(w => [w[0], w[1] + 0.2, w[2] + 0.2]) });
  S.face('grace', 'happy', { t: l29.t1 - 0.3 });
  // Mom taps Grace's nose
  const l30 = S.line(30, { cam: { frame: 'grace', size: 'MCU', facing: 74, side: -40, fov: 38, height: 0.02, push: 0.06 }, face: 'happy', look: false });
  S.pose('mom', { ...POSES.kneel, armR: W('eyes', [0, -0.04, 0.02], [0.6, -1, -0.3], [0, -80, 0]) }, { t: l30.t0 + 0.3, blend: 0.25 });
  S.pose('mom', 'kneel', { t: l30.t0 + 0.75, blend: 0.4 });
  S.face('grace', 'joy', { t: l30.t0 + 0.6 }).gest('grace', 'bounce', { t: l30.t0 + 0.6, dur: 0.6, amt: 0.5 });
  S.sfx('chime', { t: l30.t0 + 0.58, gain: 0.25 });
  S.prop('map', map);
  return { eyeLight, S, set, stage, CT, RP, ring, phone, candA, candA2, candB, lampSmoke, eyes, ink, chest, pivot, chestLight, keyGlow, innerGlow, map, MS, MDIR, mapYaw, onMap, WP0, sw, burst, thermos, tweezers, book, word, W, GR };
}

// ---------------------------------------------------------------- Dad goes next door; the workbench; the hurt
async function partB(S, c) {
  const { CT, RP, word, set, thermos, tweezers, book } = c;
  const LAMP = SPOTS.lamp;
  const ET = [1.25, -1.42];
  // "Mrs. Okafor's alone next door. I'm taking her some soup. Eternity, you're in charge."
  S.hold('thermos', 'dad', 'L', { t: S.cursor - 0.2, off: [0, -0.08, 0.04], rot: [0, 0, 90] });
  S.pose('dad', { armL: W('chest', [0.2, -0.3, 0.38], [0.6, -1, -0.2], [0, -70, 0]) }, { t: S.cursor - 0.2, blend: 0.5 });
  S.pose('mom', 'stand', { t: S.cursor, blend: 0.6 });
  S.move('mom', RP.mom[0] + 0.1, RP.mom[1] - 0.1, { t: S.cursor, dur: 1.2, yaw: [RP.dad[0], RP.dad[1]] });
  const l31 = S.line(31, { cam: { frame: 'dad', size: 'MS', side: 15, fov: 34 }, face: 'calm' });
  S.key('phoneOn', 1, { t: l31.t0, dur: 1.0 });
  S.look('dad', 'eternity', { t: l31.t0 + word(31, 9) - 0.2 });
  S.pose('dad', { armL: W('chest', [0.2, -0.3, 0.38], [0.6, -1, -0.2], [0, -70, 0]), armR: W('upperarm.%', [0.25, -0.35, 0.9], [0.3, -1, 0], [0, -90, 0]) }, { t: l31.t0 + word(31, 10), blend: 0.3 });
  const l32 = S.line(32, { cam: { frame: 'eternity', size: 'MCU', side: -10, fov: 32 }, face: 'brave', to: 'dad' });
  S.gest('eternity', 'popUp', { t: l32.t0 - 0.1, dur: 0.6, amt: 0.4 });
  S.pose('eternity', 'fists', { t: l32.t0 + word(32, 2) - 0.1, blend: 0.25 });
  // out into the storm; Mom heads for the garage with her light
  const tOut = l32.t1 + 0.3;
  S.cam({ pos: [1.2, 1.45, 1.6], look: [-2.6, 1.05, -1.0], fov: 44 }, { t: tOut });
  S.move('dad', -3.0, -1.25, { t: tOut, dur: 2.0 });
  S.move('dad', -3.75, -1.3, { t: tOut + 2.0, dur: 0.9 });
  S.key('vis.dad', 1, { t: 0 }).key('vis.dad', 0, { t: tOut + 2.9 });
  S.sfx('door_open', { t: tOut + 1.9, gain: 0.5 }).sfx('rain_loop', { t: tOut + 2.0, gain: 0.5, dur: 1.5 }).sfx('door_close', { t: tOut + 3.0, gain: 0.6 });
  S.move('mom', -2.95, -1.0, { t: tOut + 0.8, dur: 2.0 });
  S.move('mom', -3.75, -1.35, { t: tOut + 2.8, dur: 0.9 });
  S.key('vis.mom', 1, { t: 0 }).key('vis.mom', 0, { t: tOut + 3.7 });
  S.key('phoneAimX', -1.4, { t: 0 }).key('phoneAimX', -3.8, { t: tOut + 0.8, dur: 1.0 });
  S.key('phoneAimZ', 0.2, { t: 0 }).key('phoneAimZ', -1.3, { t: tOut + 0.8, dur: 1.0 });
  S.key('phoneAimY', 0.6, { t: 0 }).key('phoneAimY', 0.3, { t: tOut + 0.8, dur: 1.0 });
  S.key('phoneOn', 1, { t: 0 }).key('phoneOn', 0, { t: tOut + 3.4, dur: 0.4 });
  S.look(['eternity', 'grace', 'blessing'], 'dad', { t: tOut + 0.3 });
  S.look('truth', 'dad', { t: tOut + 0.3 });

  // Eternity takes the dead lamp back to the bench; Blessing picks up the booklet
  const tB = tOut + 2.8;
  S.pose('eternity', 'holdLamp', { t: tB - 0.4, blend: 0.4 });
  S.hold('lamp', 'eternity', 'chest', { t: tB - 0.3, off: [0, -0.2, 0.3], rot: [0, 0, 0] });
  S.move('eternity', ET[0], ET[1] + 0.05, { t: tB - 0.2, dur: 2.6, yaw: 180 });
  S.put('lamp', [LAMP.x, LAMP.y, LAMP.z], [0, 0, 0], { t: tB + 2.6 });
  S.pose('eternity', 'workBench', { t: tB + 2.5, blend: 0.5 });
  S.hold('tweezers', 'eternity', 'R', { t: tB + 2.7, off: [0, -0.06, 0.03], rot: [0, 0, 90] });
  S.look('eternity', [LAMP.x, LAMP.y + 0.12, LAMP.z], { t: tB + 2.3 });
  S.face('eternity', 'focused', { t: tB + 2.5 });
  S.move('truth', 0.35, -0.55, { t: tB + 0.4, dur: 1.8, yaw: 160 });
  S.pose('truth', 'lie', { t: tB + 2.4, blend: 0.6 });
  S.move('grace', -2.35, 0.55, { t: tB, dur: 1.0, yaw: 90 });
  S.pose('grace', 'sit', { t: tB + 0.9, blend: 0.6 });
  S.place('grace', -2.55, 0.55, 80, { t: tB + 1.6, y: S.seatY('grace', 0.5) });
  S.face('grace', 'worried', { t: tB + 1 });
  S.move('blessing', -1.9, 1.3, { t: tB, dur: 1.0 });
  S.hold('book', 'blessing', 'L', { t: tB + 1.0, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.pose('blessing', 'holdBook', { t: tB + 1.1, blend: 0.4 });
  const BL = [0.58, -1.28];
  S.move('blessing', BL[0], BL[1], { t: tB + 1.0, dur: 2.4, yaw: [ET[0], ET[1]] });
  S.cam({ pos: [2.0, 1.3, 0.6], look: [0.6, 1.0, -1.6], fov: 40, to: { pos: [1.85, 1.25, 0.3] } }, { t: tB + 0.2 });
  S.look('blessing', 'eternity', { t: tB + 3.8 });
  S.face('blessing', 'neutral', { t: tB + 3.8 });

  // "Eternity? I read the booklet..."
  const LAMPCAM = { pos: [1.88, 1.12, -1.9], look: [1.2, 1.36, -1.38], fov: 40 };
  const l33 = S.at(tB + 3.0).line(33, { cam: { frame: 'blessing', size: 'MCU', side: 25, fov: 32 }, face: 'neutral', look: false });
  S.gest('eternity', 'tinker', { t: l33.t0, dur: 2.5 });
  S.cam({ ...LAMPCAM, to: { pos: [1.84, 1.13, -1.86] } }, { t: l33.t0 + word(33, 8) - 0.1 });
  S.cam({ frame: 'blessing', size: 'MCU', side: 20, fov: 32, push: 0.05 }, { t: l33.t0 + word(33, 16) - 0.1 });
  S.gest('blessing', 'pushGlasses', { t: l33.t0 + word(33, 4), dur: 0.7 });
  const l34 = S.line(34, { cam: { ...LAMPCAM }, face: 'focused', look: false, gap: 0.05 });
  const l35 = S.line(35, { cam: { frame: 'blessing', size: 'MCU', side: 20, fov: 32 }, face: 'worried', look: false, gap: 0.0 });
  // too sharp, too loud
  S.turn('eternity', [BL[0], BL[1]], { t: l35.t1 - 0.15, dur: 0.25 });
  S.look('eternity', 'blessing', { t: l35.t1 - 0.1 });
  S.pose('eternity', 'fists', { t: l35.t1, blend: 0.2 });
  const l36 = S.line(36, { cam: { frame: 'eternity', size: 'MCU', side: -15, fov: 32, push: 0.16 }, face: 'angry', look: false, energy: 1.2 });
  S.music('stop', { t: l36.t0, fadeOut: 0.3 });
  S.pose('eternity', 'pointSelf', { t: l36.t0 + word(36, 7) - 0.15, blend: 0.25 });
  S.gest('eternity', 'beat', { t: l36.t0 + word(36, 11) - 0.1, dur: 0.6 });
  S.key('gust', 0, { t: 0 }).key('gust', 1, { t: l36.t0 + 0.4, dur: 0.2 }).key('gust', 0, { t: l36.t0 + 1.2, dur: 1.0 });
  // the words hang in the air
  S.face('blessing', 'hurt', { t: l36.t0 + 1.4 });
  const tQ = l36.t1 + 0.9;
  S.cam({ frame: 'blessing', size: 'CU', side: 10, fov: 32, push: 0.1 }, { t: l36.t1 + 0.2 });
  S.pose('blessing', { arms: W('chest', [0.15, -0.35, 0.32], [0.6, -1, -0.2], [0, -60, 0]), head: [12, 0, 0] }, { t: tQ - 0.5, blend: 0.5 });
  S.sfx('book_close', { t: tQ - 0.2, gain: 0.5 });
  const l37 = S.at(tQ).line(37, { face: 'hurt', look: false, energy: 0.5, gap: 0 });
  S.face('eternity', 'frustrated', { t: l37.t0 });
  S.wait(1.3);   // hold on his hurt: no music
  // he sits alone by the bookshelf; Truth looks from one brother to the other
  const tS = S.cursor;
  S.turn('eternity', 180, { t: tS, dur: 0.5 });
  S.look('eternity', [LAMP.x, LAMP.y + 0.12, LAMP.z], { t: tS }).pose('eternity', 'workBench', { t: tS, blend: 0.6 });
  S.move('blessing', 2.85, 1.15, { t: tS + 0.2, dur: 3.0, yaw: -95 });
  S.pose('blessing', 'sitFloor', { t: tS + 3.2, blend: 0.6 });
  S.hold('book', 'blessing', 'L', { t: tS + 3.2, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.look('blessing', null, { t: tS + 0.2 });
  S.cam({ frame: 'truth', size: 'MCU', side: 0, fov: 36, height: 0.05 }, { t: tS + 0.3 });
  S.pose('truth', 'cower', { t: tS + 0.3, blend: 0.4 });
  S.look('truth', 'blessing', { t: tS + 0.4, }).look('truth', 'eternity', { t: tS + 1.5 }).look('truth', 'blessing', { t: tS + 2.6 });
  S.sfx('dog_whine', { t: tS + 0.8, gain: 0.5 });
  S.gest('truth', 'headTilt', { t: tS + 1.6, dur: 1.0 });
  S.cam({ pos: [1.2, 1.2, 2.4], look: [2.3, 0.6, 0.6], fov: 40, to: { pos: [1.4, 1.15, 2.1] } }, { t: tS + 2.6 });
  S.music('cue:hurt', { t: tS + 2.2, gain: 0.22, fadeIn: 1.5 });
  S.at(tS + 3.5);
  return { ET, BL, LAMPCAM };
}

// ---------------------------------------------------------------- the window: Drakon's eyes
async function partC(S, c, b) {
  const { word } = c;
  const { ET, LAMPCAM } = b;
  const LAMP = SPOTS.lamp;
  const G = [-0.3, -1.98], TR = [0.02, -1.8];
  const t0 = S.cursor - 2.2;
  // Grace goes to the window with Truth while we were with Blessing
  S.pose('grace', 'stand', { t: t0 - 0.5, blend: 0.5 });
  S.place('grace', -2.2, 0.55, 90, { t: t0 - 0.2 });
  S.move('grace', G[0], G[1], { t: t0, dur: 1.6, yaw: 180 });
  S.pose('truth', 'stand', { t: t0, blend: 0.4 });
  S.move('truth', TR[0], TR[1], { t: t0 + 0.2, dur: 1.4, yaw: 185 });
  S.pose('truth', 'sit', { t: t0 + 1.7, blend: 0.5 });
  S.look('grace', [-1.0, 1.4, -3.4], { t: t0 + 1.4 }).look('truth', [-1.0, 1.2, -3.4], { t: S.cursor });
  S.pose('grace', { arms: W('chest', [0.1, -0.15, 0.3], [0.6, -1, -0.3], [0, -70, 0]) }, { t: S.cursor, blend: 0.6 });
  S.music('stop', { t: S.cursor, fadeOut: 2 });
  // "Truth... is the dark bigger than the light?"
  const SIDE = { pos: [0.62, 1.08, -1.25], look: [-0.15, 0.63, -1.92], fov: 46 };
  const l38 = S.line(38, { cam: { ...SIDE, to: { pos: [0.54, 1.04, -1.33], fov: 43 } }, face: 'worried', look: false, energy: 0.6 });
  S.look('grace', 'truth', { t: l38.t0 }).look('grace', [-1.0, 1.4, -3.4], { t: l38.t1 - 0.2 });
  // Truth's ears flatten; a low rumble starts in his chest
  const tR = l38.t1 + 0.3;
  S.pose('truth', 'growl', { t: tR, blend: 0.4 });
  S.sfx('dog_growl', { t: tR + 0.2, gain: 0.5 });
  S.music('cue:drakon', { t: tR, gain: 0.32, fadeIn: 2 });
  // in the black glass, two acid-gold eyes slowly open
  const BEHIND = { pos: [0.4, 1.1, -0.85], look: [-1.1, 1.45, -3.05], fov: 46 };
  S.cam({ ...BEHIND, to: { pos: [0.2, 1.08, -1.35] } }, { t: tR + 0.2 });
  S.key('ink', 0, { t: 0 }).key('ink', 1, { t: tR, dur: 3.5 });
  S.key('eyeOpen', 0, { t: 0 }).key('eyeOpen', 1, { t: tR + 1.2, dur: 2.0, ease: 'in' });
  S.key('eyeSlit', 0.4, { t: 0 }).key('eyeSlit', 0.12, { t: tR + 3.0, dur: 1.0 });
  S.sfx('drakon_breath', { t: tR + 1.0, gain: 0.5 });
  S.face('grace', 'scared', { t: tR + 2.6 });
  // "Clever girl. You've noticed. The dark is bigger."
  const l39 = S.at(tR + 3.6).line(39, { look: false, cam: { pos: [-0.38, 0.98, -2.78], look: [-0.3, 0.86, -1.9], fov: 32 } });
  S.cam({ pos: [-1.15, 1.48, -1.5], look: [-1.15, 1.62, -3.05], fov: 48, to: { pos: [-1.15, 1.52, -1.75], fov: 44 } }, { t: l39.t0 + word(39, 4) - 0.1 });
  S.key('eyeLook', 0, { t: 0 }).key('eyeLook', 0.6, { t: l39.t0, dur: 1.0 });
  S.cam({ pos: [-0.1, 1.0, -2.62], look: [-0.32, 0.93, -1.9], fov: 29 }, { t: l39.t0 + word(39, 8) - 0.1 });
  S.turn('grace', 160, { t: l39.t0 + word(39, 8) - 0.4, dur: 0.3 });
  S.look('grace', [-0.9, 1.5, -3.0], { t: l39.t0 });
  S.gfx('lie', { t: l39.t1 + 0.15, dur: 1.7 });
  S.sfx('lie_buzz', { t: l39.t1 + 0.15, gain: 0.7 }).sfx('dog_growl', { t: l39.t1 + 0.2, gain: 0.7 });
  S.cam({ pos: [0.1, 0.36, -2.5], look: [0.0, 0.34, -1.8], fov: 44 }, { t: l39.t1 + 0.1 });
  S.gest('truth', 'bark', { t: l39.t1 + 0.3, dur: 0.4, amt: 0.4 });
  S.gfx('tryit', { t: l39.t1 + 1.9, dur: 4.6, head: 'PLAY ALONG!', sub: 'Count the lies! Truth growls at every one.', x: 0.5, y: 0.17 });
  S.sfx('plink', { t: l39.t1 + 1.95, gain: 0.35 });
  // "And in the dark... nobody can see you. Nobody's coming. Not even God."
  const l40 = S.at(l39.t1 + 1.6).line(40, { look: false, cam: { ...BEHIND, pos: [0.3, 1.05, -1.1], to: { pos: [0.18, 1.07, -1.35] } } });
  S.key('eyeSlit', 0.1, { t: l40.t0 + word(40, 6) }).key('eyeSlit', 0.3, { t: l40.t0 + word(40, 6), dur: 0.8 });
  S.cam({ pos: [-0.46, 1.0, -2.66], look: [-0.3, 0.9, -1.9], fov: 34, to: { pos: [-0.43, 0.98, -2.6], fov: 30 } }, { t: l40.t0 + word(40, 9) - 0.1 });
  S.face('grace', 'scared', { t: l40.t0 + word(40, 9) });
  S.gfx('lie', { t: l40.t1 + 0.15, dur: 1.7, rot: 7, x: 0.52 });
  S.sfx('lie_buzz', { t: l40.t1 + 0.15, gain: 0.7 }).sfx('dog_growl', { t: l40.t1 + 0.15, gain: 0.95 });
  S.gest('truth', 'bark', { t: l40.t1 + 0.2, dur: 0.4 });
  // Grace backs away, shaking; the eyes slide past her toward Eternity
  const tBack = l40.t1 + 0.4;
  S.move('grace', -0.1, -1.55, { t: tBack, dur: 1.3, yaw: 170 });
  S.pose('grace', 'scared', { t: tBack, blend: 0.3 });
  S.cam({ pos: [0.9, 1.15, -0.5], look: [-0.6, 1.4, -2.9], fov: 46 }, { t: tBack + 0.3 });
  S.key('eyeX', 0, { t: 0 }).key('eyeX', 0.95, { t: tBack + 0.5, dur: 2.0 });
  S.key('eyeLook', 1, { t: tBack + 0.8, dur: 1.4 });
  S.key('inkDrift', 0, { t: 0 }).key('inkDrift', 0.9, { t: tBack + 0.8, dur: 2.4 });
  // "And you, genius. You don't need them. Real geniuses work alone."
  const OVER = { pos: [2.35, 1.3, -0.95], look: [0.4, 1.35, -2.4], fov: 40 };
  const l41 = S.at(tBack + 2.0).line(41, { look: false, cam: { ...OVER, to: { pos: [2.2, 1.3, -1.05] } } });
  S.key('violet', 0, { t: 0 }).key('violet', 1, { t: l41.t0, dur: 2.5 });
  S.cam({ pos: [ET[0] - 0.08, 1.04, ET[1] - 0.52], look: [ET[0], 1.36, ET[1]], fov: 46, to: { pos: [ET[0] - 0.06, 1.06, ET[1] - 0.45] } }, { t: l41.t0 + word(41, 5) - 0.1 });
  S.gfx('lie', { t: l41.t1 + 0.15, dur: 1.7, x: 0.48 });
  S.sfx('lie_buzz', { t: l41.t1 + 0.15, gain: 0.7 });
  // he never looks up, but he mutters it as if it were his own thought
  const l42 = S.at(l41.t1 + 1.2).line(42, { cam: { pos: [ET[0] + 0.18, 1.05, ET[1] - 0.55], look: [ET[0], 1.38, ET[1]], fov: 40 }, face: 'frustrated', look: false, energy: 0.5 });
  // lightning: the eyes are gone
  const tL = l42.t1 + 0.5;
  S.key('flash', 0, { t: 0 }).key('flash', 1, { t: tL }).key('flash', 0.2, { t: tL, dur: 0.15 }).key('flash', 0.7, { t: tL + 0.2 }).key('flash', 0, { t: tL + 0.2, dur: 0.45 });
  S.sfx('thunder_crack', { t: tL + 0.05, gain: 0.85 });
  S.key('eyeOpen', 0, { t: tL + 0.1 }).key('ink', 0, { t: tL + 0.1 }).key('violet', 0, { t: tL + 0.1, dur: 0.8 });
  S.key('jolt', 0, { t: 0 }).key('jolt', 0.6, { t: tL }).key('jolt', 0, { t: tL, dur: 0.4 });
  S.cam({ pos: [0.9, 1.2, -0.3], look: [-1.1, 1.5, -2.9], fov: 46 }, { t: tL - 0.05 });
  S.music('stop', { t: tL, fadeOut: 0.2 });
  // "THERE'S A DRAGON IN THE WINDOW!"
  S.move('grace', 0.72, -1.2, { t: tL + 0.5, dur: 1.0, mode: 'run', yaw: [ET[0], ET[1]] });
  S.pose('grace', 'stand', { t: tL + 0.5, blend: 0.3 });
  // over Eternity's shoulder: she runs into her close-up, face to the lens
  const l43 = S.at(tL + 0.55).line(43, { cam: { pos: [1.7, 1.15, -0.72], look: [0.7, 0.98, -1.3], fov: 40, to: { pos: [1.62, 1.12, -0.76] } }, face: 'fear', look: false, energy: 1.2 });
  S.gest('grace', 'hop', { t: l43.t1 - 0.4, dur: 0.4 });
  S.look('grace', 'eternity', { t: l43.t0 + 0.6 });
  const l44 = S.line(44, { cam: { pos: [ET[0] + 0.12, 1.12, ET[1] - 0.62], look: [ET[0] - 0.06, 1.36, ET[1]], fov: 42 }, face: 'focused', look: false });
  // Blessing goes to the window. Rain. Just rain. But Truth is still growling at the glass.
  const BW = [-0.62, -2.12];
  S.pose('blessing', 'stand', { t: l43.t0, blend: 0.5 });
  S.move('blessing', BW[0], BW[1], { t: l43.t0 + 0.3, dur: 2.6, yaw: 185 });
  S.look('blessing', [-1.0, 1.5, -3.2], { t: l43.t0 + 2.8 });
  S.move('truth', -0.25, -2.05, { t: l43.t0, dur: 0.8, yaw: 185 });
  const l45 = S.at(l44.t1 + 0.9).line(45, { cam: { pos: [-0.05, 1.02, -2.78], look: [-0.5, 1.02, -2.1], fov: 50 }, face: 'worried', look: false });
  S.look('blessing', 'truth', { t: l45.t0 + 0.6 });
  S.sfx('dog_growl', { t: l45.t0 + 0.3, gain: 0.45 });
  S.at(l45.t1 + 0.4);
  return { G, BW };
}

// ---------------------------------------------------------------- Grandpa's chest, the Map, and Selah
async function partD(S, c, b, w) {
  const { word, chars, onMap, WP0, MS, mapYaw, set } = c;
  const { ET } = b;
  const CH = SPOTS.chest;
  // a golden glow seeps out of the cedar chest
  const tC = S.cursor;
  S.key('chestGlow', 0, { t: 0 }).key('chestGlow', 1, { t: tC - 0.6, dur: 2.0 });
  S.sfx('magic_shimmer', { t: tC, gain: 0.5 });
  S.music('cue:chest', { t: tC, gain: 0.3, fadeIn: 1.5 });
  S.cam({ pos: [CH.x + 0.35, 0.55, CH.z + 0.9], look: [CH.x, 0.38, CH.z + 0.2], fov: 38, to: { pos: [CH.x + 0.28, 0.52, CH.z + 0.75] } }, { t: tC });
  S.turn('grace', [CH.x, CH.z], { t: tC + 0.4, dur: 0.5 });
  S.look(['grace', 'blessing', 'eternity'], [CH.x, 0.45, CH.z], { t: tC + 0.5 });
  S.look('truth', [CH.x, 0.45, CH.z], { t: tC + 0.4 });
  S.pose('truth', 'alert', { t: tC + 0.4, blend: 0.4 });
  S.turn('blessing', [CH.x, CH.z], { t: tC + 0.6, dur: 0.5 });
  const l46 = S.at(tC + 2.0).line(46, { cam: { frame: 'grace', size: 'MCU', side: 0, fov: 32, auto: false }, face: 'awe', look: false, energy: 0.7 });
  const l47 = S.line(47, { cam: { frame: 'blessing', size: 'MCU', side: 0, fov: 32, auto: false }, face: 'thinking', look: false });
  S.turn('eternity', [CH.x, CH.z], { t: l47.t0, dur: 0.6 });
  const l48 = S.line(48, { cam: { frame: 'eternity', size: 'MS', side: -10, fov: 34 }, face: 'thinking', look: false });
  S.face('eternity', 'mischief', { t: l48.t0 + word(48, 3) });
  S.put('tweezers', [LAMPX(), 0.885, -1.75], [90, 0, 30], { t: l48.t0 });
  // the three kneel at the chest
  const K = { grace: [CH.x - 0.36, CH.z + 0.66], eternity: [CH.x, CH.z + 0.7], blessing: [CH.x + 0.36, CH.z + 0.66] };
  const tK = l48.t1 + 0.2;
  for (const n of ['grace', 'eternity', 'blessing']) {
    S.move(n, K[n][0], K[n][1], { t: tK + (n === 'eternity' ? 0 : 0.2), dur: n === 'eternity' ? 2.0 : 1.3, yaw: [CH.x, CH.z - 0.2] });
    S.pose(n, 'kneelBoth', { t: tK + 2.0, blend: 0.6 });
  }
  S.cam({ pos: [CH.x - 0.9, 1.25, CH.z + 2.2], look: [CH.x, 0.55, CH.z], fov: 40, to: { pos: [CH.x - 0.7, 1.1, CH.z + 1.9] } }, { t: tK });
  // Eternity lifts the lid; light pours over their faces
  const tL = tK + 2.7;
  S.pose('eternity', { ...{}, spine: [14, 0, 0], 'thigh.L': [-6, 0, 5], 'thigh.R': [-6, 0, -5], 'shin.L': [96, 0, 0], 'shin.R': [96, 0, 0], 'foot.L': [-35, 0, 0], 'foot.R': [-35, 0, 0], rootYrel: -0.47,
    arms: W('world', [CH.x + 0.0, 0.54, CH.z + 0.25], [0.6, -1, -0.2], [0, -80, 0]) }, { t: tL - 0.5, blend: 0.4 });
  S.key('lidOpen', 0, { t: 0 }).key('lidOpen', 1, { t: tL, dur: 1.3 });
  S.sfx('creak', { t: tL, gain: 0.5 }).sfx('heavenly_choir_chord', { t: tL + 0.5, gain: 0.35 });
  S.pose('eternity', 'kneelBoth', { t: tL + 1.2, blend: 0.6 });
  S.face(['grace', 'eternity', 'blessing'], 'awe', { t: tL + 0.6 });
  S.cam({ pos: [CH.x, 0.42, CH.z - 0.05], look: [CH.x, 1.0, CH.z + 0.8], fov: 56, to: { pos: [CH.x, 0.44, CH.z - 0.02] } }, { t: tL + 0.4 });
  // "I am Alpha and Omega, the beginning and the end, the first and the last."
  const l49 = S.at(tL + 2.4).line(49, { cam: { frame: 'blessing', size: 'MCU', side: -20, fov: 32, auto: false }, face: 'awe', look: false });
  S.gfx('verse', { t: l49.t0 - 0.1, dur: (l49.t1 - l49.t0) + 1.2, text: '"I am Alpha and Omega, the beginning and the end, the first and the last."', ref: 'Revelation 22:13', words: L49(c) });
  // the scroll unrolls by itself across the rug
  const tU = l49.t1 + 0.6;
  const inside = [CH.x, 0.36, CH.z], up = [CH.x + 0.1, 1.05, CH.z + 0.5];
  S.put('map', inside, [0, mapYaw / D2R, 0], { t: 0 });
  S.put('map', up, [0, mapYaw / D2R, 0], { t: tU, dur: 1.0, arc: 0.2 });
  S.put('map', [MS[0], 0.0, MS[1]], [0, mapYaw / D2R, 0], { t: tU + 1.0, dur: 0.8, arc: 0.15 });
  S.key('mapU', 0, { t: 0 }).key('mapU', 1, { t: tU + 1.8, dur: 3.3, ease: 'out' });
  S.key('race', -1, { t: 0 }).key('race', 0, { t: tU + 2.2 }).key('race', 1, { t: tU + 2.2, dur: 3.2, ease: 'linear' }).key('race', -1, { t: tU + 5.5 });
  S.sfx('whoosh', { t: tU, gain: 0.4 }).sfx('harp_gliss_up', { t: tU + 1.8, gain: 0.6 }).sfx('magic_sparkle_down', { t: tU + 4.5, gain: 0.4 });
  for (const n of ['grace', 'eternity', 'blessing']) S.pose(n, 'stand', { t: tU + 0.4, blend: 0.6 });
  S.look(['grace', 'eternity', 'blessing'], [up[0], up[1], up[2]], { t: tU + 0.3 });
  S.look(['grace', 'eternity', 'blessing', 'truth'], [MS[0], 0.0, MS[1]], { t: tU + 1.6 });
  S.cam({ pos: [CH.x - 0.7, 1.5, CH.z + 1.95], look: [CH.x + 0.1, 0.8, CH.z + 0.3], fov: 46 }, { t: tU });
  const E1 = onMap(1.12, 0.5), E0 = onMap(0.2, 0.5);
  S.cam({ pos: [E1[0], 0.28, E1[1]], look: [E0[0], 0.05, E0[1]], fov: 50, to: { pos: [onMap(1.0, 0.5)[0], 0.36, onMap(1.0, 0.5)[1]] } }, { t: tU + 1.7 });
  // the kids step aside along the Map
  const P = { eternity: onMap(0.2, 1.5), blessing: onMap(0.1, -0.55), grace: onMap(0.27, -0.55), truth: onMap(0.36, -0.3) };
  for (const n of ['eternity', 'blessing', 'grace', 'truth']) S.move(n, P[n][0], P[n][1], { t: tU + 1.6 + (n.length % 3) * 0.2, dur: 1.2, yaw: onMap(0.16, 0.5) });
  const tP = tU + 5.2;
  S.key('pulse', 0, { t: 0 }).key('pulse', 1, { t: tP, dur: 1.0 });
  S.sfx('heartbeat', { t: tP + 0.2, gain: 0.5 }).sfx('heartbeat', { t: tP + 1.15, gain: 0.5 });
  const MID = onMap(0.12, 0.5);
  // cameras around the Map are swung 36 degrees off Eternity's side of it, so he never stands in the lens
  const ROT = (c, o, y, deg = -36) => { const a = deg * D2R, x = o[0] * Math.cos(a) - o[1] * Math.sin(a), z = o[0] * Math.sin(a) + o[1] * Math.cos(a); return [c[0] + x, y, c[1] + z]; };
  S.cam({ pos: ROT(MID, [-1.25, 1.15], 1.05), look: [MID[0] + 0.15, 0.35, MID[1] - 0.05], fov: 42, to: { pos: ROT(MID, [-1.1, 1.0], 1.0) } }, { t: tP - 0.3 });
  for (const n of ['eternity', 'blessing', 'grace']) S.pose(n, 'leanIn', { t: tP, blend: 0.6 });
  // whispering
  const l50 = S.at(tP + 1.3).line(50, { cam: { frame: 'eternity', size: 'MCU', side: 0, fov: 32, auto: false }, face: 'whisper', look: false, gain: 0.8 });
  const l51 = S.line(51, { cam: { frame: 'blessing', size: 'MCU', side: 0, fov: 32, auto: false }, face: 'whisper', look: false, gain: 0.8 });
  const l52 = S.line(52, { cam: { frame: 'grace', size: 'MCU', side: 0, fov: 32, auto: false }, face: 'thinking', to: 'blessing' });
  S.gest('truth', 'headTilt', { t: l52.t0 + 0.3, dur: 1.0 });
  // Blessing points at the faded handwriting in the margin
  const NOTE = onMap(0.068, 0.96), NOTC = onMap(0.09, 0.955), NO2 = onMap(0.09, 1.3), OUT = [NO2[0] - NOTC[0], NO2[1] - NOTC[1]].map(v => v / (0.345 * MAP_W));
  S.pose('blessing', { spine: [16, 0, 0], head: [14, 0, 0], armR: W('world', [NOTE[0], 0.25, NOTE[1]], [0.3, -1, 0], [0, -90, 0]) }, { t: l52.t1 + 0.1, blend: 0.4 });
  S.look('blessing', [NOTE[0], 0, NOTE[1]], { t: l52.t1 }).look(['grace', 'eternity'], [NOTE[0], 0, NOTE[1]], { t: l52.t1 + 0.3 });
  const l53 = S.at(l52.t1 + 0.6).line(53, { look: false, face: 'thinking',
    cam: { pos: [NOTC[0] + OUT[0] * 0.3, 0.3, NOTC[1] + OUT[1] * 0.3], look: [NOTC[0], 0.0, NOTC[1]], fov: 34, to: { pos: [NOTC[0] + OUT[0] * 0.26, 0.25, NOTC[1] + OUT[1] * 0.26] } } });
  // the first waypoint's light swirls upward, and out of it steps a small, shining lamb
  const tS = l53.t1 + 0.4;
  S.key('swirl', 0, { t: 0 }).key('swirl', 1, { t: tS, dur: 0.6 }).key('swirl', 0, { t: tS + 3.4, dur: 0.8 });
  S.key('swirlK', 0, { t: 0 }).key('swirlK', 1, { t: tS, dur: 3.0, ease: 'in' });
  S.key('burst', 0, { t: 0 }).key('burst', 1.0, { t: tS + 2.6, dur: 0.4 }).key('burst', 0, { t: tS + 3.0, dur: 1.2 });
  S.sfx('harp_gliss_up', { t: tS, gain: 0.5 }).sfx('cymbal_swell_reveal', { t: tS + 0.6, gain: 0.45 }).sfx('magic_sparkle_down', { t: tS + 2.9, gain: 0.5 });
  S.music('cue:selah', { t: tS + 2.8, gain: 0.3, fadeIn: 1.0 });
  for (const n of ['eternity', 'blessing', 'grace']) { S.pose(n, 'stand', { t: tS, blend: 0.6 }); S.look(n, [WP0[0], 0.5, WP0[1]], { t: tS }); }
  S.face(['eternity', 'blessing', 'grace'], 'awe', { t: tS + 0.4 });
  const SW = { pos: ROT(WP0, [-0.9, 1.25], 0.7), look: [WP0[0], 0.45, WP0[1]], fov: 40 };
  S.cam({ ...SW, to: { pos: ROT(WP0, [-0.75, 1.05], 0.6) } }, { t: tS });
  S.key('vis.selah', 1, { t: tS + 2.8 });
  S.key('selahScale', 0.4, { t: 0 }).key('selahScale', 1, { t: tS + 2.8, dur: 0.6, ease: 'out' });
  const sDir = [(P.grace[0] + P.eternity[0]) / 2 - WP0[0], (P.grace[1] + P.eternity[1]) / 2 - WP0[1]];
  const sl = Math.hypot(...sDir), SP = [WP0[0] + sDir[0] / sl * 0.35, WP0[1] + sDir[1] / sl * 0.35];
  // Selah's shots are placed by hand: from the kids' side of her, at a lamb's eye level, so we always see her face
  const KM = [(P.grace[0] + P.eternity[0] + P.blessing[0]) / 3, (P.grace[1] + P.eternity[1] + P.blessing[1]) / 3];
  const yawK = Math.atan2(KM[0] - SP[0], KM[1] - SP[1]) / D2R;
  const SL = (o = {}) => ({ frame: 'selah', facing: yawK, size: o.size || 'MCU', side: o.side ?? -35, fov: o.fov || 30, height: o.height ?? 0.02, push: o.push || 0 });
  S.place('selah', WP0[0], WP0[1], [SP[0], SP[1]], { t: tS + 2.7 });
  S.pose('selah', 'stand', { t: tS + 2.7, blend: 0 });
  S.move('selah', SP[0], SP[1], { t: tS + 3.6, dur: 1.2 });
  c.steps.push(...[0, 1, 2, 3].map(i => ({ x: lerp(WP0[0], SP[0], (i + 0.5) / 4) + (i % 2 ? 0.035 : -0.035), z: lerp(WP0[1], SP[1], (i + 0.5) / 4), yaw: -Math.atan2(sDir[0], sDir[1]), t: tS + 3.7 + i * 0.28 })));
  // Truth's tail goes wild
  S.pose('truth', 'stand', { t: tS + 3.0, blend: 0.3 }).gest('truth', 'wag', { t: tS + 3.2, dur: 4.0 });
  S.look('truth', 'selah', { t: tS + 3.0 });
  S.cam(SL({ size: 'MS', side: -25, push: 0.12, fov: 34 }), { t: tS + 3.4 });
  S.look(['eternity', 'blessing', 'grace'], 'selah', { t: tS + 3.2 });
  const l54 = S.at(tS + 4.6).line(54, { cam: { frame: 'grace', size: 'CU', side: 0, fov: 32, auto: false }, face: 'awe', look: false, energy: 0.6 });
  // "A lamb, actually. Peace to you, little ones. My name is Selah."
  const l55 = S.line(55, { cam: SL({ push: 0.06 }), face: 'calm', look: false });
  S.look('selah', 'grace', { t: l55.t0 - 0.3 }).look('selah', 'blessing', { t: l55.t0 + word(55, 4) }).look('selah', 'eternity', { t: l55.t0 + word(55, 8) });
  S.face(['eternity', 'blessing', 'grace'], 'happy', { t: l55.t0 + 1.5 });
  const l56 = S.line(56, { cam: { frame: 'blessing', size: 'MCU', side: 0, fov: 32, auto: false }, face: 'joy', to: 'selah', rate: 1.05 });
  S.gest('blessing', 'bounce', { t: l56.t0 + 0.4, dur: 1.4, amt: 0.4 }).gest('blessing', 'pushGlasses', { t: l56.t0 + word(56, 6), dur: 0.7 });
  S.look('selah', 'blessing', { t: l56.t0 });
  const l57 = S.line(57, { cam: SL({ side: -30 }), face: 'happy', look: false });
  S.gest('selah', 'headTilt', { t: l57.t0, dur: 1.2 });
  // Grace steps closer. She has a big question.
  const GQ = [lerp(P.grace[0], SP[0], 0.45), lerp(P.grace[1], SP[1], 0.45)];
  S.move('grace', GQ[0], GQ[1], { t: l57.t1, dur: 0.9, yaw: SP });
  S.pose('grace', 'kneel', { t: l57.t1 + 0.8, blend: 0.5 });
  const l58 = S.at(l57.t1 + 1.5).line(58, { cam: { frame: 'grace', size: 'CU', side: 0, fov: 32, auto: false }, face: 'worried', to: 'selah', energy: 0.6 });
  S.look('selah', 'grace', { t: l58.t0 });
  const l59 = S.line(59, { cam: SL({ size: 'MS', side: -40, height: 0.05, fov: 36, push: 0.1 }), face: 'calm', look: false, gap: 0.5 });
  S.face('grace', 'happy', { t: l59.t0 + 3.0 });
  // Eternity flips his loupe down and leans in, inspecting (no line: it keeps the scene moving)
  const tE = l59.t1 + 0.1;
  S.gest('eternity', 'flipLoupe', { t: tE - 1.6, dur: 0.7 });
  S.turn('selah', [GQ[0], GQ[1]], { t: tE - 0.3, dur: 0.6 });
  S.look('selah', 'grace', { t: tE });
  const l62 = S.at(tE + 0.3).line(62, { cam: SL({ size: 'MS', side: -30, height: 0.05, fov: 36 }), face: 'calm', look: false, gap: 0.2 });
  S.cam({ frame: 'grace', size: 'CU', side: 0, fov: 32, auto: false }, { t: l62.t0 + word(62, 9) - 0.1 });
  S.face('grace', 'worried', { t: l62.t0 + word(62, 9) });
  S.cam(SL({ size: 'MCU', side: -40, height: 0.03, fov: 34 }), { t: l62.t0 + word(62, 13) - 0.1 });
  // Grace hugs Truth tight; looks at the window; looks at Selah; a tiny nod
  const tN = l62.t1 + 0.1;
  S.move('truth', GQ[0] + 0.2, GQ[1] + 0.15, { t: tN - 0.8, dur: 0.6, yaw: [GQ[0], GQ[1]] });
  S.pose('truth', 'sit', { t: tN - 0.1, blend: 0.4 });
  S.pose('grace', { ...{}, 'thigh.L': [-82, 0, 6], 'shin.L': [84, 0, 0], 'thigh.R': [4, 0, -4], 'shin.R': [92, 0, 0], 'foot.R': [-30, 0, 0], rootYrel: -0.46,
    arms: W('world', [GQ[0] + 0.2, 0.32, GQ[1] + 0.14], [1, -0.2, -0.3], [0, -80, 0]) }, { t: tN, blend: 0.5 });
  S.cam({ frame: 'grace', size: 'MCU', side: 30, fov: 34, height: -0.05, auto: false }, { t: tN });
  S.look('grace', [-1.0, 1.5, -2.6], { t: tN + 0.7 }).look('grace', 'selah', { t: tN + 1.8 });
  S.face('grace', 'brave', { t: tN + 2.0 }).gest('grace', 'nod', { t: tN + 2.3, dur: 0.5, amt: 0.6 });
  // "Then everyone, hold on to the Map."
  const l63 = S.at(tN + 3.1).line(63, { cam: { pos: [MID[0] - 1.3, 1.25, MID[1] + 1.35], look: [MID[0] + 0.1, 0.35, MID[1]], fov: 42 }, face: 'happy', look: false });
  // Eternity snatches the flashlight off the bench and jams it in his apron pocket without testing it
  const tF = l63.t0 + 0.4;
  const TORCH = [1.75, 0.91, -1.82];
  S.pose('eternity', 'stand', { t: tF, blend: 0.4 });
  const tA = S.move('eternity', TORCH[0] - 0.35, TORCH[1 + 1] + 0.42, { t: tF, dur: 0.9, mode: 'run', yaw: [TORCH[0], TORCH[2]] });
  S.hold('torch', 'eternity', 'R', { t: tA + 0.2, off: [0, -0.05, 0.04], rot: [0, 90, 80] });
  S.hold('torch', 'eternity', 'spine', { t: tA + 0.9, off: [-0.06, -0.02, 0.13], rot: [90, 0, 0] });
  const EM = onMap(0.24, 1.4);
  const tA2 = S.move('eternity', EM[0], EM[1], { t: tA + 0.4, dur: 1.0, mode: 'run', yaw: onMap(0.16, 0.5) });
  S.pose('eternity', { armR: W('spine', [0.1, -0.05, 0.25], [0.6, -1, -0.2], [0, -80, 0]) }, { t: tA + 0.6, blend: 0.3 });
  const l64 = S.at(tA2 + 0.1).line(64, { cam: { pos: [EM[0] + 1.3, 1.42, EM[1] + 0.34], look: [EM[0], 1.36, EM[1]], fov: 34 }, face: 'proud', look: false });
  S.pose('eternity', 'stand', { t: l64.t1, blend: 0.5 });
  // everyone kneels and puts a hand on the Map
  for (const n of ['eternity', 'blessing', 'grace']) S.pose(n, 'kneelBoth', { t: l64.t1 + 0.2, blend: 0.5 });
  const l65 = S.at(l64.t1 + 0.4).line(65, { cam: SL({ side: -30, size: 'MS' }), face: 'joy', look: false });
  S.music('stop', { t: l65.t0, fadeOut: 0.6 });
  const l66 = S.line(66, { who: ['eternity', 'blessing', 'grace'], cam: { pos: [WP0[0] - 0.3, 2.25, WP0[1] + 0.55], look: [WP0[0], 0.1, WP0[1]], fov: 46, to: { pos: [WP0[0] - 0.2, 1.75, WP0[1] + 0.38], fov: 40 } }, face: 'joy', look: false, energy: 1.3 });
  S.music('cue:openmap', { t: l66.t0 - 0.1, gain: 0.45, fadeIn: 0.05 });
  // the first waypoint blazes; the room peels away; WHOOSH
  S.key('blaze', 0, { t: 0 }).key('blaze', 1, { t: l66.t1 - 0.2, dur: 0.6, ease: 'in' });
  S.sfx('whoosh', { t: l66.t1, gain: 1.0 }).sfx('cymbal_swell_reveal', { t: l66.t1 - 0.4, gain: 0.6 });
  S.gfx('wash', { t: l66.t1 + 0.1, dur: 1.4, in: 0.5, out: 0.01, color: '#fff1c4' });
  S.at(l66.t1 + 1.5);
}
const LAMPX = () => SPOTS.lamp.x + 0.25;
function L49(c) { const L = c.S.lines[49]; return L.words.map(w => [w[0], w[1] + 0.1, w[2] + 0.1]); }


// ---------------------------------------------------------------- per-frame state
function hooks(S, c) {
  const { set, phone, candA, candA2, candB, lampSmoke, eyes, ink, chest, pivot, chestLight, keyGlow, innerGlow, map, sw, burst, eyeLight } = c;
  const LAMP = SPOTS.lamp;
  S.every((t, Sc) => {
    const gust = Sc.val('gust', t, 0), gk = 1 - 0.55 * gust * Math.abs(Math.sin(t * 23));
    const lit = Sc.val('candleA', t, 0) * gk;
    candA.userData.update(t, lit); candA2.userData.update(t + 3, lit); candB.userData.update(t + 7, Sc.val('candleB', t, 1) * gk);
    const vi = Sc.val('violet', t, 0);
    candB.userData.light.color.set('#ffa24a').lerp(new THREE.Color('#8a5ad0'), vi * 0.8);
    candB.userData.light.intensity *= 1 - 0.45 * vi;
    eyeLight.intensity = 0.35 * Sc.val('eyeOpen', t, 0);
    const sel = Sc.chars.selah; sel.root.scale.setScalar(Sc.val('selahScale', t, 1));
    const k = Sc.val('lampSmoke', t, -1);
    lampSmoke.visible = k >= 0 && k < 1;
    if (lampSmoke.visible) {
      const lp = set.lamp.getWorldPosition(new THREE.Vector3());
      lampSmoke.position.set(lp.x + 0.02 * Math.sin(t * 3), lp.y + 0.2 + k * 0.3, lp.z);
      lampSmoke.scale.setScalar(0.04 + k * 0.14); lampSmoke.material.opacity = Math.sin(Math.PI * k) * 0.5;
    }
    eyes.userData.update(t, { open: Sc.val('eyeOpen', t, 0), look: Sc.val('eyeLook', t, 0), slit: Sc.val('eyeSlit', t, 0.15), glow: 1 });
    eyes.position.x = -1.05 + Sc.val('eyeX', t, 0);
    ink.userData.update(t, Sc.val('ink', t, 0), Sc.val('inkDrift', t, 0));
    const cg = Sc.val('chestGlow', t, 0), op = Sc.val('lidOpen', t, 0);
    chest.userData.seam.material.opacity = cg * (1 - op);
    keyGlow.material.opacity = cg * 0.9 * (0.85 + 0.15 * Math.sin(t * 5));
    innerGlow.material.opacity = op * 0.15 * cg;
    chestLight.intensity = cg * (0.5 + 0.5 * op);
    chestLight.position.y = 0.5;
    pivot.rotation.x = -1.75 * op;
    map.userData.update(t, { u: Sc.val('mapU', t, 0), pulse: Sc.val('pulse', t, 0), blaze: Sc.val('blaze', t, 0), race: Sc.val('race', t, -1) });
    sw.userData.update(t, Sc.val('swirlK', t, 0), Sc.val('swirl', t, 0));
    burst.material.opacity = Sc.val('burst', t, 0);
  });
  S.after((t, Sc) => {
    const L = set.lights;
    const vi = Sc.val('violet', t, 0);
    L.hemi.color.set('#5a68b8').lerp(new THREE.Color('#5b3a7a'), vi * 0.7); L.hemi.groundColor.set('#241a2e'); L.hemi.intensity = 0.5 * Sc.val('ambient', t, 1);
    L.key.intensity = 0; L.key.visible = false; L.rim.intensity = 0.55; L.rim.color.set('#8fa6e8');
    L.windowLight.intensity = 1.1 + set.state.flash * 6 + Sc.val('violet', t, 0) * 0.0;
    // Mom's phone torch: in her hand, aimed where she points it
    const mom = Sc.chars.mom;
    const on = Sc.val('phoneOn', t, 1);
    phone.visible = on > 0.01 && mom.root.visible;
    if (phone.visible) {
      const h = mom.bones['hand.R'].getWorldPosition(new THREE.Vector3());
      phone.position.copy(h).add(new THREE.Vector3(0, 0.04, 0));
      const a = Sc.val('phoneAimX', t, -1.4), b = Sc.val('phoneAimZ', t, 0.2);
      phone.lookAt(new THREE.Vector3(a, Sc.val('phoneAimY', t, 0.6), b));
    }
    phone.userData.update(on);
  });
}

export async function build(S, ctx) {
  const c = await partA(S, ctx);
  c.steps = [];
  c.chars = ctx.chars;
  const b = await partB(S, c);
  const w = await partC(S, c, b);
  await partD(S, c, b, w);
  const hp = hoofprints(c.steps); ctx.set.root.add(hp);
  S.every((t) => hp.userData.update(t));
  hooks(S, c);
  S.end();
}
