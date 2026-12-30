// Shared building blocks for sets and props: canvas textures, rounded boxes, simple materials.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function rng(seed) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function canvasTex(w, h, draw, { repeat = [1, 1], srgb = true } = {}) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function woodFloor(base = '#8a5a36') {
  return canvasTex(1024, 1024, (g, w, h) => {
    const r = rng(9);
    const plankH = h / 8;
    for (let i = 0; i < 8; i++) {
      let x = -r() * 300;
      while (x < w) {
        const len = 260 + r() * 300;
        const c = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.1, (r() - 0.5) * 0.08);
        g.fillStyle = '#' + c.getHexString();
        g.fillRect(x, i * plankH, len, plankH);
        g.globalAlpha = 0.18;
        for (let k = 0; k < 14; k++) {
          g.strokeStyle = r() < 0.5 ? '#3a2412' : '#c08a5a';
          g.lineWidth = 1 + r() * 2;
          const yy = i * plankH + r() * plankH;
          g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + len * 0.3, yy + (r() - 0.5) * 12, x + len * 0.6, yy + (r() - 0.5) * 12, x + len, yy + (r() - 0.5) * 6); g.stroke();
        }
        g.globalAlpha = 1;
        g.fillStyle = 'rgba(40,20,8,0.55)';
        g.fillRect(x, i * plankH, 3, plankH);
        x += len;
      }
      g.fillStyle = 'rgba(40,20,8,0.5)';
      g.fillRect(0, i * plankH, w, 3);
    }
  }, { repeat: [3, 3] });
}

export function wallpaper(base = '#e9dcc4', ink = '#d6c3a2') {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.fillStyle = ink;
    for (let i = 0; i < 6; i++) g.fillRect(i * w / 6 + 30, 0, 10, h);
    g.globalAlpha = 0.5;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      g.beginPath(); g.arc(i * w / 6 + 5 + (j % 2) * 40, j * h / 6 + 40, 7, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }, { repeat: [5, 2] });
}

export function rugTex() {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#9c3b32'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8c56a'; g.lineWidth = 26; g.strokeRect(60, 60, w - 120, h - 120);
    g.strokeStyle = '#1d1b3a'; g.lineWidth = 14; g.strokeRect(110, 110, w - 220, h - 220);
    g.fillStyle = '#e8c56a';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const x = 180 + i * 95, y = 180 + j * 95;
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-14, -14, 28, 28); g.restore();
    }
    g.fillStyle = 'rgba(0,0,0,0.12)';
    const r = rng(4);
    for (let i = 0; i < 4000; i++) g.fillRect(r() * w, r() * h, 2, 2);
  });
}

export function rbox(w, h, d, r, mat, segs = 3) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, segs, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)), mat);
}

export function std(color, rough = 0.7, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
}

export function shadowAll(obj, cast = true, receive = true) {
  obj.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } });
  return obj;
}

// A soft round glow sprite for lamps, stars and sparks.
let glowTexCache = null;
export function glowTexture() {
  if (glowTexCache) return glowTexCache;
  glowTexCache = canvasTex(128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    gr.addColorStop(0.6, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  return glowTexCache;
}

export function glowSprite(color, size, opacity = 1) {
  const m = new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, depthWrite: false,
    blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(m);
  s.scale.set(size, size, size);
  return s;
}

export const clamp = THREE.MathUtils.clamp;
export const lerp = THREE.MathUtils.lerp;
export const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// Merge every static mesh under `root` that shares a material look into one mesh, with the colors kept
// as vertex colors. Hundreds of draw calls become a handful, which matters a lot for software rendering.
export function bakeStatic(root, keep = new Set()) {
  root.updateMatrixWorld(true);
  const groups = new Map();
  const skip = (o) => { for (let p = o; p; p = p.parent) if (keep.has(p)) return true; return false; };
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || Array.isArray(o.material) || skip(o)) return;
    const m = o.material;
    if (m.transparent || m.onBeforeCompile?.toString().length > 30 && m.userData.hooks) return;
    const sig = [m.type, m.roughness, m.metalness, m.map?.uuid, m.emissiveMap?.uuid, m.emissive?.getHex(), m.emissiveIntensity,
      m.side, m.sheen, m.sheenColor?.getHex(), m.clearcoat, o.castShadow, o.receiveShadow].join('|');
    if (!groups.has(sig)) groups.set(sig, []);
    groups.get(sig).push(o);
  });
  let removed = 0;
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const geos = [];
    for (const o of list) {
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      const c = o.material.color || new THREE.Color(1, 1, 1);
      const col = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < col.length; i += 3) { col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geos.push(g);
    }
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
    const mat = list[0].material.clone();
    mat.vertexColors = true;
    mat.color = new THREE.Color(1, 1, 1);
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = list[0].castShadow; mesh.receiveShadow = list[0].receiveShadow;
    for (const o of list) { o.parent.remove(o); removed++; }
    root.add(mesh);
  }
  return removed;
}
