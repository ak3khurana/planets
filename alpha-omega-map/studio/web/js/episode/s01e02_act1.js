// S01E02 Act One: the leak, the lies, the choice, the Map.
// Mr. Baxter and his keys, the drizzle, Mom kneeling by Blessing, Eternity's roasting pan and "one pan, two leaks",
// Fear rising behind Blessing (LIE #1), the little kids and the Sunrise Lamp's sunrise with a rainbow across the gym
// ceiling, Pride admiring itself in the brass (LIE #2), Eternity tempted, the gold glow from under the bleachers, and
// Selah in the dusty dark.
//
// Staging rule (Episode 1's lesson): the row is the stage. Adults stand out on the floor facing the row, so their
// lines are shot low from the kids' side; the kids' lines are shot from the floor. Every camera is placed by hand.
import * as THREE from 'three';
import { SPOTS, ROW_Z, GYM, BL, wetFloorSign, mopBucket, walkieTalkie } from '../sets/gym.js';
import { mapScroll, swirl, MAP_LEN, MAP_W, WAYPOINTS } from '../props.js';
import { glowSprite, canvasTex, smooth, clamp, lerp, std, rbox } from '../kit.js';

export const set = 'gym';
export const episode = 's01e02';
export const cast = ['dad', 'mom', 'eternity', 'blessing', 'grace', 'truth', 'baxter', 'kid1', 'kid2', 'fear', 'pride', 'selah'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const G = 9.8;
const Z = ROW_Z;
const v3 = (a) => new THREE.Vector3(...a);

// Blessing's note cards: a little stack, bent from being gripped too hard. bend(v) 0..1.
function noteCards() {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(0.127, 0.076, 8, 1);
  const base = Float32Array.from(geo.attributes.position.array);
  const tex = canvasTex(256, 160, (c, w, h) => {
    c.fillStyle = '#fbfaf3'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d9534f'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 30); c.lineTo(w, 30); c.stroke();
    c.strokeStyle = '#9ec5e8'; c.lineWidth = 1.5;
    for (let y = 52; y < h; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#2a3a6a'; c.font = 'bold 22px sans-serif'; c.fillText('CLOUDS = WATER', 14, 24);
    c.font = '17px sans-serif'; c.fillText('1. cirrus - ice, very high', 14, 66); c.fillText('2. stratus - a grey blanket', 14, 86);
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
  const cards = [];
  for (let i = 0; i < 5; i++) {
    const mesh = new THREE.Mesh(geo.clone(), m); mesh.position.z = i * 0.0015; mesh.rotation.z = (i - 2) * 0.03; g.add(mesh); cards.push(mesh);
  }
  g.userData.bend = (v) => {
    for (const c of cards) {
      const pos = c.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3]; pos.setZ(i, -v * 0.028 * (1 - (x / 0.0635) ** 2)); }
      pos.needsUpdate = true; c.geometry.computeVertexNormals();
    }
  };
  return g;
}

// Blessing's satchel: a canvas bag with a leather flap, the Map's glow leaking from under it.
function satchel() {
  const g = new THREE.Group();
  const body = rbox(0.34, 0.24, 0.1, 0.03, std('#6b7a4a', 0.85)); body.position.y = 0.12; g.add(body);
  const flap = rbox(0.35, 0.14, 0.012, 0.02, std('#7a4a2a', 0.6)); flap.position.set(0, 0.19, 0.055); flap.rotation.x = 0.12; g.add(flap);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.006), std('#c9a24b', 0.3, { metalness: 0.8 })); buckle.position.set(0, 0.13, 0.064); g.add(buckle);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 24, Math.PI), std('#7a4a2a', 0.6)); strap.position.y = 0.24; g.add(strap);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// Gold light pooling on the floor: an additive disc that lies flat.
