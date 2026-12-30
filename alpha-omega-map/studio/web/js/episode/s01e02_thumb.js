// S01E02 thumbnail plates ("100 ELEPHANTS?!"): the Lab exactly as it plays, keyed on flat green with one character
// at a time, the camera moved to their face. Composited in audio/thumbnail_clouds.py.
//   t < 61.6       Grace, surprised, as Eternity says a cloud weighs "about a hundred elephants" (60.35 s)
//   61.6 - 65      Eb the elephant, deeply offended (line 68)
import * as THREE from 'three';
import * as LAB from './s01e02_lab.js';

export const set = LAB.set;
export const cast = LAB.cast;
export const episode = LAB.episode;

export async function build(S, ctx) {
  await LAB.build(S, ctx);
  const h = new THREE.Vector3(), f = new THREE.Vector3(), r = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const scene = ctx.stage.scene, GREEN = new THREE.Color('#00ff00');
  const hidden = [];
  ctx.set.root.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite || o.isLine) hidden.push(o); });
  S.after((t, Sc) => {
    const who = t < 61.6 ? 'grace' : 'eb', cam = Sc.stage.camera;
    for (const o of hidden) o.visible = false;
    scene.background = GREEN; scene.fog = null;
    for (const [n, c] of Object.entries(Sc.chars)) c.root.visible = n === who;
    const c = Sc.chars[who];
    c.bones.head.getWorldPosition(h);
    const yaw = c.root.rotation.y + (+(globalThis.THUMB_YAW || 0)) * Math.PI / 180;
    f.set(Math.sin(yaw), 0, Math.cos(yaw));
    if (who === 'grace') { const off = 70 * Math.PI / 180; f.set(Math.sin(yaw + off), 0, Math.cos(yaw + off)); }
    r.crossVectors(f, up).normalize();
    const d = who === 'eb' ? 2.6 : 1.0, lift = who === 'eb' ? 0.25 : 0.16;
    cam.position.copy(h).addScaledVector(f, d).addScaledVector(r, who === 'eb' ? 0.5 : -0.15); cam.position.y = h.y + lift;
    cam.fov = 36; cam.updateProjectionMatrix();
    cam.lookAt(h.x, h.y + (who === 'eb' ? -0.2 : 0.1), h.z);
  });
}
