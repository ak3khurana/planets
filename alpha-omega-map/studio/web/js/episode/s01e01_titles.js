// S01E01 main titles (about 33 s): "Open the Map!" and the theme song. The kids ride the scarlet thread like a
// rollercoaster across the whole Map: the garden, the Ark and the rainbow, the mountain of fire, the parted sea,
// the city walls, Bethlehem's star, the hill with the cross, the empty tomb, and the radiant city. The logo lands.
import * as THREE from 'three';
import { glider as makeGlider, nearestS } from '../sets/mapworld.js';
import { carry, frameFrom, monotone } from './ride.js';
import { smooth, clamp, lerp } from '../kit.js';

export const set = 'titles';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const M0 = 1.2, BEAT = 60 / 140;          // the music starts at 1.2 s; 140 bpm
const bt = (b) => M0 + b * BEAT;

// The short title (about 11.5 s) for every episode: the kids shout "Open the Map!" at the start of the ride, then the
// song jumps to its last chorus over the cross, the empty tomb and the radiant city, and the logo lands.
// Times below are written on the full song's clock; LT maps them onto the short one (null when cut).
export async function build(S, ctx) { return buildTitles(S, ctx, false); }
export async function buildTitles(S, { stage, set, chars }, short) {
  const JUMP = bt(51.5), SH = short ? JUMP - M0 : 0, END = 33.6 - SH;
  const LT = (t) => !short || t < M0 ? t : (t < JUMP ? null : t - SH);    // full-song time -> this cut's time
  const TL = (t) => !short || t < M0 ? t : t + SH;                       // this cut's time -> full-song time
  const G = (fn) => (name, what, o) => { const t = LT(o.t); if (t != null && t < END) fn(name, what, { ...o, t }); };
  const gest = G((a, b, o) => S.gest(a, b, o)), pose = G((a, b, o) => S.pose(a, b, o)), face = G((a, b, o) => S.face(a, b, o)), lookAt = G((a, b, o) => S.look(a, b, o));
  const curve = set.curve;
  const gl = makeGlider(); set.root.add(gl); set.root.add(gl.userData.sparks);
  const riders = { grace: [0.45, 0.0, 0], truth: [0.55, -0.38, -10], selah: [-0.5, 0.0, 0], blessing: [-0.05, -0.35, -8], eternity: [-0.05, 0.36, 8] };
  for (const n of cast) S.place(n, 0, 0, 0);
  const apply = carry(chars, gl, riders);

  // where the page is along the thread over time (landmarks land on the lyric lines)
  const sx = (x) => nearestS(curve, x);
  const sAt = monotone([[0, sx(-6)], [bt(2.5), sx(-1.5)], [bt(11), sx(13)], [bt(20), sx(26.5)], [bt(27.5), sx(40)], [bt(36), sx(51.5)],
    [bt(44), sx(63.5)], [bt(48.5), sx(77)], [bt(52), sx(87.5)], [bt(57), sx(98)], [bt(61), sx(108)], [bt(64), sx(114)], [bt(68) + 1.4, sx(119.5)], [40, sx(120)]]);

  // ---------------------------------------------------------------- acting on the page
  S.pose('grace', 'cheer', { t: 0, blend: 0 }).pose('eternity', 'armsUp', { t: 0, blend: 0 }).pose('blessing', 'stand', { t: 0, blend: 0 });
  S.pose('truth', 'alert', { t: 0, blend: 0 }).pose('selah', 'stand', { t: 0, blend: 0 });
  S.face(['grace', 'eternity', 'blessing'], 'joy', { t: 0, blend: 0 }).face('selah', 'happy', { t: 0, blend: 0 });
  S.look(['grace', 'eternity', 'blessing', 'selah'], null, { t: 0 });
  for (let k = 0; k < 9; k++) {
    gest('grace', 'bounce', { t: 2 + k * 3.4, dur: 0.8, amt: 0.6 });
    gest('truth', 'wag', { t: 1 + k * 3.4, dur: 2.5 });
    gest('eternity', k % 2 ? 'hop' : 'bounce', { t: 3.1 + k * 3.4, dur: 0.7, amt: 0.5 });
  }
  gest('blessing', 'pushGlasses', { t: 3.5, dur: 0.8 }); gest('blessing', 'pushGlasses', { t: 17.2, dur: 0.8 });
  pose('blessing', 'handsFace', { t: bt(36) - 0.2, blend: 0.3 }); face('blessing', 'surprised', { t: bt(36) - 0.2 });
  pose('blessing', 'cheer', { t: bt(44), blend: 0.5 }); face('blessing', 'joy', { t: bt(44) });
  pose('eternity', 'cheer', { t: bt(36), blend: 0.4 });
  // a reverent beat passing the cross: everyone turns to look
  const tCross = bt(52) - 0.2;
  lookAt(['grace', 'eternity', 'blessing', 'selah'], [89, 4.5, -5.5], { t: short ? JUMP + 0.05 : tCross }); lookAt(['grace', 'eternity', 'blessing', 'selah'], null, { t: tCross + 2.4 });
  face(['grace', 'eternity', 'blessing'], 'awe', { t: short ? JUMP + 0.05 : tCross }); face(['grace', 'eternity', 'blessing'], 'joy', { t: tCross + 2.6 });
  pose(['grace', 'eternity', 'blessing'], 'stand', { t: short ? JUMP + 0.05 : tCross - 0.2, blend: short ? 0 : 0.5 });
  pose('grace', 'armsUp', { t: bt(60), blend: 0.4 }); pose('eternity', 'armsUp', { t: bt(60), blend: 0.4 }); pose('blessing', 'cheer', { t: bt(60), blend: 0.4 });

  // ---------------------------------------------------------------- sound
  S.at(0.15).line(66, { look: false, beats: false, gain: 1.1 });
  S.music('cue:theme', { t: M0, gain: 0.62, fadeIn: short ? 0.12 : 0.05, offset: SH });
  S.sfx('cymbal_swell_reveal', { t: 0.0, gain: 0.5 });
  for (const t of [bt(20), bt(36), bt(52), bt(60)]) if (LT(t - 0.1) != null) S.sfx('whoosh', { t: LT(t - 0.1), gain: 0.35 });
  S.sfx('magic_sparkle_down', { t: LT(bt(64) - 0.3), gain: 0.5 });

  // ---------------------------------------------------------------- graphics: lyrics and the logo
  const LY = ['In the be- gin- ning, be- fore there was time,', 'God spoke His Word and the light came to shine.', 'Fol- low the scar- let thread, page af- ter page, the',
    'tru- est sto- ry in ev- ery age!', 'Al- pha! O- me- ga! The First and the Last!', 'His Word for the fu- ture, His Word from the past.',
    'O- pen the Map, let the true sto- ry start:', 'hide His Word deep in your heart!'];
  const MEL = [2.5, 3, 3.5, 4, 5, 5.5, 6, 7, 7.5, 8, 11, 12, 13.5, 14, 15, 15.5, 16, 17, 17.5, 18, 20, 21, 21.5, 22, 23, 24, 25, 26, 26.5, 27, 27.5, 28, 29, 30, 31, 31.5, 32, 33, 34,
    36, 37, 38, 38.5, 39.5, 40.5, 41, 42, 42.5, 43, 44, 44.5, 45.5, 46, 46.5, 47.5, 48, 48.5, 49.5, 50, 50.5, 52, 53, 53.5, 54, 55, 55.5, 56, 57, 57.5, 58, 60, 61, 61.5, 62, 63, 63.5, 64, 68];
  const t0 = bt(0) - 0.4;
  let k = 0;
  const lines = LY.map(l => l.split(' ').map(syl => { const a = MEL[k], b = MEL[k + 1] ?? a + 1; k++; return [syl, bt(a) - t0, bt(Math.min(b, a + 2)) - t0]; }));
  // "the" at the end of line 3 is sung as a pickup into line 4: move it there
  lines[3].unshift(lines[2].pop());
  if (!short) S.gfx('lyrics', { t: t0, dur: bt(68) - t0 + 0.3, lines });
  else {
    const tl = M0, kept = lines.slice(6).map(l => l.map(([syl, a, b]) => [syl, a + t0 - SH - tl, b + t0 - SH - tl]));
    S.gfx('lyrics', { t: tl, dur: bt(68) - SH - tl + 0.3, lines: kept });
  }
  S.gfx('logo', { t: LT(bt(64) - 0.15), dur: 33.6 - bt(64) + 0.3, y: 0.42 });

  // ---------------------------------------------------------------- cameras (set every frame from the page's frame)
  const shots = [
    [0, 'front'], [bt(2.5) - 0.1, 'chase'], [bt(11) - 0.1, 'side'], [bt(20) - 0.1, 'arkWide'], [bt(27.5) - 0.1, 'lowFront'],
    [bt(36) - 0.1, 'channel'], [bt(44) - 0.1, 'chaseHigh'], [bt(48.5) - 0.2, 'star'], [bt(52) - 0.2, 'cross'], [bt(56) + 0.05, 'tomb'], [bt(61) - 0.1, 'city'],
  ];
  S.cam({ pos: [0, 2, 5], look: [0, 1, 0], fov: 40 }, { t: 0 });
  const cam = stage.camera;
  const P = new THREE.Vector3(), T = new THREE.Vector3(), Pa = new THREE.Vector3(), Z = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const tmp = new THREE.Vector3(), look = new THREE.Vector3();
  const sp = gl.userData;
  const at = (t) => { const s = clamp(sAt(t), 0, 1); curve.getPointAt(s, P); curve.getTangentAt(s, T); return s; };

  S.after((t) => {
    // the page
    const tc = t; t = TL(t);
    const s = at(t);
    const s2 = clamp(sAt(t + 0.25), 0, 1), T2 = curve.getTangentAt(s2);
    const turn = Math.atan2(T.z * T2.x - T.x * T2.z, T.x * T2.x + T.z * T2.z);
    gl.position.copy(P).add(tmp.set(0, 0.16, 0));
    gl.quaternion.copy(frameFrom(T, clamp(-turn * 4, -0.45, 0.45)));
    apply();
    // sparkles streaming off the back of the page along the thread
    for (let i = 0; i < sp.N; i++) {
      const si = clamp(s - (i / sp.N) * 0.02 - ((t * 0.7 + i * 0.37) % 1) * 0.004, 0, 1);
      curve.getPointAt(si, Pa);
      sp.pos[i * 3] = Pa.x + Math.sin(i * 7.1 + t * 3) * 0.25; sp.pos[i * 3 + 1] = Pa.y + 0.2 + Math.cos(i * 3.3 + t * 4) * 0.2; sp.pos[i * 3 + 2] = Pa.z + Math.sin(i * 2.3) * 0.3;
    }
    sp.sparks.geometry.attributes.position.needsUpdate = true;
    set.state.focus.copy(P);
    set.update(tc);
    // the camera
    let mode = shots[0][1], ts = 0;
    for (const [st, m] of shots) if (t >= st) { mode = m; ts = st; }
    const u = t - ts;
    Z.crossVectors(T, UP).normalize();             // to the right of travel
    const head = tmp.copy(gl.position).add(new THREE.Vector3(0, 0.85, 0));
    let fov = 42;
    if (mode === 'front') { cam.position.copy(head).addScaledVector(T, 2.6 - u * 0.25).addScaledVector(Z, 0.3).add(new THREE.Vector3(0, 0.15, 0)); look.copy(head).add(new THREE.Vector3(0, -0.1, 0)); fov = 46; }
    else if (mode === 'chase') { cam.position.copy(head).addScaledVector(T, -3.4).add(new THREE.Vector3(0, 1.3, 0)).addScaledVector(Z, -0.6); look.copy(head).addScaledVector(T, 5); fov = 50; }
    else if (mode === 'side') { cam.position.copy(head).addScaledVector(Z, -3.4).addScaledVector(T, 1.2 + u * 0.2).add(new THREE.Vector3(0, 0.2, 0)); look.copy(head).addScaledVector(T, 0.4); fov = 44; }
    else if (mode === 'arkWide') { cam.position.copy(head).add(new THREE.Vector3(1.5 - u * 0.4, 2.4, 7.5)); look.set(lerp(head.x, 27, 0.45), 2.2, -2.5); fov = 52; }
    else if (mode === 'lowFront') { cam.position.copy(head).addScaledVector(T, 2.4).addScaledVector(Z, 1.6).add(new THREE.Vector3(0, -0.35, 0)); look.copy(head).add(new THREE.Vector3(0, 0.35, 0)); fov = 50; }
    else if (mode === 'channel') { cam.position.set(Math.max(head.x + 3.2, 50.5 + u * 1.6), 1.25, 0.2); look.copy(head).add(new THREE.Vector3(0, -0.15, 0)); fov = 48; }
    else if (mode === 'chaseHigh') { cam.position.copy(head).addScaledVector(T, -3.0).add(new THREE.Vector3(0, 1.9, 0)).addScaledVector(Z, 0.8); look.copy(head).addScaledVector(T, 6).add(new THREE.Vector3(0, 0.6, 0)); fov = 52; }
    else if (mode === 'star') { cam.position.copy(head).addScaledVector(T, 2.2).addScaledVector(Z, 1.5).add(new THREE.Vector3(0, -0.4, 0)); look.set(head.x, head.y + 1.6, head.z - 1.4); fov = 56; }
    else if (mode === 'cross') { cam.position.copy(head).addScaledVector(Z, 3.2).addScaledVector(T, 0.4).add(new THREE.Vector3(0, 0.3, 0)); look.set(head.x - 0.4, head.y + 0.7, head.z - 3.5); fov = 48; }
    else if (mode === 'tomb') { cam.position.set(104.5, 1.45, 0.9); const d = cam.position.distanceTo(head); if (d < 3.4) cam.position.sub(head).multiplyScalar(3.4 / Math.max(d, 0.01)).add(head); cam.position.y = Math.max(cam.position.y, head.y + 0.2); look.copy(head); fov = 46; }
    else { cam.position.copy(head).addScaledVector(T, -2.8 - u * 0.5).add(new THREE.Vector3(0, 0.9 + u * 0.25, 0)).addScaledVector(Z, 0.5); look.copy(head).addScaledVector(T, 9).add(new THREE.Vector3(0, 1.8, 0)); fov = 50; }
    cam.fov = fov; cam.updateProjectionMatrix();
    cam.up.set(0, 1, 0); cam.lookAt(look);
  });
  S.at(END);
  S.end();
}
