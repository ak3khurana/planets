// Shared by the title sequence and the passage: the kids ride a golden page. The page moves through the world;
// every frame the riders are carried with it (their poses and faces still come from the timeline).
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);

// riders: { name: [forward, side, yawDeg] } in the page's frame (forward = direction of travel, side = to the right)
export function carry(chars, glider, riders) {
  const q = new THREE.Quaternion(), qy = new THREE.Quaternion(), v = new THREE.Vector3();
  return () => {
    glider.updateMatrixWorld(true);
    glider.getWorldQuaternion(q);
    for (const [n, [f, s, yaw]] of Object.entries(riders)) {
      const c = chars[n];
      if (!c) continue;
      v.set(f, 0.045 + c.root.position.y, s).applyQuaternion(q).add(glider.position);
      // keep any extra height the timeline gave (hops), but not its floor position
      c.root.position.copy(v);
      qy.setFromAxisAngle(UP, (90 + yaw) * Math.PI / 180);
      c.root.quaternion.copy(q).multiply(qy);
    }
  };
}

// orient the page along a direction with a bank angle; returns the quaternion
export function frameFrom(T, roll = 0) {
  const x = T.clone().normalize();
  const z = new THREE.Vector3().crossVectors(x, UP).normalize();
  const y = new THREE.Vector3().crossVectors(z, x).normalize();
  const m = new THREE.Matrix4().makeBasis(x, y, z);
  const q = new THREE.Quaternion().setFromRotationMatrix(m);
  return q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), roll));
}

// monotone cubic interpolation through (t, v) keys
export function monotone(keys) {
  const n = keys.length, xs = keys.map(k => k[0]), ys = keys.map(k => k[1]);
  const d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
    if (h > 9) { const tt = 3 / Math.sqrt(h); m[i] = tt * a * d[i]; m[i + 1] = tt * b * d[i]; }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
