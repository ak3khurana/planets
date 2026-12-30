// S01E02 the passage (12 s, no dialogue): the same ride along the scarlet thread as Episode 1, but this time the
// Map's ink letters curl into little ocean waves, the tunnel turns sea-blue and the light at the end is wet and bright.
// We're going to the waters.
import * as THREE from 'three';
import { glider as makeGlider } from '../sets/mapworld.js';
import { carry, frameFrom } from './ride.js';
import { smooth } from '../kit.js';

export const set = 'passage';
export const episode = 's01e02';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah'];

export async function build(S, { stage, set, chars }) {
  const gl = makeGlider(); set.root.add(gl); set.root.add(gl.userData.sparks);
  const riders = { grace: [0.45, 0.0, 0], truth: [0.55, -0.38, -10], selah: [-0.5, 0.05, 0], blessing: [-0.05, -0.36, -8], eternity: [-0.05, 0.36, 8] };
  for (const n of cast) S.place(n, 0, 0, 0);
  const apply = carry(chars, gl, riders);

  S.pose('grace', 'armsUp', { t: 0, blend: 0 }).pose('eternity', 'cheer', { t: 0, blend: 0 }).pose('blessing', 'handsFace', { t: 0, blend: 0 });
  S.pose('truth', 'alert', { t: 0, blend: 0 }).pose('selah', 'stand', { t: 0, blend: 0 });
  S.face('grace', 'joy', { t: 0, blend: 0 }).face('eternity', 'joy', { t: 0, blend: 0 }).face('blessing', 'surprised', { t: 0, blend: 0 }).face('selah', 'happy', { t: 0, blend: 0 });
  S.look(cast, null, { t: 0 });
  S.pose('eternity', 'armsUp', { t: 3.2, blend: 0.3 }).pose('blessing', 'cheer', { t: 7.2, blend: 0.4 }).face('blessing', 'joy', { t: 7.2 });
  for (let k = 0; k < 6; k++) { S.gest('truth', 'wag', { t: k * 2, dur: 2 }); S.gest('grace', 'bounce', { t: 0.6 + k * 1.9, dur: 0.7, amt: 0.7 }); }
  S.gest('eternity', 'hop', { t: 2.2, dur: 0.7 }).gest('eternity', 'hop', { t: 5.6, dur: 0.7 });

  // in from Act One's gold wash
  S.gfx('wash', { t: 0, dur: 0.9, in: 0.01, out: 0.8, color: '#fff1c4' });
  S.music('cue:openmap', { t: 0, gain: 0.45, fadeIn: 0.4, offset: 1.0 });
  // the ink turns to water
  S.key('waves', 0, { t: 2.4 }).key('waves', 1, { t: 2.4, dur: 4.2, ease: 'inOut' });
  S.sfx('ocean_calm', { t: 3.0, gain: 0.35, dur: 9 }).sfx('harp_gliss_down', { t: 2.6, gain: 0.3 }).sfx('magic_sparkle_down', { t: 4.2, gain: 0.3 });
  S.face('blessing', 'awe', { t: 4.6 });
  S.look('blessing', [1.5, 2.2, 1.5], { t: 4.4 }).look('blessing', null, { t: 7.0 });
  S.sfx('whoosh', { t: 0.1, gain: 0.6, rate: 0.8 }).sfx('whoosh', { t: 4.0, gain: 0.45 }).sfx('page_flip', { t: 1.5, gain: 0.4 }).sfx('page_flip', { t: 2.3, gain: 0.35 });
  S.sfx('harp_gliss_up', { t: 9.6, gain: 0.5 }).sfx('magic_shimmer', { t: 10.3, gain: 0.5 });
  S.gfx('wash', { t: 10.9, dur: 1.15, in: 0.85, out: 0.01, color: '#fff1c4' });

  S.cam({ pos: [3, 1, 0], look: [0, 1, 0], fov: 40 }, { t: 0 });
  const cam = stage.camera, look = new THREE.Vector3(), head = new THREE.Vector3();
  const T = new THREE.Vector3(1, 0, 0);
  const sp = gl.userData;
  S.after((t, Sc) => {
    // the page bobs and banks as it rockets along
    const roll = Math.sin(t * 1.7) * 0.14 + Math.sin(t * 4.1) * 0.03;
    gl.position.set(0, 0.04 + Math.sin(t * 2.3) * 0.08, Math.sin(t * 0.9) * 0.15);
    gl.quaternion.copy(frameFrom(T.set(1, Math.sin(t * 2.3 + 1) * 0.05, 0), roll));
    apply();
    for (let i = 0; i < sp.N; i++) {
      const k = ((t * 1.8 + i / sp.N) % 1);
      sp.pos[i * 3] = -0.9 - k * 7; sp.pos[i * 3 + 1] = gl.position.y + Math.sin(i * 5.1) * 0.3 * k; sp.pos[i * 3 + 2] = Math.cos(i * 3.7) * 0.5 * k;
    }
    sp.sparks.geometry.attributes.position.needsUpdate = true;
    set.state.waves = Sc.val('waves', t, 0);
    set.update(t);
    head.copy(gl.position).add(new THREE.Vector3(0, 0.85, 0));
    let fov = 46;
    if (t < 3.0) { cam.position.set(2.6 - t * 0.12, 1.05, 0.35); look.copy(head); fov = 50; }                       // front: their faces
    else if (t < 5.6) { const u = t - 3.0; cam.position.set(0.3 + u * 0.1, 1.0, 2.7 - u * 0.15); look.set(0.3, 0.8, 0); fov = 54; }   // side: pages streaming past
    else if (t < 7.4) { cam.position.set(1.15, 0.95, -0.35); look.set(0.1, 0.92, 0.05); fov = 40; }          // close on Grace
    else if (t < 9.6) { const u = t - 7.4; cam.position.set(-3.2 + u * 0.2, 1.7, 0.4); look.set(4, 0.7, 0); fov = 56; }  // behind: toward the light
    else { const u = t - 9.6; cam.position.set(-2.4 + u * 1.6, 1.75 + u * 0.8, 0.3); look.set(8, 0.6, 0); fov = 56 + u * 8; }  // up and over their heads
    cam.fov = fov; cam.updateProjectionMatrix(); cam.up.set(0, 1, 0); cam.lookAt(look);
    stage.grade.uniforms.flash.value = smooth(10.4, 12.0, t) * 0.6;
  });
  S.at(12.0);
  S.end();
}