function floorGlow(w, d, color = '#ffc95c') {
  const tex = canvasTex(256, 256, (c, s) => {
    const gr = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, s, s);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

export async function build(S, { stage, set }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re) => l.t0 + word(n, wi(n, re));
  set.root.updateMatrixWorld(true);
  const fall = (y) => Math.sqrt(2 * (GYM.h - y) / G);
  const drip = (tHit, x, z, y, o = {}) => { set.drip(tHit - fall(y), { x, z, y, size: o.size ?? 1.4 }); if (o.sfx !== false) S.sfx(o.sfx || 'plink', { t: tHit, gain: o.gain ?? 0.35, rate: o.rate ?? 1 }); };

  // ---------------------------------------------------------------- the places
  const ET0 = [-1.0, Z + 0.62], GR0 = [-0.12, Z + 0.7], TR0 = [0.36, Z + 0.84];
  const BM = [2.05, Z + 0.85];                 // Blessing, by his poster's curling corner
  const BX = [1.0, Z + 1.75];                  // Mr. Baxter, out on the floor facing the row
  const DAD = [-0.5, Z + 2.15], MOM0 = [0.15, Z + 2.6], MOMK = [2.25, Z + 1.45];
  const ETB = [-1.05, Z + 0.8];                // Eternity crouched at his parts box
  const ET2 = [-0.85, Z - 0.72];               // Eternity behind his table, presenting
  const K1 = [-0.62, Z + 0.95], K2 = [-0.3, Z + 1.12];
  const GRB = [1.62, Z + 1.18], TRB = [1.25, Z + 1.42];   // Grace (and Truth) come to Blessing
  const SIGN = [0.9, Z + 1.45];
  const LAMP = SPOTS.lamp.clone();
  const DOME = LAMP.clone().add(new THREE.Vector3(0, 0.12, 0));

  // the curling corner of Blessing's poster: the right wing's top outer corner, in the world
  const right = set.posters.blessing.userData.right;
  right.updateMatrixWorld(true);
  const CORNER = right.localToWorld(new THREE.Vector3(0.45 / 2 - 0.05, 0.9 / 2 - 0.05, 0.01));

  S.place('eternity', ET0[0], ET0[1], [ET0[0] + 0.6, Z + 2]);
  S.place('grace', GR0[0], GR0[1], [0.6, Z + 2]);
  S.place('truth', TR0[0], TR0[1], [1.0, Z + 1.8]);
  S.place('blessing', BM[0], BM[1], [1.0, Z + 2.2]);
  S.place('baxter', 5.9, Z + 2.55, [BX[0], BX[1]]);
  S.place('dad', -3.6, Z + 3.1, [DAD[0], DAD[1]]);
  S.place('mom', -4.0, Z + 3.4, [MOM0[0], MOM0[1]]);
  S.place('kid1', -3.3, Z + 2.3, [K1[0], K1[1]]).place('kid2', -3.7, Z + 2.5, [K2[0], K2[1]]);
  S.place('fear', 2.3, BL.front - 0.5, -12, { y: -1.28 });
  S.place('pride', -6, Z - 0.8, 90);
  S.place('selah', 0.6, -6.9, 0);
  S.key('vis.fear', 0, { t: 0 }).key('vis.pride', 0, { t: 0 }).key('vis.selah', 0, { t: 0 });
  S.face(['eternity', 'blessing', 'grace'], 'worried', { t: 0, blend: 0 });
  S.look(['eternity', 'grace', 'blessing'], [0.05, GYM.h, Z], { t: 0 });

  // props
  const sign = wetFloorSign(), bucket = mopBucket(), walkie = walkieTalkie(), cards = noteCards(), bag = satchel();
  set.root.add(sign, bucket, walkie, cards, bag);
  S.prop('sign', sign).prop('bucket', bucket).prop('walkie', walkie).prop('cards', cards).prop('pan', set.pan).prop('bag', bag);
  S.hold('walkie', 'baxter', 'R', { t: 0, off: [0, -0.05, 0.03], rot: [0, 0, 90] });
  S.hold('sign', 'baxter', 'L', { t: 0, off: [0, -0.3, 0.05], rot: [0, 90, 0] });
  S.put('bucket', [5.5, 0, Z + 2.15], [0, -100, 0], { t: 0 });
  S.hold('cards', 'blessing', 'L', { t: 0, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.pose('blessing', 'holdBook', { t: 0, blend: 0 });
  S.put('pan', [SPOTS.eternityTable.x + 0.4, 0.31, Z + 0.05], [0, 0, 0], { t: 0 });
  S.put('bag', [0.62, 0, -6.95], [0, 8, 0], { t: 0 });

  // the room: the walla and the rain carry on from the cold open; the leak never stops
  S.sfx('gym_walla', { t: 0, gain: 0.32, dur: 200 }).sfx('rain_loop', { t: 0, gain: 0.14, dur: 200 });

  // ---------------------------------------------------------------- 1. Mr. Baxter (0 - )
  S.music('cue:leak', { t: 0, gain: 0.2, fadeIn: 0.3, fadeOut: 2.0, dur: 26 });
  S.cam({ pos: [3.5, 1.5, Z + 4.6], look: [0.9, 1.05, Z + 1.0], fov: 50, to: { pos: [3.2, 1.45, Z + 4.2] } }, { t: 0 });
  const tB = 0.3, tArr = S.move('baxter', BX[0], BX[1], { t: tB, dur: 3.3, yaw: [0.1, Z + 0.8] });
  S.put('bucket', [BX[0] + 0.45, 0, BX[1] - 0.25], [0, -100, 0], { t: tB, dur: 3.3 });
  S.sfx('keys_jingle', { t: tB, gain: 0.5, dur: 3.4 }).sfx('wheel_squeak', { t: tB, gain: 0.35, dur: 3.3 });
  S.look(['eternity', 'grace', 'blessing'], 'baxter', { t: 1.3 }).look('truth', 'baxter', { t: 1.1 });
  S.face(['eternity', 'grace', 'blessing'], 'neutral', { t: 1.3 });
  // he snaps the wet-floor sign open and sets it down
  S.pose('baxter', 'crouch', { t: tArr + 0.05, blend: 0.3 }).pose('baxter', 'stand', { t: tArr + 0.75, blend: 0.35 });
  S.put('sign', [SIGN[0], 0, SIGN[1]], [0, 20, 0], { t: tArr + 0.35, dur: 0.3 });
  S.sfx('slide', { t: tArr + 0.4, gain: 0.25, rate: 1.4 });
  S.gest('truth', 'headTilt', { t: tArr + 1.0, dur: 1.0 });

  // "Last night's storm left a lake on the roof." (into the walkie)
  const t7 = tArr + 1.1;
  S.pose('baxter', 'phone', { t: t7 - 0.3, blend: 0.3 });
  S.sfx('walkie_chirp', { t: t7 - 0.3, gain: 0.45 });
  S.look('baxter', [0.05, GYM.h, Z], { t: t7 - 0.2 });
  S.cam({ pos: [0.2, 1.02, Z + 0.45], look: [1.0, 1.42, Z + 1.75], fov: 40, to: { pos: [0.24, 1.04, Z + 0.56], fov: 37 } }, { t: t7 - 0.45 });
  const l7 = S.at(t7).line(7, { who: 'baxter', look: false, energy: 0.9 });
  S.look('baxter', [0.3, 1.0, Z + 0.7], { t: at(l7, 7, /coming/i) });
  S.sfx('walkie_chirp', { t: l7.t1 + 0.1, gain: 0.4 }).sfx('walkie_reply', { t: l7.t1 + 0.45, gain: 0.3, dur: 1.3 });
  // the drizzle beyond the high windows
  S.cam({ pos: [0.8, 1.7, Z + 1.6], look: [1.4, 5.35, GYM.z0], fov: 36, to: { pos: [0.8, 1.75, Z + 1.4] } }, { t: l7.t1 + 0.35 });
  S.sfx('rain_loop', { t: l7.t1 + 0.35, gain: 0.25, dur: 2.2 });

  // "I can't get up there till the rain stops, kids. I'm sorry."
  const l8 = S.at(l7.t1 + 1.75).line(8, { who: 'baxter', look: false, energy: 0.8 });
  S.pose('baxter', 'relaxed', { t: l8.t0 - 0.4, blend: 0.4 });
  S.look('baxter', 'grace', { t: l8.t0 - 0.2 }).look('baxter', 'blessing', { t: at(l8, 8, /kids/i) });
  S.face('baxter', 'sad', { t: at(l8, 8, /sorry/i) - 0.2 });
  S.cam({ pos: [0.45, 1.12, Z + 0.85], look: [1.0, 1.58, Z + 1.75], fov: 33 }, { t: l8.t0 + 0.6 });
  // the kids, taking it in
  S.cam({ pos: [0.6, 1.15, Z + 2.95], look: [0.55, 0.98, Z + 0.75], fov: 46, to: { pos: [0.6, 1.12, Z + 2.8] } }, { t: at(l8, 8, /kids/i) - 0.1 });
  S.face(['grace', 'blessing'], 'sad', { t: at(l8, 8, /sorry/i) });

  // ---------------------------------------------------------------- 2. Dad and Mom
  const tP = l8.t1 + 0.3;
  S.move('dad', DAD[0], DAD[1], { t: tP - 1.6, dur: 2.9, yaw: [BX[0], BX[1]] });
  S.move('mom', MOM0[0], MOM0[1], { t: tP - 1.4, dur: 3.1, yaw: [0.6, Z + 0.9] });
  S.cam({ pos: [2.7, 1.7, Z + 4.7], look: [-0.3, 1.15, Z + 1.5], fov: 46, to: { pos: [2.5, 1.65, Z + 4.4] } }, { t: tP });
  S.look('dad', [0.05, GYM.h, Z], { t: tP + 1.0 }).look('dad', [-0.75, 0.9, Z], { t: tP + 2.0 }).look('dad', [1.55, 1.0, Z], { t: tP + 2.6 });
  S.look('mom', 'blessing', { t: tP + 1.4 });
  S.look(['grace', 'eternity'], 'dad', { t: tP + 1.2 });
  S.gest('grace', 'wave', { t: tP + 1.0, dur: 0.8 });
  // "Okay. Can we move the tables?"
  const l9 = S.at(tP + 3.2).line(9, { look: false, to: 'baxter' });
  S.cam({ pos: [0.45, 1.62, Z + 1.65], look: [-0.5, 1.62, Z + 2.15], fov: 32 }, { t: l9.t0 - 0.25 });
  S.gest('dad', 'beat', { t: at(l9, 9, /move/i), dur: 0.6 });
  // "Packed in wall to wall, I'm afraid. No room till judging's done."
  S.look('baxter', 'dad', { t: l9.t0 + 0.4 }).turn('baxter', [DAD[0], DAD[1]], { t: l9.t0 + 0.3, dur: 0.5 });
  const l10 = S.at(l9.t1 + 0.35).line(10, { who: 'baxter', look: false, energy: 0.9 });
  S.cam({ pos: [-0.15, 1.66, Z + 2.3], look: [1.0, 1.56, Z + 1.75], fov: 33 }, { t: l10.t0 - 0.2 });
  S.gest('baxter', 'shrugG', { t: at(l10, 10, /afraid/i), dur: 0.8 });

  // ---------------------------------------------------------------- 3. PLINK on the poster corner
  const tC = l10.t1 + 0.55;
  S.cam({ pos: [CORNER.x - 0.72, CORNER.y - 0.06, CORNER.z + 0.72], look: [CORNER.x - 0.12, CORNER.y - 0.12, CORNER.z], fov: 34,
    to: { pos: [CORNER.x - 0.64, CORNER.y - 0.06, CORNER.z + 0.62] } }, { t: tC - 0.6 });
  drip(tC, CORNER.x, CORNER.z + 0.02, CORNER.y, { sfx: 'pat_paper', gain: 0.6, size: 1.6 });
  S.sfx('plink', { t: tC, gain: 0.3, rate: 0.9 });
  S.key('curl', 0, { t: 0 }).key('curl', 0.45, { t: tC + 0.1, dur: 1.3, ease: 'out' });
  S.sfx('rustle', { t: tC + 0.3, gain: 0.18, rate: 1.3 });
  // every few seconds after this, the corner takes another drop
  for (let k = 0; k < 14; k++) drip(tC + 6.5 + k * 7.1, CORNER.x, CORNER.z + 0.02, CORNER.y, { sfx: 'pat_paper', gain: 0.22 });

  // ---------------------------------------------------------------- 4. Mom and Blessing
  const tM = tC + 2.0;
  S.turn('blessing', [MOMK[0], MOMK[1] + 0.4], { t: tM - 1.2, dur: 0.01 });
  S.move('mom', MOMK[0], MOMK[1], { t: tM - 1.3, dur: 1.2, yaw: [BM[0], BM[1]] });
  S.pose('mom', 'kneel', { t: tM - 0.15, blend: 0.45 });
  S.look('mom', 'blessing', { t: tM - 0.5 }).look('blessing', [CORNER.x, CORNER.y, CORNER.z], { t: tM - 0.6 });
  S.face('blessing', 'worried', { t: tM - 0.6 });
  S.key('bend', 0.25, { t: 0 }).key('bend', 0.6, { t: tM + 1.0, dur: 4 }).key('bend', 1, { t: tM + 8, dur: 3 });
  // two-shot, from the floor
  S.cam({ pos: [1.3, 1.0, Z + 2.45], look: [2.15, 0.98, Z + 1.05], fov: 38, to: { pos: [1.36, 0.99, Z + 2.3] } }, { t: tM - 0.4 });
  // "Hey. You know more about clouds than anyone in this gym."
  const l11 = S.at(tM + 0.7).line(11, { look: false, to: 'blessing', energy: 0.7, face: 'calm' });
  S.look('blessing', 'mom', { t: l11.t0 + 0.6 });
  S.cam({ pos: [1.65, 1.1, Z + 0.9], look: [2.25, 0.98, Z + 1.45], fov: 34 }, { t: l11.t0 - 0.1 });
  // "That's the problem. I have to SAY it. Out loud. To a judge. What if she asks something I don't know?"
  const l12 = S.at(l11.t1 + 0.45).line(12, { look: false, energy: 0.45, gain: 0.85, face: 'worried', beats: false });
  S.cam({ pos: [2.72, 1.0, Z + 1.55], look: [2.05, 1.12, Z + 0.85], fov: 32, to: { pos: [2.68, 1.0, Z + 1.48], fov: 30 } }, { t: l12.t0 - 0.2 });
  // his hands, crushing the cards
  const tH = at(l12, 12, /Out/i) - 0.15;
  S.cam({ pos: [BM[0] - 0.42, 0.8, BM[1] + 0.48], look: [BM[0] + 0.02, 0.84, BM[1] + 0.14], fov: 32 }, { t: tH });
  S.cam({ pos: [2.68, 1.0, Z + 1.48], look: [2.05, 1.12, Z + 0.85], fov: 29 }, { t: at(l12, 12, /What/i) - 0.2 });
  S.face('blessing', 'scared', { t: at(l12, 12, /What/i) });
  // "Then you say, 'I don't know yet.' That's what real scientists say."
  const l13 = S.at(l12.t1 + 0.5).line(13, { look: false, to: 'blessing', energy: 0.8, face: 'happy' });
  S.cam({ pos: [1.3, 1.0, Z + 2.45], look: [2.15, 0.98, Z + 1.05], fov: 36 }, { t: l13.t0 - 0.15 });
  S.gest('blessing', 'nod', { t: l13.t1 + 0.3, dur: 0.7, amt: 0.45 });
  S.face('blessing', 'worried', { t: l13.t1 + 0.6 });

  // ---------------------------------------------------------------- 5. Eternity and the pan
  S.move('eternity', ETB[0], ETB[1], { t: l12.t0, dur: 1.0, yaw: [ETB[0], Z] });
  S.pose('eternity', 'crouch', { t: l12.t0 + 1.0, blend: 0.5 });
  S.look('eternity', [SPOTS.eternityTable.x + 0.4, 0.3, Z + 0.05], { t: l12.t0 + 1.0 });
  S.gest('eternity', 'tinker', { t: l13.t1, dur: 2.5 });
  // "I've got wire, solder, batteries..." from inside, past the box
  const t14 = l13.t1 + 1.3;
  S.sfx('rustle', { t: t14 - 0.6, gain: 0.35 }).sfx('chains', { t: t14 + 0.3, gain: 0.12, rate: 1.6 });
  S.cam({ pos: [-0.3, 1.0, Z + 1.95], look: [-1.0, 0.62, Z + 0.45], fov: 42, to: { pos: [-0.33, 0.98, Z + 1.8] } }, { t: t14 - 0.7 });
  const l14 = S.at(t14).line(14, { look: false, energy: 0.6, face: 'focused' });
  // "...and Mom's roasting pan. I used it as the lamp's stand."
  const tPan = l14.t1 + 0.2;
  S.sfx('bonk', { t: tPan + 0.25, gain: 0.3, rate: 0.7 });
  S.pose('eternity', 'holdLamp', { t: tPan + 0.2, blend: 0.4 });
  S.turn('eternity', [ETB[0] + 0.5, Z + 2.4], { t: tPan + 0.3, dur: 0.5 });
  S.hold('pan', 'eternity', 'chest', { t: tPan + 0.3, off: [0, -0.26, 0.34], rot: [0, 0, 0] });
  S.cam({ pos: [-0.82, 1.2, Z + 2.3], look: [-1.05, 1.08, Z + 0.85], fov: 36, to: { pos: [-0.82, 1.22, Z + 2.15] } }, { t: tPan + 0.55 });
  S.look('eternity', 'mom', { t: tPan + 0.8 });
  const l15 = S.at(tPan + 0.9).line(15, { look: false, face: 'proud', energy: 1.1 });
  // "I wondered where that went."
  S.pose('mom', 'stand', { t: l15.t1 - 0.6, blend: 0.5 }).look('mom', 'eternity', { t: l15.t1 - 0.3 });
  const l16 = S.at(l15.t1 + 0.35).line(16, { look: false, energy: 0.7 });
  S.face('mom', 'mischief', { t: l16.t0 - 0.1 });
  S.cam({ pos: [1.2, 1.55, Z + 2.05], look: [2.25, 1.5, Z + 1.45], fov: 33 }, { t: l16.t0 - 0.2 });
  S.face('eternity', 'sheepish', { t: l16.t1 });

  // ---------------------------------------------------------------- 6. One pan. Two leaks.
  // the adults go off with Mr. Baxter to hunt for more buckets
  const tOut = l16.t1 + 0.5;
  S.look('baxter', 'dad', { t: tOut }).pose('baxter', 'point', { t: tOut, blend: 0.3 }).pose('baxter', 'relaxed', { t: tOut + 0.9, blend: 0.4 });
  S.move('baxter', 9.5, Z + 3.4, { t: tOut + 0.4, dur: 5.4 });
  S.move('dad', 9.0, Z + 3.9, { t: tOut + 0.7, dur: 6.2 });
  S.move('mom', 9.3, Z + 3.0, { t: tOut + 0.9, dur: 5.6 });
  S.put('bucket', [9.9, 0, Z + 3.1], [0, -100, 0], { t: tOut + 0.4, dur: 5.4 });
  S.sfx('keys_jingle', { t: tOut + 0.4, gain: 0.25, dur: 3.0 });
  // he looks up: the ceiling, two drops swelling, one over his lamp and one over Blessing's corner
  const tUp = tOut + 0.3;
  S.turn('eternity', [0.0, Z + 1.6], { t: tUp - 0.4, dur: 0.6 });
  S.look('eternity', [-0.3, GYM.h, Z], { t: tUp });
  S.cam({ pos: [0.75, 3.7, Z + 1.2], look: [0.75, GYM.h, Z - 0.05], fov: 66, to: { pos: [0.75, 3.8, Z + 1.1], fov: 63 } }, { t: tUp + 0.3 });
  const t2 = tUp + 0.3 + 0.75 + fall(DOME.y);
  drip(t2, LAMP.x, LAMP.z + 0.02, DOME.y + 0.07, { sfx: 'plink_glass', gain: 0.35, size: 3.0 });
  drip(t2 + 0.12, CORNER.x, CORNER.z + 0.02, CORNER.y, { sfx: 'pat_paper', gain: 0.4, size: 3.0 });
  S.key('curl', 0.55, { t: t2 + 0.2, dur: 1.0 });
  // Eternity with the pan, the lamp at his elbow, Blessing's poster beyond
  S.cam({ pos: [-0.15, 1.3, Z + 2.45], look: [0.35, 1.08, Z + 0.4], fov: 54, to: { pos: [-0.17, 1.3, Z + 2.3] } }, { t: t2 - 0.55 });
  S.look('eternity', [LAMP.x, LAMP.y, LAMP.z], { t: t2 - 0.3 }).look('eternity', [CORNER.x, CORNER.y, CORNER.z], { t: t2 + 0.6 });
  // "One pan. Two leaks."
  const l17 = S.at(t2 + 1.25).line(17, { look: false, energy: 0.5, face: 'thinking' });
  S.cam({ pos: [-0.42, 1.38, Z + 0.22], look: [-1.05, 1.4, Z + 0.82], fov: 34, to: { pos: [-0.44, 1.38, Z + 0.28], fov: 32 } }, { t: l17.t0 - 0.2 });
  S.look('eternity', [LAMP.x, LAMP.y + 0.1, LAMP.z], { t: at(l17, 17, /pan/i) }).look('eternity', [CORNER.x, CORNER.y, CORNER.z], { t: at(l17, 17, /Two/i) });
  // the lamp keeps taking drops through the rest of the act (it runs on batteries, and Act Three says so)
  for (let k = 0; k < 12; k++) drip(t2 + 5.3 + k * 8.3, LAMP.x + 0.01, LAMP.z + 0.03, DOME.y + 0.07, { sfx: 'plink_glass', gain: 0.18 });
  // Grace's table too
  for (let k = 0; k < 16; k++) drip(t2 + 3.1 + k * 6.2, 0.05 + 0.15 * Math.sin(k * 2.1), Z + 0.12, 0.565, { gain: 0.16, rate: 1 + 0.1 * (k % 3) });

  // ---------------------------------------------------------------- 7. Fear
  const tF = l17.t1 + 0.9;
  S.music('cue:tension', { t: tF - 0.3, gain: 0.32, fadeIn: 0.6, fadeOut: 1.2, dur: 13 });
  S.place('eternity', ET2[0], ET2[1], [ET2[0], Z + 2], { t: tF });
  S.put('pan', [SPOTS.eternityTable.x + 0.2, 0.745, Z + 0.12], [0, 4, 0], { t: tF });
  S.pose('eternity', 'relaxed', { t: tF, blend: 0 });
  // under the bleachers, between the slats, something ash-coloured twitches
  S.key('vis.fear', 1, { t: tF - 0.1 });
  S.cam({ pos: [2.55, 0.3, Z + 0.4], look: [2.3, 0.38, BL.front - 0.3], fov: 30, to: { pos: [2.54, 0.3, Z + 0.2], fov: 27 } }, { t: tF });
  S.gest('fear', 'flinch', { t: tF + 0.4, dur: 0.35 }).gest('fear', 'shake', { t: tF + 1.0, dur: 0.6 }).gest('fear', 'flinch', { t: tF + 1.8, dur: 0.3 });
  S.look('fear', [2.05, 1.1, Z + 0.85], { t: tF + 0.6 });
  S.sfx('screech', { t: tF + 1.6, gain: 0.08, rate: 2.2 });
  S.sfx('heartbeat', { t: tF + 0.2, gain: 0.25 });
  // it darts behind Blessing: seen from the curling corner, Blessing looking up at it, Fear rising over his shoulder
  const tD = tF + 2.4;
  S.sfx('whoosh', { t: tD - 0.1, gain: 0.5, rate: 1.4 });
  S.place('fear', BM[0] + 0.43, BM[1] + 1.1, [BM[0] + 0.1, BM[1] + 0.17], { t: tD, y: 0 });
  S.pose('fear', { spine: [14, 0, 0], neck: [30, 0, 0], head: [-10, 0, 0] }, { t: tD, blend: 0 });
  S.turn('blessing', [CORNER.x, CORNER.z], { t: tD - 0.2, dur: 0.01 });
  S.look('blessing', [CORNER.x, CORNER.y, CORNER.z], { t: tD - 0.2 });
  S.look('fear', [BM[0], 1.15, BM[1]], { t: tD });
  const POV = { pos: [2.8, 1.18, Z + 0.73], look: [2.12, 1.18, Z + 1.05], fov: 40 };
  S.cam({ ...POV, to: { pos: [2.74, 1.18, Z + 0.76], fov: 37 } }, { t: tD });
  // "It's ruined! It's ALL ruined! Everyone will laugh at you!"
  const l18 = S.at(tD + 0.5).line(18, { look: false, energy: 1.1, face: 'scared' });
  S.face('blessing', 'scared', { t: at(l18, 18, /ALL/) });
  S.gest('fear', 'shake', { t: at(l18, 18, /ALL/), dur: 0.5 }).gest('fear', 'flinch', { t: at(l18, 18, /laugh/i), dur: 0.4 });
  S.key('curl', 0.68, { t: l18.t0, dur: l18.t1 - l18.t0 });
  // Truth's ears go flat. GRRRR.
  S.look('truth', 'fear', { t: l18.t0 + 0.5 }).turn('truth', [BM[0], BM[1] + 0.6], { t: l18.t0 + 0.5, dur: 0.4 });
  const tG = l18.t1 + 0.15;
  S.cam({ pos: [1.05, 0.38, Z + 1.05], look: [0.38, 0.36, Z + 0.84], fov: 32 }, { t: tG });
  S.face('truth', 'angry', { t: tG - 0.1 }).sfx('dog_growl', { t: tG, gain: 0.55 });
  S.gfx('lie', { t: tG + 0.7, dur: 1.8, sub: 'LIE #1: "Everyone will laugh at you."' }).sfx('lie_buzz', { t: tG + 0.7, gain: 0.5 });
  // "Everyone's going to laugh." He doesn't hear the growl.
  const l19 = S.at(tG + 2.6).line(19, { look: false, energy: 0.35, gain: 0.85, face: 'sad', beats: false });
  S.cam({ ...POV, fov: 34 }, { t: l19.t0 - 0.35 });
  S.pose('fear', { spine: [20, 0, 0], neck: [10, 0, 0], head: [0, 0, 0] }, { t: l19.t1 + 0.1, blend: 0.5 });
  S.move('fear', BM[0] + 0.9, BL.front + 0.2, { t: l19.t1 + 0.3, dur: 0.9, yaw: [BM[0], BM[1]] });
  // he reaches up to pull his poster down
  const tR = l19.t1 + 0.35;
  S.pose('blessing', { armR: W('world', [CORNER.x - 0.05, CORNER.y - 0.06, CORNER.z + 0.02], [0.6, -0.6, -0.3], [0, -60, 0]) }, { t: tR, blend: 0.5 });
  S.hold('cards', 'blessing', 'L', { t: tR, off: [0.03, -0.06, 0.03], rot: [0, 0, 80] });
  // "Blessing, no! It's your clouds!" Grace runs to him, Truth at her heels
  S.move('grace', GRB[0], GRB[1], { t: tR - 0.6, dur: 1.0, mode: 'run', yaw: [BM[0], BM[1]] });
  S.move('truth', TRB[0], TRB[1], { t: tR - 0.4, dur: 0.9, mode: 'run', yaw: [BM[0], BM[1]] });
  S.cam({ pos: [2.55, 1.0, Z + 1.35], look: [1.75, 0.98, Z + 1.05], fov: 42, to: { pos: [2.5, 1.0, Z + 1.3] } }, { t: tR + 0.1 });
  const l20 = S.at(tR + 0.55).line(20, { look: false, to: 'blessing', energy: 1.5, face: 'worried' });
  S.pose('grace', { armR: W('world', [BM[0] + 0.12, 1.05, BM[1] + 0.12], [0.5, -1, -0.2], [0, -70, 0]) }, { t: l20.t0, blend: 0.3 });
  S.pose('blessing', 'relaxed', { t: at(l20, 20, /your/i), blend: 0.5 }).look('blessing', 'grace', { t: at(l20, 20, /your/i) });
  S.pose('grace', 'relaxed', { t: l20.t1 + 0.6, blend: 0.5 });
  S.key('vis.fear', 0, { t: l20.t1 + 1 });

  // ---------------------------------------------------------------- 8. The little kids, and a sunrise in a jar
  const tK = l20.t1 + 0.5;
  S.move('kid1', K1[0], K1[1], { t: tK - 2.0, dur: 2.2, yaw: [LAMP.x, LAMP.z] });
  S.move('kid2', K2[0], K2[1], { t: tK - 1.8, dur: 2.2, yaw: [LAMP.x, LAMP.z] });
  S.look(['kid1', 'kid2'], [LAMP.x, LAMP.y + 0.1, LAMP.z], { t: tK });
  S.look('eternity', [CORNER.x, CORNER.y, CORNER.z], { t: tF + 0.1 });
  S.face('eternity', 'thinking', { t: tF + 0.1 });
  // "Does it really make a sunrise?" A tug at his sleeve.
  S.cam({ pos: [-0.72, 1.08, Z - 0.12], look: [-0.46, 0.98, Z + 1.05], fov: 46, to: { pos: [-0.72, 1.07, Z - 0.05] } }, { t: tK });
  S.look('kid1', 'eternity', { t: tK + 0.5 }).look('eternity', 'kid1', { t: tK + 0.7 });
  const l21 = S.at(tK + 0.8).line(21, { who: 'kid1', look: false, energy: 1.2, face: 'joy' });
  S.face('eternity', 'happy', { t: l21.t1 });
  S.gest('kid2', 'bounce', { t: l21.t0 + 0.4, dur: 1.0 });
  // he can't resist: click
  const tSw = l21.t1 + 0.6;
  S.cam({ pos: [LAMP.x + 0.28, 0.98, LAMP.z + 0.55], look: [LAMP.x, 0.87, LAMP.z], fov: 30 }, { t: tSw - 0.4 });
  S.pose('eternity', { armR: W('world', [LAMP.x - 0.07, LAMP.y + 0.04, LAMP.z - 0.02], [0.5, -1, -0.2], [0, -80, 0]) }, { t: tSw - 0.35, blend: 0.3 });
  S.pose('eternity', 'relaxed', { t: tSw + 0.5, blend: 0.5 });
  S.sfx('click_switch', { t: tSw, gain: 0.6 });
  // the sunrise: a slow red glow, then orange, then a burst of gold and a rainbow thrown across the ceiling
  S.key('glow', 0.8, { t: 0 }).key('glow', 0, { t: tSw - 0.2, dur: 0.15 });
  S.key('sun', 0, { t: 0 }).key('sun', 1, { t: tSw + 0.1, dur: 2.2, ease: 'linear' }).key('sun', 2, { t: tSw + 2.3, dur: 1.4, ease: 'linear' });
  S.key('glow', 0.45, { t: tSw + 0.1, dur: 2.2 }).key('glow', 0.8, { t: tSw + 2.3, dur: 1.4 }).key('glow', 1.35, { t: tSw + 3.7, dur: 0.25, ease: 'out' }).key('glow', 1.05, { t: tSw + 4.2, dur: 1.5 });
  S.key('rainbow', 0, { t: 0 }).key('rainbow', 1, { t: tSw + 3.75, dur: 0.6 }).key('rainbow', 0, { t: tSw + 10.4, dur: 1.6 });
  S.key('sweep', -0.5, { t: 0 }).key('sweep', 0.5, { t: tSw + 3.75, dur: 9, ease: 'linear' });
  S.sfx('electric_hum', { t: tSw + 0.1, gain: 0.12, dur: 3.6 });
  S.key('show', 0, { t: 0 }).key('show', 1, { t: tSw + 0.1, dur: 1.2 }).key('show', 0, { t: tSw + 10.4, dur: 1.6 });
  S.music('cue:wonder', { t: tSw + 0.3, gain: 0.36, fadeIn: 2.5, fadeOut: 2.0, dur: 16 });
  S.sfx('cymbal_swell_reveal', { t: tSw + 2.4, gain: 0.35 }).sfx('chime', { t: tSw + 3.75, gain: 0.35 });
  // the kids' faces in the red, then the orange
  S.cam({ pos: [-0.62, 1.05, Z + 0.15], look: [-0.45, 1.0, Z + 1.1], fov: 40, to: { pos: [-0.62, 1.05, Z + 0.22] } }, { t: tSw + 0.6 });
  S.face(['kid1', 'kid2'], 'awe', { t: tSw + 0.8 });
  // GOLD: up at the ceiling, the rainbow swinging across it
  const tGold = tSw + 3.7;
  S.cam({ pos: [-0.5, 0.95, Z + 2.4], look: [-0.9, 5.2, Z - 0.9], fov: 68, to: { pos: [-0.5, 0.95, Z + 2.2], look: [-0.6, 5.3, Z - 0.9] } }, { t: tGold - 0.05 });
  S.look(['kid1', 'kid2', 'eternity'], [-0.6, GYM.h, Z + 0.5], { t: tGold + 0.1 });
  S.look(['grace', 'blessing'], [0.6, GYM.h, Z + 0.3], { t: tGold + 0.3 }).face(['grace', 'blessing'], 'awe', { t: tGold + 0.4 });
  S.gest(['kid1', 'kid2'], 'hop', { t: tGold + 0.2, dur: 0.6 });
  S.sfx('crowd_cheer_small', { t: tGold + 0.3, gain: 0.25 });
  S.sfx('gym_walla', { t: tGold + 0.5, gain: 0.2, dur: 6 });
  // "Whoa! It's a sunrise in a jar!"
  const l22 = S.at(tGold + 2.2).line(22, { who: 'kid1', look: false, energy: 1.6, face: 'joy' });
  S.look('kid1', [LAMP.x, LAMP.y + 0.15, LAMP.z], { t: l22.t0 - 0.3 });
  S.cam({ pos: [-0.62, 1.07, Z + 0.2], look: [-0.5, 1.0, Z + 1.05], fov: 34 }, { t: l22.t0 - 0.25 });
  S.gest('kid1', 'clap', { t: at(l22, 22, /sunrise/i), dur: 0.9 });
  // "It's... yeah. It's pretty good." Trying to be modest. Failing.
  const l23 = S.at(l22.t1 + 0.4).line(23, { look: false, energy: 0.9, face: 'sheepish' });
  S.look('eternity', 'kid1', { t: l23.t0 - 0.2 });
  S.cam({ pos: [-0.73, 1.3, Z + 0.72], look: [-0.85, 1.43, Z - 0.72], fov: 32, to: { pos: [-0.74, 1.31, Z + 0.62] } }, { t: l23.t0 - 0.2 });
  S.face('eternity', 'proud', { t: at(l23, 23, /pretty/i) }).gest('eternity', 'pushGlasses', { t: at(l23, 23, /pretty/i), dur: 0.7 });
  // the kids run off to tell everyone
  S.move('kid1', -4.2, Z + 2.8, { t: l23.t1 + 0.3, dur: 2.0, mode: 'run' });
  S.move('kid2', -4.6, Z + 3.0, { t: l23.t1 + 0.45, dur: 2.1, mode: 'run' });

  // ---------------------------------------------------------------- 9. Pride, in the polished brass
  const tPr = l23.t1 + 0.9;
  S.music('cue:mystery', { t: tPr - 0.2, gain: 0.3, fadeIn: 0.8, fadeOut: 1.5, dur: 14 });
  S.key('vis.pride', 1, { t: tPr - 0.1 });
  const PRF = [LAMP.x + 1.15, LAMP.z + 0.42];
  S.place('pride', PRF[0], PRF[1], [LAMP.x, LAMP.z], { t: tPr - 0.1 });
  S.pose('pride', { spine: [16, 0, 0], neck: [12, 0, 0], head: [22, 0, 6] }, { t: tPr - 0.1, blend: 0 });
  S.look('pride', [DOME.x, DOME.y, DOME.z], { t: tPr - 0.1 });
  S.gest('pride', 'tilt', { t: tPr + 0.6, dur: 1.2 }).gest('pride', 'tilt', { t: tPr + 1.9, dur: 1.0, amt: -1 });
  // the mirror shot: over Pride's shoulder, its own face swimming in the lamp
  S.cam({ pos: [LAMP.x - 0.5, 1.16, LAMP.z + 0.74], look: [LAMP.x + 0.26, 1.05, LAMP.z + 0.02], fov: 42, to: { pos: [LAMP.x - 0.44, 1.15, LAMP.z + 0.68], fov: 39 } }, { t: tPr });
  S.key('glow', 0.3, { t: tPr - 0.3, dur: 0.3 });
  S.key('mirror', 0, { t: 0 }).key('mirror', 1, { t: tPr - 0.05 }).key('mirror', 0, { t: tPr + 3.0 });
  S.sfx('magic_shimmer', { t: tPr + 0.3, gain: 0.2 });
  // it slides round behind the table, to Eternity's ear
  const tPr2 = tPr + 3.0;
  const PRE = [ET2[0] + 0.48, ET2[1] - 0.3];
  S.place('pride', PRE[0], PRE[1], [ET2[0], ET2[1]], { t: tPr2 });
  S.pose('pride', { spine: [22, -10, 0], neck: [18, -12, 0], head: [6, -8, 0] }, { t: tPr2, blend: 0 });
  S.look('pride', [ET2[0], 1.45, ET2[1]], { t: tPr2 });
  S.look('eternity', [LAMP.x, LAMP.y + 0.12, LAMP.z], { t: tPr2 });
  S.face('eternity', 'proud', { t: tPr2 });
  // "Look at that lamp. Best thing in this gym. Nobody will even look at his poster. Yours is the only project that matters."
  S.cam({ pos: [-0.66, 1.44, Z + 0.95], look: [-0.7, 1.42, Z - 0.8], fov: 36, to: { pos: [-0.67, 1.44, Z + 0.8], fov: 34 } }, { t: tPr2 });
  const l24 = S.at(tPr2 + 0.4).line(24, { look: false, energy: 0.8, face: 'mischief' });
  // his eyes go to Blessing's poster: the corner, curling
  const tNo = at(l24, 24, /Nobody/i);
  S.look('eternity', [CORNER.x - 0.4, CORNER.y - 0.2, CORNER.z], { t: tNo - 0.2 });
  S.cam({ pos: [1.95, 1.2, Z + 2.4], look: [2.0, 1.2, Z + 0.5], fov: 40, to: { pos: [1.97, 1.2, Z + 2.25] } }, { t: tNo - 0.05 });
  S.look('blessing', [CORNER.x, CORNER.y, CORNER.z], { t: tNo - 0.5 }).face('blessing', 'sad', { t: tNo - 0.5 });
  S.key('curl', 0.82, { t: tNo, dur: 3 });
  S.cam({ pos: [-0.72, 1.42, Z + 0.62], look: [-0.82, 1.45, Z - 0.75], fov: 30, to: { pos: [-0.73, 1.42, Z + 0.55] } }, { t: at(l24, 24, /Yours/i) - 0.2 });
  S.look('eternity', [LAMP.x, LAMP.y + 0.12, LAMP.z], { t: at(l24, 24, /Yours/i) });
  S.face('eternity', 'thinking', { t: at(l24, 24, /only/i) });
  S.gest('pride', 'tilt', { t: at(l24, 24, /matters/i), dur: 1.0 });
  // GRRRR. Truth bares his teeth at the lamp.
  const tG2 = l24.t1 + 0.25;
  S.turn('truth', [LAMP.x, LAMP.z], { t: l24.t1 - 1.0, dur: 0.5 }).look('truth', 'pride', { t: l24.t1 - 0.8 });
  S.cam({ pos: [TRB[0] - 0.55, 0.4, TRB[1] - 0.45], look: [TRB[0], 0.36, TRB[1]], fov: 32 }, { t: tG2 });
  S.face('truth', 'angry', { t: tG2 - 0.1 }).sfx('dog_growl', { t: tG2, gain: 0.6, rate: 0.9 });
  S.gfx('lie', { t: tG2 + 0.7, dur: 1.8, sub: 'LIE #2: "Yours is the only project that matters."' }).sfx('lie_buzz', { t: tG2 + 0.7, gain: 0.5 });
  S.key('vis.pride', 0, { t: tG2 + 0.1 });

  // ---------------------------------------------------------------- 10. Tempted
  // the pan. the lamp. his brother.
  const tT = tG2 + 2.7;
  S.cam({ pos: [-0.75, 1.42, Z + 0.68], look: [-0.84, 1.45, Z - 0.72], fov: 28, to: { pos: [-0.76, 1.42, Z + 0.5], fov: 26 } }, { t: tT });
  S.face('eternity', 'thinking', { t: tT });
  S.look('eternity', [SPOTS.eternityTable.x + 0.2, 0.76, Z + 0.12], { t: tT + 0.2 });
  S.look('eternity', [LAMP.x, LAMP.y + 0.12, LAMP.z], { t: tT + 1.2 });
  S.look('eternity', 'blessing', { t: tT + 2.1 });
  S.sfx('heartbeat', { t: tT + 0.3, gain: 0.2 });
  // "It took me three weeks..."
  const l25 = S.at(tT + 3.0).line(25, { look: false, energy: 0.35, gain: 0.8, face: 'sad' });
  S.look('eternity', [LAMP.x, LAMP.y + 0.12, LAMP.z], { t: l25.t0 + 0.2 });

  // ---------------------------------------------------------------- 11. The Map
  const tHum = l25.t1 + 1.3;
  S.sfx('map_hum', { t: tHum, gain: 0.4, dur: 12 });
  S.key('spill', 0, { t: 0 }).key('spill', 1, { t: tHum + 0.3, dur: 2.0 });
  // gold light spilling from under the bleachers, across the floor, under the tables
  S.cam({ pos: [0.25, 0.22, Z + 1.9], look: [0.66, 0.2, BL.front - 0.3], fov: 44, to: { pos: [0.27, 0.22, Z + 1.7] } }, { t: tHum + 0.2 });
  S.look(['eternity', 'blessing', 'grace'], [0.6, 0, BL.front], { t: tHum + 1.4 }).look('truth', [0.6, 0, BL.front], { t: tHum + 1.0 });
  S.face(['eternity', 'blessing', 'grace'], 'surprised', { t: tHum + 1.5 });
  // "The Map!" (a whisper)
  const l26 = S.at(tHum + 2.6).line(26, { look: false, energy: 0.9, gain: 0.8, face: 'gasp' });
  S.cam({ pos: [1.3, 0.92, Z + 0.55], look: [GRB[0], 0.86, GRB[1]], fov: 34 }, { t: l26.t0 - 0.3 });
  // down on hands and knees, and under
  const tGo = l26.t1 + 0.4;
  S.cam({ pos: [0.7, 1.25, Z + 2.9], look: [0.75, 0.55, BL.front + 0.1], fov: 48 }, { t: tGo });
  S.music('cue:selah', { t: tGo + 0.2, gain: 0.3, fadeIn: 1.5, fadeOut: 2.0, dur: 26 });
  const GAP = [0.63, Z + 0.55];
  for (const [who, d, delay] of [['grace', 0, 0], ['truth', 0.1, 0.25], ['blessing', 0.15, 0.4], ['eternity', 0.2, 0.15]]) {
    const t0 = tGo + delay;
    if (who === 'eternity') S.move(who, 0.35, BL.front + 0.35, { t: t0, dur: 1.3, mode: 'run' });
    else { S.move(who, GAP[0] + d, GAP[1], { t: t0, dur: 0.9, mode: 'run' }); S.move(who, GAP[0] + d, BL.front + 0.35, { t: t0 + 0.9, dur: 0.6, mode: 'run' }); }
    if (who !== 'truth') S.pose(who, 'crouch', { t: t0 + 1.2, blend: 0.3 });
    S.key('vis.' + who, 0, { t: t0 + 2.0 });
  }
  S.sfx('slide', { t: tGo + 1.5, gain: 0.3 }).sfx('rustle', { t: tGo + 1.7, gain: 0.3 });

  // ---------------------------------------------------------------- 12. Under the bleachers
  const tU = tGo + 2.4;
  S.key('under', 0, { t: 0 }).key('under', 1, { t: tU - 0.05 });
  const UG = [0.62, -5.58], UT = [0.95, -5.66], UE = [0.08, -6.42], UB = [1.12, -6.38];
  const SAT = [0.62, -6.95], SEL = [0.8, -6.35];
  for (const n of ['eternity', 'blessing', 'grace', 'truth']) S.key('vis.' + n, 1, { t: tU - 0.05 });
  S.place('grace', UG[0], UG[1], [SAT[0], SAT[1]], { t: tU - 0.05 }).pose('grace', 'kneel', { t: tU - 0.05, blend: 0 });
  S.place('truth', UT[0], UT[1], [SAT[0], SAT[1]], { t: tU - 0.05 });
  S.place('eternity', UE[0], UE[1], [SAT[0] + 0.2, SAT[1] + 0.4], { t: tU - 0.05 }).pose('eternity', 'kneel', { t: tU - 0.05, blend: 0 });
  S.place('blessing', UB[0], UB[1], [SAT[0], SAT[1] + 0.4], { t: tU - 0.05 }).pose('blessing', 'kneel', { t: tU - 0.05, blend: 0 });
  S.hold('cards', 'blessing', 'L', { t: tU - 0.05, off: [0.03, -0.06, 0.03], rot: [0, 0, 80] });
  S.look(['eternity', 'blessing', 'grace', 'truth'], [SAT[0], 0.15, SAT[1]], { t: tU - 0.05 });
  S.face(['eternity', 'blessing', 'grace'], 'awe', { t: tU - 0.05 });
  // dusty, dim, criss-crossed with steel: the satchel glows in the middle of it
  S.cam({ pos: [1.22, 0.45, -5.2], look: [0.5, 0.38, -6.6], fov: 54, to: { pos: [1.2, 0.45, -5.3] } }, { t: tU });
  // the light swirls up out of it, and out steps a small, shining lamb
  const tS = tU + 1.8;
  S.key('swirl', 0, { t: 0 }).key('swirl', 1, { t: tS - 0.8, dur: 0.6 }).key('swirl', 0, { t: tS + 2.2, dur: 0.8 });
  S.key('swirlK', 0, { t: 0 }).key('swirlK', 1, { t: tS - 0.8, dur: 2.4, ease: 'in' });
  S.key('burst', 0, { t: 0 }).key('burst', 1, { t: tS + 1.4, dur: 0.3 }).key('burst', 0, { t: tS + 1.7, dur: 1.0 });
  S.sfx('harp_gliss_up', { t: tS - 0.8, gain: 0.45 }).sfx('magic_sparkle_down', { t: tS + 1.5, gain: 0.45 });
  S.key('vis.selah', 1, { t: tS + 1.5 });
  S.key('selahScale', 0.4, { t: 0 }).key('selahScale', 1, { t: tS + 1.5, dur: 0.5, ease: 'out' });
  S.place('selah', SAT[0] + 0.05, SAT[1] + 0.2, [UG[0], UG[1]], { t: tS + 1.4 });
  S.move('selah', SEL[0], SEL[1], { t: tS + 2.2, dur: 1.0, yaw: [UG[0], UG[1]] });
  S.cam({ pos: [0.22, 0.52, -5.4], look: [0.7, 0.36, -6.6], fov: 42, to: { pos: [0.24, 0.5, -5.48] } }, { t: tS - 0.6 });
  S.look(['eternity', 'blessing', 'grace', 'truth'], 'selah', { t: tS + 1.7 });
  S.gest('truth', 'wag', { t: tS + 2.0, dur: 4.0 });
  S.face(['eternity', 'blessing', 'grace'], 'joy', { t: tS + 2.0 });
  // "Selah, we've got ten minutes. Can it wait?"
  const l27 = S.at(tS + 3.6).line(27, { look: false, to: 'selah', energy: 1.0, face: 'worried' });
  S.cam({ pos: [1.09, 0.62, -6.06], look: [0.1, 0.92, -6.42], fov: 36, to: { pos: [1.05, 0.62, -6.07] } }, { t: l27.t0 - 0.2 });
  S.look('selah', 'eternity', { t: l27.t0 });
  // "No time passes at home while you're on the Map. But this can't wait."
  const l28 = S.at(l27.t1 + 0.4).line(28, { look: false, energy: 0.8, face: 'calm' });
  const SELCU = { pos: [0.3, 0.58, -5.75], look: [SEL[0] - 0.02, 0.42, SEL[1] + 0.1], fov: 38 };
  S.cam({ ...SELCU, to: { pos: [0.33, 0.58, -5.79] } }, { t: l28.t0 - 0.2 });
  S.look('selah', 'grace', { t: at(l28, 28, /But/i) });
  // "You're worried about the water above." looking up, as if through the seats, the roof and the rain
  const l29 = S.at(l28.t1 + 0.4).line(29, { look: false, energy: 0.85, face: 'calm' });
  S.look('selah', [SEL[0], 4, SEL[1] + 0.3], { t: l29.t0 - 0.2 });
  S.look(['eternity', 'blessing', 'grace'], [SEL[0], 4, SEL[1]], { t: l29.t0 + 0.4 });
  S.cam({ pos: [0.74, 0.46, -5.75], look: [0.77, 0.56, -6.25], fov: 46, to: { pos: [0.74, 0.44, -5.79], look: [0.77, 0.62, -6.25] } }, { t: l29.t0 + 0.3 });
  S.cam({ ...SELCU, fov: 34 }, { t: at(l29, 29, /Come/i) - 0.25 });
  S.look('selah', 'grace', { t: at(l29, 29, /Come/i) - 0.2 });
  // the Map rolls out of the satchel; Selah touches waypoint two; gold light folds around them
  const tMap = l29.t1 + 0.4;
  S.key('mapU', 0, { t: 0 }).key('mapU', 0.3, { t: tMap, dur: 1.2, ease: 'out' });
  S.sfx('page_flip', { t: tMap + 0.1, gain: 0.4 });
  const MAP0 = [SAT[0], -6.82];
  const WP2 = [MAP0[0] - (WAYPOINTS[1][1] - 0.5) * MAP_W, MAP0[1] + WAYPOINTS[1][0] * MAP_LEN];
  S.look(['eternity', 'blessing', 'grace', 'selah'], [WP2[0], 0, WP2[1]], { t: tMap + 0.4 });
  S.cam({ pos: [WP2[0] - 0.36, 0.48, WP2[1] + 0.2], look: [WP2[0] + 0.08, 0.16, WP2[1]], fov: 44, to: { pos: [WP2[0] - 0.33, 0.46, WP2[1] + 0.19] } }, { t: tMap + 0.55 });
  const tTouch = tMap + 1.6;
  S.move('selah', WP2[0] + 0.17, WP2[1] + 0.02, { t: tMap + 0.2, dur: 0.45, yaw: [WP2[0], WP2[1]] });
  S.gest('selah', 'nod', { t: tTouch - 0.2, dur: 0.5 });
  S.key('pulse', 0, { t: 0 }).key('pulse', 1, { t: tTouch, dur: 0.4 });
  S.key('fold', 0, { t: 0 }).key('fold', 1, { t: tTouch + 0.2, dur: 1.6, ease: 'in' });
  S.sfx('chime', { t: tTouch, gain: 0.45 }).sfx('cymbal_swell_reveal', { t: tTouch + 0.1, gain: 0.45 }).sfx('whoosh', { t: tTouch + 1.3, gain: 0.9 });
  S.face(['eternity', 'blessing', 'grace'], 'awe', { t: tTouch });
  S.cam({ pos: [0.05, 0.44, -5.42], look: [0.75, 0.32, -6.4], fov: 56, to: { pos: [0.1, 0.44, -5.5], fov: 50 } }, { t: tTouch + 0.3 });
  S.gfx('wash', { t: tTouch + 1.2, dur: 1.4, in: 0.5, out: 0.01, color: '#fff1c4' });
  S.at(tTouch + 2.6).end();

  // ---------------------------------------------------------------- props built here
  const spill = floorGlow(3.2, 2.6); spill.position.set(0.66, 0.006, BL.front + 0.7); set.root.add(spill);
  const spillUnder = floorGlow(1.6, 1.4); spillUnder.position.set(0.62, 0.006, -6.3); set.root.add(spillUnder);
  const mapLight = new THREE.PointLight('#ffc45a', 0, 7, 1.6); mapLight.position.set(SAT[0], 0.28, SAT[1] - 0.15); set.root.add(mapLight);
  const bagGlow = glowSprite('#ffd36a', 0.45, 0); bagGlow.position.set(SAT[0], 0.22, SAT[1] + 0.05); set.root.add(bagGlow);
  const map = mapScroll(); map.position.set(MAP0[0], 0, MAP0[1]); map.rotation.y = -Math.PI / 2; map.visible = false; set.root.add(map);
  const sw = swirl({ radius: 0.28, height: 0.7 }); sw.position.set(SAT[0] + 0.05, 0.02, SAT[1] + 0.2); set.root.add(sw);
  const burst = glowSprite('#fff3c8', 1.0, 0); burst.position.set(SAT[0] + 0.05, 0.3, SAT[1] + 0.2); set.root.add(burst);
  const fold = glowSprite('#ffe6a0', 3.0, 0); fold.position.set(WP2[0], 0.3, WP2[1]); set.root.add(fold);
  // the mirror for Pride's shot: the lamp's brass and glass reflect the real room for these few seconds
  const mirrorRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  const mirrorCam = new THREE.CubeCamera(0.05, 30, mirrorRT); mirrorCam.position.copy(DOME); set.root.add(mirrorCam);
  const brass = [];
  set.lamp.traverse(o => { if (o.isMesh && o.material.metalness > 0.8 && !brass.includes(o.material)) brass.push(o.material); });
  const brassEnv = brass.map(m => m.envMap);
  const rb = set.lamp.userData.rb; rb.angle = 0.5; rb.penumbra = 0.25; rb.distance = 14;
  const ceilMats = [];
  set.root.traverse(o => { if (o.isMesh && o.material && o.material.emissiveIntensity > 0.3 && o.material.emissiveIntensity < 0.45 && !ceilMats.includes(o.material)) ceilMats.push(o.material); });

  const selahGlow = [];
  S.chars.selah.root.traverse(o => { if (o.isMesh && o.material?.userData?.glow && !selahGlow.includes(o.material.userData.glow)) selahGlow.push(o.material.userData.glow); });
  // the sunrise colours: red, orange, gold
  const SUN = [new THREE.Color('#ff3018'), new THREE.Color('#ff7a1a'), new THREE.Color('#ffb347')];
  const LIT = [new THREE.Color('#ff3a20'), new THREE.Color('#ff8a3a'), new THREE.Color('#ffb35c')];
  const sunCol = (arr, s) => { const i = Math.min(1, Math.floor(s)), f = clamp(s - i, 0, 1); return arr[i].clone().lerp(arr[i + 1], f); };

  S.after((t) => {
    // the lamp
    const s = S.val('sun', t, 2);
    set.lamp.userData.set({ glow: S.val('glow', t, 0.8), rainbow: S.val('rainbow', t, 0), sweep: S.val('sweep', t, 0), spark: -1, smoke: -1, flicker: 0, t });
    const ud = set.lamp.userData, show = S.val('show', t, 0);
    ud.light.intensity *= 1 + 5 * show; ud.light.distance = 6 + 4 * show; ud.rb.intensity *= 1 + 1.2 * show;
    for (const m of ceilMats) m.emissiveIntensity = 0.38 * (1 - 0.85 * show);
    if (show > 0.01) ud.rb.target.position.set(Math.sin(S.val('sweep', t, 0)) * 1.6, 2.2, -0.35);
    ud.coreM.emissive.copy(sunCol(SUN, s)); ud.light.color.copy(sunCol(LIT, s)); ud.halo.material.color.copy(sunCol(LIT, s));
    // the mirror
    const mir = S.val('mirror', t, 0) > 0.5;
    if (mir) {
      for (const m of brass) { m.envMap = mirrorRT.texture; m.envMapIntensity = 1.6; m.roughness = 0.12; }
      set.lamp.visible = false; mirrorCam.update(stage.renderer, stage.scene); set.lamp.visible = true;
    } else {
      brass.forEach((m, i) => { m.envMap = brassEnv[i]; m.envMapIntensity = 1; m.roughness = 0.28; });
    }
    // the poster corner, the cards
    set.posters.blessing.userData.curl(S.val('curl', t, 0));
    cards.userData.bend(S.val('bend', t, 0.25));
    // under the bleachers, and the Map's gold
    const u = S.val('under', t, 0), sp = S.val('spill', t, 0), flick = 0.9 + 0.1 * Math.sin(t * 5.3) * Math.sin(t * 2.1);
    set.under(Math.max(u, 0.45 * show));
    // a soft fill from the slats overhead, not a lamp in the kids' laps
    if (u > 0.01) { set.lights.underLight.position.set(0.4, 1.15, -5.7); set.lights.underLight.intensity = u * 0.5; }
    spill.material.opacity = sp * (1 - u) * 0.8 * flick;
    spillUnder.material.opacity = sp * u * 0.22 * flick;
    mapLight.intensity = sp * (u > 0.5 ? 0.35 : 3.2) * flick;
    bagGlow.material.opacity = sp * 0.45 * flick * (1 - 0.6 * S.val('mapU', t, 0) / 0.3);
    const mu = S.val('mapU', t, 0);
    map.visible = u > 0.5 && mu > 0.002;
    if (map.visible) map.userData.update(t, { u: mu, pulse: S.val('pulse', t, 0), pulseAt: 1 });
    sw.userData.update(t, S.val('swirlK', t, 0), S.val('swirl', t, 0));
    burst.material.opacity = S.val('burst', t, 0);
    const fk = S.val('fold', t, 0); fold.material.opacity = fk; fold.scale.setScalar(0.5 + 4.5 * fk);
    S.chars.selah.root.scale.setScalar(S.val('selahScale', t, 1));
    for (const g of selahGlow) g.value = u > 0.5 ? 0.45 : 1;
  });
}
