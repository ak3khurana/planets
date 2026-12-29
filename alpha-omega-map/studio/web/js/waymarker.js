// The Waymarker: the series' hanging segment sign. A wrought-iron post and arm crowned with an iron cut-out of Selah
// the lamb, two chains (one wound with the scarlet thread), and a carved wooden board shaped like the Map itself,
// rolled at both ends on brass-knobbed rollers, with gilded carved letters. A small rider board hangs below it.
// It swings on its chains like a real inn sign. Reused for every segment card of every episode: pass the words.
import * as THREE from 'three';
import { canvasTex, glowSprite, rbox, rng } from './kit.js';

export const WM = { H: 2.75, chain: 0.42, bw: 1.6, bh: 0.8, rw: 1.08, rh: 0.22, postX: 1.38 };

function fitLines(g, text, maxW, size, font) {
  g.font = `${size}px ${font}`;
  if (g.measureText(text).width <= maxW || !text.includes(' ')) return [[text], Math.min(size, size * maxW / g.measureText(text).width)];
  const w = text.split(' ');
  let best = null;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
    const m = Math.max(g.measureText(a).width, g.measureText(b).width);
    if (!best || m < best[1]) best = [[a, b], m];
  }
  return [best[0], Math.min(size, size * maxW / best[1])];
}

