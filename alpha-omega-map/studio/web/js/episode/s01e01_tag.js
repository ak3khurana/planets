// S01E01 Tag: the family garden, the next morning. The utility truck pulls away, Dad waves it off from the porch, and
// Grace bursts out of the red door in her yellow boots, still sparkling with gold dust: "Good morning, Day!" In
// Eternity's greenhouse the PEACE pear has ripened overnight, golden and glowing. The Map glows in Blessing's satchel:
// waypoint two. Eternity reads Genesis 1:6 and a burst of water hits him in the face. Everyone laughs. Then Truth's
// ears go flat; in the hedge a single acid-gold eye opens, and Drakon whispers the count.
import * as THREE from 'three';
import { glowSprite, rbox, std } from '../kit.js';
import { mapScroll } from '../props.js';
import { GARDEN as G } from '../sets/garden.js';

export const set = 'garden';
export const cast = ['dad', 'grace', 'eternity', 'blessing', 'truth'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const verse = (l, n, re0, re1, text, ref, tail = 1.6) => {
    const a = wi(n, re0), b = wi(n, re1, a) + 1;
    S.gfx('verse', { t: l.t0 + word(n, a) - 0.3, dur: word(n, b - 1) - word(n, a) + tail + 0.6, text, ref, words: vw(n, a, b, 0.3) });
  };
  const KIDS = ['grace', 'eternity', 'blessing'];
  const PY = G.porchY;

  // props: Blessing's satchel, the Map, water
  const satchel = new THREE.Group();
  const leather = std('#7a4a2a', 0.6);
  const bag = rbox(0.26, 0.2, 0.08, 0.025, leather); satchel.add(bag);
  const flap = rbox(0.27, 0.12, 0.02, 0.01, std('#6a3e22', 0.6)); flap.position.set(0, 0.05, 0.045); satchel.add(flap);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.01), new THREE.MeshStandardMaterial({ color: '#d4ac4c', metalness: 0.9, roughness: 0.3 })); buckle.position.set(0, 0.0, 0.058); satchel.add(buckle);
  const satGlow = glowSprite('#ffd36a', 0.8, 0); satGlow.position.set(0, 0.1, 0.09); satchel.add(satGlow);
  const satLight = new THREE.PointLight('#ffc860', 0, 1.6, 2); satLight.position.set(0, 0.12, 0.15); satchel.add(satLight);
  satchel.traverse(o => { if (o.isMesh) o.castShadow = true; });
  set.root.add(satchel); S.prop('satchel', satchel);
  const map = mapScroll(); set.root.add(map); S.prop('map', map);
  const NW = 70, water = [];
  const dropM = new THREE.MeshStandardMaterial({ color: '#cfeaff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.75, emissive: '#5aa0e0', emissiveIntensity: 0.25 });
  const dropG = new THREE.SphereGeometry(1, 8, 6);
  for (let i = 0; i < NW; i++) {
    const m = new THREE.Mesh(dropG, dropM); m.visible = false; set.root.add(m);
    const r1 = Math.sin(i * 12.9898) * 43758.5453, r2 = Math.sin(i * 78.233) * 12345.678, r3 = Math.sin(i * 39.425) * 9876.54;
    const f = (x) => x - Math.floor(x);
    water.push({ m, d: f(r1) * 0.22, vx: (f(r2) - 0.5) * 0.9, vz: -0.55 + (f(r3) - 0.5) * 0.5, vy: 3.1 + f(r1 * 3.1) * 0.6, s: 0.012 + f(r2 * 1.7) * 0.02 });
  }
  const spray = []; for (let i = 0; i < 10; i++) { const s = glowSprite('#dff2ff', 0.25, 0); set.root.add(s); spray.push(s); }
  const drips = []; for (let i = 0; i < 12; i++) { const s = glowSprite('#cfe2ff', 0.025, 0); set.root.add(s); drips.push(s); }
  const dust = []; for (let i = 0; i < 16; i++) { const s = glowSprite('#ffd36a', 0.05, 0); set.root.add(s); dust.push(s); }

  // ---------------------------------------------------------------- blocking
  S.place('dad', -1.45, -4.15, [1.5, 11], { y: PY });
  S.place('grace', -2.5, -5.35, 180, { y: PY });
  S.place('eternity', 3.55, -2.25, [G.tree[0], G.tree[1]]);
  S.place('blessing', 4.95, -2.2, [G.tree[0], G.tree[1]]);
  S.place('truth', 4.5, -1.6, [G.tree[0], G.tree[1]]);
  S.pose(['dad', 'grace', 'eternity', 'blessing'], 'stand', { t: 0, blend: 0 }).pose('truth', 'sit', { t: 0, blend: 0 });
  S.face('dad', 'happy', { t: 0, blend: 0 }).face('grace', 'joy', { t: 0, blend: 0 }).face(['eternity', 'blessing'], 'awe', { t: 0, blend: 0 });
  S.look('dad', [1.5, 1.2, 11], { t: 0 });
  S.hold('satchel', 'blessing', 'spine', { t: 0, off: [0.17, -0.16, 0.02], rot: [0, 90, 0] });
  S.put('map', [3.33, 0.98, -1.62], [20, 0, 0], { t: 0, hide: true });
  S.key('truckX', 1.5, { t: 0 }).key('door', 0, { t: 0 }).key('eye', 0, { t: 0 }).key('pear', 0.55, { t: 0 }).key('dust', 1, { t: 0 });
  S.key('satGlow', 0, { t: 0 }).key('mapU', 0, { t: 0 }).key('pulse', 0, { t: 0 }).key('drip', 0, { t: 0 });

  // ---------------------------------------------------------------- 0:00 real sunrise; the truck pulls away
  S.sfx('birds_morning', { t: 0, gain: 0.3, dur: 60 }).sfx('wind_soft', { t: 0, gain: 0.12, dur: 60 });
  S.music('cue:home', { t: 0.2, gain: 0.24, fadeIn: 1.2, dur: 19, fadeOut: 2.5 });
  S.sfx('truck_away', { t: 0.5, gain: 0.45, dur: 7 });
  S.key('truckX', 26, { t: 1.3, dur: 6.5, ease: 'in' });
  S.cam({ pos: [-2.15, 2.05, -4.8], look: [1.6, 1.1, 11.4], fov: 50, to: { pos: [-2.05, 2.0, -4.6] } }, { t: 0 });
  S.gest('dad', 'wave', { t: 1.5, dur: 2.6 });
  const l228 = S.at(2.4).line(228, { cam: { pos: [-0.55, 1.55, -1.3], look: [-1.45, 2.0, -4.15], fov: 38 }, camAt: 2.2, face: 'joy', energy: 1.2, look: false });
  // the red door bursts open
  const tD = l228.t1 + 0.85;
  S.cam({ pos: [0.9, 1.35, 2.4], look: [-2.1, 1.15, -3.6], fov: 50 }, { t: tD - 0.45 });
  S.key('door', 1, { t: tD, dur: 0.22, ease: 'out' });
  S.sfx('door_open', { t: tD - 0.05, gain: 0.4, rate: 1.4 }).sfx('whoosh', { t: tD + 0.1, gain: 0.35, rate: 1.2 }).sfx('magic_sparkle_down', { t: tD + 0.3, gain: 0.25 });
  S.move('grace', -2.5, -3.75, { t: tD + 0.1, dur: 0.5, y: PY, mode: 'run' });
  S.move('grace', -2.45, -2.75, { t: tD + 0.6, dur: 0.42, y: 0, mode: 'run' });
  S.move('grace', -1.3, -0.9, { t: tD + 1.02, dur: 0.95, mode: 'run' });
  S.move('grace', -1.3, -0.9, { t: tD + 1.97, dur: 0.3, yaw: 34 });
  S.look('dad', 'grace', { t: tD + 0.2 }).face('dad', 'happy', { t: tD + 0.4 });
  S.turn('dad', [-1.3, -0.9], { t: tD + 0.5, dur: 0.6 });
  // "Good morning, Day!"
  const tG = tD + 2.25;
  S.pose('grace', 'armsUp', { t: tG, blend: 0.3 });
  S.look('grace', [6, 3, 8], { t: tG - 0.2 });
  const l229 = S.at(tG + 0.2).line(229, { cam: { pos: [-2.35, 0.55, -2.55], look: [0.3, 1.45, 3.0], fov: 52 }, camAt: tG - 0.15, face: 'joy', energy: 1.3, look: false });
  S.cam({ pos: [-0.3, 0.72, 0.6], look: [-1.3, 0.92, -0.9], fov: 44, to: { pos: [-0.38, 0.75, 0.45] } }, { t: l229.t1 + 0.1 });
  S.gest('grace', 'hop', { t: l229.t1 + 0.25, dur: 0.55, amt: 0.8 }).gest('grace', 'hop', { t: l229.t1 + 0.85, dur: 0.55, amt: 0.6 });
  S.sfx('magic_shimmer', { t: l229.t1 + 0.2, gain: 0.25 });

  // ---------------------------------------------------------------- the greenhouse: the PEACE pear ripened overnight
  const tH = l229.t1 + 2.0;
  S.place('grace', 3.95, -1.8, [G.tree[0], G.tree[1]], { t: tH });
  S.pose('grace', 'stand', { t: tH, blend: 0 }).face('grace', 'awe', { t: tH, blend: 0 });
  S.look(KIDS, G.pear, { t: tH }).look('truth', G.pear, { t: tH });
  S.music('cue:mystery', { t: tH - 0.1, gain: 0.3, fadeIn: 0.2, fadeOut: 1.5 });
  S.cam({ pos: [4.3, 1.13, -2.22], look: [4.22, 1.08, -2.88], fov: 34, to: { pos: [4.27, 1.11, -2.42] } }, { t: tH });
  S.key('pear', 1, { t: tH + 0.4, dur: 1.6 });
  S.sfx('harp_gliss_up', { t: tH + 0.2, gain: 0.35 }).sfx('magic_shimmer', { t: tH + 0.9, gain: 0.3 });
  const BEHIND = (x, y, z, lx, ly, lz, fov = 36) => ({ pos: [x, y, z], look: [lx, ly, lz], fov });
  const l230 = S.at(tH + 3.0).line(230, { cam: BEHIND(3.3, 1.45, -3.8, 3.55, 1.45, -2.25), face: 'awe', energy: 0.7, look: false });
  S.face('eternity', 'thinking', { t: l230.t0 + word(230, wi(230, /That/)) - 0.1 });
  S.gest('eternity', 'pushGlasses', { t: l230.t0 + word(230, wi(230, /not/)) - 0.2 });
  const l231 = S.line(231, { cam: BEHIND(5.25, 1.35, -3.75, 4.95, 1.38, -2.2), face: 'happy', energy: 0.9, look: false });
  verse(l231, 231, /fruit|The/i, /peace/i, 'The fruit of the Spirit is love, joy, peace...', 'Galatians 5:22');
  S.look('eternity', 'blessing', { t: l231.t0 + 0.3 }).look('grace', 'blessing', { t: l231.t0 + 0.5 });
  const l232 = S.line(232, { cam: BEHIND(3.8, 0.88, -3.85, 3.95, 0.92, -1.8, 34), face: 'calm', energy: 0.5, look: false, gap: 0.4 });
  S.look('grace', G.pear, { t: l232.t0 - 0.2 }).face('grace', 'proud', { t: l232.t0 + word(232, wi(232, /Not/)) });
  S.look(['eternity', 'blessing'], 'grace', { t: l232.t0 + 0.4 }).face(['eternity', 'blessing'], 'happy', { t: l232.t0 + 1.2 });
  S.gest('truth', 'wag', { t: l232.t0 + 1.0, dur: 3 });

  // ---------------------------------------------------------------- the Map glows in Blessing's satchel: waypoint two
  const tS = l232.t1 + 0.4;
  S.key('satGlow', 1, { t: tS, dur: 0.8 });
  S.sfx('chime', { t: tS, gain: 0.3 }).sfx('harp_gliss_up', { t: tS + 0.3, gain: 0.3 });
  S.music('cue:openmap', { t: tS, gain: 0.26, fadeIn: 0.3, dur: 13, fadeOut: 1.5 });
  S.cam({ pos: [3.95, 1.05, -2.85], look: [4.75, 0.82, -2.05], fov: 42 }, { t: tS - 0.1 });
  S.look('blessing', [5.0, 0.75, -2.05], { t: tS + 0.2 }).face('blessing', 'surprised', { t: tS + 0.3 });
  S.look(['eternity', 'grace'], [5.0, 0.75, -2.05], { t: tS + 0.5 }).face(['eternity', 'grace'], 'surprised', { t: tS + 0.6 });
  // everyone shifts: Eternity takes the middle facing the door, Grace and Blessing beside and behind
  const tM = tS + 1.5;
  S.move('eternity', 3.75, -2.0, { t: tM - 0.4, dur: 0.7, yaw: 0 });
  S.move('grace', 4.55, -2.35, { t: tM - 0.5, dur: 0.8, yaw: [3.75, -1.9] });
  S.move('blessing', 4.95, -2.15, { t: tM - 0.3, dur: 0.6, yaw: [3.75, -1.9] });
  S.move('truth', 4.6, -1.4, { t: tM - 0.4, dur: 0.6, yaw: [3.75, -2.0] });
  S.pose('truth', 'stand', { t: tM - 0.4, blend: 0.3 });
  const tF = tM + 0.3, fDur = 1.2, MAPAT = [3.33, 0.98, -1.62];
  S.put('map', MAPAT, [20, 0, 0], { t: tF + fDur, hide: false });
  S.key('satGlow', 0.15, { t: tF, dur: 0.6 });
  S.sfx('whoosh', { t: tF, gain: 0.3, rate: 1.4 }).sfx('magic_shimmer', { t: tF + 0.2, gain: 0.3 });
  S.cam({ pos: [3.9, 1.5, -0.5], look: [3.95, 1.1, -2.0], fov: 46 }, { t: tF - 0.1 });
  S.look(['grace', 'blessing'], [3.75, 1.0, -1.62], { t: tF + 0.6 }).look('eternity', [3.75, 0.98, -1.62], { t: tF + 0.8 });
  const HOLD = { armL: W('chest', [0.4, -0.26, 0.36], [0.6, -1, -0.2], [0, -60, 0]), armR: W('chest', [-0.4, -0.26, 0.36], [-0.6, -1, -0.2], [0, 60, 0]) };
  S.pose('eternity', HOLD, { t: tF + fDur - 0.4, blend: 0.35 });
  S.key('mapU', 0.3, { t: tF + fDur + 0.2, dur: 1.0, ease: 'inOut' });
  S.sfx('page_flip', { t: tF + fDur + 0.25, gain: 0.35 });
  S.key('pulse', 1, { t: tF + fDur + 1.0, dur: 0.4 });
  S.face(['eternity', 'grace', 'blessing'], 'awe', { t: tF + fDur + 0.9 });
  S.cam({ pos: [3.75, 1.6, -1.0], look: [3.75, 0.98, -1.65], fov: 40 }, { t: tF + fDur + 0.9 });
  S.sfx('chime', { t: tF + fDur + 1.05, gain: 0.3 });
  // "And God said, Let there be a firmament..."
  const l233 = S.at(tF + fDur + 2.6).line(233, { cam: { pos: [3.85, 1.48, -0.5], look: [3.75, 1.25, -2.0], fov: 40, to: { pos: [3.82, 1.48, -0.75] } }, face: 'focused', energy: 0.8, look: false, beats: false });
  verse(l233, 233, /And/, /waters/i, 'And God said, Let there be a firmament in the midst of the waters, and let it divide the waters from the waters.', 'Genesis 1:6 (KJV)', 2.2);
  S.look('eternity', [3.75, 0.98, -1.62], { t: l233.t0 });
  S.cam({ pos: [3.75, 1.6, -1.0], look: [3.75, 0.98, -1.65], fov: 40 }, { t: l233.t0 + L[233].dur * 0.55 });
  // SPLASH!
  const tSp = l233.t1 + 0.3;
  S.cam({ pos: [5.2, 1.4, -1.6], look: [3.8, 1.3, -1.85], fov: 44 }, { t: tSp - 0.15 });
  S.sfx('splash', { t: tSp, gain: 0.75 }).sfx('whoosh', { t: tSp - 0.05, gain: 0.3, rate: 1.6 });
  S.gest('eternity', 'flinch', { t: tSp + 0.12, dur: 0.6 }).face('eternity', 'surprised', { t: tSp + 0.1, blend: 0.08 });
  S.face(['grace', 'blessing'], 'surprised', { t: tSp + 0.15, blend: 0.1 });
  S.key('drip', 1, { t: tSp + 0.5 });
  S.key('pulse', 0.3, { t: tSp + 0.5, dur: 1 });
  const l234 = S.at(tSp + 1.6).line(234, { cam: { pos: [3.8, 1.5, -0.95], look: [3.75, 1.48, -2.0], fov: 34 }, face: 'sheepish', energy: 0.6, look: false });
  S.look('eternity', [3.8, 1.5, -0.95], { t: l234.t0 + 0.3 });
  // everyone laughs
  const tL = l234.t1 + 0.15;
  S.face(['grace', 'blessing'], 'joy', { t: tL - 0.4 }).face('eternity', 'happy', { t: tL + 0.5 });
  S.gest(['grace', 'blessing'], 'bounce', { t: tL - 0.3, dur: 0.6 }).gest(['grace', 'blessing'], 'bounce', { t: tL + 0.3, dur: 0.6 }).gest('eternity', 'bounce', { t: tL + 0.6, dur: 0.6 });
  S.gest('grace', 'hop', { t: tL + 0.9, dur: 0.5 });
  S.gest('truth', 'spinHop', { t: tL, dur: 1.0 }).sfx('dog_bark2', { t: tL + 0.2, gain: 0.4 });
  S.sfx('xylo_run_up', { t: tL - 0.3, gain: 0.25 });
  S.cam({ pos: [4.2, 1.45, 0.25], look: [4.2, 1.05, -2.2], fov: 50 }, { t: tL - 0.4 });

  // ---------------------------------------------------------------- Truth's ears go flat; an eye in the hedge
  const tT = tL + 2.4;
  S.move('truth', 5.35, -0.35, { t: tT, dur: 1.1 });
  S.move('truth', 5.35, -0.35, { t: tT + 1.1, dur: 0.4, yaw: 72 });
  S.pose('truth', 'growl', { t: tT + 1.3, blend: 0.3 }).face('truth', 'angry', { t: tT + 1.3 });
  S.look('truth', [G.eye[0], G.eye[1], G.eye[2]], { t: tT + 1.2 });
  S.sfx('dog_growl', { t: tT + 1.45, gain: 0.55 });
  S.cam({ pos: [6.12, 0.42, 0.5], look: [5.3, 0.38, -0.4], fov: 44 }, { t: tT + 0.9 });
  const tEye = tT + 3.0;
  S.cam({ pos: [5.45, 0.5, -0.3], look: [6.6, 0.6, 0.9], fov: 40, to: { pos: [5.8, 0.55, 0.12] } }, { t: tEye - 1.0 });
  S.sfx('rustle', { t: tEye - 0.6, gain: 0.35 }).sfx('drakon_breath', { t: tEye + 0.1, gain: 0.35 });
  S.music('cue:drakon', { t: tEye - 0.2, gain: 0.22, fadeIn: 0.6, dur: 6, fadeOut: 0.05 });
  S.key('eye', 1, { t: tEye, dur: 0.6, ease: 'out' });
  const l235 = S.at(tEye + 0.5).line(235, { cam: { pos: [5.8, 0.6, 0.88], look: [6.58, 0.6, 0.9], fov: 32, to: { pos: [6.05, 0.6, 0.89] } }, camAt: tEye + 0.45, energy: 0.4, look: false });
  S.key('eyeLook', 0, { t: 0 }).key('eyeLook', -0.6, { t: l235.t0 + 0.6, dur: 0.4 }).key('eyeLook', 0.3, { t: l235.t0 + 1.8, dur: 0.5 });
  const tClose = l235.t1 + 0.35;
  S.key('eye', 0, { t: tClose, dur: 0.18, ease: 'in' });
  S.at(tClose + 0.35);
  S.end();

  // ---------------------------------------------------------------- per-frame
  const v = new THREE.Vector3(), a = new THREE.Vector3();
  S.every((t, Sc) => {
    set.state.truckX = Sc.val('truckX', t, 1.5); set.state.door = Sc.val('door', t, 0);
    set.state.eye = Sc.val('eye', t, 0); set.state.eyeLook = Sc.val('eyeLook', t, 0); set.state.pear = Sc.val('pear', t, 0.55);
    const sg = Sc.val('satGlow', t, 0) * (0.75 + 0.25 * Math.sin(t * 6)); satGlow.material.opacity = sg; satLight.intensity = 1.6 * sg;
    // the Map rises out of the satchel and floats to Eternity
    if (t < tF) map.visible = false;
    else if (t < tF + fDur) {
      satchel.getWorldPosition(v); const u = (t - tF) / fDur, e = u * u * (3 - 2 * u);
      map.visible = true;
      map.position.set(v.x + (MAPAT[0] - v.x) * e, v.y + (MAPAT[1] - v.y) * e + 0.35 * Math.sin(Math.PI * e), v.z + (MAPAT[2] - v.z) * e);
      map.rotation.set(20 * Math.PI / 180 * e, (1 - e) * 1.2, 0);
      map.scale.setScalar(0.35 + 0.65 * e);
    } else map.scale.setScalar(1);
    map.userData.update(t, { u: Sc.val('mapU', t, 0), pulse: Sc.val('pulse', t, 0), pulseAt: 1, egg: 0 });
    // the water
    const ts = t - tSp, src = [MAPAT[0] + 0.42, MAPAT[1] + 0.05, MAPAT[2]];
    for (const w of water) {
      const k = ts - w.d;
      if (k < 0 || k > 1.1) { w.m.visible = false; continue; }
      let x = src[0] + w.vx * k, y = src[1] + w.vy * k - 4.9 * k * k, z = src[2] + w.vz * k;
      if (y < 0.02) { w.m.visible = false; continue; }
      w.m.visible = true; w.m.position.set(x, y, z); w.m.scale.setScalar(w.s * (1 + 0.6 * Math.min(1, k * 3)));
    }
    spray.forEach((s, i) => {
      const k = ts - i * 0.04;
      s.material.opacity = k > 0 && k < 0.8 ? 0.5 * Math.sin(Math.PI * k / 0.8) : 0;
      s.position.set(src[0] + Math.sin(i * 2.1) * 0.12, src[1] + 0.25 + k * 0.6, src[2] - 0.15 - k * 0.2);
      s.scale.setScalar(0.18 + k * 0.3);
    });
  });
  S.after((t, Sc) => {
    // gold dust twinkling on Grace's boots
    const gr = Sc.chars.grace, dd = Sc.val('dust', t, 0);
    dust.forEach((s, i) => {
      const foot = gr.bones[i % 2 ? 'foot.L' : 'foot.R']; foot.getWorldPosition(a);
      const ph = t * (2 + (i % 5) * 0.4) + i * 1.7;
      s.position.set(a.x + Math.sin(ph) * 0.07, a.y + 0.03 + ((t * 0.25 + i * 0.13) % 0.22), a.z + Math.cos(ph * 1.3) * 0.07);
      s.material.opacity = dd * Math.max(0, Math.sin(ph * 1.7)) * 0.9;
    });
    // drips off Eternity
    const dr = Sc.val('drip', t, 0), et = Sc.chars.eternity;
    et.bones.head.getWorldPosition(a);
    drips.forEach((s, i) => {
      const per = 0.9 + (i % 4) * 0.2, k = ((t + i * 0.37) % per) / per;
      const ox = Math.sin(i * 2.4) * 0.1, oz = Math.cos(i * 1.7) * 0.09;
      s.position.set(a.x + ox, a.y - 0.05 - k * 0.9, a.z + oz);
      s.material.opacity = dr * (k < 0.9 ? 0.85 : 0) * (t > tSp + 0.5 ? 1 : 0);
    });
  });
}
