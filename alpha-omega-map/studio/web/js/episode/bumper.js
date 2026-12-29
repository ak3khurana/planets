// Segment cards: the Waymarker sign swings in, hung in the segment's own world, with the world softly out of focus
// behind it. The kids (or the narrator) call out the name, the gold letters catch the light, and the little iron lamb
// on top gives a happy hop.
import * as THREE from 'three';
import { waymarker, WM } from '../waymarker.js';

export async function bumper(S, { stage, set }, o) {
  const callouts = await (await fetch('assets/episode/s01e01/callouts.json')).json();
  const co = o.callout ? callouts[o.callout] : null;
  const tCall = o.tCall ?? 0.85;
  const dur = Math.max(o.dur ?? 3.8, co ? tCall + co.dur + 0.6 : 0);
  const sign = waymarker({ title: o.title, sub: o.sub, envMap: stage.envTex, seed: o.seed ?? 3 });
  const [x, z] = o.at; sign.position.set(x, 0, z); sign.rotation.y = (o.yaw ?? 0) * Math.PI / 180;
  set.root.add(sign);
  if (o.hide) for (const h of o.hide) if (h) h.visible = false;
  // sound: the sting, the chains and the swing, the glint, the lamb
  S.music('cue:sign', { t: 0, gain: o.musicGain ?? 0.42, fadeIn: 0.01, fadeOut: 0.6, dur: dur + 0.2 });
  S.sfx('chains', { t: 0.05, gain: 0.32 }).sfx('whoosh', { t: 0.25, gain: 0.3, rate: 0.85 }).sfx('creak', { t: 1.0, gain: 0.22, rate: 1.3 });
  S.sfx('chains', { t: 1.05, gain: 0.16, rate: 1.1 }).sfx('chime', { t: 1.95, gain: 0.22 }).sfx('sheep_baa', { t: 2.2, gain: 0.14, rate: 1.45 });
  if (co) S.audio.push({ type: 'voice', who: co.who, file: co.voice, t: tCall, gain: 1, n: 0, rate: 1 });
  // camera: low, looking up at the sign against the sky, easing in
  const C = o.cam;
  S.cam({ pos: C.pos, look: C.look, fov: C.fov ?? 40, to: { pos: C.to } }, { t: 0 });
  const bokeh = stage.dof(3, o.aperture ?? 0.0035, o.maxblur ?? 0.009);
  const P = new THREE.Vector3();
  S.every((t) => {
    const theta = 1.05 * Math.exp(-t / 1.0) * Math.cos(3.4 * t);
    const yaw = 0.3 * Math.exp(-t / 1.2) * Math.sin(2.2 * t + 0.4);
    const rider = -0.5 * Math.exp(-t / 0.9) * Math.sin(4.2 * t);
    const glow = o.glow ? o.glow * Math.min(1, Math.max(0, (t - 1.6) / 0.5)) : 0;
    sign.userData.update(t, { theta, yaw, rider, hop: (t - 2.15) / 0.35, glint: (t - 1.9) / 0.7, glow });
  });
  S.after((t, Sc) => {
    sign.localToWorld(P.set(0, WM.H - WM.chain - WM.bh / 2, 0));
    bokeh.uniforms.focus.value = Sc.stage.camera.position.distanceTo(P);
  });
  S.at(dur);
  S.end();
}