function woodTexture(g, W, H, seed, base = [116, 66, 36], planks = 3) {
  const r = rng(seed);
  for (let p = 0; p < planks; p++) {
    const y0 = p * H / planks, ph = H / planks, k = 0.88 + r() * 0.2;
    g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`; g.fillRect(0, y0, W, ph);
    for (let i = 0; i < 70; i++) {
      const y = y0 + r() * ph, a = 0.05 + r() * 0.16, amp = 3 + r() * 10, f = 0.002 + r() * 0.004, ph0 = r() * 6;
      g.strokeStyle = r() < 0.75 ? `rgba(60,30,12,${a})` : `rgba(255,220,170,${a * 0.6})`; g.lineWidth = 1 + r() * 3;
      g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, y + Math.sin(x * f + ph0) * amp); g.stroke();
    }
    if (r() < 0.8) {   // a knot
      const kx = W * (0.15 + r() * 0.7), ky = y0 + ph * (0.3 + r() * 0.4);
      for (let i = 6; i > 0; i--) { g.strokeStyle = `rgba(70,35,15,${0.08 + i * 0.03})`; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, 8 + i * 7, 4 + i * 3, 0, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(60,28,10,0.6)'; g.beginPath(); g.ellipse(kx, ky, 9, 5, 0, 0, 7); g.fill();
    }
    if (p > 0) { g.fillStyle = 'rgba(40,18,6,0.85)'; g.fillRect(0, y0 - 4, W, 8); g.fillStyle = 'rgba(255,210,160,0.18)'; g.fillRect(0, y0 + 4, W, 3); }
  }
  // darker toward the edges, as old boards are
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,12,4,0.45)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// the board face: wood with carved, gilded letters; plus the matching bump and roughness/metalness masks
function boardMaps(title, { W = 2048, H = 1024, font = 'Luckiest', seed = 3, size = 300, pad = 170 } = {}) {
  const probe = document.createElement('canvas').getContext('2d');
  const [lines, fs] = fitLines(probe, title, W - pad * 2, size, font);
  const lh = fs * 1.02, y0 = H / 2 - (lines.length - 1) * lh / 2 + fs * 0.06;
  const text = (g, fn) => { g.font = `${fs}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => fn(l, W / 2, y0 + i * lh)); };
  const map = canvasTex(W, H, (g) => {
    woodTexture(g, W, H, seed);
    // the carving: a dark recess, the gold, a bevel line and a highlight along the top edge of each letter
    text(g, (l, x, y) => { g.fillStyle = 'rgba(40,16,4,0.85)'; g.filter = 'blur(5px)'; g.fillText(l, x + 7, y + 10); g.filter = 'none'; });
    const gr = g.createLinearGradient(0, y0 - fs / 2, 0, y0 + (lines.length - 1) * lh + fs / 2);
    gr.addColorStop(0, '#fff6c2'); gr.addColorStop(0.45, '#ffd34e'); gr.addColorStop(1, '#c98a1e');
    text(g, (l, x, y) => { g.lineWidth = 16; g.lineJoin = 'round'; g.strokeStyle = 'rgba(34,14,4,0.95)'; g.strokeText(l, x, y); });
    text(g, (l, x, y) => { g.fillStyle = gr; g.fillText(l, x, y); g.lineWidth = 4; g.strokeStyle = 'rgba(120,70,12,0.9)'; g.strokeText(l, x, y); });
    text(g, (l, x, y) => { g.save(); g.beginPath(); g.rect(0, y - fs * 0.5, W, fs * 0.22); g.clip(); g.fillStyle = 'rgba(255,255,235,0.55)'; g.fillText(l, x, y); g.restore(); });
  }, { repeat: [1, 1] });
  const bump = canvasTex(W, H, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
    const r = rng(seed + 7);
    for (let i = 0; i < 160; i++) { const y = r() * H; g.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.1})`; g.lineWidth = 1 + r() * 3; g.beginPath(); for (let x = 0; x <= W; x += 24) g.lineTo(x, y + Math.sin(x * 0.003 + i) * 6); g.stroke(); }
    for (let p = 1; p < 3; p++) { g.fillStyle = '#202020'; g.fillRect(0, p * H / 3 - 5, W, 10); }
    text(g, (l, x, y) => { g.fillStyle = '#383838'; g.fillText(l, x, y); g.lineWidth = 8; g.strokeStyle = '#5a5a5a'; g.strokeText(l, x, y); });
  }, { repeat: [1, 1], srgb: false });
  const mr = canvasTex(W, H, (g) => {
    g.fillStyle = 'rgb(0,210,0)'; g.fillRect(0, 0, W, H);   // G: roughness (wood rough), B: metalness (wood none)
    text(g, (l, x, y) => { g.fillStyle = 'rgb(0,70,255)'; g.fillText(l, x, y); });
  }, { repeat: [1, 1], srgb: false });
  const glow = canvasTex(W, H, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); text(g, (l, x, y) => { g.fillStyle = '#fff'; g.fillText(l, x, y); }); });
  return { map, bump, mr, glow };
}

function riderMap(sub, seed) {
  const W = 1024, H = 208;
  return canvasTex(W, H, (g) => {
    woodTexture(g, W, H, seed, [118, 70, 40], 1);
    const [ls, fs0] = fitLines(g, sub, W - 130, 92, 'Fredoka');
    g.font = `700 ${fs0}px Fredoka`;   // fitted in the regular weight; shrink again for the bold
    const fs = fs0 * Math.min(1, (W - 130) / g.measureText(ls.join(' ')).width); g.font = `700 ${fs}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(30,10,2,0.6)'; g.fillText(ls.join(' '), W / 2 + 3, H / 2 + 5);
    g.fillStyle = '#f3e3bd'; g.fillText(ls.join(' '), W / 2, H / 2 + 2);
  }, { repeat: [1, 1] });
}

// iron: dark, a little hammered
function hammered() {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
    const r = rng(41);
    for (let i = 0; i < 500; i++) { const x = r() * 256, y = r() * 256, rr = 2 + r() * 7; const gr = g.createRadialGradient(x, y, 0, x, y, rr); const c = r() < 0.5 ? 0 : 255; gr.addColorStop(0, `rgba(${c},${c},${c},0.25)`); gr.addColorStop(1, `rgba(${c},${c},${c},0)`); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  }, { repeat: [3, 3], srgb: false });
}

