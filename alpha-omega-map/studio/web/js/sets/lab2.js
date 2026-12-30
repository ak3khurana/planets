// The Lab, re-dressed for Episode 2's weather day. Episode 1's Light Lab (the round room of light) with its prism,
// switch and candle box put away, and in their place: a big glass cloud tank on the bench (a "sea" in the bottom, a heat
// lamp for a sun, a tray of ice on the lid), a chalkboard on a stand, and the floating screens showing weather.
//
// state: lamp 0..1 (heat lamp on), vapor 0..1 (wisps rising), cloud 0..1 (the cloud forming under the ice),
// rain 0..1 (the shower), chalk 0..1 (Job 26:8 writing itself on the chalkboard), show 0..1 (game-show lights)
import * as THREE from 'three';
import { buildLab } from './margins.js';
import { glowSprite, std, lerp, smooth } from '../kit.js';

export const TANK = { pos: [2.0, 0.93, -2.0], ry: -0.3, w: 1.0, h: 0.62, d: 0.5, x0: -0.25 };
export const BOARD = { pos: [-1.25, 0, -2.7], ry: 0.3, w: 2.0, h: 1.1, y: 1.55 };

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export async function buildLab2(stage) {
  const set = await buildLab(stage);
  const root = set.root, base = set.update, canvasTex = set.canvasTex;
  for (const o of set.ep1) o.visible = false;
  set.benches[0].visible = false;
  const r = rng(77);

  // ---------------------------------------------------------------- the cloud tank
  const tank = new THREE.Group(); tank.position.set(...TANK.pos); tank.rotation.y = TANK.ry; root.add(tank);
  const { w, h, d, x0 } = TANK;
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#e6f6ff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glassM); glass.position.set(x0, h / 2, 0); glass.renderOrder = 3; tank.add(glass);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: '#d8f2ff', transparent: true, opacity: 0.85 }));
  edges.position.copy(glass.position); tank.add(edges);
  const frameM = std('#8a95a8', 0.35, { metalness: 0.7 });
  for (const sy of [0, h]) for (const sz of [-d / 2, d / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.025, 0.025), frameM); b.position.set(x0, sy, sz); tank.add(b); }
  // the "sea": a body of blue water with a moving, light-catching surface
  const WH = 0.15;
  const water = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, WH, d - 0.02), new THREE.MeshPhysicalMaterial({ color: '#2a86c8', roughness: 0.1, transparent: true, opacity: 0.72, emissive: new THREE.Color('#0a3a6a'), emissiveIntensity: 0.3 }));
  water.position.set(x0, WH / 2 + 0.01, 0); tank.add(water);
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, d - 0.02, 40, 20), new THREE.MeshStandardMaterial({ color: '#8fd6ff', roughness: 0.32, metalness: 0, transparent: true, opacity: 0.5, emissive: new THREE.Color('#2a7ab8'), emissiveIntensity: 0.35, envMapIntensity: 0.35 }));
  surf.rotation.x = -Math.PI / 2; surf.position.set(x0, WH + 0.024, 0); tank.add(surf);
  const sp = surf.geometry.attributes.position, sp0 = Float32Array.from(sp.array);
  // the lid: clear on the warm side, a steel tray of ice on the cold side
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), glassM); lid.position.set(x0, h + 0.006, 0); tank.add(lid);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.03, d - 0.04), std('#c8d2dc', 0.35, { metalness: 0.25 })); tray.position.set(x0 - w * 0.22, h + 0.027, 0); tank.add(tray);
  const iceM = new THREE.MeshPhysicalMaterial({ color: '#eaf8ff', roughness: 0.15, transmission: 0, transparent: true, opacity: 0.88, emissive: new THREE.Color('#bfe6ff'), emissiveIntensity: 0.25 });
  for (let i = 0; i < 8; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.07), iceM);
    c.position.set(x0 - w * 0.22 - 0.17 + (i % 4) * 0.11, h + 0.07, -0.08 + Math.floor(i / 4) * 0.16); c.rotation.set(r() * 0.3, r() * 1.5, r() * 0.3); tank.add(c);
  }
  // a little label on the glass
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.08), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (g, W, H) => { g.fillStyle = '#ffe7a8'; g.fillRect(0, 0, W, H); g.fillStyle = '#1c2244'; g.font = 'bold 34px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CLOUD TANK', W / 2, H / 2 + 2); }), transparent: true }));
  tag.position.set(x0 + 0.25, h - 0.07, d / 2 + 0.004); tank.add(tag);

  // the heat lamp: a stand at the warm end, a red shade over the water
  const lamp = new THREE.Group(); lamp.position.set(x0 + w / 2 + 0.22, 0, 0); tank.add(lamp);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, h + 0.42, 10), frameM); pole.position.y = (h + 0.42) / 2; lamp.add(pole);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.03, 20), frameM); foot.position.y = 0.015; lamp.add(foot);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.42, 8), frameM); arm.rotation.z = Math.PI / 2; arm.position.set(-0.21, h + 0.42, 0); lamp.add(arm);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.13, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#c0161d', roughness: 0.45, side: THREE.DoubleSide }));
  shade.position.set(-0.42, h + 0.36, 0); lamp.add(shade);
  const bulbM = new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: new THREE.Color('#ff9a40'), emissiveIntensity: 0 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), bulbM); bulb.position.set(-0.42, h + 0.31, 0); lamp.add(bulb);
  const bulbG = glowSprite('#ffb060', 0.7, 0); bulbG.position.copy(bulb.position); lamp.add(bulbG);
  const heat = new THREE.SpotLight('#ffb060', 0, 2.2, 0.55, 0.6, 1.5); heat.position.copy(bulb.position); lamp.add(heat);
  const heatT = new THREE.Object3D(); heatT.position.set(-0.42, 0, 0); lamp.add(heatT); heat.target = heatT;
  const warm = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshBasicMaterial({ map: glowSprite('#ffffff', 1, 1).material.map, color: '#ffb060', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  warm.rotation.x = -Math.PI / 2; warm.position.set(x0 + w * 0.25, WH + 0.016, 0); tank.add(warm);

  // vapor wisps, the cloud, droplets on the lid, the rain and its ripples
  const wispTex = glowSprite('#ffffff', 1, 1).material.map;
  const NV = 34, wisps = [];
  for (let i = 0; i < NV; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wispTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.userData = { a: r(), b: r(), c: r() }; tank.add(s); wisps.push(s); }
  const NC = 16, puffs = [];
  for (let i = 0; i < NC; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wispTex, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
    s.userData = { x: x0 - w * 0.22 + (r() - 0.5) * 0.4, y: h - 0.1 - r() * 0.08, z: (r() - 0.5) * 0.26, s: 0.14 + r() * 0.12, ph: r() * 6 };
    tank.add(s); puffs.push(s);
  }
  const ND = 90, dg = new THREE.BufferGeometry(), dpos = new Float32Array(ND * 3);
  for (let i = 0; i < ND; i++) { dpos[i * 3] = x0 - w * 0.47 + r() * w * 0.94; dpos[i * 3 + 1] = h - 0.012; dpos[i * 3 + 2] = (r() - 0.5) * (d - 0.06); }
  dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const drops = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#dff4ff', size: 0.012, transparent: true, opacity: 0, depthWrite: false }));
  tank.add(drops);
  const NR = 70, rg = new THREE.BufferGeometry(), rpos = new Float32Array(NR * 6), rseed = [];
  for (let i = 0; i < NR; i++) rseed.push([x0 - w * 0.22 + (r() - 0.5) * 0.36, (r() - 0.5) * 0.24, r(), 0.8 + r() * 0.5]);
  rg.setAttribute('position', new THREE.BufferAttribute(rpos, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#cfeeff', transparent: true, opacity: 0, depthWrite: false }));
  rain.frustumCulled = false; tank.add(rain);
  const rings = [];
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 24), new THREE.MeshBasicMaterial({ color: '#e8f8ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.userData = { k: i / 8 }; tank.add(m); rings.push(m); }
  // only the frame and the lamp throw shadows: ice, tray and ripples would speckle the water under the lab's many lights
  tank.traverse(o => { if (o.isMesh) o.castShadow = false; });
  lamp.traverse(o => { if (o.isMesh) o.castShadow = true; });
  for (const o of [water, surf]) o.receiveShadow = false;

  // ---------------------------------------------------------------- the chalkboard
  const board = new THREE.Group(); board.position.set(...BOARD.pos); board.rotation.y = BOARD.ry; root.add(board);
  const BW = BOARD.w, BH = BOARD.h, BY = BOARD.y;
  const wood = std('#8a5a2a', 0.6);
  const bc = document.createElement('canvas'); bc.width = 1600; bc.height = 880; const bg = bc.getContext('2d');
  const bTex = new THREE.CanvasTexture(bc); bTex.colorSpace = THREE.SRGBColorSpace; bTex.anisotropy = 8;
  const slate = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.9, emissive: new THREE.Color('#ffffff'), emissiveMap: bTex, emissiveIntensity: 0.18 }));
  slate.position.y = BY; board.add(slate);
  for (const [x, y, ww, hh] of [[0, BY + BH / 2 + 0.03, BW + 0.12, 0.06], [0, BY - BH / 2 - 0.03, BW + 0.12, 0.06], [-BW / 2 - 0.03, BY, 0.06, BH + 0.12], [BW / 2 + 0.03, BY, 0.06, BH + 0.12]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.05), wood); m.position.set(x, y, 0); m.castShadow = true; board.add(m);
  }
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(BW, 0.03, 0.08), wood); ledge.position.set(0, BY - BH / 2 - 0.06, 0.04); board.add(ledge);
  for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, BY + BH / 2 + 0.1, 0.06), wood); leg.position.set(sx * (BW / 2 - 0.05), (BY + BH / 2 + 0.1) / 2, -0.06); leg.rotation.x = 0.05; leg.castShadow = true; board.add(leg); }
  const chalkStick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8), std('#f4f2ea', 0.9)); chalkStick.rotation.z = Math.PI / 2; chalkStick.position.set(0.5, BY - BH / 2 - 0.035, 0.05); board.add(chalkStick);
  const VERSE = ['He bindeth up the waters', 'in his thick clouds;', 'and the cloud is not', 'rent under them.'];
  let drawnChalk = -1;
  const drawBoard = (k) => {
    const W = bc.width, H = bc.height, g = bg;
    g.fillStyle = '#23352c'; g.fillRect(0, 0, W, H);
    // smudges of old chalk
    g.globalAlpha = 0.035; for (let i = 0; i < 40; i++) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse((i * 397) % W, (i * 233) % H, 90, 24, (i % 5) * 0.4, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.strokeStyle = 'rgba(245,245,235,0.92)'; g.fillStyle = 'rgba(245,245,235,0.95)'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
    // left: a little water cycle drawn in chalk
    g.beginPath(); g.arc(150, 150, 52, 0, 7); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(150 + Math.cos(a) * 70, 150 + Math.sin(a) * 70); g.lineTo(150 + Math.cos(a) * 95, 150 + Math.sin(a) * 95); g.stroke(); }
    const cloud = (x, y, s) => { g.beginPath(); g.arc(x, y, 34 * s, Math.PI * 0.9, Math.PI * 2.0); g.arc(x + 50 * s, y - 18 * s, 44 * s, Math.PI * 1.1, Math.PI * 1.95); g.arc(x + 105 * s, y, 34 * s, Math.PI * 1.1, Math.PI * 2.1); g.lineTo(x - 20 * s, y + 30 * s); g.closePath(); g.stroke(); };
    cloud(380, 150, 1.0);
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(390 + i * 22, 200); g.lineTo(380 + i * 22, 250); g.stroke(); }
    g.beginPath(); for (let x = 60; x < 640; x += 6) g.lineTo(x, 560 + Math.sin(x * 0.05) * 14); g.stroke();
    g.beginPath(); for (let x = 80; x < 620; x += 6) g.lineTo(x, 600 + Math.sin(x * 0.05 + 2) * 12); g.stroke();
    const arrow = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2 + (y2 - y1) * 0.25, (y1 + y2) / 2 - (x2 - x1) * 0.25, x2, y2); g.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a + s * 0.5) * 26, y2 - Math.sin(a + s * 0.5) * 26); g.stroke(); } };
    arrow(160, 520, 300, 240); arrow(520, 260, 560, 520);
    g.font = '600 40px Fredoka, sans-serif'; g.fillText('UP', 120, 400); g.fillText('DOWN', 560, 400);
    g.fillText('round & round!', 200, 720);
    // a line between the halves
    g.lineWidth = 3; g.beginPath(); g.moveTo(720, 60); g.lineTo(720, H - 60); g.stroke();
    // right: Job 26:8, writing itself letter by letter
    g.font = '600 62px Fredoka, sans-serif'; g.textBaseline = 'alphabetic';
    const total = VERSE.join('').length + 9;
    let left = Math.floor(k * total);
    VERSE.forEach((ln, i) => { const n = Math.max(0, Math.min(ln.length, left)); left -= ln.length; if (n > 0) g.fillText(ln.slice(0, n), 770, 170 + i * 110); });
    if (left > 0) { g.font = '600 50px Fredoka, sans-serif'; g.fillText('Job 26:8'.slice(0, left), 1180, 650); }
    // an underline under "not rent"
    if (k > 0.98) { g.lineWidth = 5; g.beginPath(); g.moveTo(1240, 520); g.lineTo(1520, 525); g.stroke(); }
    bTex.needsUpdate = true;
  };
  drawBoard(0);

  // ---------------------------------------------------------------- the screens, re-drawn for weather
  const frameS = (g, W, H, title) => { g.fillStyle = 'rgba(18,30,70,0.85)'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7EC8F2'; g.lineWidth = 6; g.strokeRect(4, 4, W - 8, H - 8); g.fillStyle = '#ffe7a8'; g.font = 'bold 34px sans-serif'; g.fillText(title, 22, 46); };
  const redraw = (m, draw) => { const t = canvasTex(512, 300, draw); m.material.map = t; m.material.needsUpdate = true; };
  const [s1, s2, s3] = set.screens;
  redraw(s1, (g, W, H) => { frameS(g, W, H, 'THE WATER CYCLE'); g.strokeStyle = '#9fe0ff'; g.lineWidth = 8; g.beginPath(); g.arc(256, 175, 80, 0.3, Math.PI * 2 - 0.3); g.stroke(); g.fillStyle = '#9fe0ff'; g.beginPath(); g.moveTo(336, 150); g.lineTo(356, 185); g.lineTo(318, 182); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText('UP', 150, 180); g.fillText('CLOUD', 222, 85); g.fillText('RAIN', 350, 240); g.fillText('SEA', 236, 282); });
  redraw(s2, (g, W, H) => { frameS(g, W, H, 'ONE PUFFY CLOUD'); g.fillStyle = '#fff'; g.font = 'bold 66px sans-serif'; g.fillText('500', 22, 150); g.font = '30px sans-serif'; g.fillText('tonnes of water', 160, 148); g.fillText('= about 100 elephants', 26, 210); for (let i = 0; i < 10; i++) { g.fillStyle = '#b8c0d0'; g.beginPath(); g.ellipse(40 + i * 46, 262, 18, 13, 0, 0, 7); g.fill(); } });
  redraw(s3, (g, W, H) => { frameS(g, W, H, 'PSALM 19:1'); g.fillStyle = '#fff'; g.font = '28px serif'; ['The heavens declare', 'the glory of God; and', 'the firmament sheweth', 'his handywork.'].forEach((l, i) => g.fillText(l, 26, 110 + i * 44)); });

  // ---------------------------------------------------------------- update
  set.state = { ...set.state, lamp: 0, vapor: 0, cloud: 0, rain: 0, chalk: 0, shake: 0 };
  set.tank = tank; set.board = board; set.eb = { glassesUp: 1 };
  const v3 = new THREE.Vector3();
  set.update = (t) => {
    base(t);
    const s = set.state;
    // the lamp: glows, warms the water under it
    const lp = s.lamp * (0.94 + 0.06 * Math.sin(t * 13));
    bulbM.emissiveIntensity = 2.6 * lp; bulbG.material.opacity = 0.85 * lp; heat.intensity = 6 * lp; warm.material.opacity = 0.55 * lp;
    // the sea's surface: little moving ripples, livelier where the lamp warms it and where rain hits
    for (let i = 0; i < sp.count; i++) {
      const x = sp0[i * 3], y = sp0[i * 3 + 1];
      // crossing wave trains at odd angles (an egg-crate sin*cos reads as polka dots)
      const calm = Math.sin(x * 23 + y * 9 + t * 2.1) + 0.7 * Math.sin(-x * 13 + y * 29 + t * 2.7) + 0.45 * Math.sin(x * 37 - y * 19 - t * 3.3);
      const z = 0.0016 * calm * (1 + 1.4 * s.lamp * smooth(-0.1, 0.3, x)) + 0.0022 * s.rain * (Math.sin(x * 71 + y * 43 + t * 9) + Math.sin(-x * 53 + y * 61 + t * 11.5));
      sp.setZ(i, z);
    }
    sp.needsUpdate = true; surf.geometry.computeVertexNormals();
    // wisps of vapor curl up off the warm side and drift over toward the cold side
    wisps.forEach((m, i) => {
      const u = m.userData, k = (t * (0.16 + u.c * 0.1) + u.a) % 1;
      const x = x0 + w * 0.3 - (u.b - 0.5) * 0.3 - k * k * w * 0.5, y = WH + 0.03 + k * (h - WH - 0.12), z = (u.c - 0.5) * 0.3 + Math.sin(t * 1.5 + i) * 0.03;
      m.position.set(x, y, z); const sc = 0.06 + k * 0.12; m.scale.set(sc, sc * 1.4, 1);
      m.material.opacity = s.vapor * 0.22 * Math.sin(Math.PI * k);
    });
    // the cloud gathers under the ice, then darkens and swells before the rain
    puffs.forEach((m, i) => {
      const u = m.userData, g = smooth(i / NC * 0.6, i / NC * 0.6 + 0.4, s.cloud);
      m.position.set(u.x + Math.sin(t * 0.5 + u.ph) * 0.02, u.y + Math.sin(t * 0.7 + u.ph) * 0.01, u.z);
      const sc = u.s * (0.4 + 0.6 * g) * (1 + 0.15 * s.rain); m.scale.set(sc * 1.5, sc, 1);
      m.material.opacity = 0.75 * g; m.material.color.setScalar(lerp(1.0, 0.62, s.rain * 0.8 + s.cloud * 0.15));
    });
    drops.material.opacity = smooth(0.1, 0.5, s.cloud) * 0.85 * (1 - 0.3 * s.rain);
    for (let i = 0; i < NR; i++) {
      const [x, z, ph, spd] = rseed[i]; const k = (t * spd * 1.6 + ph) % 1;
      const y0 = h - 0.16 - k * (h - WH - 0.18);
      rpos[i * 6] = x; rpos[i * 6 + 1] = y0; rpos[i * 6 + 2] = z; rpos[i * 6 + 3] = x; rpos[i * 6 + 4] = y0 - 0.035; rpos[i * 6 + 5] = z;
    }
    rg.attributes.position.needsUpdate = true; rain.material.opacity = 0.9 * s.rain;
    rings.forEach((m, i) => { const k = (t * 1.3 + m.userData.k) % 1; m.position.set(rseed[i * 7][0], WH + 0.018, rseed[i * 7][1]); m.scale.setScalar(0.005 + k * 0.03); m.material.opacity = s.rain * (1 - k) * 0.7; });
    // the chalkboard
    const ck = Math.round(Math.min(1, s.chalk) * 60) / 60;
    if (ck !== drawnChalk) { drawnChalk = ck; drawBoard(ck); }
  };
  set.update(0);
  return set;
}
