// Two "inside the Map" sets:
//  buildTitles: a giant parchment Map with pop-up landmarks along a 3D scarlet thread (the garden, the Ark and the
//               rainbow, the mountain of fire, the parted sea, the city walls, Bethlehem's star, the hill with the
//               cross, the empty tomb, and the radiant city). The kids ride the thread on a golden page.
//  buildPassage: the passage between the room and a story: a tunnel of turning pages and swirling ink letters.
import * as THREE from 'three';
import { std, glowSprite, lerp, clamp, smooth } from '../kit.js';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

function parchment(seed = 3) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#f2e2b8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() < 0.55 ? '130,90,40' : '255,250,232'},${0.025 + r() * 0.05})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 9, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(120,80,30,0.06)'; g.lineWidth = 1;
    for (let i = 0; i < 260; i++) { g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 12); g.stroke(); }
  }, [1, 1]);
}

// a golden page the kids ride on
export function glider() {
  const g = new THREE.Group();
  const tex = parchment(7);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.04, 1.15), [
    std('#d9a83a', 0.35, { metalness: 0.6 }), std('#d9a83a', 0.35, { metalness: 0.6 }),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: new THREE.Color('#ffd98a'), emissiveIntensity: 0.25, emissiveMap: tex }),
    std('#c08a2a', 0.5, { metalness: 0.4 }), std('#d9a83a', 0.35, { metalness: 0.6 }), std('#d9a83a', 0.35, { metalness: 0.6 })]);
  top.receiveShadow = true; top.castShadow = true; g.add(top);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffe08a' }));
  edge.rotation.set(Math.PI / 2, 0, Math.PI / 4); edge.scale.set(1.36, 0.82, 1); edge.position.y = 0.025; g.add(edge);
  const glow = glowSprite('#ffcf5a', 3.2, 0.45); glow.position.y = -0.15; g.add(glow);
  // trailing sparkles (positions set by the episode)
  const N = 60, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sparks = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.12, map: glow.material.map, color: '#ffe7a0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sparks.frustumCulled = false;
  g.userData = { sparks, N, pos };
  return g;
}

// ---------------------------------------------------------------- the giant Map
export const PATH = [
  [-6, 1.4, 0], [2, 0.9, 1.4], [9, 0.7, -1.2], [15, 0.8, 1.0], [21, 1.6, 0.6], [26.5, 3.4, -0.4], [32, 1.2, 1.2],
  [37, 2.0, 2.2], [41, 4.6, 2.6], [45.5, 1.4, 0.8], [49, 0.45, 0], [55, 0.45, 0], [59, 0.8, -0.6], [63.5, 1.1, -1.4],
  [68, 1.0, 0.4], [73, 2.2, -0.4], [77, 2.9, -0.8], [81, 1.4, 1.0], [85.5, 1.4, 1.8], [89, 1.6, 1.8], [93.5, 1.0, 0.6],
  [97, 0.95, 0], [103, 0.95, 0], [108, 1.6, 0], [114, 2.6, 0], [120, 3.2, 0], [126, 3.4, 0]];
export const MARKS = { garden: 12, ark: 27, sinai: 41, sea: 52, walls: 63.5, star: 77, cross: 89, tomb: 100, city: 121 };

