// S01E02 Act Three, part one: the ice path to the door home. The kids hurry along a narrow ridge of ice with dark water
// on both sides. A huge shadow glides beneath their feet; the ice cracks; ink-smoke curls up; Drakon's voice rises from
// below (LIE #3) and the sky goes heavy and dark. Truth growls at the crack. Grace tugs Blessing's sleeve: "Your poster
// verse." Blessing, shaky then strong: Job 26:8, and "It's STILL so!" The crack seals with a crystal chime, the sky
// clears, the smoke sinks away. "There's always another door." They run for the door home.
// (Drakon never appears: he stays under the ice, in the Margins, never in the Genesis waypoint.)
import * as THREE from 'three';
import { POSES } from '../acting.js';
import { inkSmoke } from '../props.js';
import { ridgeZ, DX } from '../sets/ice.js';

export const set = 'icepath';
export const episode = 's01e02';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const KIDS = ['eternity', 'blessing', 'grace'];
  const ALL = ['eternity', 'blessing', 'grace', 'truth', 'selah'];
  const RZ = (x) => ridgeZ(x);
  const P = (x, dz) => [x, RZ(x) + dz];

  // ---------------------------------------------------------------- the run along the ridge (single file, +x toward the door)
  const CX = 1.5;   // where the ice cracks, across the path in front of them
  const START = { selah: P(-8.6, 0.12), grace: P(-9.4, -0.22), truth: P(-10.0, 0.3), blessing: P(-10.8, -0.05), eternity: P(-11.6, 0.2) };
  const STOP = { selah: P(0.5, 0.15), grace: P(-0.2, -0.3), truth: P(-0.55, 0.32), blessing: P(-1.05, -0.05), eternity: P(-1.8, 0.22) };
  for (const n of ALL) S.place(n, START[n][0], START[n][1], 90);
  S.pose(KIDS, 'stand', { t: 0, blend: 0 }).pose('truth', 'stand', { t: 0, blend: 0 }).pose('selah', 'stand', { t: 0, blend: 0 });
  S.face(KIDS, 'focused', { t: 0, blend: 0 });
  S.look(ALL, null, { t: 0 });
  const tRun = 0.1, tArrive = 6.0;
  for (const n of ALL) S.move(n, STOP[n][0], STOP[n][1], { t: tRun + (n === 'selah' ? 0 : 0.1), dur: tArrive - tRun - (n === 'selah' ? 0.4 : 0), mode: 'run', yaw: 90 });

  S.key('gloom', 0, { t: 0 }).key('crack', 0, { t: 0 }).key('seal', 0, { t: 0 }).key('shadow', 0, { t: 0 }).key('shadowX', -13, { t: 0 }).key('smoke', 0, { t: 0 }).key('shake', 0, { t: 0 }).key('wind', 0.45, { t: 0 });
  S.gfx('wash', { t: 0, dur: 1.0, in: 0.01, out: 0.9, color: '#eaf6ff' });
  S.sfx('wind_low', { t: 0, dur: 60, gain: 0.3 }).sfx('ocean_calm', { t: 0, dur: 60, gain: 0.22 });
  S.sfx('footsteps_wood', { t: 0.3, dur: 5.5, gain: 0.12, rate: 0.7 });
  S.music('cue:tension', { t: 0.0, gain: 0.26, fadeIn: 0.3, fadeOut: 1.5, dur: 7 });
  // wide, from out on the water: the thin white ridge, the sea on both sides, the door glowing at the far end
  S.cam({ pos: [-12.5, 0.75, RZ(-10) - 5.2], look: [-7.0, 0.55, RZ(-7)], fov: 46, to: { pos: [-6.5, 0.85, RZ(-6) - 5.6], look: [-1.0, 0.6, RZ(-1)] } }, { t: 0 });
  // from above: a long shadow slides beneath the ice under their feet
  const tSh = 3.0;
  S.key('shadow', 1, { t: tSh, dur: 1.0 }).key('shadowX', 1.5, { t: tSh, dur: 4.2, ease: 'inOut' });
  S.sfx('drakon_breath', { t: tSh + 0.3, gain: 0.35 }).sfx('thunder_far', { t: tSh + 0.6, gain: 0.3, rate: 0.5 });
  S.cam({ pos: [-6.5, 5.2, RZ(-6.5) + 1.9], look: [-4.6, 0.0, RZ(-4.6)], fov: 44, to: { pos: [-2.6, 5.0, RZ(-2.6) + 1.8], look: [-0.6, 0.0, RZ(-0.6)] } }, { t: tSh });
  S.gest('truth', 'headTilt', { t: tSh + 1.2, dur: 0.8 });
  S.look('truth', [-3, -0.5, RZ(-3)], { t: tSh + 1.0 });

  // ---------------------------------------------------------------- CRACK
  const tCr = tArrive + 0.3;
  S.key('crack', 1, { t: tCr, dur: 0.45, ease: 'out' });
  S.key('smoke', 1, { t: tCr + 0.4, dur: 2.0 });
  S.sfx('ice_crack', { t: tCr, gain: 0.9 }).sfx('timpani_roll_hit', { t: tCr, gain: 0.35 });
  S.key('shake', 1, { t: tCr, dur: 0.05 }).key('shake', 0, { t: tCr + 0.05, dur: 0.7 });
  // low on the ridge, in front of them: the crack runs across the foreground, the kids skid to a halt
  S.cam({ pos: [CX + 1.7, 0.42, RZ(CX) + 0.35], look: [-0.6, 0.65, RZ(-0.6)], fov: 46 }, { t: tCr - 0.25 });
  S.gest(['grace', 'blessing', 'eternity'], 'flinch', { t: tCr + 0.05, dur: 0.5 });
  S.pose(['grace', 'blessing'], 'scared', { t: tCr + 0.15, blend: 0.25 });
  S.face(KIDS, 'scared', { t: tCr + 0.1 });
  S.look(ALL, [CX, 0, RZ(CX)], { t: tCr + 0.2 });
  S.pose('truth', 'alert', { t: tCr + 0.2, blend: 0.2 });

  // "Look up, little reader..." from under the ice
  const l89 = S.at(tCr + 1.6).line(89, { look: false, beats: false, fx: 'under' });
  S.cam({ pos: [CX - 0.75, 0.5, RZ(CX) + 0.85], look: [CX + 0.05, 0.15, RZ(CX)], fov: 40, to: { pos: [CX - 0.65, 0.46, RZ(CX) + 0.72] } }, { t: l89.t0 - 0.2 });
  const tAll = at(l89, 89, /^All$/i);
  S.key('gloom', 1, { t: tAll - 0.3, dur: 3.5, ease: 'inOut' }).key('wind', 1, { t: tAll, dur: 3 });
  S.sfx('wind_low', { t: tAll, dur: 10, gain: 0.25 });
  S.look(KIDS, [1.2, 6, RZ(1.2) + 1.6], { t: tAll + 0.2 }).look('selah', [1.0, 5, RZ(1.0) + 1.0], { t: tAll + 0.5 });
  S.face(KIDS, 'fear', { t: tAll + 0.4 });
  // up past Blessing's face at the sky going dark
  const B = STOP.blessing;
  // low in front of Blessing: his upturned face, and the sky going dark behind him
  S.cam({ pos: [B[0] + 0.75, 0.42, B[1] + 0.78], look: [B[0] - 0.05, 1.45, B[1] - 0.2], fov: 54, to: { pos: [B[0] + 0.7, 0.4, B[1] + 0.72] } }, { t: tAll + 0.2 });
  S.sfx('thunder_far', { t: at(l89, 89, /Lids/i), gain: 0.4 });
  S.sfx('thunder_crack', { t: at(l89, 89, /Ceilings/i) + 0.3, gain: 0.35 });
  // "...crashing down": the thunder, and Blessing frozen
  const tCrash = at(l89, 89, /crashing/i);
  S.cam({ frame: 'blessing', size: 'CU', side: 14, height: 0.02 }, { t: at(l89, 89, /Your$/i, 10) - 0.2 });
  S.pose('blessing', { ...POSES.scared, head: [-18, 0, 0] }, { t: at(l89, 89, /Your$/i, 10), blend: 0.4 });
  S.sfx('thunder_crack', { t: tCrash + 0.3, gain: 0.6 }).sfx('timpani_roll_hit', { t: tCrash + 0.3, gain: 0.4 });
  S.key('shake', 0.8, { t: tCrash + 0.3, dur: 0.05 }).key('shake', 0, { t: tCrash + 0.35, dur: 0.8 });

  // ---------------------------------------------------------------- Truth plants his feet and growls straight down at it
  const tG = l89.t1 + 0.3;
  S.move('truth', CX - 0.45, RZ(CX) + 0.05, { t: tG - 0.3, dur: 0.5, yaw: 90 });
  S.pose('truth', 'growl', { t: tG + 0.2, blend: 0.2 });
  S.look('truth', [CX, -0.3, RZ(CX)], { t: tG });
  S.sfx('dog_growl', { t: tG + 0.2, gain: 0.55 });
  S.cam({ pos: [CX + 0.35, 0.24, RZ(CX) + 0.55], look: [CX - 0.45, 0.28, RZ(CX)], fov: 40 }, { t: tG - 0.1 });
  S.gfx('lie', { t: tG + 0.9, dur: 1.8, sub: 'LIE #3: "Your whole sky is going to come crashing down."' }).sfx('lie_buzz', { t: tG + 0.9, gain: 0.5 });

  // ---------------------------------------------------------------- "Blessing. Your poster verse."
  const G = STOP.grace;
  S.move('grace', B[0] + 0.35, B[1] - 0.25, { t: tG + 1.4, dur: 0.6, yaw: [B[0], B[1]] });
  S.pose('grace', { ...POSES.stand, armR: W('world', [B[0] + 0.12, 0.85, B[1] - 0.12], [0.3, -1, -0.4], [0, -80, 0]) }, { t: tG + 2.0, blend: 0.3 });
  S.look('grace', 'blessing', { t: tG + 1.6 });
  S.sfx('rustle', { t: tG + 2.1, gain: 0.25, rate: 1.4 });
  const l90 = S.at(tG + 2.4).line(90, { look: false, face: 'worried', energy: 0.9,
    cam: { pos: [B[0] + 1.35, 0.92, B[1] + 0.45], look: [B[0] + 0.22, 0.92, B[1] - 0.08], fov: 36 } });
  S.look('blessing', 'grace', { t: l90.t0 + 0.4 });
  S.face('blessing', 'worried', { t: l90.t0 + 0.4 });
  S.pose('blessing', 'stand', { t: l90.t0 + 0.3, blend: 0.5 });
  // he swallows; looks up at the clouds
  S.gest('blessing', 'nod', { t: l90.t1 + 0.1, dur: 0.5, amt: 0.4 });
  S.look('blessing', [B[0] + 1.6, 6, B[1] + 1.0], { t: l90.t1 + 0.4 });
  // "He bindeth up the waters in his thick clouds..." (shaky) "...and the cloud is not rent under them." (louder)
  const l91 = S.at(l90.t1 + 0.9).line(91, { look: false, face: 'worried', energy: 0.5,
    cam: { pos: [B[0] + 0.85, 0.72, B[1] + 0.45], look: [B[0], 1.2, B[1]], fov: 38 } });
  const l92 = S.at(l91.t1 + 0.35).line(92, { look: false, face: 'brave', energy: 0.95,
    cam: { pos: [B[0] + 0.7, 0.8, B[1] + 0.38], look: [B[0], 1.2, B[1]], fov: 33 } });
  S.pose(['grace'], 'stand', { t: l91.t0, blend: 0.5 });
  const verseWords = [...vw(91, 0, L[91].words.length, 0.3), ...vw(92, 0, L[92].words.length, 0.3 + (l92.t0 - l91.t0))];
  S.gfx('verse', { t: l91.t0 - 0.3, dur: l92.t1 - l91.t0 + 1.0, text: 'He bindeth up the waters in his thick clouds; and the cloud is not rent under them.', ref: 'Job 26:8', words: verseWords });
  S.music('cue:drakon', { t: tCr + 0.1, gain: 0.34, fadeIn: 0.5, fadeOut: 2.0, dur: l91.t0 + 0.5 - (tCr + 0.1) });
  S.music('cue:light', { t: l92.t0 - 0.2, gain: 0.3, fadeIn: 1.5, fadeOut: 2.5, dur: 26 });
  S.look(['grace', 'eternity', 'selah'], 'blessing', { t: l91.t0 + 0.5 });
  // "God said 'let it divide,' and it was so. It's STILL so!" to the crack, finding his feet
  S.turn('blessing', [CX, RZ(CX)], { t: l92.t1 + 0.1, dur: 0.4 });
  S.move('blessing', B[0] + 0.55, B[1], { t: l92.t1 + 0.2, dur: 0.7, yaw: 90 });
  const l93 = S.at(l92.t1 + 0.6).line(93, { look: false, face: 'brave', energy: 1.35,
    cam: { pos: [CX + 0.6, 0.85, RZ(CX) + 0.45], look: [B[0] + 0.55, 1.1, B[1]], fov: 36 } });
  S.look('blessing', [CX, 0, RZ(CX)], { t: l93.t0 });
  S.pose('blessing', { ...POSES.point, armR: W('world', [CX, 0.4, RZ(CX)], [0.4, -1, -0.3], [0, -80, 0]) }, { t: at(l93, 93, /divide/i) - 0.2, blend: 0.3 });
  const tStill = at(l93, 93, /Still/i);
  S.pose('blessing', 'fists', { t: tStill - 0.1, blend: 0.2 });

  // ---------------------------------------------------------------- the crack seals; the shadow recoils; the sky clears
  S.key('seal', 1, { t: tStill + 0.2, dur: 1.4, ease: 'inOut' });
  S.key('shadowX', -22, { t: tStill + 0.1, dur: 2.2, ease: 'in' }).key('shadow', 0, { t: tStill + 0.6, dur: 1.6 });
  S.key('smoke', 0.35, { t: tStill + 0.2, dur: 1.2 });
  S.key('gloom', 0, { t: tStill + 0.3, dur: 2.8, ease: 'inOut' }).key('wind', 0.4, { t: tStill + 0.3, dur: 2.5 });
  S.sfx('chime', { t: tStill + 0.3, gain: 0.55 }).sfx('magic_shimmer', { t: tStill + 0.4, gain: 0.45 }).sfx('ice_crack', { t: tStill + 0.25, gain: 0.25, rate: 1.6 });
  S.sfx('harp_gliss_up', { t: tStill + 0.8, gain: 0.35 });
  // wide from the water: the sky opens, white and bright
  S.cam({ pos: [CX - 2.4, 0.75, RZ(CX) - 3.6], look: [CX - 1.3, 1.1, RZ(CX)], fov: 52, to: { pos: [CX - 2.6, 0.8, RZ(CX) - 4.0], look: [CX - 1.3, 1.6, RZ(CX)] } }, { t: tStill + 0.15 });
  S.face(KIDS, 'awe', { t: tStill + 1.0 }).face('blessing', 'proud', { t: tStill + 1.6 });
  S.pose(['grace', 'blessing'], 'stand', { t: tStill + 1.4, blend: 0.5 });
  S.pose('truth', 'stand', { t: tStill + 0.8, blend: 0.4 }).gest('truth', 'wag', { t: tStill + 1.2, dur: 3 });
  S.look(KIDS, [CX - 1, 6, RZ(CX) - 2], { t: tStill + 1.0 });
  const tBust = tStill + 2.6;
  S.gfx('busted', { t: tBust, dur: 2.0, sub: 'LIE #3: "Your whole sky is going to come crashing down."' });
  S.gfx('score', { t: tBust + 0.4, dur: 4.2, n: 2, tick: 0.7 });
  S.gfx('verse', { t: tBust + 2.3, dur: 3.4, text: 'And it was so.', ref: 'Genesis 1:7', big: true });
  S.cam({ frame: 'blessing', size: 'MS', side: -20, height: 0.04 }, { t: tBust + 0.2 });
  S.gest('grace', 'hop', { t: tBust + 0.4, dur: 0.5 }).pose('grace', 'cheer', { t: tBust + 0.4, blend: 0.2 }).pose('grace', 'stand', { t: tBust + 1.4, blend: 0.4 });
  S.look(['grace', 'eternity', 'selah'], 'blessing', { t: tBust });
  S.look('blessing', null, { t: tBust });
  S.face(KIDS, 'joy', { t: tBust + 0.2 });
  S.gest('eternity', 'clap', { t: tBust + 0.6, dur: 0.9 });

  // "Keep your little sky. There's always another door." (fading, amused) the last smoke sinks into the ice
  const l94 = S.at(tBust + 5.9).line(94, { look: false, beats: false, fx: 'under', gain: 0.75 });
  S.key('smoke', 0, { t: l94.t0, dur: L[94].dur + 0.4 });
  S.cam({ pos: [CX + 1.0, 1.45, RZ(CX) - 0.95], look: [CX - 0.1, 0.0, RZ(CX) + 0.05], fov: 42, to: { pos: [CX + 0.9, 1.35, RZ(CX) - 0.85] } }, { t: l94.t0 - 0.2 });
  S.look(ALL, [CX, 0, RZ(CX)], { t: l94.t0 });
  S.face(KIDS, 'worried', { t: l94.t0 + 0.4 });

  // ---------------------------------------------------------------- the door home: Selah leads, they run, and they tumble through
  const tGo = l94.t1 + 0.4;
  S.look('selah', 'grace', { t: tGo - 0.4 }).gest('selah', 'nod', { t: tGo - 0.3, dur: 0.5 });
  S.music('cue:selah', { t: tGo - 0.2, gain: 0.28, fadeIn: 0.6, fadeOut: 1.0, dur: 7 });
  S.look(ALL, null, { t: tGo });
  S.face(KIDS, 'joy', { t: tGo + 0.2 });
  const order = ['selah', 'grace', 'truth', 'blessing', 'eternity'];
  order.forEach((n, i) => {
    const t0 = tGo + i * 0.18;
    S.move(n, DX - 0.6, RZ(DX - 0.6) + (i % 2 ? -0.15 : 0.15), { t: t0, dur: (DX - 0.6 - STOP[n][0]) / 2.4, mode: 'run', yaw: 90 });
    S.key('vis.' + n, 1, { t: 0 }).key('vis.' + n, 0, { t: t0 + (DX - 0.6 - STOP[n][0]) / 2.4 - 0.05 });
  });
  S.cam({ pos: [-1.2, 1.75, RZ(-1.2) + 0.3], look: [DX, 1.1, RZ(DX)], fov: 40, to: { pos: [1.4, 1.7, RZ(1.4) + 0.25] } }, { t: tGo + 0.1 });
  S.sfx('whoosh', { t: tGo + 2.8, gain: 0.6 }).sfx('magic_sparkle_down', { t: tGo + 3.0, gain: 0.4 });
  const tOut = tGo + (DX - 0.6 - STOP.eternity[0]) / 2.4 + 0.72 + 0.1;
  S.gfx('wash', { t: tOut - 0.9, dur: 1.2, in: 0.6, out: 0.01, color: '#fff1c4' });
  S.at(tOut + 0.3);
  S.music('stop', { t: S.cursor, fadeOut: 0.3 });

  // ---------------------------------------------------------------- props and every frame
  // the shadow under the ice: a long, serpentine dark shape (head toward +x), soft-edged as if seen through ice
  set.shadow.material.map = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
    g.filter = 'blur(14px)'; g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(30, 132);
    for (let x = 30; x <= 760; x += 10) { const u = (x - 30) / 730, w = 10 + 62 * Math.sin(Math.PI * Math.pow(u, 0.75)); g.lineTo(x, 128 - w + 14 * Math.sin(u * 7)); }
    g.quadraticCurveTo(900, 70, 990, 120); g.quadraticCurveTo(900, 175, 760, 170);
    for (let x = 760; x >= 30; x -= 10) { const u = (x - 30) / 730, w = 10 + 62 * Math.sin(Math.PI * Math.pow(u, 0.75)); g.lineTo(x, 128 + w + 14 * Math.sin(u * 7)); }
    g.closePath(); g.fill();
    // two folded fins along the back
    for (const [x0, sd] of [[470, -1], [520, 1]]) { g.beginPath(); g.moveTo(x0, 128); g.lineTo(x0 - 160, 128 + sd * 110); g.lineTo(x0 - 40, 128 + sd * 40); g.closePath(); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  set.shadow.material.color.set('#06101c'); set.shadow.material.needsUpdate = true;
  const smoke = inkSmoke({ n: 12, color: '#22163a', area: [1.3, 0.7], seed: 11, size: 0.42 });
  smoke.position.set(CX, 0.45, RZ(CX)); smoke.rotation.y = Math.PI / 2; set.root.add(smoke);
  S.after((t, Sc) => {
    const st = set.state;
    st.gloom = Sc.val('gloom', t, 0); st.crack = Sc.val('crack', t, 0); st.seal = Sc.val('seal', t, 0);
    st.shadow = Sc.val('shadow', t, 0); st.shadowX = Sc.val('shadowX', t, -16); st.shadowZ = RZ(st.shadowX);
    st.wind = Sc.val('wind', t, 0.45);
    st.crackX = CX; st.crackZ = RZ(CX); st.crackRot = Math.PI / 2 + 0.22;
    set.update(t);
    // the ridge top sits a hair above y = 0: lift the crack and the shadow onto it; the shadow is huge
    // the crack spans the ridge only (the plane is 8 m long), and the shadow is huge and dark
    set.crack.position.y = 0.03; set.crack.scale.set(Math.max(0.001, 0.24 * st.crack), 1.1, 1);
    set.shadow.position.y = 0.024; set.shadow.scale.set(2.4, 1.2, 1); set.shadow.rotation.z = 0.04 * Math.sin(t * 0.8); set.shadow.material.opacity = 0.8 * st.shadow;
    smoke.userData.update(t, Sc.val('smoke', t, 0), 0);
    smoke.position.y = 0.32 - 0.3 * (1 - Sc.val('smoke', t, 0));
    const sh = Sc.val('shake', t, 0);
    if (sh > 0.001) { const cam = stage.camera; cam.position.x += Math.sin(t * 97) * 0.035 * sh; cam.position.y += Math.sin(t * 131) * 0.035 * sh; }
  });
  S.end();
}
