// S01E02 The Scarlet Thread. The gym roof, later: the rain has stopped. The membrane shines with puddles, the HVAC fans
// turn, and far off Mr. Baxter kneels at a unit with his tool bag. Selah sits by the parapet looking up at a huge
// rinsed-blue sky full of white clouds, then turns to us. "All things were made by him" (the clouds drift over);
// "By him all things consist" (the camera rises: every one of those 500-tonne clouds, held up); "Peace, be still" (a
// gust ripples the puddle, then it goes glass-still and mirrors the sky); "He saved others; himself he cannot save"
// (the parchment world: the scarlet thread runs to the empty cross, then on to the empty tomb in morning light).
// Then the invitation, gently. Tone rule: simple piano, warm, unhurried, no pressure. Nobody is shown on the cross.
import * as THREE from 'three';
import { ROOF } from '../sets/roof.js';
import { toolBag } from '../sets/gym.js';
import { buildWorld, O } from './s01e01_thread.js';
import { clamp } from '../kit.js';

export const set = 'roof';
export const episode = 's01e02';
export const cast = ['selah', 'baxter'];

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const verse = (l, n, reA, reB, text, ref, extra = 2.0) => {
    const a = wi(n, reA), b = wi(n, reB, a) + 1;
    S.gfx('verse', { t: l.t0 + word(n, a) - 0.3, dur: word(n, b - 1) - word(n, a) + extra, text, ref, words: vw(n, a, b, 0.3) });
  };
  const W0 = buildWorld(set.root);
  const SEL = [ROOF.selah[0], ROOF.selah[1]], PD = ROOF.puddle;
  const BX = ROOF.baxter, HV = ROOF.hvac;

  // ---------------------------------------------------------------- places
  S.place('selah', SEL[0], SEL[1], 12);
  S.pose('selah', 'sit', { t: 0, blend: 0 });
  S.face('selah', 'calm', { t: 0, blend: 0 });
  S.look('selah', [SEL[0] - 3, 9, SEL[1] + 14], { t: 0 });
  // Mr. Baxter, far off, kneeling at the unit with the panel off
  S.place('baxter', BX[0], BX[1], 200);
  S.pose('baxter', 'kneel', { t: 0, blend: 0 });
  S.face('baxter', 'focused', { t: 0, blend: 0 });
  S.look('baxter', [HV[0] + 0.1, 0.55, HV[1] + 0.5], { t: 0 });
  const bag = toolBag(); set.root.add(bag); S.prop('bag', bag);
  S.put('bag', [BX[0] + 0.55, 0, BX[1] + 0.15], [0, 30, 0], { t: 0 });
  for (let k = 0; k < 9; k++) S.gest('baxter', 'tinker', { t: 1.0 + k * 7.3, dur: 2.4 });
  if (chars.baxter && chars.baxter.meshes.shirt) { const m = chars.baxter.meshes.shirt; m.material = m.material.clone(); m.material.color.set('#F2C230'); }

  // ---------------------------------------------------------------- 0:00 the sky, then down to Selah
  S.music('cue:thread', { t: 0.2, gain: 0.3, fadeIn: 1.5, fadeOut: 3 });
  S.sfx('wind_soft', { t: 0, gain: 0.2, dur: 90 }).sfx('birds_morning', { t: 0.5, gain: 0.12, dur: 14 });
  S.sfx('plink', { t: 2.3, gain: 0.12 }).sfx('plink', { t: 5.1, gain: 0.1 });
  S.key('ripple', 0.35, { t: 0 }).key('mirror', 0, { t: 0 });
  S.cam({ pos: [SEL[0] - 0.6, 0.55, SEL[1] - 2.4], look: [SEL[0] - 2.5, 9.0, SEL[1] + 16], fov: 50,
    to: { pos: [SEL[0] - 0.75, 0.62, SEL[1] - 2.7], look: [SEL[0] + 0.1, 0.65, SEL[1] + 1.6] } }, { t: 0 });
  // wide: the whole wet roof, Selah small by the parapet, Mr. Baxter far off
  S.cam({ pos: [3.6, 2.3, -4.6], look: [-1.6, 0.6, 0.9], fov: 46, to: { pos: [3.2, 2.15, -4.1] } }, { t: 4.4 });
  // over Selah's shoulder at the clouds
  S.cam({ pos: [SEL[0] - 0.32, 0.34, SEL[1] - 0.52], look: [SEL[0] + 1.2, 3.6, SEL[1] + 9], fov: 48, to: { pos: [SEL[0] - 0.3, 0.33, SEL[1] - 0.45] } }, { t: 7.4 });
  // Selah turns to us
  const SCAM = { pos: [SEL[0] + 0.28, 0.2, SEL[1] - 1.1], look: [SEL[0] + 0.02, 0.45, SEL[1]], fov: 30 };
  const tTurn = 9.8;
  S.turn('selah', [SEL[0] + 0.28, SEL[1] - 1.1], { t: tTurn, dur: 1.1 });
  S.look('selah', [SEL[0] + 0.3, 0.32, SEL[1] - 1.2], { t: tTurn + 0.6 });
  S.face('selah', 'happy', { t: tTurn + 0.6 });
  S.cam({ ...SCAM, pos: [SEL[0] + 0.36, 0.24, SEL[1] - 1.4] }, { t: tTurn - 0.3 });
  const l125 = S.at(tTurn + 1.6).line(125, { cam: { ...SCAM, to: { pos: [SEL[0] + 0.3, 0.2, SEL[1] - 1.2] } }, face: 'calm', energy: 0.5, look: false });
  S.gest('selah', 'headTilt', { t: at(l125, 125, /Eternity/) - 0.1, dur: 0.9 });
  S.face('selah', 'happy', { t: at(l125, 125, /Eternity/) });

  // ---------------------------------------------------------------- "All things were made by him."
  const l126 = S.at(l125.t1 + 0.9).line(126, { face: 'awe', energy: 0.5, look: false, beats: false });
  S.look('selah', [SEL[0] + 1.5, 7, SEL[1] - 9], { t: l126.t0 - 0.2 });
  // low, looking up past Selah into the sky
  S.cam({ pos: [SEL[0] + 0.55, 0.16, SEL[1] + 0.75], look: [SEL[0] - 0.6, 1.9, SEL[1] - 3.0], fov: 54, to: { pos: [SEL[0] + 0.5, 0.15, SEL[1] + 0.62], look: [SEL[0] - 0.7, 2.5, SEL[1] - 3.2] } }, { t: l126.t0 - 0.3 });
  // up into the clouds as God spreads out the sky
  S.cam({ pos: [SEL[0], 0.6, SEL[1] - 0.5], look: [SEL[0] - 14, 30, SEL[1] + 40], fov: 52, to: { look: [SEL[0] + 10, 34, SEL[1] + 40] } }, { t: at(l126, 126, /spread/) - 0.2 });
  verse(l126, 126, /^All/, /^him/, 'All things were made by him.', 'John 1:3 (KJV)', 2.2);
  S.cam({ ...SCAM, pos: [SEL[0] + 0.25, 0.2, SEL[1] - 1.0] }, { t: at(l126, 126, /That's/) - 0.25 });
  S.look('selah', [SEL[0] + 0.25, 0.3, SEL[1] - 1.0], { t: at(l126, 126, /That's/) - 0.2 });
  S.face('selah', 'happy', { t: at(l126, 126, /Jesus/) });

  // ---------------------------------------------------------------- "By him all things consist." The camera rises.
  const l127 = S.at(l126.t1 + 0.7).line(127, { face: 'calm', energy: 0.5, look: false, beats: false });
  S.look('selah', [SEL[0] - 1, 8, SEL[1] - 10], { t: l127.t0 + 0.3 });
  S.cam({ pos: [SEL[0] + 1.8, 1.2, SEL[1] - 2.6], look: [SEL[0], 0.5, SEL[1]], fov: 44,
    to: { pos: [SEL[0] + 4.5, 7.0, SEL[1] - 7.5], look: [SEL[0] - 4, 14, SEL[1] + 60] } }, { t: l127.t0 - 0.4 });
  verse(l127, 127, /^By/, /consist/, 'By him all things consist.', 'Colossians 1:17 (KJV)', 2.4);

  // ---------------------------------------------------------------- "Peace, be still." The gust, the puddle, the mirror.
  const l128 = S.at(l127.t1 + 1.1).line(128, { face: 'calm', energy: 0.55, look: false, beats: false });
  const PS = [PD[0] + 0.05, PD[1] + 0.68];   // Selah at the far edge of the puddle, looking in
  const tWalk = l128.t0 - 0.9;
  S.pose('selah', 'stand', { t: tWalk - 0.4, blend: 0.4 });
  S.move('selah', PS[0], PS[1], { t: tWalk, dur: 1.4, yaw: 180 });
  S.look('selah', [PD[0], 0, PD[1]], { t: tWalk + 1.2 });
  S.pose('selah', { neck: [22, 0, 0], head: [16, 0, 0] }, { t: tWalk + 1.3, blend: 0.5 });
  S.cam({ pos: [PD[0] - 1.6, 0.7, PD[1] - 1.4], look: [PS[0], 0.3, PS[1]], fov: 40 }, { t: tWalk - 0.2 });
  // the storm: wind, the puddle whipped up
  const tStorm = at(l128, 128, /storm/);
  S.key('mirror', 1, { t: tWalk + 1.5 });
  S.key('ripple', 0.6, { t: tWalk + 1.5 }).key('ripple', 1.8, { t: tStorm - 0.8, dur: 1.0, ease: 'inOut' });
  S.sfx('wind_low', { t: tStorm - 1.0, gain: 0.45, dur: at(l128, 128, /Peace/) - tStorm + 1.6, fadeOut: 0.8 });
  S.sfx('whoosh', { t: tStorm - 0.4, gain: 0.22, rate: 0.6 });
  // the mirror, from the near edge: sky, clouds and Selah's face looking in
  const PCAM = { pos: [PD[0] - 0.12, 0.95, PD[1] - 0.95], look: [PD[0] + 0.02, 0.0, PD[1] + 0.12], fov: 42 };
  S.cam({ ...PCAM, to: { pos: [PD[0] - 0.1, 0.85, PD[1] - 0.82] } }, { t: at(l128, 128, /fishing/) - 0.2 });
  const tPeace = at(l128, 128, /Peace/);
  S.key('ripple', 0, { t: tPeace + 0.35, dur: 1.4, ease: 'out' });
  S.sfx('magic_shimmer', { t: tPeace + 0.6, gain: 0.12 });
  verse(l128, 128, /Peace/, /still/, 'Peace, be still.', 'Mark 4:39 (KJV)', 3.2);
  S.cam({ ...PCAM, pos: [PD[0] - 0.08, 0.78, PD[1] - 0.72], to: { pos: [PD[0] - 0.06, 0.72, PD[1] - 0.62] } }, { t: tPeace + 1.6 });

  // ---------------------------------------------------------------- the cross: the parchment world, the scarlet thread
  const tDio = l128.t1 + 0.9;
  S.gfx('wash', { t: tDio - 0.7, dur: 1.4, in: 0.7, out: 0.7, color: '#fff1c8' });
  S.sfx('whoosh', { t: tDio - 0.6, gain: 0.25, rate: 0.8 });
  S.key('dio', 0, { t: 0 }).key('dio', 1, { t: tDio });
  S.key('mirror', 0, { t: tDio });
  const l129 = S.at(tDio + 0.5).line(129, { face: 'calm', energy: 0.45, look: false, beats: false });
  const tCross = at(l129, 129, /cross/), tLaugh = at(l129, 129, /laughed/), tBut = at(l129, 129, /^But/), tChose = at(l129, 129, /chose/);
  S.key('trace', W0.wps[5].u + 0.02, { t: 0 }).key('trace', W0.crossU, { t: tDio, dur: tCross - tDio + 0.6, ease: 'inOut' });
  S.key('dawn', 0.25, { t: 0 });
  S.key('dark', 0, { t: 0 }).key('dark', 0.45, { t: tLaugh - 0.3, dur: 1.2 }).key('dark', 0, { t: tBut - 0.2, dur: 1.6 });
  S.key('dioCam', 0, { t: 0 }).key('dioCam', 1, { t: tCross - 0.2, dur: 1.6 });
  verse(l129, 129, /^He$/, /save$/, 'He saved others; himself he cannot save.', 'Mark 15:31 (KJV)', 2.6);
  S.key('trace', 1, { t: tChose - 0.2, dur: l129.t1 - tChose + 0.9, ease: 'inOut' });
  S.key('dawn', 1, { t: tBut + 0.2, dur: 4.0, ease: 'out' });
  S.key('dioCam', 2, { t: tChose - 0.1, dur: 2.2 });
  S.sfx('heavenly_choir_chord', { t: at(l129, 129, /instead/), gain: 0.14 });
  const tBack = l129.t1 + 1.6;
  S.gfx('wash', { t: tBack - 0.7, dur: 1.4, in: 0.7, out: 0.7, color: '#fff1c8' });
  S.key('dio', 0, { t: tBack });

  // ---------------------------------------------------------------- back on the roof: the invitation
  // Selah has sat down again by the (now perfectly still) puddle, facing us
  const SB = [PS[0] - 0.05, PS[1] + 0.05];
  S.place('selah', SB[0], SB[1], 196, { t: tBack - 0.3 });
  S.pose('selah', 'sit', { t: tBack - 0.3, blend: 0 });
  S.look('selah', [SB[0] + 0.1, 0.33, SB[1] - 1.2], { t: tBack - 0.3 });
  S.face('selah', 'calm', { t: tBack - 0.3 });
  S.key('mirror', 1, { t: tBack });
  const BCAM = { pos: [SB[0] + 0.1, 0.2, SB[1] - 1.25], look: [SB[0], 0.43, SB[1]], fov: 30 };
  S.cam({ ...BCAM, pos: [SB[0] + 0.14, 0.26, SB[1] - 1.7], to: { pos: [SB[0] + 0.12, 0.21, SB[1] - 1.35] } }, { t: tBack - 0.05 });
  const l130 = S.at(tBack + 0.9).line(130, { cam: { ...BCAM, to: { pos: [SB[0] + 0.1, 0.2, SB[1] - 1.15] } }, face: 'happy', energy: 0.45, look: false });
  S.gest('selah', 'nod', { t: at(l130, 130, /words/) + 0.2, dur: 0.6 });
  S.face('selah', 'joy', { t: at(l130, 130, /loves/) });
  // Selah looks up at the sky once more; the camera rises over the roof, Mr. Baxter far off, the clouds sailing
  const tE = l130.t1 + 0.8;
  S.look('selah', [SB[0] + 2, 9, SB[1] + 12], { t: tE });
  S.cam({ pos: [SB[0] - 1.3, 0.9, SB[1] - 2.4], look: [SB[0], 0.5, SB[1]], fov: 44, to: { pos: [SB[0] - 3.5, 5.5, SB[1] - 8.5], look: [SB[0] + 2, 6, SB[1] + 40] } }, { t: tE - 0.1 });
  S.sfx('sheep_baa', { t: tE + 0.8, gain: 0.12 });
  S.gfx('wash', { t: tE + 4.6, dur: 1.6, in: 1.2, out: 0.01, color: '#ffffff', amt: 1 });
  S.at(tE + 5.8);
  S.end();

  // ---------------------------------------------------------------- per frame
  S.every((t, Sc) => {
    set.state.ripple = Sc.val('ripple', t, 0.4);
    set.state.mirror = Sc.val('mirror', t, 0);
    W0.update(t, Sc.val('trace', t, 0), Sc.val('dawn', t, 0), Sc.val('dark', t, 0));
  });
  const scene = stage.scene, roofFog = scene.fog;
  S.after((t, Sc) => {
    const Lt = set.lights, dio = Sc.val('dio', t, 0) > 0.5;
    set.town.visible = !dio; set.clouds.visible = !dio;
    if (!dio) {
      scene.fog = roofFog;
      Lt.hemi.color.set('#d6e7ff'); Lt.hemi.groundColor.set('#7c8088'); Lt.hemi.intensity = 0.95;
      Lt.sun.intensity = 2.5; Lt.fill.intensity = 0.55; Lt.rim.intensity = 0.6; W0.sunL.intensity = 0;
      return;
    }
    // inside the parchment world
    scene.fog = null;
    const dawn = Sc.val('dawn', t, 0), dark = Sc.val('dark', t, 0);
    Lt.hemi.color.set('#ffe6c4'); Lt.hemi.groundColor.set('#7a5a34'); Lt.hemi.intensity = (0.7 + 0.4 * dawn) * (1 - 0.5 * dark);
    Lt.sun.intensity = 0; Lt.fill.intensity = 0; Lt.rim.intensity = 0;
    W0.sunL.intensity = (0.5 + 1.4 * dawn) * (1 - 0.5 * dark);
    const cam = Sc.stage.camera;
    const tr = Sc.val('trace', t, 0), mode = Sc.val('dioCam', t, 0);
    const p = W0.curve.getPointAt(clamp(tr, 0.001, 1)).clone().add(O);
    const follow = { pos: p.clone().add(new THREE.Vector3(-2.6, 1.25, 1.7)), look: p.clone().add(new THREE.Vector3(1.6, 0.1, -0.4)) };
    const C = W0.cross.position.clone().add(O);
    const k0 = clamp((t - tLaugh) / 8, 0, 1);   // a slow push toward the empty cross
    const crossV = { pos: C.clone().add(new THREE.Vector3(-4.2 + 1.0 * k0, 0.2, 2.6 - 0.6 * k0)), look: C.clone().add(new THREE.Vector3(0, 1.0, 0)) };
    const T = W0.TOMB.clone().add(O);
    const tombV = { pos: T.clone().add(new THREE.Vector3(-6.2, 1.6 + 0.8 * dawn, 2.4)), look: T.clone().add(new THREE.Vector3(1.5, 0.9 + 0.6 * dawn, -0.6)) };
    const k1 = clamp(mode, 0, 1), k2 = clamp(mode - 1, 0, 1);
    cam.position.copy(follow.pos).lerp(crossV.pos, k1).lerp(tombV.pos, k2);
    cam.lookAt(follow.look.clone().lerp(crossV.look, k1).lerp(tombV.look, k2));
    cam.fov = 48; cam.updateProjectionMatrix();
  });
}