export function buildTitles(stage) {
  const root = new THREE.Group();
  stage.scene.background = new THREE.Color('#0d1236');
  const uni = { uProg: { value: 0 }, uNight: { value: 0 }, uTime: { value: 0 } };
  // sky: night at the dark sea, blue over the story, gold at the city; Bethlehem dims to a starry night
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
    uniforms: uni, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uProg, uNight, uTime; varying vec3 vDir;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec3 d = normalize(vDir); float y = clamp(d.y, -0.2, 1.0);
        vec3 nightTop = vec3(0.02,0.025,0.09), nightHor = vec3(0.09,0.08,0.22);
        vec3 dayTop = vec3(0.16,0.36,0.78), dayHor = vec3(0.72,0.84,0.95);
        vec3 goldTop = vec3(0.62,0.5,0.34), goldHor = vec3(0.98,0.8,0.52);
        float a = smoothstep(0.0, 0.12, uProg), b = smoothstep(0.82, 0.98, uProg);
        vec3 top = mix(mix(nightTop, dayTop, a), goldTop, b), hor = mix(mix(nightHor, dayHor, a), goldHor, b);
        float n = uNight;
        top = mix(top, nightTop * 1.4, n); hor = mix(hor, nightHor * 1.6, n);
        vec3 c = mix(hor, top, smoothstep(-0.02, 0.55, y));
        // painted clouds
        float cl = sin(d.x * 9.0 + uTime * 0.05) * sin(d.z * 7.0 + d.x * 3.0) * 0.5 + 0.5;
        c += vec3(1.0, 0.95, 0.9) * smoothstep(0.62, 0.9, cl) * smoothstep(0.05, 0.25, y) * smoothstep(0.6, 0.3, y) * 0.18 * a * (1.0 - n);
        // stars at night
        vec2 sp = floor(vec2(atan(d.x, d.z), y) * vec2(180.0, 120.0));
        float st = step(0.996, h(sp)) * smoothstep(0.05, 0.3, y);
        c += vec3(1.0, 0.95, 0.8) * st * max(n, 1.0 - a) * 1.5;
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  sky.frustumCulled = false; root.add(sky);

  // ground: a huge parchment sheet, painted in regions along its length
  const X0 = -14, X1 = 140, ZW = 14;
  const geo = new THREE.PlaneGeometry(X1 - X0, ZW * 2, 308, 56); geo.rotateX(-Math.PI / 2); geo.translate((X0 + X1) / 2, 0, 0);
  const col = new Float32Array(geo.attributes.position.count * 3);
  const P = geo.attributes.position;
  const regions = [[-99, '#1b2f63'], [6, '#7fb069'], [18, '#4f8fc9'], [33, '#d8bd84'], [46, '#3f86c8'], [58, '#9cc46a'], [70, '#2e3d72'], [82, '#8faa5a'], [96, '#86c07a'], [108, '#f3d68a']];
  const cA = new THREE.Color(), cB = new THREE.Color();
  const r = rng(11);
  const wob = (x, z) => Math.sin(x * 0.7 + z * 0.4) * 0.9 + Math.sin(z * 1.3 - x * 0.2) * 0.6;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i);
    const xx = x + wob(x, z);
    let k = 0; for (let j = 0; j < regions.length; j++) if (xx >= regions[j][0]) k = j;
    cA.set(regions[k][1]);
    const nxt = regions[k + 1];
    if (nxt) { const f = smooth(nxt[0] - 1.6, nxt[0], xx); cA.lerp(cB.set(nxt[1]), f); }
    // the parted sea: a sandy path through the middle
    if (xx > 46 && xx < 58 && Math.abs(z) < 2.0) cA.set('#d9c08a');
    // the border of the Map
    const e = ZW - Math.abs(z);
    if (e < 1.4) cA.lerp(cB.set('#e9d4a0'), smooth(1.4, 0.6, e));
    if (e > 0.75 && e < 0.95) cA.set('#a8792a');
    const n = 0.92 + r() * 0.08; col[i * 3] = cA.r * n; col[i * 3 + 1] = cA.g * n; col[i * 3 + 2] = cA.b * n;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const ptex = parchment(5); ptex.repeat.set(24, 5);
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ptex, vertexColors: true, roughness: 0.9 }));
  ground.receiveShadow = true; root.add(ground);
  // a thin underside so the edge of the sheet reads in wide shots
  const under = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, 0.12, ZW * 2), std('#c9a86a', 0.9));
  under.position.set((X0 + X1) / 2, -0.07, 0); root.add(under);

  // the scarlet thread, a 3D ribbon the kids ride on
  const curve = new THREE.CatmullRomCurve3(PATH.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 900, 0.09, 10, false),
    new THREE.MeshStandardMaterial({ color: '#c0161d', roughness: 0.4, emissive: new THREE.Color('#ff2a1a'), emissiveIntensity: 0.35 }));
  tube.castShadow = true; root.add(tube);
  // little supports so the thread reads as a ride
  const postM = std('#8a1a14', 0.6);
  for (let s = 0.01; s < 1; s += 0.012) {
    const p = curve.getPointAt(s);
    if (p.y < 0.6) continue;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, p.y, 6), postM);
    post.position.set(p.x, p.y / 2, p.z); post.castShadow = true; root.add(post);
  }

  // ---------------------------------------------------------------- pop-up landmarks
  const L = new THREE.Group(); root.add(L);
  const add = (m, x, y, z, cast = true) => { m.position.set(x, y, z); m.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = true; } }); L.add(m); return m; };
  // the dark sea at the start: low waves
  for (let i = 0; i < 18; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.6 + (i % 3) * 0.3, 0.05, 6, 20, Math.PI), std('#6f8fd6', 0.3)); w.rotation.y = Math.PI / 2; add(w, -10 + (i % 6) * 2.6, 0, -9 + Math.floor(i / 6) * 4 + (i % 2) * 7, false); }
  // the garden: round trees, one with fruit
  const leaf = std('#3f8a3a', 0.8), trunk = std('#6b4424', 0.8), fruit = std('#d8402a', 0.4);
  for (let i = 0; i < 16; i++) {
    const t = new THREE.Group();
    const s = 0.8 + r() * 0.7;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 1.4 * s, 8), trunk); tr.position.y = 0.7 * s; t.add(tr);
    const cp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 * s, 2), leaf); cp.position.y = 1.9 * s; t.add(cp);
    if (i % 3 === 0) for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), fruit); f.position.set(Math.cos(k * 1.3) * 0.75 * s, 1.7 * s + Math.sin(k) * 0.3, Math.sin(k * 1.3) * 0.75 * s); t.add(f); }
    const side = i % 2 ? 1 : -1;
    add(t, 6 + r() * 12, 0, side * (2.4 + r() * 6));
  }
  // the Ark on the flood, a rainbow over it
  const ark = new THREE.Group();
  const hullM = std('#7a4a22', 0.7), roofM = std('#5a3218', 0.7);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(6, 1.3, 2.2), hullM); hull.position.y = 0.65; ark.add(hull);
  for (const s of [-1, 1]) { const bow = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.3, 3, 1, false, 0, Math.PI), hullM); bow.rotation.set(0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0); bow.position.set(s * 3, 0.65, 0); bow.scale.set(1, 1, 0.9); ark.add(bow); }
  const house = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.0, 1.6), std('#9a6a3a', 0.7)); house.position.y = 1.8; ark.add(house);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.2, 0.7, 4, 1), roofM); roof.rotation.y = Math.PI / 4; roof.scale.set(2.2, 1, 1); roof.position.y = 2.65; ark.add(roof);
  for (let k = 0; k < 4; k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.05), std('#2a1a0c', 0.8)); w.position.set(-1.2 + k * 0.8, 1.9, 0.81); ark.add(w); }
  ark.rotation.y = 0.12; add(ark, MARKS.ark, 0, -4.6);
  ['#e04040', '#f0a030', '#f0e050', '#50b050', '#4080e0', '#8050c0'].forEach((c, i) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(9.5 - i * 0.45, 0.22, 8, 64, Math.PI), new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.5, transparent: true, opacity: 0.85, roughness: 0.5 }));
    arc.position.set(MARKS.ark, 0, -7.5); L.add(arc);
  });
  // the mountain of fire
  const mt = new THREE.Mesh(new THREE.ConeGeometry(5.5, 8, 9, 4), std('#8a7a6a', 0.95)); mt.geometry.translate(0, 4, 0);
  const mp = mt.geometry.attributes.position; for (let i = 0; i < mp.count; i++) { const y = mp.getY(i); if (y > 0.1 && y < 7.9) { mp.setX(i, mp.getX(i) * (0.9 + r() * 0.2)); mp.setZ(i, mp.getZ(i) * (0.9 + r() * 0.2)); } }
  mt.geometry.computeVertexNormals();
  add(mt, MARKS.sinai + 1, 0, 8.5);
  const fire = new THREE.Group(); fire.position.set(MARKS.sinai + 1, 8.2, 8.5); L.add(fire);
  const fireG = [glowSprite('#ff8a2a', 4, 0.9), glowSprite('#ffd36a', 2.2, 0.9), glowSprite('#ff4a1a', 6, 0.35)]; fireG.forEach(s => fire.add(s));
  const fireL = new THREE.PointLight('#ff9a3a', 30, 30, 1.6); fire.add(fireL);
  // the parted sea: two walls of water with the path between
  const waterTex = canvasTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#bfe6ff'); gr.addColorStop(0.08, '#5fb0ec'); gr.addColorStop(1, '#1d4f9a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3;
    for (let y = 30; y < h; y += 34) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.06 + y) * 6); g.stroke(); }
  });
  waterTex.wrapS = THREE.RepeatWrapping; waterTex.repeat.set(4, 1);
  const wallM = new THREE.MeshStandardMaterial({ map: waterTex, transparent: true, opacity: 0.88, roughness: 0.15, emissive: new THREE.Color('#2a6ac0'), emissiveIntensity: 0.25 });
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.5, 1.6, 20, 8, 2), wallM);
    const wp = wall.geometry.attributes.position; for (let i = 0; i < wp.count; i++) { const y = wp.getY(i), x = wp.getX(i); if (y > 2) wp.setY(i, y + Math.sin(x * 1.3) * 0.25); }
    wall.geometry.computeVertexNormals();
    add(wall, MARKS.sea, 2.25, s * 2.85, false);
    const foam = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.25, 1.7), std('#f2fbff', 0.3)); add(foam, MARKS.sea, 4.55, s * 2.85, false);
  }
  // the city walls with a gate the thread runs through
  const stone = std('#c9ab7a', 0.9);
  for (const [z0, z1] of [[-12, -2.6], [-0.3, 12]]) {
    const len = z1 - z0;
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3, len), stone); add(w, MARKS.walls, 1.5, (z0 + z1) / 2);
    for (let z = z0 + 0.3; z < z1; z += 0.9) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.5, 0.5), stone); add(c, MARKS.walls, 3.25, z); }
  }
  for (const z of [-2.9, 0]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 4.4, 10), stone); add(tw, MARKS.walls, 2.2, z); const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.2, 10), std('#b0402a', 0.7)); add(cap, MARKS.walls, 5.0, z); }
  // Bethlehem: a small stable and the great star
  const stable = new THREE.Group();
  const sb = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 1.6), std('#7a5a3a', 0.85)); sb.position.y = 0.75; stable.add(sb);
  const sr = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.4, 0.8, 4), std('#5a3a1e', 0.85)); sr.rotation.y = Math.PI / 4; sr.scale.set(1.3, 1, 0.9); sr.position.y = 1.9; stable.add(sr);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); door.position.set(0, 0.55, 0.81); stable.add(door);
  const stableL = new THREE.PointLight('#ffc860', 6, 6, 1.8); stableL.position.set(0, 0.8, 1.3); stable.add(stableL);
  stable.rotation.y = -0.4; add(stable, MARKS.star + 1, 0, -4.2);
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? 0.45 : 1.15; if (i === 0) sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); else sh.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: '#fff2a0', emissive: new THREE.Color('#ffe58a'), emissiveIntensity: 2.2 }));
  star.position.set(MARKS.star + 1, 8.5, -4.5); L.add(star);
  const starG = glowSprite('#fff0b0', 9, 0.8); starG.position.copy(star.position); L.add(starG);
  const starRay = new THREE.Mesh(new THREE.ConeGeometry(2.2, 7.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.045, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  starRay.position.set(MARKS.star + 1, 4.6, -4.4); L.add(starRay);
  // the hill with the cross (simple, reverent)
  const hill = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#7d8a4a', 0.95)); hill.scale.set(1, 0.55, 1); add(hill, MARKS.cross, 0, -5.5);
  const wood = std('#5a3a1e', 0.85);
  const cv = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.2, 0.32), wood), ch = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.3, 0.3), wood);
  add(cv, MARKS.cross, 2.75 + 2.1, -5.5); add(ch, MARKS.cross, 2.75 + 3.2, -5.5);
  // the empty tomb: a rock archway the thread runs through, the round stone rolled away
  const rock = std('#9a8f80', 0.95);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.9, 12, 24, Math.PI), rock); arch.rotation.y = Math.PI / 2; add(arch, MARKS.tomb, 0, 0);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 12, 0, Math.PI, 0, Math.PI / 2), rock); dome.rotation.y = Math.PI / 2; dome.scale.set(1, 0.9, 1);
  const tomb = new THREE.Group(); tomb.add(dome); add(tomb, MARKS.tomb + 3.2, 0, -5.5);
  const stoneD = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.5, 28), std('#b8ae9e', 0.9)); stoneD.rotation.x = Math.PI / 2; add(stoneD, MARKS.tomb + 0.6, 1.6, 3.4);
  const tombLight = glowSprite('#fff6d8', 6, 0.0); tombLight.position.set(MARKS.tomb + 0.6, 1.5, 0); L.add(tombLight);
  // flowers in the garden of the tomb
  for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), std(['#ffffff', '#f6d24a', '#e86a8a'][i % 3], 0.6)); add(f, 96 + r() * 12, 0.1, (r() < 0.5 ? -1 : 1) * (1.5 + r() * 9), false); }
  // the radiant city
  const goldM = new THREE.MeshStandardMaterial({ color: '#f2c75a', roughness: 0.3, metalness: 0.7, emissive: new THREE.Color('#ffcf6a'), emissiveIntensity: 0.3 });
  const gemM = new THREE.MeshStandardMaterial({ color: '#bfe8ff', roughness: 0.1, metalness: 0.2, emissive: new THREE.Color('#9fd8ff'), emissiveIntensity: 0.9 });
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI - Math.PI / 2, rr = 6 + (i % 3) * 1.4;
    const hgt = 5 + Math.sin(i * 1.7) * 2 + (i === 7 ? 6 : 0);
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, hgt, 10), i % 4 === 0 ? gemM : goldM);
    add(tw, MARKS.city + 3 + Math.cos(a) * rr, hgt / 2, Math.sin(a) * rr * 1.4);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.4, 10), goldM); add(cap, MARKS.city + 3 + Math.cos(a) * rr, hgt + 0.7, Math.sin(a) * rr * 1.4);
  }
  const gate = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.45, 10, 24, Math.PI), new THREE.MeshStandardMaterial({ color: '#fdfbf2', roughness: 0.2, emissive: new THREE.Color('#fff4d8'), emissiveIntensity: 0.6 }));
  gate.rotation.y = Math.PI / 2; add(gate, MARKS.city - 2, 0, 0);
  const cityG = glowSprite('#fff4c8', 24, 0.38); cityG.position.set(MARKS.city + 6, 6, 0); L.add(cityG);
  // waypoint rings on the ground at each landmark
  const rings = Object.values(MARKS).map((x) => {
    const p = curve.getPointAt(nearestS(curve, x));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 40), new THREE.MeshBasicMaterial({ color: '#ffd36a', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(p.x, 0.03, p.z); root.add(ring); return ring;
  });

  // ---------------------------------------------------------------- lights
  const hemi = new THREE.HemisphereLight('#cfe3ff', '#b39a6a', 0.9); root.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1d6', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  root.add(sun, sun.target);
  const rim = new THREE.DirectionalLight('#ffd9a8', 0.8); rim.position.set(-10, 8, -10); root.add(rim);
  stage.scene.fog = new THREE.Fog('#9fc0e8', 30, 120);

  const cN = new THREE.Color('#141a44'), cD = new THREE.Color('#a9c8ec'), cG = new THREE.Color('#e8c890'), cT = new THREE.Color();
  const set = {
    root, curve, rings, obstacles: [], lights: { hemi, sun, rim },
    state: { t: 0, focus: new THREE.Vector3() },
    update(t) {
      const s = set.state; s.t = t;
      const x = s.focus.x;
      const prog = clamp((x + 6) / 132, 0, 1);
      const night = smooth(68, 74, x) * (1 - smooth(81, 86, x));
      uni.uProg.value = prog; uni.uNight.value = night; uni.uTime.value = t;
      const day = smooth(0, 0.12, prog), gold = smooth(0.82, 0.98, prog);
      cT.copy(cN).lerp(cD, day).lerp(cG, gold).lerp(cN, night * 0.85);
      stage.scene.fog.color.copy(cT);
      hemi.intensity = lerp(0.45, 1.0, day) * (1 - 0.5 * night) + gold * 0.1;
      hemi.color.set(gold > 0.5 ? '#fff0cf' : '#cfe3ff');
      sun.intensity = lerp(0.5, 2.4, day) * (1 - 0.75 * night) + gold * 0.3;
      sun.color.set(gold > 0.5 ? '#ffe2a8' : '#fff1d6');
      sun.position.set(s.focus.x - 6, 14, s.focus.z + 9); sun.target.position.copy(s.focus);
      for (const f of fireG) f.material.opacity = 0.55 + 0.35 * Math.sin(t * 13 + f.id) * Math.sin(t * 7.1);
      fireL.intensity = 26 + 8 * Math.sin(t * 11);
      star.rotation.y = t * 0.6;
      rings.forEach((rg, i) => { rg.material.opacity = 0.45 + 0.4 * Math.sin(t * 4 + i); rg.scale.setScalar(1 + 0.08 * Math.sin(t * 4 + i)); });
      tombLight.material.opacity = smooth(94, 99, x) * 0.9;
      stage.bloom.strength = 0.35 + gold * 0.05 + night * 0.15; stage.bloom.threshold = 0.9 + gold * 0.15;
    },
  };
  return set;
}

