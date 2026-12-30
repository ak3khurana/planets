// S01E02 thumbnail plate B ("RAINING INSIDE?!"): the cold open's first shot exactly as it plays (the drop falling
// in extreme slow motion, with the gym upside-down inside it, and Eternity watching it come), with the camera moved
// a little to one side so the drop hangs beside his face instead of in front of it, and both are sharp.
// Graded and lettered by audio/thumbnail_rain.py.
import * as THREE from 'three';
import * as CO from './s01e02_coldopen.js';

export const set = CO.set;
export const cast = CO.cast;
export const episode = CO.episode;

// camera: distance back from the drop, sideways shift, lift; and where it aims between the drop (0) and his eyes (1)
const BACK = 0.095, SIDE = 0.045, LIFT = 0.0, AIM = 0.66, FOV = 47;

export async function build(S, ctx) {
  await CO.build(S, ctx);
  const head = new THREE.Vector3(), dropP = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let drop = null;
  ctx.set.root.traverse(o => { if (o.isMesh && o.material && o.material.uniforms && o.material.uniforms.env) drop = o; });
  S.after((t, Sc) => {
    const cam = Sc.stage.camera, e = Sc.chars.eternity;
    if (Sc.stage.bokeh) Sc.stage.bokeh.enabled = false;
    if (!drop || !drop.visible) return;
    e.bones.head.getWorldPosition(head); head.y += 0.035;            // about eye height
    drop.getWorldPosition(dropP);
    const dir = dropP.clone().sub(head).setY(0).normalize();          // from his eyes out through the drop
    const right = new THREE.Vector3().crossVectors(dir.clone().negate(), up).normalize();
    cam.position.copy(dropP).addScaledVector(dir, BACK).addScaledVector(right, SIDE).addScaledVector(up, LIFT);
    cam.fov = FOV; cam.updateProjectionMatrix();
    cam.lookAt(dropP.clone().lerp(head, AIM).addScaledVector(up, 0.05));
  });
}
