// S01E01 The Scarlet Thread. Late night; the family asleep on the couch, the Sunrise Lamp glowing in Grace's arms.
// The chest opens by itself, the Map unrolls a little, and its scarlet thread lifts off the page like a ribbon of light.
// Selah speaks to the viewer. The thread runs across a parchment world, past the waypoints of the story, to a hill with
// an empty cross and an empty tomb in morning light. Tone rule: simple piano only; open, gentle, never pressured.
// Nobody is shown on the cross, and God is never shown with a face.
import * as THREE from 'three';
import { SPOTS } from '../sets/livingroom.js';
import { glowSprite, std, canvasTex, smooth, clamp, lerp } from '../kit.js';
import { candle, mapScroll, swirl, MAP_LEN, MAP_W, WAYPOINTS } from '../props.js';

export const set = 'livingroom';
export const cast = ['dad', 'mom', 'eternity', 'blessing', 'grace', 'truth', 'selah'];

const D2R = Math.PI / 180;
const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
export const O = new THREE.Vector3(60, 0, 0);   // the parchment world, far outside the house

function parchment(w, h) {
  return canvasTex(2048, Math.round(2048 * h / w), (g, W, H) => {
    const grd = g.createRadialGradient(W * 0.5, H * 0.5, 50, W * 0.5, H * 0.5, W * 0.6);
    grd.addColorStop(0, '#f3e2b8'); grd.addColorStop(1, '#d2ae72'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    g.globalAlpha = 0.07; g.strokeStyle = '#7a5428'; g.lineWidth = 2;
    for (let i = 0; i < 18; i++) { g.beginPath(); g.moveTo(0, r() * H); g.bezierCurveTo(W * 0.3, r() * H, W * 0.7, r() * H, W, r() * H); g.stroke(); }
    g.globalAlpha = 0.22; g.strokeStyle = '#5a3a18'; g.lineWidth = 3;
    for (let i = 0; i < 40; i++) {   // little inked hills and trees
      const x = r() * W, y = r() * H; if (Math.abs(y - H * 0.5) < H * 0.16) continue;
      if (r() < 0.5) { g.beginPath(); g.moveTo(x - 30, y); g.quadraticCurveTo(x, y - 34, x + 30, y); g.stroke(); }
      else { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 26); g.stroke(); g.beginPath(); g.arc(x, y - 34, 12, 0, 7); g.stroke(); }
    }
    g.globalAlpha = 0.5; g.translate(W * 0.08, H * 0.18);   // a compass rose
    for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(10, 0); g.lineTo(0, i % 2 ? 40 : 70); g.lineTo(-10, 0); g.closePath(); g.fillStyle = i % 2 ? '#b08a4a' : '#6a4420'; g.fill(); }
  });
}

function waypointTex(label, draw) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f6e6be'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
    g.lineWidth = 10; g.strokeStyle = '#c9952e'; g.stroke();
    g.save(); g.translate(128, 112); draw(g); g.restore();
    g.fillStyle = '#5a3412'; g.font = '700 26px Lora'; g.textAlign = 'center'; g.fillText(label, 128, 214);
  });
}
const ICONS = [
  ['DAY ONE', (g) => { g.fillStyle = '#f2b21e'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillRect(-4, 34, 8, 26); } g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill(); }],
  ['THE ARK', (g) => { g.fillStyle = '#7a4a22'; g.beginPath(); g.moveTo(-62, 10); g.lineTo(62, 10); g.lineTo(44, 40); g.lineTo(-44, 40); g.closePath(); g.fill(); g.fillRect(-34, -22, 68, 32); g.fillStyle = '#3a7fc0'; g.fillRect(-70, 42, 140, 8); }],
  ['THE PROMISE', (g) => { g.fillStyle = '#e8b53a'; const st = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }; st(0, 0, 26); st(-44, -24, 14); st(44, -20, 16); st(-34, 34, 12); st(38, 34, 13); }],
  ['PASSOVER', (g) => { g.strokeStyle = '#6a4420'; g.lineWidth = 10; g.strokeRect(-34, -44, 68, 96); g.fillStyle = '#b3122a'; g.fillRect(-40, -54, 80, 12); g.fillRect(-44, -44, 10, 50); g.fillRect(34, -44, 10, 50); }],
  ['THE KING', (g) => { g.fillStyle = '#e8b53a'; g.beginPath(); g.moveTo(-52, 30); g.lineTo(-52, -20); g.lineTo(-26, 6); g.lineTo(0, -34); g.lineTo(26, 6); g.lineTo(52, -20); g.lineTo(52, 30); g.closePath(); g.fill(); g.fillStyle = '#b3122a'; g.beginPath(); g.arc(0, 14, 8, 0, 7); g.fill(); }],
  ['BETHLEHEM', (g) => { g.fillStyle = '#7a4a22'; g.beginPath(); g.moveTo(-50, 46); g.lineTo(-50, 6); g.lineTo(0, -16); g.lineTo(50, 6); g.lineTo(50, 46); g.closePath(); g.fill(); g.fillStyle = '#f2c94a'; g.fillRect(-14, 18, 28, 28);
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? 9 : 26; g.lineTo(Math.cos(a) * q, -52 + Math.sin(a) * q); } g.fill(); }],
];