// Selah, walking: a scalloped cloud of fleece, a long gentle head bowed a little, a drooping ear, four slim legs
// (one front leg stepping) and a tuft of tail. Faces -x, toward the open end of the arm.
function lambShapes() {
  const S = [];
  const body = new THREE.Shape(), N = 90, cx = 0.02, cy = 0.27, rx = 0.23, ry = 0.12;
  for (let i = 0; i <= N; i++) {
    const a = i / N * Math.PI * 2, top = Math.sin(a) > -0.35 ? 1 : 0.35;
    const bump = 1 + 0.16 * top * Math.pow(Math.abs(Math.sin(a * 4.5)), 0.6);
    const x = cx + Math.cos(a) * rx * bump, y = cy + Math.sin(a) * ry * bump;
    if (i === 0) body.moveTo(x, y); else body.lineTo(x, y);
  }
  S.push(body);
  const neck = new THREE.Shape(); neck.moveTo(-0.17, 0.33); neck.quadraticCurveTo(-0.25, 0.4, -0.31, 0.39); neck.lineTo(-0.33, 0.31); neck.quadraticCurveTo(-0.24, 0.26, -0.17, 0.22); neck.closePath(); S.push(neck);
  const head = new THREE.Shape(); head.absellipse(-0.35, 0.35, 0.062, 0.085, 0, Math.PI * 2, false, 0.75);   // long face, nose down and forward
  const eye = new THREE.Path(); eye.absarc(-0.355, 0.38, 0.011, 0, Math.PI * 2, true); head.holes.push(eye);
  S.push(head);
  const tuft = new THREE.Shape(); tuft.absarc(-0.3, 0.42, 0.04, 0, Math.PI * 2, false); S.push(tuft);
  const ear = new THREE.Shape(); ear.moveTo(-0.3, 0.405); ear.quadraticCurveTo(-0.22, 0.43, -0.17, 0.37); ear.quadraticCurveTo(-0.23, 0.38, -0.29, 0.375); ear.closePath(); S.push(ear);
  const leg = (x0, x1, w) => { const l = new THREE.Shape(); l.moveTo(x0 - w / 2, 0.2); l.lineTo(x0 + w / 2, 0.2); l.lineTo(x1 + w * 0.45, 0.02); l.lineTo(x1 + w * 0.6, 0); l.lineTo(x1 - w * 0.6, 0); l.lineTo(x1 - w * 0.45, 0.02); l.closePath(); return l; };
  S.push(leg(-0.15, -0.21, 0.032), leg(-0.1, -0.1, 0.03), leg(0.12, 0.09, 0.032), leg(0.18, 0.2, 0.03));
  const tail = new THREE.Shape(); tail.moveTo(0.24, 0.31); tail.quadraticCurveTo(0.33, 0.33, 0.31, 0.25); tail.quadraticCurveTo(0.28, 0.27, 0.24, 0.26); tail.closePath(); S.push(tail);
  return S;
}

