// S01E01 thumbnail plates, concept B ("DRAGON IN THE WINDOW?!"): Act One exactly as it plays, with only the camera
// moved. Two true frames are composited in audio/thumbnail_dragon.py:
//   t < 122.3  the window during the blackout, Drakon's eye glowing through the rain;
//   t >= 123   Grace's frightened face as she cries "THERE'S A DRAGON IN THE WINDOW!", the room hidden behind
//              her on flat green so she can be keyed out (her lighting is the scene's own).
import * as THREE from 'three';
import * as A1 from './s01e01_act1.js';

export const set = A1.set;
export const cast = A1.cast;

export async function build(S, ctx) {
  await A1.build(S, ctx);
  const h = new THREE.Vector3(), f = new THREE.Vector3(), r = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const scene = ctx.stage.scene, bg0 = scene.background, fog0 = scene.fog, GREEN = new THREE.Color('#00ff00');
  const hidden = [];
  ctx.set.root.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite || o.isLine) hidden.push([o, o.visible]); });
  S.after((t, Sc) => {
    const cam = Sc.stage.camera, key = t >= 123;
    for (const [o, v] of hidden) o.visible = key ? false : o.visible;
    scene.background = key ? GREEN : bg0; scene.fog = key ? null : fog0;
    if (!key) {
      if (t > 121.2 && t < 121.4) { cam.position.set(-0.3, 1.36, -0.85); cam.fov = 40; cam.updateProjectionMatrix(); cam.lookAt(-0.42, 1.5, -3.05); }   // the eye in the left third
      else { cam.position.set(-0.55, 1.4, -1.55); cam.fov = 44; cam.updateProjectionMatrix(); cam.lookAt(-1.05, 1.62, -3.05); }
      return;
    }
    const g = Sc.chars.grace;
    for (const [n, c] of Object.entries(Sc.chars)) if (n !== 'grace') c.root.visible = false;
    g.bones.head.getWorldPosition(h);
    Sc.chars.eternity.bones.head.getWorldPosition(f);
    f.sub(h).setY(0).normalize(); r.crossVectors(f, up).normalize();      // toward Eternity, the way her face points
    cam.position.copy(h).addScaledVector(f, 1.0).addScaledVector(r, 0.12); cam.position.y = h.y + 0.16;
    cam.fov = 36; cam.updateProjectionMatrix();
    cam.lookAt(h.x, h.y + 0.1, h.z);
  });
}