export function buildWorld(root) {
  const world = new THREE.Group(); world.position.copy(O); root.add(world);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(34, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { dawn: { value: 0 }, dark: { value: 0 } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float dawn, dark; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float y = clamp(d.y, -0.2, 1.0);
        vec3 top = mix(vec3(0.07, 0.08, 0.2), vec3(0.22, 0.38, 0.66), dawn);
        vec3 hor = mix(vec3(0.34, 0.22, 0.28), vec3(0.78, 0.6, 0.42), dawn);
        vec3 c = mix(hor, top, smoothstep(-0.02, 0.55, y));
        float s = max(0.0, dot(d, normalize(vec3(1.0, 0.08 + 0.12 * dawn, 0.06))));
        c += vec3(1.0, 0.7, 0.4) * pow(s, 14.0) * (0.2 + 0.45 * dawn);
        c *= 1.0 - 0.55 * dark;
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  world.add(sky);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(46, 18), new THREE.MeshStandardMaterial({ map: parchment(46, 18), roughness: 0.9 }));
  paper.rotation.x = -Math.PI / 2; paper.receiveShadow = true; world.add(paper);
  // the far edge curls up a little, like a page
  const curl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 18, 24, 1, true, 0, Math.PI), std('#d8b67a', 0.9, { side: THREE.DoubleSide }));
  curl.visible = false;
  // the hill with the cross
  const HILL = new THREE.Vector3(8, 0, -1.5);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(3.2, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), std('#a7a05a', 0.95));
  hill.scale.set(1, 0.5, 0.9); hill.position.copy(HILL); hill.receiveShadow = true; world.add(hill);
  const woodM = std('#4a2c18', 0.8);
  const cross = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.16), woodM); post.position.y = 1.15; cross.add(post);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.15, 0.15), woodM); bar.position.y = 1.62; cross.add(bar);
  cross.position.set(HILL.x, 1.55, HILL.z); cross.traverse(o => { o.castShadow = true; }); world.add(cross);
  // the empty tomb, its stone rolled away, glowing with morning
  const TOMB = new THREE.Vector3(14.4, 0, 0.4);
  const rock = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), std('#a8957a', 0.95));
  rock.scale.set(1.9, 1.7, 1.7); rock.position.copy(TOMB); world.add(rock);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), new THREE.MeshBasicMaterial({ color: '#ffe7a8' }));
  mouth.position.set(TOMB.x - 1.86, 0.55, TOMB.z); mouth.rotation.y = -Math.PI / 2; world.add(mouth);
  const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.26, 32), std('#8f8068', 0.9));
  stone.rotation.x = Math.PI / 2; stone.rotation.z = -0.3; stone.position.set(TOMB.x - 1.6, 0.72, TOMB.z - 1.6); world.add(stone);
  const tombGlow = glowSprite('#fff0c0', 2.6, 0); tombGlow.position.set(TOMB.x - 2.0, 0.6, TOMB.z); world.add(tombGlow);
  const tombLight = new THREE.PointLight('#ffd98a', 0, 0, 2); tombLight.position.set(TOMB.x - 2.3, 0.7, TOMB.z); world.add(tombLight);
  const sun = glowSprite('#ffe2a0', 6, 0); world.add(sun);
  // the thread: a scarlet path from the first light to the empty tomb
  const pts = [[-19.5, 0.5], [-16, -0.6], [-13, 0.7], [-10, -0.5], [-7, 0.6], [-4, -0.6], [-1, 0.5], [2, -0.4], [4.4, 0.1]].map(([x, z]) => new THREE.Vector3(x, 0.05, z));
  pts.push(new THREE.Vector3(5.6, 0.45, -0.6), new THREE.Vector3(6.9, 1.25, -1.1), new THREE.Vector3(8.0, 1.62, -1.25), new THREE.Vector3(9.2, 1.25, -1.0),
    new THREE.Vector3(10.6, 0.4, -0.3), new THREE.Vector3(11.7, 0.05, 0.2), new THREE.Vector3(12.55, 0.05, 0.4));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const SEG = 900, RAD = 8;
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, 0.07, RAD, false),
    new THREE.MeshStandardMaterial({ color: '#8a0014', emissive: new THREE.Color('#e0101e'), emissiveIntensity: 1.1, roughness: 0.5 }));
  world.add(tube);
  const tip = glowSprite('#ff7a6a', 0.9, 0); world.add(tip);
  // waypoints on the way
  const U = (x) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (curve.getPointAt(m).x < x) lo = m; else hi = m; } return lo; };
  const wps = ICONS.map(([label, draw], i) => {
    const x = -17 + i * 3.6, u = U(x), p = curve.getPointAt(u);
    const m = new THREE.MeshStandardMaterial({ map: waypointTex(label, draw), roughness: 0.7, emissive: new THREE.Color('#ffd98a'), emissiveMap: null, emissiveIntensity: 0 });
    const d = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), m); d.rotation.x = -Math.PI / 2; d.rotation.z = -Math.PI / 2;
    d.position.set(p.x, 0.04, p.z + (i % 2 ? -1.35 : 1.35)); world.add(d);
    const glow = glowSprite('#ffd36a', 1.8, 0); glow.position.set(d.position.x, 0.25, d.position.z); world.add(glow);
    return { u, m, glow };
  });
  const sunL = new THREE.DirectionalLight('#ffe2b0', 0); sunL.position.set(O.x + 20, 10, 6); sunL.target.position.copy(O); root.add(sunL, sunL.target);
  return {
    world, curve, tube, tip, wps, sky, sun, sunL, tombGlow, tombLight, mouth, cross, HILL, TOMB, SEG, RAD,
    crossU: U(8.0), tombU: 1,
    update(t, trace, dawn, dark) {
      trace = clamp(trace, 0, 1);
      tube.geometry.setDrawRange(0, Math.floor(SEG * trace) * RAD * 6);
      const p = curve.getPointAt(Math.max(0.001, trace));
      tip.position.set(p.x, p.y + 0.06, p.z); tip.material.opacity = trace > 0.001 && trace < 0.999 ? 0.9 : 0;
      for (const w of wps) { const k = smooth(w.u - 0.01, w.u + 0.03, trace); w.m.emissiveIntensity = 0.05 + 0.35 * k; w.glow.material.opacity = k * 0.45 * (1 - smooth(w.u + 0.03, w.u + 0.2, trace) * 0.6); }
      sky.material.uniforms.dawn.value = dawn; sky.material.uniforms.dark.value = dark;
      sun.position.set(26, lerp(-1.5, 4.5, dawn), 1.5); sun.material.opacity = 0.2 + 0.4 * dawn;
      const tk = smooth(0.97, 1.0, trace);
      tombGlow.material.opacity = tk * (0.2 + 0.08 * dawn); tombLight.intensity = tk * 3.5;
      mouth.material.color.set('#3a2c22').lerp(new THREE.Color('#ffe7a8'), tk);
    },
  };
}

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const CH = SPOTS.chest, LAMP = SPOTS.lamp;

  // ---------------------------------------------------------------- the room, late: candles burned low, rain softer
  set.state.power = 0; set.state.blackoutT = 99;
  set.cloth.visible = false;
  const CT = [-1.45, 0.42];
  const wood = std('#6b3d22', 0.5);
  const table = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 40), wood); top.position.y = 0.4; table.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.38, 16), wood); leg.position.y = 0.19; table.add(leg);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 30), wood); foot.position.y = 0.015; table.add(foot);
  table.position.set(CT[0], 0, CT[1]); set.root.add(table);
  set.obstacles.push([CT[0] - 0.36, 0, CT[1] - 0.36, CT[0] + 0.36, 0.44, CT[1] + 0.36]);
  const candA = candle({ h: 0.05, light: 2.6, seed: 1 }); candA.position.set(CT[0], 0.42, CT[1]); set.root.add(candA);
  const candC = candle({ h: 0.06, light: 0, seed: 7 }); candC.position.set(CT[0] - 0.18, 0.42, CT[1] + 0.1); set.root.add(candC);
  const fill = new THREE.PointLight('#ffcf86', 0, 0, 2); set.root.add(fill);
  const chest = set.chest, lid = chest.userData.lid;
  const pivot = new THREE.Group(); pivot.position.set(0, 0.48, -0.26); chest.add(pivot);
  lid.position.set(0, 0, 0.26); pivot.add(lid);
  const chestLight = new THREE.PointLight('#ffcf6a', 0, 0, 2); chestLight.position.set(0, 0.6, 0.25); chest.add(chestLight);
  const keyGlow = glowSprite('#ffd36a', 0.14, 0); keyGlow.position.set(0, 0.39, 0.27); chest.add(keyGlow);
  const innerGlow = glowSprite('#ffe9a8', 0.6, 0); innerGlow.position.set(0, 0.5, 0); chest.add(innerGlow);
  const map = mapScroll(); set.root.add(map); S.prop('map', map);
  const MS = [-0.55, -1.32], MDIR = [Math.sin(32 * D2R), Math.cos(32 * D2R)];
  const mapYaw = Math.atan2(MDIR[0], MDIR[1]) - Math.PI / 2;
  const onMap = (f, across = 0.5) => { const a = f * MAP_LEN, c = (across - 0.5) * MAP_W; return [MS[0] + MDIR[0] * a - MDIR[1] * c, MS[1] + MDIR[1] * a + MDIR[0] * c]; };
  const WP0 = onMap(WAYPOINTS[0][0], WAYPOINTS[0][1]);
  const sw = swirl({ radius: 0.3, height: 0.75 }); sw.position.set(WP0[0], 0.02, WP0[1]); set.root.add(sw);
  // the ribbon of light that lifts off the page and winds up into the room
  const rpts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * Math.PI * 2.6; rpts.push(new THREE.Vector3(WP0[0] + Math.sin(a) * (0.12 + 0.4 * u) - u * 0.2, 0.03 + u * 2.2, WP0[1] + Math.cos(a) * (0.12 + 0.4 * u) - u * 0.35)); }
  const rcurve = new THREE.CatmullRomCurve3(rpts);
  const ribbon = new THREE.Mesh(new THREE.TubeGeometry(rcurve, 300, 0.012, 8, false),
    new THREE.MeshStandardMaterial({ color: '#8a0014', emissive: new THREE.Color('#ff1424'), emissiveIntensity: 1.3, roughness: 0.5 }));
  set.root.add(ribbon);
  const rtip = glowSprite('#ff8a7a', 0.45, 0); set.root.add(rtip);
  const rglow = new THREE.PointLight('#ff5a4a', 0, 0, 2); set.root.add(rglow);
  const W0 = buildWorld(set.root);

  // ---------------------------------------------------------------- the family asleep on the couch
  const CY = 75.7, cy = CY * D2R, ax = [Math.cos(cy), -Math.sin(cy)], fw = [Math.sin(cy), Math.cos(cy)];
  const seat = (s, d = 0.08) => [SPOTS.couch.x + ax[0] * s + fw[0] * d, SPOTS.couch.z + ax[1] * s + fw[1] * d];
  const DS = seat(0.0), MO = seat(-0.62), EN = seat(0.62), BL = seat(1.02, 0.0), GL = seat(-0.12, 0.3), TR = seat(0.25, 0.85);
  const legs = { 'thigh.L': [-86, 0, 4], 'thigh.R': [-86, 0, -4], 'shin.L': [86, 0, 0], 'shin.R': [86, 0, 0] };
  S.place('dad', DS[0], DS[1], CY, { y: S.seatY('dad', 0.56) });
  S.place('mom', MO[0], MO[1], CY - 6, { y: S.seatY('mom', 0.56) });
  S.place('eternity', EN[0], EN[1], CY + 8, { y: S.seatY('eternity', 0.56) });
  S.place('blessing', BL[0], BL[1], CY + 30, { y: S.seatY('blessing', 0.72) });
  S.place('grace', GL[0], GL[1], CY - 20, { y: S.seatY('grace', 0.66) });
  S.place('truth', TR[0], TR[1], CY - 30);
  S.place('selah', 0, -9, 0); S.key('vis.selah', 0, { t: 0 });
  S.pose('truth', 'lie', { t: 0, blend: 0 });
  S.pose('dad', { ...legs, spine: [-10, 0, 0], chest: [-4, 0, 0], neck: [8, 0, -10], head: [14, 0, -16],
    armL: W('world', [GL[0] + ax[0] * -0.12, 0.86, GL[1] + ax[1] * -0.12], [0.6, -1, -0.2], [0, -80, 0]), armR: W('world', [GL[0] + ax[0] * 0.14, 0.84, GL[1] + ax[1] * 0.14], [0.6, -1, -0.2], [0, -80, 0]) }, { t: 0, blend: 0 });
  S.pose('mom', { ...legs, spine: [-2, 0, 10], chest: [0, 0, 8], neck: [6, 0, 12], head: [10, 0, 18], arms: W('hips', [0.0, 0.1, 0.3], [0.6, -0.5, -1], [0, -60, 0]) }, { t: 0, blend: 0 });
  S.pose('eternity', { ...legs, spine: [-12, 0, 0], neck: [-12, 0, 0], head: [-18, 0, 6], armL: W('hips', [0.26, 0.1, 0.28], [0.6, -0.5, -1], [0, -60, 0]), armR: W('hips', [-0.26, 0.1, 0.28], [0.6, -0.5, -1], [0, -60, 0]) }, { t: 0, blend: 0 });
  S.pose('blessing', { 'thigh.L': [-80, 0, 6], 'thigh.R': [-80, 0, -6], 'shin.L': [80, 0, 0], 'shin.R': [80, 0, 0], spine: [4, 0, -8], neck: [10, 0, -14], head: [14, 0, -18], arms: W('chest', [0.0, -0.1, 0.32], [0.6, -1, -0.2], [0, -80, 0]) }, { t: 0, blend: 0 });
  S.pose('grace', { 'thigh.L': [-80, 0, 8], 'thigh.R': [-80, 0, -2], 'shin.L': [80, 0, 0], 'shin.R': [84, 0, 0], spine: [-8, 0, 6], neck: [6, 0, 14], head: [10, 0, 18], arms: W('chest', [0.0, -0.28, 0.3], [0.6, -1, -0.2], [0, -80, 0]) }, { t: 0, blend: 0 });
  S.face(['dad', 'mom', 'eternity', 'blessing', 'grace'], 'prayer', { t: 0, blend: 0 });
  S.prop('lamp', set.lamp);
  S.hold('lamp', 'grace', 'chest', { t: 0, off: [0, -0.3, 0.22], rot: [0, 0, 0] });
  S.put('map', [CH.x, 0.36, CH.z], [0, mapYaw / D2R, 0], { t: 0, hide: true });
  S.key('glow', 0.85, { t: 0 }).key('lidOpen', 0, { t: 0 }).key('chestGlow', 0.15, { t: 0 }).key('mapU', 0, { t: 0 });

  // ---------------------------------------------------------------- 0:00 asleep
  S.sfx('rain_loop', { t: 0, gain: 0.16, dur: 70 });
  S.music('cue:thread', { t: 0.3, gain: 0.3, fadeIn: 1.5, fadeOut: 4 });
  S.cam({ pos: [-0.55, 1.35, 1.25], look: [-2.6, 0.85, 0.1], fov: 42, to: { pos: [-0.8, 1.25, 1.0] } }, { t: 0 });
  S.cam({ pos: [GL[0] + 0.95, 1.1, GL[1] + 0.75], look: [GL[0], 0.86, GL[1]], fov: 40, to: { pos: [GL[0] + 0.85, 1.08, GL[1] + 0.66] } }, { t: 2.8 });
  // the chest opens by itself
  const tO = 5.5;
  S.cam({ pos: [CH.x + 0.9, 0.95, CH.z + 1.7], look: [CH.x, 0.45, CH.z], fov: 40, to: { pos: [CH.x + 0.75, 0.9, CH.z + 1.45] } }, { t: tO - 0.6 });
  S.key('chestGlow', 0.9, { t: tO - 0.6, dur: 0.8 }).key('lidOpen', 1, { t: tO, dur: 1.6, ease: 'inOut' });
  S.sfx('creak', { t: tO, gain: 0.35 }).sfx('magic_shimmer', { t: tO + 0.4, gain: 0.3 });
  // the Map floats out and unrolls a little across the rug
  const tU = tO + 1.9;
  S.put('map', [CH.x, 0.36, CH.z], [0, mapYaw / D2R, 0], { t: tU - 0.01, hide: false });
  S.put('map', [CH.x + 0.1, 1.0, CH.z + 0.5], [0, mapYaw / D2R, 0], { t: tU, dur: 0.9, arc: 0.15, hide: false });
  S.put('map', [MS[0], 0.0, MS[1]], [0, mapYaw / D2R, 0], { t: tU + 0.9, dur: 0.8, arc: 0.12, hide: false });
  S.key('mapU', 0.6, { t: tU + 1.8, dur: 1.6, ease: 'inOut' });
  S.sfx('page_flip', { t: tU + 1.8, gain: 0.3 });
  S.cam({ pos: [0.55, 1.15, 0.35], look: [-0.45, 0.1, -1.0], fov: 50, to: { pos: [0.4, 1.05, 0.15] } }, { t: tU + 0.3 });
  // the scarlet thread lifts off the page like a ribbon of light
  const tL = tU + 3.6;
  S.key('lift', 0, { t: 0 }).key('lift', 1, { t: tL, dur: 3.2, ease: 'inOut' });
  S.sfx('harp_gliss_up', { t: tL, gain: 0.25 });
  S.cam({ pos: [0.85, 0.75, 0.75], look: [WP0[0], 0.5, WP0[1]], fov: 54, to: { pos: [0.95, 0.85, 0.95], look: [WP0[0] - 0.15, 1.35, WP0[1] - 0.3] } }, { t: tL - 0.2 });
  // Selah steps out of the glow and looks straight at us
  const tS = tL + 2.6;
  S.key('swirlK', 0, { t: 0 }).key('swirlK', 1, { t: tS - 0.6, dur: 2.0, ease: 'linear' }).key('swirl', 0, { t: 0 }).key('swirl', 1, { t: tS - 0.6, dur: 0.4 }).key('swirl', 0, { t: tS + 1.0, dur: 0.8 });
  S.key('vis.selah', 1, { t: tS }); S.key('selahScale', 0.4, { t: 0 }).key('selahScale', 1, { t: tS, dur: 0.6, ease: 'out' });
  S.place('selah', WP0[0], WP0[1], 60, { t: tS - 0.05 });
  const SP = [WP0[0] + 0.35, WP0[1] + 0.45];
  S.move('selah', SP[0], SP[1], { t: tS + 0.7, dur: 1.0, yaw: 40 });
  S.sfx('magic_sparkle_down', { t: tS, gain: 0.3 }).sfx('sheep_baa', { t: tS + 1.0, gain: 0.18 });
  const SCAM = { pos: [SP[0] + 0.62, 0.62, SP[1] + 0.95], look: [SP[0], 0.52, SP[1]], fov: 34 };
  S.cam({ ...SCAM, pos: [SP[0] + 0.9, 0.75, SP[1] + 1.4] }, { t: tS - 0.1 });
  S.look('selah', SCAM.pos, { t: tS + 1.7 });
  const l218 = S.at(tS + 2.4).line(218, { cam: { ...SCAM, to: { pos: [SP[0] + 0.56, 0.6, SP[1] + 0.85] } }, face: 'happy', energy: 0.5, look: false });

  // ---------------------------------------------------------------- the thread through the whole story
  // Selah steps into the Map's world as a guide: the whole road from above, then Bethlehem, the cross under a dark sky,
  // and the empty tomb at sunrise, each with Selah in the shot.
  const w = (x, y, z) => [O.x + x, y, O.z + z];
  const wp = (u, dx = 0, dz = 0) => { const p = W0.curve.getPointAt(u); return [O.x + p.x + dx, O.z + p.z + dz]; };
  const SB = wp(W0.wps[5].u, 0.85, 1.05), BD = wp(W0.wps[5].u, 0, -1.35);
  const SC = w(3.9, 0, 0.9), ST0 = w(10.55, 0, 1.6), ST = w(10.8, 0, 0.8), MOUTH = w(12.5, 0.6, 0.4);
  const tB = l218.t1 + 0.4;
  S.gfx('wash', { t: tB - 0.7, dur: 1.4, in: 0.7, out: 0.7, color: '#fff1c8' });
  S.key('dio', 0, { t: 0 }).key('dio', 1, { t: tB });
  S.sfx('whoosh', { t: tB - 0.6, gain: 0.3, rate: 0.8 });
  S.key('selahScale', 1.8, { t: tB });
  S.place('selah', SB[0], SB[1], [SB[0] - 2.2, SB[1] + 3.6], { t: tB }); S.look('selah', null, { t: tB - 0.05 });
  // the whole road from above: the first light at one end, the hill and the tomb at the other
  S.cam({ free: true, pos: w(-4, 9.5, 14.5), look: w(-1.5, 0, -1), fov: 54, to: { pos: w(-6, 7.5, 12), look: w(-4.5, 0, -0.6) } }, { t: tB - 0.05 });
  const l219 = S.at(tB + 0.45).line(219, { face: 'happy', energy: 0.55, look: false });
  const tJes = at(l219, 219, /Jesus/), tSon = at(l219, 219, /Son/i);
  S.key('dioFollow', 0, { t: 0 }).key('dioFollow', 1, { t: tJes + 0.55 }).key('dioFollow', 0, { t: tSon - 0.25 });
  S.key('trace', 0, { t: 0 }).key('trace', 0.035, { t: tB, dur: 0.1 }).key('trace', W0.wps[5].u + 0.02, { t: tB + 0.3, dur: tSon - tB + 0.2, ease: 'inOut' });
  S.key('trace', W0.wps[5].u + 0.07, { t: tSon + 0.6, dur: l219.t1 - tSon + 0.3, ease: 'linear' });
  // Bethlehem: Selah beside the road as the thread reaches the star
  const CB = w(SB[0] - O.x - 2.3, 1.15, SB[1] - O.z + 3.3);
  S.cam({ free: true, pos: CB, look: [(SB[0] + BD[0]) / 2, 0.55, (SB[1] + BD[1]) / 2 - 0.2], fov: 33, to: { pos: [CB[0] + 0.35, 1.05, CB[2] - 0.45] } }, { t: tSon - 0.25 });
  S.look('selah', CB, { t: tSon - 0.3 });
  S.sfx('magic_shimmer', { t: tSon, gain: 0.2 });
  S.key('dawn', 0.05, { t: 0 });
  // the cross, under a dark sky
  const l220 = S.at(l219.t1 + 0.4).line(220, { face: 'calm', energy: 0.5, look: false });
  const tDark = at(l220, 220, /dark/i), tDied = at(l220, 220, /died/i), tRose = at(l220, 220, /rose/i), tWho = at(l220, 220, /whoever/i), tFor = at(l220, 220, /forgiven/i);
  S.place('selah', SC[0], SC[1], [O.x + 8, O.z - 1.5], { t: l220.t0 - 0.3 }); S.look('selah', w(8, 3.0, -1.5), { t: l220.t0 - 0.35 });
  S.cam({ free: true, pos: w(1.5, 1.05, 2.7), look: w(7.4, 2.5, -1.3), fov: 44, to: { pos: w(1.9, 1.0, 2.4) } }, { t: l220.t0 - 0.3 });
  S.key('dark', 0, { t: 0 }).key('dark', 0.75, { t: tDark - 0.7, dur: 1.2 }).key('dark', 0, { t: tRose - 0.35, dur: 1.1 });
  S.key('trace', W0.crossU, { t: l220.t0 - 0.1, dur: tDied - l220.t0 + 0.2, ease: 'inOut' });
  S.cam({ free: true, pos: w(5.0, 0.95, 1.6), look: w(8.0, 2.95, -1.5), fov: 42, to: { pos: w(5.35, 0.9, 1.25) } }, { t: tDied - 0.45 });
  S.sfx('timpani_roll_hit', { t: tDied - 0.9, gain: 0.12 });
  // the empty tomb at sunrise
  S.place('selah', ST0[0], ST0[1], [MOUTH[0], MOUTH[2]], { t: tDied - 0.45 }); S.look('selah', MOUTH, { t: tDied - 0.5 });
  S.key('trace', 1, { t: tDied + 0.5, dur: tRose - tDied - 0.4, ease: 'inOut' });
  S.cam({ free: true, pos: w(9.75, 1.0, 3.9), look: w(12.0, 0.72, 0.5), fov: 42, to: { pos: w(9.95, 0.98, 3.6) } }, { t: tRose - 0.4 });
  S.move('selah', ST[0], ST[1], { t: tRose - 0.1, dur: 0.9, yaw: [MOUTH[0], MOUTH[2]] });
  S.key('dawn', 1, { t: tRose - 0.2, dur: 3.2, ease: 'out' });
  S.sfx('heavenly_choir_chord', { t: tRose, gain: 0.18 }).sfx('cymbal_swell_reveal', { t: tRose - 1.0, gain: 0.12 });
  // "whoever trusts Him": Selah turns from the tomb to us
  const CG = w(ST[0] - O.x - 1.55, 1.0, ST[1] - O.z + 0.4);
  S.cam({ free: true, pos: CG, look: [ST[0] + 0.05, 0.82, ST[1]], fov: 34, to: { pos: [CG[0] + 0.15, 0.98, CG[2] - 0.04] } }, { t: tWho - 0.2 });
  S.turn('selah', [CG[0], CG[2]], { t: tWho - 0.1, dur: 0.5 }); S.look('selah', CG, { t: tWho });
  S.face('selah', 'happy', { t: tFor - 0.4 });
  const tBack = l220.t1 + 0.9;
  S.gfx('wash', { t: tBack - 0.7, dur: 1.4, in: 0.7, out: 0.7, color: '#fff1c8' });
  S.key('dio', 0, { t: tBack });
  S.key('selahScale', 1, { t: tBack });
  S.place('selah', SP[0], SP[1], [SCAM.pos[0], SCAM.pos[2]], { t: tBack }); S.look('selah', SCAM.pos, { t: tBack });

  // ---------------------------------------------------------------- back in the room: the invitation
  S.key('lift', 0.0, { t: tBack });
  S.cam({ ...SCAM, pos: [SP[0] + 0.5, 0.6, SP[1] + 0.82], to: { pos: [SP[0] + 0.45, 0.59, SP[1] + 0.74] } }, { t: tBack - 0.05 });
  const l221 = S.at(tBack + 0.6).line(221, { face: 'calm', energy: 0.45, look: false });
  const a = wi(221, /For/), b = wi(221, /saved/i, a) + 1;
  S.gfx('verse', { t: l221.t0 + word(221, a) - 0.3, dur: word(221, b - 1) - word(221, a) + 2.0, text: 'For whosoever shall call upon the name of the Lord shall be saved.', ref: 'Romans 10:13', words: vw(221, a, b, 0.3) });
  S.cam({ ...SCAM, pos: [SP[0] + 0.85, 0.72, SP[1] + 1.3] }, { t: at(l221, 221, /For/) - 0.3 });
  const l222 = S.at(l221.t1 + 0.6).line(222, { cam: { ...SCAM, pos: [SP[0] + 0.58, 0.6, SP[1] + 0.9] }, face: 'happy', energy: 0.5, look: false });
  S.gest('selah', 'nod', { t: l222.t1 - 0.3, dur: 0.6 });
  // Selah smiles and steps back into the Map's light
  const tE = l222.t1 + 0.9;
  S.cam({ pos: [0.65, 1.2, 0.85], look: [WP0[0] - 0.1, 0.4, WP0[1]], fov: 46, to: { pos: [0.5, 1.25, 0.7] } }, { t: tE - 0.2 });
  S.turn('selah', [WP0[0], WP0[1]], { t: tE, dur: 0.4 });
  S.move('selah', WP0[0], WP0[1], { t: tE + 0.4, dur: 0.9 });
  S.key('swirl', 1, { t: tE + 0.9, dur: 0.3 }).key('swirlK', 0, { t: tE + 0.8 }).key('swirlK', 1, { t: tE + 0.9, dur: 2.0, ease: 'linear' }).key('swirl', 0, { t: tE + 2.2, dur: 0.8 });
  S.key('selahScale', 0.3, { t: tE + 1.2, dur: 0.6 }).key('vis.selah', 0, { t: tE + 1.85 });
  S.sfx('harp_gliss_down', { t: tE + 1.0, gain: 0.25 });
  S.key('mapU', 0, { t: tE + 2.2, dur: 1.4, ease: 'inOut' });
  // the lamp keeps glowing in Grace's arms
  S.cam({ pos: [GL[0] + 0.85, 1.12, GL[1] + 0.72], look: [GL[0], 0.86, GL[1]], fov: 42, to: { pos: [GL[0] + 1.05, 1.22, GL[1] + 0.92] } }, { t: tE + 3.4 });
  S.gfx('wash', { t: tE + 5.2, dur: 2.0, in: 1.4, out: 0.01, color: '#140e10', amt: 1 });
  S.at(tE + 6.6);
  S.end();

  // ---------------------------------------------------------------- per frame
  const tmp = new THREE.Vector3();
  S.every((t, Sc) => {
    const st = set.state; st.power = 0; st.blackoutT = 99; st.flash = 0;
    candA.userData.update(t, 1); candC.userData.update(t + 3, 1);
    set.lamp.userData.set({ glow: Sc.val('glow', t, 0.85), rainbow: 0, sweep: 0, spark: -1, smoke: -1, flicker: 0, t });
    // the lamp sits in Grace's lap: a softer, shorter-reaching light keeps her dress from blowing out
    { const Ll = set.lamp.userData.light; Ll.decay = 1.0; Ll.intensity *= 0.55; set.lamp.userData.glassM.emissiveIntensity *= 0.5; }
    const cg = Sc.val('chestGlow', t, 0), op = Sc.val('lidOpen', t, 0);
    chest.userData.seam.material.opacity = cg * (1 - op);
    keyGlow.material.opacity = cg * 0.8 * (1 - op);
    innerGlow.material.opacity = op * 0.35 * cg;
    chestLight.intensity = cg * (0.4 + 0.6 * op);
    pivot.rotation.x = -1.75 * op;
    map.userData.update(t, { u: Sc.val('mapU', t, 0), pulse: 0.6, blaze: 0, race: -1 });
    sw.userData.update(t, Sc.val('swirlK', t, 0), Sc.val('swirl', t, 0));
    const lf = Sc.val('lift', t, 0);
    ribbon.visible = lf > 0.001;
    ribbon.geometry.setDrawRange(0, Math.floor(300 * lf) * 8 * 6);
    const rp = rcurve.getPointAt(Math.max(0.001, lf));
    rtip.position.copy(rp); rtip.material.opacity = lf > 0.001 && lf < 0.999 ? 0.8 : 0.35 * (lf >= 0.999 ? 1 : 0);
    rglow.position.copy(rp); rglow.intensity = lf > 0.001 ? 1.2 : 0;
    Sc.chars.selah.root.scale.setScalar(Sc.val('selahScale', t, 1));
    W0.update(t, Sc.val('trace', t, 0), Sc.val('dawn', t, 0), Sc.val('dark', t, 0));
  });
  S.after((t, Sc) => {
    const Lt = set.lights, dio = Sc.val('dio', t, 0) > 0.5;
    Lt.key.intensity = 0; Lt.key.visible = false;
    if (!dio) {
      Lt.hemi.color.set('#5a68b8').lerp(new THREE.Color('#c99a6e'), 0.45); Lt.hemi.groundColor.set('#2a1e24'); Lt.hemi.intensity = 0.48;
      Lt.rim.intensity = 0.45; Lt.rim.color.set('#8fa6e8'); Lt.windowLight.intensity = 0.8;
      W0.sunL.intensity = 0;
      set.lamp.getWorldPosition(tmp);
      fill.position.set(tmp.x + 0.9, tmp.y + 0.85, tmp.z + 0.25); fill.intensity = 2.0;
      return;
    }
    // inside the parchment world
    const dawn = Sc.val('dawn', t, 0), dark = Sc.val('dark', t, 0);
    Lt.hemi.color.set('#ffe6c4'); Lt.hemi.groundColor.set('#7a5a34'); Lt.hemi.intensity = (0.7 + 0.4 * dawn) * (1 - 0.5 * dark);
    Lt.rim.intensity = 0; Lt.windowLight.intensity = 0; fill.intensity = 0;
    W0.sunL.intensity = (0.5 + 1.4 * dawn) * (1 - 0.5 * dark);
    if (Sc.val('dioFollow', t, 0) < 0.5) return;
    const cam = Sc.stage.camera;
    const p = W0.curve.getPointAt(clamp(Sc.val('trace', t, 0), 0.001, 1)).clone().add(O);
    const pos = p.clone().add(new THREE.Vector3(-2.1, 1.0, 1.65)), look = p.clone().add(new THREE.Vector3(2.2, 0.05, -0.35));
    cam.position.copy(pos); cam.lookAt(look); cam.fov = 50; cam.updateProjectionMatrix();
  });
}
