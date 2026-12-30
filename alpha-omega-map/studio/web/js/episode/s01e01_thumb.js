// S01E01 thumbnail plate (concept A, "NO SUN?!"): Act Two exactly as it plays, with only the camera moved.
// Grace's face fills the right third with the sourceless gold world behind her (the bottom-left stays clear
// for the brand corner, as the brand kit asks).
// Render stills at 68.6-71.8 s (the twirl and "It's NOT DARK!") and pick the best expression.
import * as THREE from 'three';
import * as A2 from './s01e01_act2.js';

export const set = A2.set;
export const cast = A2.cast;

export async function build(S, ctx) {
  await A2.build(S, ctx);
  const h = new THREE.Vector3(), f = new THREE.Vector3(), r = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  S.after((t, Sc) => {
    const g = Sc.chars.grace, cam = Sc.stage.camera;
    g.bones.head.getWorldPosition(h);
    const yaw = g.root.rotation.y;
    f.set(Math.sin(yaw), 0, Math.cos(yaw));
    r.crossVectors(f, up).normalize();                      // her left, seen from the front = frame right
    if (t < 71.2) {
      // eye level, so the gold horizon runs behind her shoulders; she sits in the right third
      cam.position.copy(h).addScaledVector(f, 0.95).addScaledVector(r, -0.12);
      cam.position.y = h.y - 0.02;
      cam.fov = 38; cam.updateProjectionMatrix();
      cam.lookAt(h.x + r.x * 0.32, h.y - 0.06, h.z + r.z * 0.32);
    } else {
      // she looks up for the sun: from above and in front, down onto the upturned face and the gold sea
      cam.position.copy(h).addScaledVector(f, 0.75).addScaledVector(r, -0.1);
      cam.position.y = h.y + 0.55;
      cam.fov = 40; cam.updateProjectionMatrix();
      cam.lookAt(h.x + r.x * 0.3, h.y - 0.12, h.z + r.z * 0.3);
    }
  });
}