export function waymarker({ title = 'THE MARGINS', sub = '', envMap = null, seed = 3, glowColor = '#ffd36a' } = {}) {
  const root = new THREE.Group();
  const { H, chain, bw, bh, rw, rh, postX } = WM;
  const hb = hammered();
  const iron = new THREE.MeshStandardMaterial({ color: '#2c2b31', metalness: 0.8, roughness: 0.42, bumpMap: hb, bumpScale: 1.2, envMap, envMapIntensity: 0.9 });
  const brass = new THREE.MeshStandardMaterial({ color: '#d4ac4c', metalness: 0.95, roughness: 0.28, envMap, envMapIntensity: 1.1 });
  const woodSide = new THREE.MeshStandardMaterial({ color: '#5e341c', roughness: 0.8 });
  // the post, its finial and the arm with a spear tip
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, H + 0.35, 14), iron); post.position.set(postX, (H + 0.35) / 2, 0); root.add(post);
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), brass); fin.position.set(postX, H + 0.4, 0); root.add(fin);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.12, 16), iron); base.position.set(postX, 0.06, 0); root.add(base);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, postX + 1.08, 12), iron); arm.rotation.z = Math.PI / 2; arm.position.set((postX - 1.08) / 2, H, 0); root.add(arm);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 12), iron); tip.rotation.z = Math.PI / 2; tip.position.set(-1.16, H, 0); root.add(tip);
  const collar = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), iron); collar.position.set(-1.06, H, 0); root.add(collar);
  // the wrought-iron scroll bracing the arm, curling into a spiral
  const pts = [];
  for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push(new THREE.Vector3(postX - 0.02 - u * 0.75, H - 0.55 + u * 0.5 + Math.sin(u * Math.PI) * 0.06, 0)); }
  for (let i = 1; i <= 50; i++) { const a = i / 50 * Math.PI * 2.4, rr = 0.11 * (1 - i / 60); const c = pts[60]; pts.push(new THREE.Vector3(c.x - 0.08 + Math.cos(Math.PI + a) * -rr + 0.0, c.y - 0.11 + Math.sin(Math.PI / 2 + a) * rr + 0.0, 0)); }
  const brace = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.013, 8), iron); root.add(brace);
  // the iron lamb on top of the arm
  const lamb = new THREE.Group(); lamb.position.set(-0.2, H + 0.024, 0);
  const lg = new THREE.ExtrudeGeometry(lambShapes(), { depth: 0.018, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1, curveSegments: 18 });
  lg.translate(0, 0, -0.009);
  const lm = new THREE.Mesh(lg, iron); lm.scale.setScalar(1.25); lamb.add(lm); root.add(lamb);
  // everything that swings hangs from a pivot on the arm
  const swing = new THREE.Group(); swing.position.set(0, H, 0); root.add(swing);
  const link = new THREE.TorusGeometry(0.022, 0.0065, 6, 14);
  const chainAt = [-0.55, 0.55], chains = [];
  for (const cx of chainAt) {
    const c = new THREE.Group();
    const n = 8;
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(link, iron); m.scale.set(1, 1.55, 1); m.position.set(cx, -0.03 - i * (chain - 0.03) / (n - 1), 0); m.rotation.y = i % 2 ? Math.PI / 2 : 0; c.add(m); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 6, 14), iron); ring.position.set(cx, 0, 0); ring.rotation.y = Math.PI / 2; swing.add(ring);
    swing.add(c); chains.push(c);
  }
  // the scarlet thread wound round the right-hand chain
  const hp = []; for (let i = 0; i <= 140; i++) { const u = i / 140, a = u * Math.PI * 2 * 5; hp.push(new THREE.Vector3(0.55 + Math.cos(a) * 0.026, -0.02 - u * (chain - 0.04), Math.sin(a) * 0.026)); }
  const thread = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 200, 0.004, 6), new THREE.MeshStandardMaterial({ color: '#c0161d', roughness: 0.6, emissive: '#5a0508', emissiveIntensity: 0.3 }));
  swing.add(thread);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.575, -chain + 0.02, 0.01), new THREE.Vector3(0.62, -chain - 0.08, 0.03), new THREE.Vector3(0.6, -chain - 0.2, 0.02)]), 30, 0.004, 6), thread.material);
  swing.add(tail);
  // the board: a carved plank rolled at both ends like the Map
  const board = new THREE.Group(); board.position.set(0, -chain - bh / 2, 0); swing.add(board);
  const maps = boardMaps(title, { seed });
  const faceM = new THREE.MeshStandardMaterial({ map: maps.map, bumpMap: maps.bump, bumpScale: 3, roughnessMap: maps.mr, metalnessMap: maps.mr, roughness: 1, metalness: 1,
    envMap, envMapIntensity: 1.25, emissive: new THREE.Color(glowColor), emissiveMap: maps.glow, emissiveIntensity: 0 });
  const slab = rbox(bw, bh, 0.06, 0.02, woodSide); board.add(slab);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.02, bh - 0.02), faceM); face.position.z = 0.0305; board.add(face);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.02, bh - 0.02), new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, (g) => woodTexture(g, 512, 256, seed + 5)), roughness: 0.85 }));
  back.position.z = -0.0305; back.rotation.y = Math.PI; board.add(back);
  for (const s of [-1, 1]) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, bh + 0.1, 20), new THREE.MeshStandardMaterial({ color: '#6e3e22', roughness: 0.7 }));
    roll.position.set(s * (bw / 2 + 0.035), 0, 0.005); board.add(roll);
    for (const e of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), brass); k.position.set(s * (bw / 2 + 0.035), e * (bh / 2 + 0.09), 0.005); board.add(k); }
  }
  for (const y of [bh / 2 - 0.05, -bh / 2 + 0.05]) for (let x = -bw / 2 + 0.12; x <= bw / 2 - 0.1; x += 0.2) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), brass); rv.position.set(x, y, 0.032); board.add(rv); }
  for (const cx of chainAt) { const eb = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 14), brass); eb.position.set(cx, bh / 2 + 0.02, 0); board.add(eb); }
  // the rider board on two S-hooks
  const riderPivot = new THREE.Group(); riderPivot.position.set(0, -bh / 2 - 0.02, 0); board.add(riderPivot);
  const rider = new THREE.Group(); rider.position.set(0, -0.09 - rh / 2, 0); riderPivot.add(rider);
  if (sub) {
    const rs = rbox(rw, rh, 0.04, 0.015, woodSide); rider.add(rs);
    const rf = new THREE.Mesh(new THREE.PlaneGeometry(rw - 0.02, rh - 0.02), new THREE.MeshStandardMaterial({ map: riderMap(sub, seed + 9), roughness: 0.8 })); rf.position.z = 0.0205; rider.add(rf);
    for (const s of [-1, 1]) {
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 14, Math.PI * 1.6), iron); hook.position.set(s * 0.36, 0.06, 0); hook.rotation.set(0, Math.PI / 2, Math.PI / 2); riderPivot.add(hook);
      const hk2 = hook.clone(); hk2.position.y = 0.02; hk2.rotation.z = -Math.PI / 2; riderPivot.add(hk2);
    }
  }
  const glint = glowSprite('#fffbe8', 0.6, 0); glint.position.set(0, 0, 0.08); board.add(glint);
  const star = glowSprite('#ffffff', 0.22, 0); star.position.set(0, 0, 0.09); board.add(star);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // theta: swing about the arm (+ = bottom away from camera); yaw: twist on the chains; rider: the rider's own swing
  root.userData.update = (t, { theta = 0, yaw = 0, rider: rt = 0, hop = 0, glint: gk = -1, glow = 0 } = {}) => {
    swing.rotation.set(theta, yaw, 0, 'YXZ');
    riderPivot.rotation.x = rt;
    // chains bow a little toward the swing
    chains.forEach((c) => { c.rotation.x = 0; });
    lamb.position.y = H + 0.024 + Math.sin(Math.PI * Math.min(1, Math.max(0, hop))) * 0.085;
    lamb.rotation.z = Math.sin(Math.PI * Math.min(1, Math.max(0, hop))) * -0.18;
    const on = gk >= 0 && gk <= 1;
    glint.material.opacity = on ? Math.sin(Math.PI * gk) * 0.75 : 0;
    glint.position.x = -bw / 2 + gk * bw; glint.position.y = 0.12 - gk * 0.2;
    star.material.opacity = on ? Math.pow(Math.sin(Math.PI * gk), 3) : 0; star.position.copy(glint.position); star.position.z = 0.09;
    star.scale.setScalar(0.12 + 0.18 * Math.sin(Math.PI * Math.max(0, Math.min(1, gk))));
    faceM.emissiveIntensity = glow;
  };
  root.userData.update(0, {});
  root.userData.parts = { swing, board, rider, lamb };
  return root;
}