function nearestS(curve, x) {
  let best = 0, bd = 1e9;
  for (let s = 0; s <= 1; s += 0.001) { const d = Math.abs(curve.getPointAt(s).x - x); if (d < bd) { bd = d; best = s; } }
  return best;
}
export { nearestS };

// ---------------------------------------------------------------- the passage: a tunnel of turning pages
export function buildPassage(stage) {
  const root = new THREE.Group();
  stage.scene.background = new THREE.Color('#3a2238');
  stage.scene.fog = new THREE.Fog('#4a2c44', 8, 46);
  const r = rng(21);
  // page textures: parchment with lines of writing
  const pageTex = [0, 1, 2].map(k => canvasTex(256, 360, (g, w, h) => {
    g.fillStyle = '#f3e3bd'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#a8792a'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = 'rgba(70,40,15,0.55)';
    for (let y = 40; y < h - 30; y += 18) { let x = 24; while (x < w - 30) { const ww = 10 + r() * 34; g.fillRect(x, y, Math.min(ww, w - 30 - x), 5); x += ww + 7; } }
    if (k === 1) { g.fillStyle = '#C0161D'; g.fillRect(24, 30, 50, 50); }
  }));
  const N = 220, pages = [];
  for (let i = 0; i < N; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.25), new THREE.MeshStandardMaterial({ map: pageTex[i % 3], side: THREE.DoubleSide, roughness: 0.85, emissive: new THREE.Color('#ffd98a'), emissiveIntensity: 0.12, emissiveMap: pageTex[i % 3] }));
    m.userData = { x: r() * 60, a: r() * Math.PI * 2, rad: 2.6 + r() * 1.6, spin: (r() - 0.5) * 4, flip: r() * 6, sp: 0.8 + r() * 0.5 };
    root.add(m); pages.push(m);
  }
  // swirling ink letters: Hebrew, Greek and English
  const glyphs = 'אבגדהוזחטיכלמנסעפצקרשתΑΒΓΔΘΛΞΠΣΦΨΩabcdefghijklmnopqrstuvwxyz'.split('');
  const NL = 64, letters = [];
  const atlas = canvasTex(1024, 1024, (g) => {
    g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 1024, 1024);
    g.font = 'bold 96px Lora'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < NL; i++) { const cx = (i % 8) * 128 + 64, cy = Math.floor(i / 8) * 128 + 64; g.fillStyle = i % 9 === 0 ? '#C0161D' : '#2a1606'; g.fillText(glyphs[i % glyphs.length], cx, cy); }
  });
  for (let i = 0; i < NL; i++) {
    const tex = atlas.clone(); tex.needsUpdate = true; tex.repeat.set(1 / 8, 1 / 8); tex.offset.set((i % 8) / 8, 1 - (Math.floor(i / 8) + 1) / 8);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: '#ffffff' }));
    s.userData = { x: r() * 50, a: r() * Math.PI * 2, rad: 1.3 + r() * 1.2, w: 1.5 + r() * 2, sz: 0.35 + r() * 0.4 };
    root.add(s); letters.push(s);
  }
  // (Episode 2) each letter can curl into a little ink wave: a crest that rolls over into a spiral, with foam ticks
  const waveAtlas = canvasTex(1024, 256, (g) => {
    g.clearRect(0, 0, 1024, 256); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let k = 0; k < 4; k++) {
      g.save(); g.translate(k * 256, 0);
      const lean = [0, 14, -10, 6][k];
      // body of the wave, filled in deep ink blue
      g.beginPath(); g.moveTo(14, 214); g.bezierCurveTo(70, 205, 110, 170, 128 + lean, 96);
      g.bezierCurveTo(140 + lean, 52, 196 + lean, 40, 214 + lean, 78); g.bezierCurveTo(226 + lean, 104, 200 + lean, 124, 180 + lean, 110);
      g.bezierCurveTo(166 + lean, 100, 176 + lean, 84, 188 + lean, 90); g.bezierCurveTo(176 + lean, 140, 214, 196, 244, 214); g.closePath();
      g.fillStyle = '#3a8cc0'; g.fill();
      g.lineWidth = 9; g.strokeStyle = '#173c60'; g.stroke();
      // inner swirl lines and the white foam claws on the lip
      g.lineWidth = 5; g.strokeStyle = 'rgba(160,210,240,0.85)';
      g.beginPath(); g.moveTo(40, 200); g.bezierCurveTo(90, 188, 120, 150, 138 + lean, 110); g.stroke();
      g.strokeStyle = '#f4fbff'; g.lineWidth = 7;
      for (let j = 0; j < 5; j++) { const a = -0.6 + j * 0.42, cx = 172 + lean, cy = 74; g.beginPath(); g.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30 - 6); g.lineTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46 - 10); g.stroke(); }
      g.restore();
    }
  });
  const waves = [];
  for (let i = 0; i < NL; i++) {
    const tex = waveAtlas.clone(); tex.needsUpdate = true; tex.repeat.set(1 / 4, 1); tex.offset.set((i % 4) / 4, 0);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: '#ffffff', opacity: 0 }));
    s.visible = false; root.add(s); waves.push(s);
  }
  // (Episode 2) an ink-print sea rolling underneath: swells with drawn crest lines and white foam
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(70, 22, 210, 66), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uRun: { value: 0 }, uT: { value: 0 }, uA: { value: 0 } },
    vertexShader: `uniform float uRun, uT; varying vec3 vP; varying float vH;
      float H(vec2 p){ return 0.34 * sin(p.x * 0.75 + uRun * 0.5 + p.y * 0.35) + 0.12 * sin(p.x * 2.1 - p.y * 1.3 + uT * 2.0 + uRun * 0.3) + 0.06 * sin(p.y * 3.1 + uT * 1.4); }
      void main(){ vec3 p = position; vec2 w = vec2(p.x, -p.y); float h = H(w); vH = h; vP = vec3(w.x, h, w.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, p.y, h, 1.0); }`,
    fragmentShader: `uniform float uRun, uT, uA; varying vec3 vP; varying float vH;
      void main(){
        float k = smoothstep(-0.4, 0.45, vH);
        vec3 c = mix(vec3(0.07, 0.17, 0.32), vec3(0.2, 0.52, 0.72), k);
        // drawn lines that follow the swell, like a woodblock print
        float ln = abs(fract(vP.z * 1.6 + 0.45 * sin(vP.x * 0.9 + uRun * 0.5)) - 0.5);
        c = mix(c, vec3(0.05, 0.1, 0.2), (1.0 - smoothstep(0.03, 0.07, ln)) * 0.7);
        // foam on the crests
        float f = smoothstep(0.3, 0.42, vH) * (0.6 + 0.4 * sin(vP.x * 9.0 + vP.z * 5.0 + uT * 3.0));
        c = mix(c, vec3(0.95, 0.98, 1.0), clamp(f, 0.0, 1.0));
        float edge = smoothstep(35.0, 22.0, abs(vP.x - 6.0)) * smoothstep(11.0, 6.0, abs(vP.z));
        gl_FragColor = vec4(c, uA * edge);
      }`,
  }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(8, -2.1, 0); sea.renderOrder = -1; root.add(sea);
  const bg0 = new THREE.Color('#3a2238'), bg1 = new THREE.Color('#1c3b58'), fog0 = new THREE.Color('#4a2c44'), fog1 = new THREE.Color('#2a5474');
  // the thread straight ahead through the middle, and the light at the end
  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 80, 10), new THREE.MeshStandardMaterial({ color: '#c0161d', emissive: new THREE.Color('#ff2a1a'), emissiveIntensity: 0.6 }));
  thread.rotation.z = Math.PI / 2; thread.position.set(30, -0.06, 0); root.add(thread);
  const exit = glowSprite('#fff2c0', 30, 0.9); exit.position.set(52, 0.5, 0); root.add(exit);
  const exit2 = glowSprite('#ffcf6a', 14, 0.9); exit2.position.set(40, 0.5, 0); root.add(exit2);
  exit.material.fog = false; exit2.material.fog = false;
  // speed streaks
  const NS = 70, streaks = [];
  for (let i = 0; i < NS; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3 + r() * 4, 0.025), new THREE.MeshBasicMaterial({ color: i % 4 ? '#ffe2a0' : '#ff6a5a', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    m.userData = { x: r() * 60, a: r() * Math.PI * 2, rad: 1.0 + r() * 3.4 };
    root.add(m); streaks.push(m);
  }
  const hemi = new THREE.HemisphereLight('#ffe2b0', '#5a3a6a', 1.1); root.add(hemi);
  const key = new THREE.DirectionalLight('#fff0d0', 1.6); key.position.set(12, 4, 3); root.add(key, key.target);
  const glowL = new THREE.PointLight('#ffcf6a', 8, 12, 1.4); glowL.position.set(2.5, 0.8, 0); root.add(glowL);
  const set = {
    root, obstacles: [], lights: { hemi, key, glowL },
    state: { t: 0, speed: 14, waves: 0 },
    update(t) {
      const s = set.state; s.t = t;
      const run = t * s.speed;
      const wrap = (x, L) => ((x % L) + L) % L;
      for (const p of pages) {
        const u = p.userData;
        const x = wrap(u.x - run * u.sp, 60) - 14;
        const a = u.a + t * 0.6;
        p.position.set(x, Math.cos(a) * u.rad, Math.sin(a) * u.rad);
        p.rotation.set(a + u.flip, t * u.spin, u.flip + t * 2.0);
      }
      const wv = s.waves;
      letters.forEach((l, i) => {
        const u = l.userData;
        const x = wrap(u.x - run * 0.7, 50) - 10;
        const a = u.a + t * u.w;
        // letters turn into waves one by one, not all at once
        const k = Math.min(1, Math.max(0, wv * 1.8 - (i % 8) / 10));
        l.position.set(x, Math.cos(a) * u.rad, Math.sin(a) * u.rad);
        l.scale.setScalar(u.sz * (1 - k)); l.material.rotation = a; l.visible = k < 0.99;
        const w = waves[i]; w.visible = k > 0.01;
        if (w.visible) {
          w.position.set(x, Math.cos(a) * (u.rad + 0.9 * k), Math.sin(a) * (u.rad + 0.9 * k));
          const g = Math.sin(k * Math.PI / 2);
          w.scale.set(u.sz * 1.5 * g, u.sz * 0.375 * 1.5 * g, 1); w.material.opacity = g;
          w.material.rotation = a * 0.25 + Math.sin(t * 3 + i) * 0.15;
        }
      });
      sea.visible = wv > 0.001; sea.material.uniforms.uA.value = smooth(0, 0.7, wv); sea.material.uniforms.uRun.value = run; sea.material.uniforms.uT.value = t;
      if (wv > 0) { stage.scene.background.copy(bg0).lerp(bg1, wv); stage.scene.fog.color.copy(fog0).lerp(fog1, wv); hemi.groundColor.set('#5a3a6a').lerp(bg1, wv); }
      for (const m of streaks) {
        const u = m.userData;
        const x = wrap(u.x - run * 1.6, 60) - 14;
        const a = u.a + t * 0.4;
        m.position.set(x, Math.cos(a) * u.rad, Math.sin(a) * u.rad);
        m.lookAt(x, 0, 0); m.rotateY(Math.PI / 2);
      }
      exit.material.opacity = 0.6 + 0.3 * smooth(6, 11, t);
      exit.scale.setScalar(30 + 40 * smooth(8, 12, t));
    },
  };
  return set;
}
