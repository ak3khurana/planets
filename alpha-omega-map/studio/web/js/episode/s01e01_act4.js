// S01E01 Act Four: home. The kids tumble back onto the rug the same second they left. Selah in the open chest; the Map
// rolls itself up. Mom's candles. "Will you read me page three?" The LED was in backwards; Blessing does the countdown;
// the Sunrise Lamp fills the room. Dad comes in from the rain. Later, on the couch, the gospel: Romans 3:23, John 8:12,
// John 1:29. Grace does not make a profession of faith here. The prayer, "page three", and Grandpa's handwriting.
import * as THREE from 'three';
import { SPOTS, booklet } from '../sets/livingroom.js';
import { glowSprite, std, canvasTex, smooth, clamp, lerp } from '../kit.js';
import { candle, mapScroll, swirl, MAP_LEN } from '../props.js';

export const set = 'livingroom';
export const cast = ['dad', 'mom', 'eternity', 'blessing', 'grace', 'truth', 'selah'];

const D2R = Math.PI / 180;
const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
function aim(from, to) {
  const d = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const e = new THREE.Euler().setFromQuaternion(q);
  return [e.x / D2R, e.y / D2R, e.z / D2R];
}

// the page of the Map that Dad sees in the chest: Day One, the scarlet thread, and a margin note in a hand he knows
function marginPage() {
  const tex = canvasTex(1024, 540, (g, w, h) => {
    const grd = g.createRadialGradient(w * 0.45, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.7);
    grd.addColorStop(0, '#f6e7c3'); grd.addColorStop(1, '#d9bb84'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,80,30,0.35)'; g.lineWidth = 6; g.strokeRect(30, 30, w - 60, h - 60);
    // the scarlet thread
    g.strokeStyle = '#b3122a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, h * 0.5);
    g.bezierCurveTo(w * 0.2, h * 0.3, w * 0.35, h * 0.62, w * 0.5, h * 0.46); g.bezierCurveTo(w * 0.65, h * 0.32, w * 0.8, h * 0.6, w + 10, h * 0.42); g.stroke();
    // waypoint one: a sunburst
    const cx = w * 0.3, cy = h * 0.42;
    g.fillStyle = '#e8b53a'; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - 0.08) * 70, cy + Math.sin(a - 0.08) * 70); g.lineTo(cx + Math.cos(a + 0.08) * 70, cy + Math.sin(a + 0.08) * 70); g.fill(); }
    g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.fillStyle = '#ffd860'; g.fill(); g.strokeStyle = '#8a5a14'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#5a3412'; g.font = '700 34px Lora'; g.textAlign = 'center'; g.fillText('1', cx, cy + 12);
    g.font = '700 30px Lora'; g.fillText('DAY ONE', cx, cy + 118);
    g.font = 'italic 400 30px Lora'; g.fillText('"Let there be light"', cx + 250, cy - 120);
    // the margin note, in fountain-pen brown
    g.save(); g.translate(w * 0.56, h - 78); g.rotate(-0.04);
    g.fillStyle = '#4a2a10'; g.textAlign = 'left'; g.font = 'italic 500 62px Lora'; g.fillText('Light.', 0, 0);
    g.font = 'italic 400 42px Lora'; g.fillText('1958', 200, 6);
    g.strokeStyle = '#4a2a10'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-6, 18); g.quadraticCurveTo(120, 30, 300, 16); g.stroke();
    g.restore();
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: new THREE.Color('#ffd98a'), emissiveMap: tex, emissiveIntensity: 0.0 });
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.43), m); page.rotation.x = -Math.PI / 2;
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.43, 20), std('#d9bb84', 0.8)); roll.rotation.x = Math.PI / 2; roll.position.set(0.43, 0.03, 0);
  const g = new THREE.Group(); g.add(page, roll); g.userData.mat = m;
  return g;
}

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const verse = (l, n, re0, re1, text, ref, tail = 1.6, from = 0) => {
    const a = wi(n, re0, from), b = wi(n, re1, a) + 1;
    S.gfx('verse', { t: l.t0 + word(n, a) - 0.3, dur: word(n, b - 1) - word(n, a) + tail + 0.6, text, ref, words: vw(n, a, b, 0.3) });
  };
  const LAMP = SPOTS.lamp, lampTop = [LAMP.x, LAMP.y + 0.12, LAMP.z];
  const KIDS = ['eternity', 'blessing', 'grace'];

  // ---------------------------------------------------------------- the room: power still out, a storm, candles
  set.state.power = 0; set.state.blackoutT = 99;
  set.lamp.userData.set({});
  set.cloth.visible = false;
  const CT = [-1.45, 0.42];
  const wood = std('#6b3d22', 0.5);
  const table = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 40), wood); top.position.y = 0.4; table.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.38, 16), wood); leg.position.y = 0.19; table.add(leg);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 30), wood); foot.position.y = 0.015; table.add(foot);
  table.traverse(o => { o.castShadow = o.receiveShadow = true; });
  table.position.set(CT[0], 0, CT[1]); set.root.add(table);
  set.obstacles.push([CT[0] - 0.36, 0, CT[1] - 0.36, CT[0] + 0.36, 0.44, CT[1] + 0.36]);
  const candA = candle({ light: 2.9, decay: 1.3, seed: 1 }); candA.position.set(CT[0], 0.42, CT[1]); set.root.add(candA);
  candA.userData.light.castShadow = true;
  candA.userData.light.shadow.mapSize.set(512, 512); candA.userData.light.shadow.radius = 6; candA.userData.light.shadow.bias = -0.002;
  const candB = candle({ light: 2.2, seed: 2, h: 0.1, lightY: 0.25 }); candB.position.set(1.92, 0.88, -2.08); set.root.add(candB);
  // Mom's armful: three more candles that she sets on the table and lights (one real light, the rest glow)
  const newC = [candle({ h: 0.16, light: 1.8, decay: 1.3, seed: 7 }), candle({ h: 0.09, light: 0, seed: 8 }), candle({ h: 0.13, light: 0, seed: 9, color: '#f2e2c4' })];
  const NC = [[CT[0] - 0.18, 0.42, CT[1] + 0.1], [CT[0] + 0.15, 0.42, CT[1] + 0.16], [CT[0] + 0.05, 0.42, CT[1] - 0.2]];
  newC.forEach((c, i) => { set.root.add(c); S.prop('c' + i, c); });
  const bundle = new THREE.Group();
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.15 + i * 0.02, 14), std(['#e6cfa0', '#f2e2c4', '#e6cfa0', '#ead7b0'][i], 0.6)); w.position.set(-0.05 + i * 0.033, 0, (i % 2) * 0.02); w.rotation.z = (i - 1.5) * 0.12; bundle.add(w); }
  set.root.add(bundle); S.prop('bundle', bundle);
  const lighter = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.06, 0.012), std('#c0392b', 0.4)); set.root.add(lighter); S.prop('lighter', lighter);
  const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 16), std('#2f6fb0', 0.35, { metalness: 0.4 })); thermos.castShadow = true; set.root.add(thermos); S.prop('thermos', thermos);
  const book = booklet(); set.root.add(book); S.prop('book', book);
  S.prop('lamp', set.lamp).prop('iron', set.iron).prop('torch', set.torch);
  // a warm fill that rides with the Sunrise Lamp once it works, so it really does fill the room
  const fill = new THREE.PointLight('#ffcf86', 0, 0, 2); set.root.add(fill);
  const lampSmoke = glowSprite('#d8d2c8', 0.05, 0); lampSmoke.material.blending = THREE.NormalBlending; set.root.add(lampSmoke);

  // the cedar chest, open, the Map's light inside
  const chest = set.chest, lid = chest.userData.lid, CH = SPOTS.chest;
  const pivot = new THREE.Group(); pivot.position.set(0, 0.48, -0.26); chest.add(pivot);
  lid.position.set(0, 0, 0.26); pivot.add(lid);
  const chestLight = new THREE.PointLight('#ffcf6a', 0, 0, 2); chestLight.position.set(0, 0.55, 0.2); chest.add(chestLight);
  const innerGlow = glowSprite('#ffe9a8', 0.5, 0); innerGlow.position.set(0, 0.42, 0); chest.add(innerGlow);
  const page = marginPage(); page.position.set(0, 0.447, 0.0); page.visible = false; chest.add(page);
  const selahGlow = glowSprite('#fff1c4', 0.8, 0); set.root.add(selahGlow);
  // the Map lies unrolled across the rug exactly as they left it
  const map = mapScroll(); set.root.add(map); S.prop('map', map);
  const MS = [-0.55, -1.32], MDIR = [Math.sin(32 * D2R), Math.cos(32 * D2R)];
  const mapYaw = Math.atan2(MDIR[0], MDIR[1]) - Math.PI / 2;
  S.put('map', [MS[0], 0.0, MS[1]], [0, mapYaw / D2R, 0], { t: 0 });
  // gold sparkles: the heap lands in a swirl; gold dust glitters on Grace's yellow boots
  const HEAP = [-0.05, -0.35];
  const sw = swirl({ radius: 0.7, height: 1.2, n: 90 }); sw.position.set(HEAP[0], 0.02, HEAP[1]); set.root.add(sw);
  const burst = glowSprite('#fff3c8', 2.2, 0); burst.position.set(HEAP[0], 0.5, HEAP[1]); set.root.add(burst);
  const dust = []; for (let i = 0; i < 10; i++) { const s = glowSprite(i % 3 ? '#ffd860' : '#fff6d0', 0.035, 0); set.root.add(s); dust.push(s); }
  const drips = []; for (let i = 0; i < 12; i++) { const s = glowSprite('#cfe2ff', 0.022, 0); set.root.add(s); drips.push(s); }

  // ---------------------------------------------------------------- blocking
  const P0 = { grace: [-0.1, -0.5], blessing: [-0.8, -0.15], eternity: [0.6, -0.75], truth: [-0.35, 0.2] };
  S.place('grace', P0.grace[0], P0.grace[1], 20, { y: 1.0 });
  S.place('blessing', P0.blessing[0], P0.blessing[1], 60, { y: 1.1 });
  S.place('eternity', P0.eternity[0], P0.eternity[1], -30, { y: 1.2 });
  S.place('truth', P0.truth[0], P0.truth[1], 150, { y: 0.9 });
  S.place('selah', CH.x, CH.z + 0.02, 0, { y: 0.28 });
  S.place('mom', -4.6, -1.3, 90); S.place('dad', -4.6, -1.2, 90);
  S.key('vis.mom', 0, { t: 0 }).key('vis.dad', 0, { t: 0 });
  S.pose('selah', 'stand', { t: 0, blend: 0 });
  S.face(KIDS, 'surprised', { t: 0, blend: 0 });
  S.put('book', [0.15, 0.02, 0.05], [90, 0, 35], { t: 0 });
  for (let i = 0; i < 3; i++) S.put('c' + i, [0, -5, 0], [0, 0, 0], { t: 0 });
  S.put('bundle', [0, -5, 0], [0, 0, 0], { t: 0 }).put('lighter', [0, -5, 0], [0, 0, 0], { t: 0 }).put('thermos', [0, -5, 0], [0, 0, 0], { t: 0 });
  S.put('lamp', [LAMP.x, LAMP.y, LAMP.z], [0, 0, 0], { t: 0 });
  const restIron = { pos: [1.55, 0.885, -2.05], rot: aim([1.55, 0.885, -2.05], [1.7, 0.9, -2.08]) };
  S.put('iron', restIron.pos, restIron.rot, { t: 0 });
  S.put('torch', [1.75, 0.91, -1.82], [0, 23, 0], { t: 0 });
  S.key('candleA', 1, { t: 0 }).key('chestGlow', 1, { t: 0 }).key('lidOpen', 1, { t: 0 }).key('mapU', 1, { t: 0 });
  S.key('warm', 0, { t: 0 }).key('glow', 0, { t: 0 }).key('rainbow', 0, { t: 0 }).key('sweep', -1.3, { t: 0 });

  // ---------------------------------------------------------------- 0:00 FOOMP. A heap of kids in golden sparkles
  S.gfx('wash', { t: 0, dur: 1.0, in: 0, out: 0.9, color: '#fff3c8' });
  S.sfx('rain_loop', { t: 0, gain: 0.26, dur: 260 });
  S.sfx('magic_sparkle_down', { t: 0.05, gain: 0.55 }).sfx('whoosh', { t: 0.1, gain: 0.55, rate: 0.85 });
  S.key('burst', 0.9, { t: 0 }).key('burst', 0, { t: 0.2, dur: 1.6 });
  S.key('swirlK', 0, { t: 0 }).key('swirlK', 1, { t: 0, dur: 3.5, ease: 'linear' }).key('swirl', 1, { t: 0 }).key('swirl', 0, { t: 1.8, dur: 1.8 });
  const drop = { eternity: 0.2, blessing: 0.32, grace: 0.44, truth: 0.58 };
  for (const [n, t0] of Object.entries(drop)) {
    S.move(n, P0[n][0], P0[n][1], { t: t0, dur: 0.3, y: 0, mode: 'slide' });
    S.sfx('bonk', { t: t0 + 0.28, gain: 0.25, rate: 0.6 + (t0 * 2) % 0.4 });
  }
  S.pose('eternity', { ...{}, spine: [-22, 0, 0], chest: [-8, 0, 0], head: [10, 0, 0], 'thigh.L': [-60, 0, 14], 'thigh.R': [-50, 0, -16], 'shin.L': [70, 0, 0], 'shin.R': [96, 0, 0],
    arms: W('hips', [0.32, -0.05, -0.28], [0.6, -0.3, 1], [0, -40, 0]), rootYrel: -0.86 }, { t: 0.45, blend: 0.2 });
  S.pose('blessing', { spine: [-10, 0, 0], head: [6, 0, 8], 'thigh.L': [-70, 0, 20], 'thigh.R': [-40, 0, -12], 'shin.L': [60, 0, 0], 'shin.R': [110, 0, 0],
    arms: W('hips', [0.3, 0.0, -0.22], [0.6, -0.3, 1], [0, -40, 0]), rootYrel: -0.86 }, { t: 0.55, blend: 0.2 });
  S.pose('grace', 'sitFloor', { t: 0.7, blend: 0.2 });
  S.pose('truth', 'lie', { t: 0.8, blend: 0.2 });
  S.cam({ pos: [1.05, 1.65, 2.2], look: [-0.25, 0.35, -0.75], fov: 46, to: { pos: [0.95, 1.55, 1.95] } }, { t: 0 });
  S.gest(KIDS, 'flinch', { t: 0.5, dur: 0.6 });
  S.look(KIDS, [HEAP[0], 1.4, HEAP[1]], { t: 0.8 });
  // the heap from the floor: same candle, same storm
  S.cam({ pos: [0.5, 0.82, 0.75], look: [-0.2, 0.5, -0.5], fov: 50, to: { pos: [0.45, 0.8, 0.62] } }, { t: 1.6 });
  S.look('grace', [-0.1, 0.0, -0.6], { t: 1.7 }).face('grace', 'awe', { t: 1.7 });
  S.gest('truth', 'wag', { t: 1.4, dur: 2.5 });
  S.sfx('thunder_far', { t: 1.9, gain: 0.35 });
  S.look('blessing', 'grace', { t: 2.0 }).look('eternity', [-1.2, 1.2, -2.6], { t: 2.1 });

  // ---------------------------------------------------------------- Selah in the open chest
  S.music('cue:selah', { t: 2.4, gain: 0.2, fadeIn: 1.2, dur: 11, fadeOut: 2.5 });
  S.key('selahLit', 1, { t: 0 });
  S.look(KIDS, 'selah', { t: 2.7 }).look('truth', 'selah', { t: 2.9 });
  S.face(KIDS, 'joy', { t: 3.0 });
  S.look('selah', 'grace', { t: 2.8 });
  S.cam({ pos: [CH.x + 0.95, 0.62, CH.z + 1.25], look: [CH.x - 0.08, 0.62, CH.z], fov: 38 }, { t: 2.7 });
  const l176 = S.at(3.3).line(176, { cam: { pos: [CH.x + 0.35, 0.72, CH.z + 1.05], look: [CH.x, 0.66, CH.z], fov: 34, to: { pos: [CH.x + 0.3, 0.71, CH.z + 0.92] } }, face: 'happy', energy: 0.6, look: false });
  S.look('selah', 'blessing', { t: l176.t0 + 0.8 }).look('selah', 'eternity', { t: l176.t0 + 1.5 });
  S.gest('selah', 'nod', { t: l176.t1 - 0.4, dur: 0.6 });
  // Selah steps back into the light and is gone
  const tGo = l176.t1 + 0.4;
  S.cam({ pos: [CH.x + 0.9, 0.85, CH.z + 1.6], look: [CH.x, 0.55, CH.z], fov: 42 }, { t: tGo - 0.1 });
  S.move('selah', CH.x, CH.z - 0.15, { t: tGo, dur: 0.7, y: 0.2 });
  S.key('selahScale', 1, { t: 0 }).key('selahScale', 0.25, { t: tGo + 0.3, dur: 0.6 }).key('vis.selah', 0, { t: tGo + 0.9 });
  S.key('selahLit', 2.2, { t: tGo, dur: 0.5 }).key('selahLit', 0, { t: tGo + 0.6, dur: 0.6 });
  S.sfx('harp_gliss_up', { t: tGo, gain: 0.4 }).sfx('magic_shimmer', { t: tGo + 0.3, gain: 0.4 });
  S.face('grace', 'happy', { t: tGo + 0.8 });
  // the scroll rolls itself up and floats home into the chest
  const tR = tGo + 1.4;
  S.cam({ pos: [0.95, 1.2, 1.0], look: [-0.3, 0.0, -0.75], fov: 52, to: { pos: [0.75, 1.1, 0.8], look: [-0.45, 0.1, -1.05] } }, { t: tR - 0.2 });
  S.key('mapU', 0, { t: tR, dur: 1.6, ease: 'inOut' });
  S.sfx('harp_gliss_down', { t: tR, gain: 0.35 }).sfx('page_flip', { t: tR + 1.4, gain: 0.4 });
  S.look(KIDS, [MS[0], 0.0, MS[1]], { t: tR + 0.2 });
  S.put('map', [MS[0], 0.0, MS[1]], [0, mapYaw / D2R, 0], { t: tR + 1.7 });
  S.put('map', [CH.x, 0.36, CH.z], [0, mapYaw / D2R, 0], { t: tR + 1.9, dur: 1.1, arc: 0.4 });
  S.put('map', [CH.x, 0.36, CH.z], [0, mapYaw / D2R, 0], { t: tR + 3.05, hide: true });
  S.key('pageOn', 0, { t: 0 }).key('pageOn', 1, { t: tR + 3.0 });
  S.sfx('magic_sparkle_down', { t: tR + 2.8, gain: 0.3 });
  S.key('chestGlow', 0.35, { t: tR + 3.0, dur: 1.5 });
  S.look(KIDS, [CH.x, 0.5, CH.z], { t: tR + 2.2 });

  // ---------------------------------------------------------------- Mom: "Found them!"
  const tM = tR + 3.3;
  S.key('vis.mom', 1, { t: tM - 0.5 });
  S.place('mom', -3.75, -1.3, 90, { t: tM - 0.5 });
  S.pose('mom', 'carry', { t: tM - 0.5, blend: 0 });
  S.hold('bundle', 'mom', 'chest', { t: tM - 0.5, off: [0.0, -0.08, 0.24], rot: [0, 0, 90] });
  S.sfx('footsteps_wood', { t: tM - 0.3, gain: 0.35, dur: 2.2 });
  S.move('mom', -2.45, -0.95, { t: tM - 0.4, dur: 1.6 });
  S.music('cue:home', { t: tM - 0.2, gain: 0.24, fadeIn: 0.3, dur: 19, fadeOut: 2 });
  const l177 = S.at(tM).line(177, { cam: { pos: [-1.0, 1.35, 0.4], look: [-2.9, 1.25, -1.1], fov: 42 }, face: 'joy', energy: 1.0, look: false });
  S.look('mom', [-1.0, 1.3, 0.0], { t: tM }).face(KIDS, 'surprised', { t: tM + 0.2 }).look(KIDS, 'mom', { t: tM + 0.1 });
  // she stops; looks at the heap of kids
  S.turn('mom', [HEAP[0], HEAP[1]], { t: l177.t1 + 0.4, dur: 0.5 });
  S.look('mom', [HEAP[0], 0.4, HEAP[1]], { t: l177.t1 + 0.4 });
  S.cam({ pos: [-1.0, 0.62, 0.7], look: [-2.45, 1.3, -0.95], fov: 40 }, { t: l177.t1 + 0.3 });
  const l178 = S.at(l177.t1 + 1.1).line(178, { face: 'thinking', energy: 0.7, look: false });
  S.gest('mom', 'tilt', { t: l178.t0 + 0.3, dur: 0.8 });
  // Grace from Mom's side of the heap, low (the camera here before sat inside Blessing, who lies between them)
  const l179 = S.line(179, { cam: { pos: [-0.99, 0.62, -0.96], look: [-0.1, 0.45, -0.42], fov: 36, to: { pos: [-0.92, 0.6, -0.9] } }, face: 'sheepish', energy: 0.6, to: 'mom', gap: 0.15 });
  S.gest('grace', 'tilt', { t: l179.t0 + 0.4, dur: 0.8 });
  S.pose('eternity', { spine: [-30, 0, 0], chest: [-10, 0, 0], head: [16, 0, 0], 'thigh.L': [-50, 0, 10], 'thigh.R': [-55, 0, -10], 'shin.L': [80, 0, 0], 'shin.R': [80, 0, 0],
    armL: W('hips', [0.25, 0.12, -0.1], [0.6, -0.3, 1], [0, -40, 0]), armR: W('head', [-0.12, 0.08, -0.08], [0.3, 1, -0.3], [0, 0, 0]), rootYrel: -0.86 }, { t: l179.t1, blend: 0.4 });
  const l180 = S.line(180, { cam: { pos: [0.05, 0.8, -0.05], look: [0.6, 0.62, -0.75], fov: 38 }, face: 'sheepish', energy: 0.6, to: 'mom' });
  // Mom narrows her eyes. Truth wags. Mom shrugs, and lights the candles.
  const tN = l180.t1 + 0.2;
  S.cam({ frame: 'mom', size: 'MCU', side: 20, height: 0 }, { t: tN });
  S.face('mom', 'mischief', { t: tN }).gest('truth', 'wag', { t: tN + 0.4, dur: 1.5 });
  S.sfx('dog_whine', { t: tN + 0.5, gain: 0.2, rate: 1.3 });
  S.gest('mom', 'shrugG', { t: tN + 1.3, dur: 0.8 }).face('mom', 'happy', { t: tN + 1.5 });
  S.move('mom', CT[0] - 0.1, CT[1] - 0.6, { t: tN + 2.0, dur: 1.2, yaw: 10 });
  S.pose('mom', { spine: [18, 0, 0], chest: [10, 0, 0], head: [14, 0, 0], arms: W('world', [CT[0] - 0.02, 0.62, CT[1] - 0.12], [0.6, -1, -0.2], [0, -80, 0]) }, { t: tN + 3.0, blend: 0.4 });
  S.look('mom', [CT[0], 0.45, CT[1]], { t: tN + 3.0 });
  NC.forEach((p, i) => S.put('c' + i, p, [0, 0, 0], { t: tN + 3.2 + i * 0.25 }));
  S.put('bundle', [0, -5, 0], [0, 0, 0], { t: tN + 3.2 });
  S.hold('lighter', 'mom', 'R', { t: tN + 3.3, off: [0, -0.06, 0.03] });
  for (let i = 0; i < 3; i++) { S.key('c' + i, 0, { t: 0 }).key('c' + i, 1, { t: tN + 3.9 + i * 0.6, dur: 0.3, ease: 'out' }); S.sfx('click_switch', { t: tN + 3.85 + i * 0.6, gain: 0.25, rate: 1.4 }); }
  S.key('warm', 0.35, { t: tN + 3.9, dur: 1.6 });
  S.cam({ pos: [CT[0] + 0.55, 0.75, CT[1] + 0.45], look: [CT[0] - 0.05, 0.55, CT[1] - 0.05], fov: 40, to: { pos: [CT[0] + 0.5, 0.82, CT[1] + 0.38] } }, { t: tN + 3.4 });
  S.put('lighter', [0, -5, 0], [0, 0, 0], { t: tN + 5.6 });
  S.pose('mom', 'stand', { t: tN + 5.6, blend: 0.5 });
  S.move('mom', -1.95, -0.5, { t: tN + 6.0, dur: 1.0, yaw: [LAMP.x, LAMP.z] });

  // ---------------------------------------------------------------- "Will you read me page three?"
  const tE = tN + 4.2;
  S.pose('eternity', 'sitFloor', { t: tE, blend: 0.5 });
  S.look('eternity', 'blessing', { t: tE + 0.3 }).face('eternity', 'calm', { t: tE + 0.3 });
  S.cam({ pos: [0.2, 0.62, 0.65], look: [0.15, 0.4, -0.45], fov: 46 }, { t: tE + 1.6 });
  S.pose('eternity', { spine: [18, 0, 0], chest: [6, 0, 0], 'thigh.L': [-55, 0, 8], 'thigh.R': [-55, 0, -8], 'shin.L': [125, 0, 0], 'shin.R': [125, 0, 0],
    armR: W('world', [0.17, 0.12, 0.05], [0.6, -1, -0.2], [0, -80, 0]), armL: W('hips', [0.25, 0.12, 0.1], [0.6, -0.3, 1], [0, -40, 0]), rootYrel: -0.86 }, { t: tE + 1.7, blend: 0.4 });
  S.hold('book', 'eternity', 'R', { t: tE + 2.15, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.pose('eternity', { spine: [8, 0, 0], 'thigh.L': [-55, 0, 8], 'thigh.R': [-55, 0, -8], 'shin.L': [125, 0, 0], 'shin.R': [125, 0, 0],
    armR: W('chest', [-0.12, 0.05, 0.42], [0.6, -1, -0.2], [0, -80, 0]), armL: W('hips', [0.25, 0.12, 0.1], [0.6, -0.3, 1], [0, -40, 0]), rootYrel: -0.86 }, { t: tE + 2.4, blend: 0.4 });
  S.turn('eternity', [P0.blessing[0], P0.blessing[1]], { t: tE + 2.3, dur: 0.6 });
  const l181 = S.at(tE + 2.4).line(181, { cam: { pos: [-0.25, 0.75, -0.2], look: [0.65, 0.6, -0.7], fov: 38 }, face: 'calm', energy: 0.6, to: 'blessing' });
  // a big grin; he takes it
  S.pose('blessing', 'sitFloor', { t: l181.t0, blend: 0.5 }).turn('blessing', [P0.eternity[0], P0.eternity[1]], { t: l181.t0, dur: 0.6 });
  S.face('blessing', 'joy', { t: l181.t1 - 0.2 });
  S.cam({ pos: [0.35, 1.05, 0.65], look: [-0.75, 0.9, -0.15], fov: 40 }, { t: l181.t1 + 0.1 });
  S.hold('book', 'blessing', 'L', { t: l181.t1 + 0.5, off: [0.05, -0.07, 0.03], rot: [0, 0, 80] });
  S.pose('blessing', 'holdBook', { t: l181.t1 + 0.4, blend: 0.4 }).pose('eternity', 'sitFloor', { t: l181.t1 + 0.5, blend: 0.4 });
  // they get up and go to the bench while Blessing reads
  const l182 = S.at(l181.t1 + 0.9).line(182, { face: 'joy', energy: 0.9, look: false, beats: false });
  S.look('blessing', null, { t: l182.t0 });
  const ET = [1.25, -1.42], GB = [2.15, -1.2], BB = [0.45, -1.0];
  S.pose(['eternity', 'grace'], 'stand', { t: l182.t0 + 0.6, blend: 0.5 });
  S.move('eternity', ET[0], ET[1], { t: l182.t0 + 1.2, dur: 1.5, yaw: 180, y: 0 });
  S.move('grace', GB[0], GB[1], { t: l182.t0 + 1.6, dur: 1.6, yaw: -130, y: 0 });
  S.move('truth', 1.75, -0.65, { t: l182.t0 + 1.9, dur: 1.2, yaw: -150 });
  S.pose('truth', 'stand', { t: l182.t0 + 1.8, blend: 0.3 }).pose('truth', 'sit', { t: l182.t0 + 3.2, blend: 0.4 });
  S.pose('blessing', 'stand', { t: l182.t0 + 2.2, blend: 0.4 }).pose('blessing', 'holdBook', { t: l182.t0 + 3.0, blend: 0.3 });
  S.move('blessing', BB[0], BB[1], { t: l182.t0 + 2.4, dur: 1.4, yaw: 140, y: 0 });
  S.cam({ pos: [2.7, 1.45, 0.9], look: [0.6, 0.8, -1.1], fov: 50, to: { pos: [2.5, 1.4, 0.7] } }, { t: l182.t0 + 1.0 });
  S.gfx('fact', { t: at(l182, 182, /diode/i), dur: 5.6, title: "WHAT'S AN LED?", value: 1, count: 0.1, fmt: () => 'L.E.D.', sub: 'Light-Emitting Diode: a one-way door for electricity' });
  S.cam({ frame: 'blessing', size: 'MCU', side: 15, height: 0.02 }, { t: at(l182, 182, /long/i) - 0.3 });
  S.gest('blessing', 'pushGlasses', { t: at(l182, 182, /long/i), dur: 0.6 });
  // loupe down; he peers into the lamp, and groans
  const tL = l182.t1 + 0.3;
  S.cam({ pos: [1.06, 1.0, -2.0], look: [1.22, 1.3, -1.5], fov: 42, to: { pos: [1.02, 1.04, -2.12] } }, { t: tL });
  S.gest('eternity', 'flipLoupe', { t: tL + 0.1, dur: 0.8 });
  S.pose('eternity', { spine: [12, 0, 0], chest: [10, 0, 0], neck: [8, 0, 0], head: [10, 0, 0], armL: W('world', [LAMP.x - 0.1, LAMP.y + 0.06, LAMP.z + 0.08], [0.6, -1, -0.1], [10, -80, 0]),
    armR: W('world', [LAMP.x + 0.1, LAMP.y + 0.06, LAMP.z + 0.08], [0.6, -1, -0.1], [10, -80, 0]) }, { t: tL + 0.4, blend: 0.4 });
  S.look('eternity', lampTop, { t: tL + 0.4 }).face('eternity', 'focused', { t: tL + 0.4 });
  S.look(['grace', 'blessing', 'truth'], lampTop, { t: tL + 0.6 });
  S.face('eternity', 'embarrassed', { t: tL + 1.7 });
  const l183 = S.at(tL + 1.9).line(183, { cam: { pos: [0.85, 1.15, -1.9], look: [1.25, 1.3, -1.42], fov: 44 }, face: 'embarrassed', energy: 0.7, look: false });
  S.gest('eternity', 'shake', { t: l183.t0 + 0.3, dur: 0.8 });
  const l184 = S.line(184, { cam: { frame: 'grace', size: 'MCU', side: -15, height: 0.02 }, face: 'surprised', to: 'eternity', energy: 0.9, gap: 0.2 });
  S.face('grace', 'mischief', { t: l184.t1 - 0.3 });
  S.pose('eternity', 'stand', { t: l184.t0, blend: 0.4 }).turn('eternity', [GB[0], GB[1]], { t: l184.t0 + 0.2, dur: 0.5 });
  const l185 = S.line(185, { cam: { frame: 'eternity', size: 'MCU', side: 25, height: 0.02 }, face: 'joy', to: 'grace', energy: 0.9 });
  S.gest('eternity', 'nod', { t: l185.t0 + 0.4, dur: 0.6 }).gest('eternity', 'flipLoupe', { t: l185.t1 - 0.3, dur: 0.6 });
  S.face('grace', 'joy', { t: l185.t0 + 0.5 }).gest('grace', 'bounce', { t: l185.t0 + 0.6, dur: 0.6 });
  // Tsss. Re-solder the LED the right way round, close the lamp
  const tS = l185.t1 + 0.3;
  S.turn('eternity', 180, { t: tS, dur: 0.4 });
  const iron1 = { pos: [LAMP.x + 0.17, LAMP.y + 0.13, LAMP.z + 0.2], rot: aim([LAMP.x + 0.17, LAMP.y + 0.13, LAMP.z + 0.2], [LAMP.x + 0.02, LAMP.y + 0.08, LAMP.z + 0.05]) };
  S.put('iron', iron1.pos, iron1.rot, { t: tS + 0.4, dur: 0.5 });
  S.pose('eternity', { spine: [10, 0, 0], chest: [10, 0, 0], neck: [6, 0, 0], head: [8, 0, 0], armR: W('world', [iron1.pos[0] + 0.02, iron1.pos[1] - 0.025, iron1.pos[2] + 0.05], [0.6, -1, -0.2], [20, -60, 0]),
    armL: W('world', [LAMP.x - 0.16, LAMP.y + 0.04, LAMP.z + 0.3], [0.6, -1, -0.1], [10, -80, 0]) }, { t: tS + 0.4, blend: 0.4 });
  S.gest('eternity', 'flipLoupe', { t: tS + 0.1, dur: 0.6 });
  S.cam({ pos: [LAMP.x - 0.24, LAMP.y + 0.17, LAMP.z + 0.2], look: [LAMP.x + 0.03, LAMP.y + 0.09, LAMP.z + 0.02], fov: 30, to: { pos: [LAMP.x - 0.2, LAMP.y + 0.16, LAMP.z + 0.16] } }, { t: tS + 0.6 });
  S.sfx('sizzle', { t: tS + 1.0, gain: 0.7 });
  S.key('lampSmoke', -1, { t: 0 }).key('lampSmoke', 0, { t: tS + 1.0 }).key('lampSmoke', 1, { t: tS + 1.0, dur: 2.0, ease: 'linear' }).key('lampSmoke', -1, { t: tS + 3.01 });
  S.put('iron', restIron.pos, restIron.rot, { t: tS + 2.4, dur: 0.45 });
  S.sfx('click_switch', { t: tS + 2.9, gain: 0.6, rate: 0.8 });
  S.pose('eternity', { spine: [4, 0, 0], armR: W('world', [LAMP.x + 0.08, LAMP.y + 0.15, LAMP.z + 0.1], [0.6, -1, -0.2], [0, -60, 0]),
    armL: W('world', [LAMP.x - 0.08, LAMP.y + 0.15, LAMP.z + 0.1], [0.6, -1, -0.2], [0, -60, 0]) }, { t: tS + 2.6, blend: 0.4 });
  // "You do the countdown." He offers it to Blessing.
  const tC = tS + 3.3;
  S.turn('eternity', [BB[0], BB[1]], { t: tC, dur: 0.5 });
  S.pose('eternity', 'present', { t: tC + 0.2, blend: 0.4 });
  S.move('blessing', 0.85, -1.3, { t: tC, dur: 0.9, yaw: [LAMP.x, LAMP.z] });
  const l186 = S.at(tC + 0.4).line(186, { cam: { frame: 'eternity', size: 'MS', side: 35, height: 0.05 }, face: 'happy', to: 'blessing', energy: 0.6 });
  S.face('blessing', 'surprised', { t: l186.t0 + 0.3 }).face('blessing', 'happy', { t: l186.t1 + 0.3 });
  S.music('cue:countdown', { t: l186.t1 + 0.1, gain: 0.32, fadeIn: 0.05, fadeOut: 0.3 });
  S.pose(KIDS, 'leanIn', { t: l186.t1 + 0.3, blend: 0.4 });
  S.move('grace', 1.75, -1.25, { t: l186.t1, dur: 0.6, yaw: [LAMP.x, LAMP.z] });
  S.look(KIDS, lampTop, { t: l186.t1 + 0.3 }).face(KIDS, 'awe', { t: l186.t1 + 0.4 });
  // Blessing's close-up: a placed camera beside the lamp (the auto-framed one tucked under the bench shelf)
  const l187 = S.at(l186.t1 + 0.6).line(187, { cam: { pos: [0.98, 1.1, -2.05], look: [0.85, 1.0, -1.32], fov: 36 }, face: 'awe', energy: 0.8, look: false, gap: 0.15 });
  S.pose('blessing', { armR: W('world', [LAMP.x + 0.04, LAMP.y + 0.24, LAMP.z + 0.06], [0.6, -1, -0.2], [0, -80, 0]) }, { t: l187.t1 - 0.4, blend: 0.3 });
  const l188 = S.line(188, { cam: { pos: [1.15, 1.05, -2.1], look: [1.25, 1.1, -1.2], fov: 60 }, face: 'joy', energy: 1.3, look: false });
  // Click. The Sunrise Lamp fills the room; the rainbow sweeps the ceiling; Truth chases it again.
  const tOn = l188.t1 + 0.1;
  S.sfx('click_switch', { t: tOn, gain: 0.9 }).sfx('chime', { t: tOn + 0.1, gain: 0.7 }).sfx('harp_gliss_up', { t: tOn + 0.2, gain: 0.35 });
  S.music('cue:wonder', { t: tOn, gain: 0.4, fadeOut: 3, dur: 17 });
  S.key('glow', 1, { t: tOn, dur: 1.2, ease: 'out' }).key('rainbow', 1, { t: tOn + 0.8, dur: 1.2 }).key('sweep', 1.3, { t: tOn + 0.8, dur: 7, ease: 'linear' }).key('rainbow', 0, { t: tOn + 7.2, dur: 1.4 });
  S.key('warm', 0.85, { t: tOn, dur: 1.5 });
  S.cam({ pos: [LAMP.x + 0.02, LAMP.y + 0.26, LAMP.z - 0.1], look: [1.02, 1.26, -1.25], fov: 62, to: { pos: [LAMP.x + 0.02, LAMP.y + 0.32, LAMP.z - 0.25] } }, { t: tOn - 0.1 });
  S.face(KIDS, 'joy', { t: tOn + 0.3 });
  S.pose(KIDS, 'stand', { t: tOn + 0.6, blend: 0.6 });
  S.cam({ pos: [0.9, 0.55, 1.6], look: [0.9, 2.3, -1.2], fov: 62, to: { pos: [0.7, 0.5, 1.4], look: [0.6, 2.4, -1.0] } }, { t: tOn + 1.5 });
  S.look(KIDS, [0.6, 2.7, -0.8], { t: tOn + 1.5 });
  S.look('mom', [0.6, 2.7, -0.8], { t: tOn + 1.7 }).face('mom', 'awe', { t: tOn + 1.7 });
  const tCh = tOn + 2.6;
  S.cam({ pos: [-0.6, 0.45, 1.7], look: [1.2, 0.35, -0.3], fov: 50, to: { pos: [-0.4, 0.5, 1.6], look: [0.0, 0.4, -0.4] }, shake: 1 }, { t: tCh });
  S.pose('truth', 'alert', { t: tCh - 0.3, blend: 0.3 }).look('truth', [1.2, 2.6, -0.8], { t: tCh - 0.3 });
  const p1 = S.move('truth', 1.4, 0.2, { t: tCh, mode: 'run', dur: 0.7 });
  S.gest('truth', 'pounce', { t: p1 - 0.2, dur: 0.55 }).sfx('dog_bark', { t: p1, gain: 0.8 });
  const p2 = S.move('truth', 0.3, 0.55, { t: p1 + 0.35, mode: 'run', dur: 0.8 });
  S.gest('truth', 'pounce', { t: p2 - 0.2, dur: 0.55 });
  const p3 = S.move('truth', -0.4, -0.1, { t: p2 + 0.3, mode: 'slide', dur: 0.7, yaw: 200 });
  S.sfx('dog_bark2', { t: p3 - 0.3, gain: 0.7 });
  S.look('truth', [0.0, 2.7, -1.2], { t: p2 });
  // Grace laughs
  S.cam({ frame: 'grace', size: 'MCU', side: -25, height: 0.03 }, { t: p3 + 0.1 });
  S.turn('grace', [-0.4, -0.1], { t: p2, dur: 0.5 }).look('grace', 'truth', { t: p2 });
  S.face('grace', 'joy', { t: p3 }).gest('grace', 'bounce', { t: p3 + 0.1, dur: 0.6 }).gest('grace', 'clap', { t: p3 + 0.6, dur: 0.8 });
  // "Thy word is a lamp unto my feet..."
  const l189 = S.at(p3 + 1.6).line(189, { cam: { pos: [0.75, 1.2, -0.15], look: [0.9, 1.12, -1.3], fov: 38 }, face: 'joy', energy: 0.8, look: false });
  S.look('blessing', null, { t: l189.t0 }).pose('blessing', 'holdBook', { t: l189.t0 - 0.3, blend: 0.4 }).turn('blessing', 10, { t: l189.t0 - 0.6, dur: 0.5 });
  S.turn('eternity', [BB[0] + 0.4, BB[1] - 0.3], { t: l189.t0, dur: 0.5 }).look('eternity', 'blessing', { t: l189.t0 + 0.3 });
  verse(l189, 189, /Thy/, /path/, 'Thy word is a lamp unto my feet, and a light unto my path.', 'Psalm 119:105', 1.6);
  const l190 = S.line(190, { cam: { frame: 'eternity', size: 'MCU', side: 30, height: 0.02 }, face: 'happy', to: 'blessing', energy: 0.6 });
  S.gest('eternity', 'shake', { t: l190.t0, dur: 0.6 });
  const l191 = S.line(191, { cam: { frame: 'blessing', size: 'MCU', side: -10, height: 0.02 }, face: 'proud', to: 'eternity', energy: 0.7, gap: 0.2 });
  S.gest('blessing', 'pushGlasses', { t: l191.t0 + 0.2, dur: 0.6 });
  const l192 = S.line(192, { cam: { two: ['eternity', 'blessing'], size: 'MS', side: 20 }, face: 'joy', to: 'blessing', energy: 0.7 });
  S.gest('eternity', 'nod', { t: l192.t1 - 0.5, dur: 0.6 });
  S.face('blessing', 'joy', { t: l192.t1 - 0.3 });

  // ---------------------------------------------------------------- Dad comes in from the rain
  const tD = l192.t1 + 0.4;
  S.sfx('door_open', { t: tD - 0.6, gain: 0.5 }).sfx('rain_loop', { t: tD - 0.5, gain: 0.25, dur: 2.5 }).sfx('thunder_far', { t: tD - 0.2, gain: 0.3 });
  S.key('vis.dad', 1, { t: tD - 0.6 });
  S.place('dad', -3.75, -1.25, 90, { t: tD - 0.6 });
  S.hold('thermos', 'dad', 'R', { t: tD - 0.6, off: [0, -0.06, 0.04], rot: [0, 0, 0] });
  S.move('dad', -2.45, -1.05, { t: tD - 0.5, dur: 1.6, yaw: [LAMP.x, LAMP.z] });
  S.key('drip', 0, { t: 0 }).key('drip', 1, { t: tD - 0.6 }).key('drip', 0, { t: tD + 9, dur: 2 });
  S.sfx('door_close', { t: tD + 0.6, gain: 0.35 });
  S.look(['mom', 'eternity', 'blessing', 'grace'], 'dad', { t: tD + 0.2 });
  const l193 = S.at(tD).line(193, { cam: { pos: [-1.55, 1.5, 1.25], look: [-2.75, 1.4, -1.15], fov: 40 }, face: 'happy', energy: 0.8, look: false });
  S.look('dad', 'mom', { t: tD + 0.1 }).look('dad', lampTop, { t: l193.t1 - 0.4 });
  S.face('dad', 'surprised', { t: l193.t1 - 0.3 });
  const l194 = S.at(l193.t1 + 0.05).line(194, { cam: { frame: 'dad', size: 'MCU', side: 10, height: 0.02 }, face: 'joy', energy: 1.0, look: false });
  S.gest('dad', 'lookUp', { t: l194.t0, dur: 0.8 });
  const l195 = S.line(195, { cam: { frame: 'eternity', size: 'MCU', side: -30, height: 0.02 }, face: 'proud', to: 'dad', energy: 0.7, gap: 0.15 });
  const l196 = S.line(196, { face: 'happy', to: 'dad', energy: 0.7, noLook: ['blessing'] });
  S.look('eternity', 'blessing', { t: l196.t0 + 0.3 }).gest('eternity', 'nod', { t: l196.t0 + 0.4, dur: 0.5 });
  S.cam({ ots: ['eternity', 'blessing'], back: 0.5, wide: 0.42, height: 0.02, fov: 32 }, { t: l196.t0 + 0.5 });
  S.face('blessing', 'proud', { t: l196.t0 + 0.6 }).look('blessing', 'eternity', { t: l196.t0 + 0.6 });
  // Dad and Mom share a look over the kids' heads. Proud.
  const tLk = l196.t1 + 0.3;
  S.cam({ two: ['dad', 'mom'], size: 'MS', side: 25 }, { t: tLk });
  S.look('dad', 'mom', { t: tLk }).look('mom', 'dad', { t: tLk + 0.2 });
  S.face(['dad', 'mom'], 'proud', { t: tLk + 0.2 });
  S.gest('mom', 'nod', { t: tLk + 0.9, dur: 0.6 });
  // "This was always yours."
  const tY = tLk + 2.0;
  S.hold('lamp', 'eternity', 'chest', { t: tY + 0.3, off: [0, -0.32, 0.3], rot: [0, 0, 0] });
  S.pose('eternity', 'holdLamp', { t: tY + 0.1, blend: 0.4 });
  S.turn('eternity', [1.75, -1.25], { t: tY + 0.4, dur: 0.5 });
  S.move('eternity', 1.45, -0.95, { t: tY + 0.6, dur: 0.6, yaw: [1.75, -1.25] });
  S.turn('grace', [1.45, -0.95], { t: tY + 0.5, dur: 0.4 }).look('grace', 'eternity', { t: tY + 0.5 });
  S.cam({ pos: [2.55, 1.25, 0.35], look: [1.55, 1.0, -1.05], fov: 42 }, { t: tY });
  const l197 = S.at(tY + 1.3).line(197, { cam: { frame: 'eternity', size: 'MCU', side: 25, height: -0.08, fov: 32 }, face: 'calm', to: 'grace', energy: 0.5 });
  S.pose('eternity', { spine: [14, 0, 0], arms: W('chest', [0.0, -0.3, 0.45], [0.6, -1, -0.2], [0, -80, 0]) }, { t: l197.t0, blend: 0.4 });
  S.face('grace', 'awe', { t: l197.t0 + 0.4 });
  S.hold('lamp', 'grace', 'chest', { t: l197.t1 + 0.4, off: [0, -0.3, 0.2], rot: [0, 0, 0] });
  S.key('lampNear', 0, { t: 0 }).key('lampNear', 1, { t: l197.t1 + 0.2, dur: 0.6 });
  S.pose('grace', { chest: [4, 0, 0], arms: W('chest', [0.0, -0.3, 0.3], [0.6, -1, -0.2], [0, -80, 0]) }, { t: l197.t1 + 0.3, blend: 0.4 }).pose('eternity', 'stand', { t: l197.t1 + 0.4, blend: 0.4 });
  S.face('grace', 'joy', { t: l197.t1 + 0.5 }).look('grace', lampTop, { t: l197.t1 + 0.5 }).look('grace', 'eternity', { t: l197.t1 + 1.4 });
  S.cam({ frame: 'grace', size: 'MCU', facing: -45, side: 45, height: 0.05, push: 0.06 }, { t: l197.t1 + 0.3 });
  S.sfx('magic_shimmer', { t: l197.t1 + 0.5, gain: 0.25 });

  // ---------------------------------------------------------------- LATER: the whole family on the couch
  const tLater = l197.t1 + 3.0;
  S.gfx('wash', { t: tLater - 0.6, dur: 1.3, in: 0.6, out: 0.7, color: '#2a1c12', amt: 0.85 });
  S.key('glow', 1, { t: tLater }).key('couch', 0, { t: 0 }).key('couch', 1, { t: tLater });
  S.key('rainbow', 0, { t: tLater, dur: 0.01 });
  S.key('warm', 0.75, { t: tLater });
  // couch geometry: seat s along the couch, d out from the back
  const CY = 75.7, cy = CY * D2R, ax = [Math.cos(cy), -Math.sin(cy)], fw = [Math.sin(cy), Math.cos(cy)];
  const seat = (s, d = 0.08) => [SPOTS.couch.x + ax[0] * s + fw[0] * d, SPOTS.couch.z + ax[1] * s + fw[1] * d];
  const DS = seat(0.0), MO = seat(-0.72), EN = seat(0.62), BL = seat(1.02, 0.0), GL = seat(-0.24, 0.34), TR = seat(0.25, 0.85);
  const tP = tLater;
  const MOMCAM = { pos: [MO[0] + 1.05, 1.2, MO[1] - 0.3], look: [MO[0], 1.12, MO[1]], fov: 36 };
  S.place('dad', DS[0], DS[1], CY, { t: tP, y: S.seatY('dad', 0.56) });
  S.place('mom', MO[0], MO[1], CY - 8, { t: tP, y: S.seatY('mom', 0.56) });
  S.place('eternity', EN[0], EN[1], CY + 10, { t: tP, y: S.seatY('eternity', 0.56) });
  S.place('blessing', BL[0], BL[1], CY + 40, { t: tP, y: S.seatY('blessing', 0.72) });
  S.place('grace', GL[0], GL[1], CY - 35, { t: tP, y: S.seatY('grace', 0.69) });
  S.place('truth', TR[0], TR[1], CY - 30, { t: tP });
  S.put('thermos', [0, -5, 0], [0, 0, 0], { t: tP }).put('book', [CT[0] + 0.22, 0.43, CT[1] - 0.05], [90, 0, 120], { t: tP });
  S.pose('truth', 'lie', { t: tP, blend: 0 });
  S.pose('mom', { ...{}, spine: [-4, 0, 4], 'thigh.L': [-88, 0, 4], 'thigh.R': [-88, 0, -4], 'shin.L': [88, 0, 0], 'shin.R': [88, 0, 0],
    armL: W('hips', [0.22, 0.08, 0.3], [0.6, -0.5, -1], [0, -60, 0]), armR: W('world', [GL[0] + ax[0] * -0.12, 0.86, GL[1] + ax[1] * -0.12], [0.6, -1, -0.2], [0, -80, 0]) }, { t: tP, blend: 0 });
  const gW = (k) => [GL[0] + ax[0] * k * 0.13 + fw[0] * 0.02, 0.88, GL[1] + ax[1] * k * 0.13 + fw[1] * 0.02];
  S.pose('dad', { spine: [-6, 0, 0], 'thigh.L': [-88, 0, 4], 'thigh.R': [-88, 0, -4], 'shin.L': [88, 0, 0], 'shin.R': [88, 0, 0],
    armL: W('world', gW(-1), [0.6, -1, -0.2], [0, -80, 0]), armR: W('world', gW(1), [0.6, -1, -0.2], [0, -80, 0]) }, { t: tP, blend: 0 });
  S.pose('grace', { spine: [-4, 0, 0], 'thigh.L': [-80, 0, 8], 'thigh.R': [-80, 0, -2], 'shin.L': [80, 0, 0], 'shin.R': [84, 0, 0],
    arms: W('chest', [0.0, -0.28, 0.3], [0.6, -1, -0.2], [0, -80, 0]) }, { t: tP, blend: 0 });
  S.pose('eternity', { spine: [-2, 0, 0], 'thigh.L': [-88, 0, 6], 'thigh.R': [-88, 0, -6], 'shin.L': [88, 0, 0], 'shin.R': [88, 0, 0],
    armL: W('hips', [0.24, 0.1, 0.3], [0.6, -0.5, -1], [0, -60, 0]), armR: W('hips', [-0.24, 0.1, 0.3], [0.6, -0.5, -1], [0, -60, 0]) }, { t: tP, blend: 0 });
  S.pose('blessing', { spine: [4, 0, 0], 'thigh.L': [-80, 0, 6], 'thigh.R': [-80, 0, -6], 'shin.L': [80, 0, 0], 'shin.R': [80, 0, 0],
    arms: W('hips', [0.0, 0.12, 0.32], [0.6, -0.5, -1], [0, -60, 0]) }, { t: tP, blend: 0 });
  S.hold('lamp', 'grace', 'chest', { t: tP, off: [0, -0.3, 0.22], rot: [0, 0, 0] });
  S.face(['dad', 'mom'], 'calm', { t: tP, blend: 0 }).face(KIDS, 'calm', { t: tP, blend: 0 }).face('grace', 'thinking', { t: tP, blend: 0 });
  S.look(['dad', 'mom', 'eternity', 'blessing'], 'grace', { t: tP }).look('grace', [GL[0] + 0.5, 0.85, GL[1]], { t: tP });
  S.music('cue:gospel', { t: tP - 0.3, gain: 0.22, fadeIn: 2.0, fadeOut: 3 });
  const WIDE = { pos: [-0.3, 1.3, 0.85], look: [-2.6, 0.8, 0.15], fov: 44 };
  S.cam({ ...WIDE, pos: [-0.1, 1.35, 1.05], to: { pos: [-0.45, 1.25, 0.75] } }, { t: tP - 0.05 });
  const l198 = S.at(tP + 2.4).line(198, { cam: { frame: 'grace', size: 'MCU', side: 20, height: 0.04 }, face: 'thinking', to: 'dad', energy: 0.5 });
  S.look('grace', [GL[0] + 0.4, 0.8, GL[1]], { t: l198.t0 }).look('grace', 'dad', { t: l198.t0 + 1.2 });
  S.cam({ two: ['grace', 'dad'], size: 'MS', side: 10 }, { t: at(l198, 198, /Like/) - 0.3 });
  S.look('grace', 'eternity', { t: at(l198, 198, /Eternity/) - 0.2 }).face('grace', 'mischief', { t: at(l198, 198, /Eternity/) });
  const l199 = S.at(l198.t1 + 0.05).line(199, { cam: { frame: 'eternity', size: 'MCU', side: 15, height: 0.02 }, face: 'surprised', to: 'grace', energy: 1.0, gap: 0.15 });
  const l200 = S.line(200, { cam: { frame: 'grace', size: 'CU', side: 30, height: 0.05 }, face: 'mischief', to: 'eternity', energy: 0.5, gap: 0.5 });
  S.face('eternity', 'sheepish', { t: l200.t1 + 0.1 }).look('eternity', [EN[0] + 0.6, 0.4, EN[1] + 0.2], { t: l200.t1 + 0.2 });
  const l201 = S.line(201, { cam: { frame: 'eternity', size: 'MCU', side: 15, height: 0.02 }, face: 'sheepish', look: false, energy: 0.4 });
  S.face('eternity', 'calm', { t: l201.t1 }).look('eternity', 'dad', { t: l201.t1 + 0.2 });
  // Dad, gently
  const l202 = S.at(l201.t1 + 0.6).line(202, { cam: { frame: 'dad', size: 'MCU', side: 15, height: 0.02 }, face: 'calm', to: 'grace', energy: 0.5 });
  S.look('dad', 'eternity', { t: at(l202, 202, /we/) - 0.1 }).look('dad', 'grace', { t: at(l202, 202, /sin/i) });
  verse(l202, 202, /For/, /God/, 'For all have sinned, and come short of the glory of God.', 'Romans 3:23', 1.4);
  S.cam({ two: ['grace', 'dad'], size: 'MCU', side: 25 }, { t: at(l202, 202, /For/) - 0.3 });
  const l203 = S.line(203, { cam: { frame: 'grace', size: 'CU', side: 25, height: 0.05 }, face: 'surprised', to: 'dad', energy: 0.4, gap: 0.2 });
  const l204 = S.line(204, { cam: { frame: 'dad', size: 'CU', side: 20, height: 0.04 }, face: 'calm', to: 'grace', energy: 0.4 });
  S.gest('dad', 'nod', { t: l204.t0 + 0.1, dur: 0.6 });
  // Mom: "I am the light of the world"
  const l205 = S.at(l204.t1 + 0.4).line(205, { cam: MOMCAM, face: 'happy', to: 'grace', energy: 0.6 });
  S.look('grace', 'mom', { t: l205.t0 + 0.2 }).look(['dad', 'eternity', 'blessing'], 'mom', { t: l205.t0 + 0.4 });
  verse(l205, 205, /^"?I$/, /life/, 'I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life.', 'John 8:12', 1.4);
  S.cam({ ...WIDE, to: { pos: [-0.5, 1.2, 0.7] } }, { t: at(l205, 205, /^"?I$/) - 0.3 });
  // the gospel, plainly
  const l206 = S.at(l205.t1 + 0.5).line(206, { cam: { frame: 'dad', size: 'MCU', side: 35, height: 0.02, push: 0.08 }, face: 'calm', to: 'grace', energy: 0.5 });
  S.look('grace', 'dad', { t: l206.t0 }).look(['eternity', 'blessing', 'mom'], 'dad', { t: l206.t0 + 0.3 });
  S.cam({ frame: 'grace', size: 'CU', side: 30, height: 0.05, push: 0.05 }, { t: at(l206, 206, /cross/i) - 0.2 });
  S.face('grace', 'sad', { t: at(l206, 206, /cross/i) }).look('grace', [GL[0] + fw[0] * 0.3, 0.78, GL[1] + fw[1] * 0.3], { t: at(l206, 206, /cross/i) - 0.3 }).look('grace', 'dad', { t: at(l206, 206, /third/i) });
  S.cam({ frame: 'dad', size: 'CU', side: 20, height: 0.03 }, { t: at(l206, 206, /third/i) - 0.3 });
  S.face('grace', 'awe', { t: at(l206, 206, /rose/i) }).face('dad', 'happy', { t: at(l206, 206, /alive/i) - 0.3 });
  S.key('glow', 1.1, { t: at(l206, 206, /rose/i), dur: 1.2 });
  S.cam({ two: ['grace', 'dad'], size: 'MS', side: 30 }, { t: at(l206, 206, /alive/i) - 0.2 });
  // (Mom's "same God who said Let there be light" line is said once, by Selah in the Scarlet Thread)
  const l208 = S.at(l206.t1 + 0.6).line(208, { cam: { frame: 'dad', size: 'MCU', side: 15, height: 0.02 }, face: 'calm', to: 'grace', energy: 0.5 });
  S.look('grace', 'dad', { t: l208.t0 + 0.2 });
  S.gest('dad', 'shake', { t: at(l208, 208, /Not/), dur: 0.6, amt: 0.4 }).face('dad', 'happy', { t: at(l208, 208, /Because/) });
  // "Every lamb points to The Lamb."
  const l209 = S.at(l208.t1 + 0.7).line(209, { cam: { frame: 'grace', size: 'CU', side: 20, height: 0.05 }, face: 'thinking', energy: 0.5, look: false });
  S.look('grace', [GL[0] + 0.6, 1.1, GL[1] - 0.2], { t: l209.t0 - 0.3 });
  const l210 = S.line(210, { cam: { frame: 'dad', size: 'MCU', side: 15, height: 0.02 }, face: 'surprised', to: 'grace', energy: 0.6, gap: 0.2 });
  S.gest('dad', 'tilt', { t: l210.t0, dur: 0.7 });
  // the three kids glance at each other
  const tG = l210.t1 + 0.2;
  S.cam({ pos: [-0.95, 1.12, -0.6], look: [-2.6, 0.95, 0.15], fov: 50 }, { t: tG });
  S.look('grace', 'eternity', { t: tG + 0.05 }).look('eternity', 'blessing', { t: tG + 0.1 }).look('blessing', 'grace', { t: tG + 0.15 });
  S.face(KIDS, 'mischief', { t: tG + 0.1 });
  const l211 = S.at(tG + 0.9).line(211, { face: 'sheepish', energy: 1.0, look: false });
  S.look(KIDS, 'dad', { t: l211.t0 - 0.1 }).gest(KIDS, 'shake', { t: l211.t0, dur: 0.6 });
  const l212 = S.at(l211.t1 + 0.5).line(212, { cam: { frame: 'dad', size: 'MCU', side: 10, height: 0.02 }, face: 'happy', to: 'grace', energy: 0.5 });
  S.face(KIDS, 'happy', { t: l212.t0 + 0.4 }).look(KIDS, 'dad', { t: l212.t0 + 0.3 });
  const jw = wi(212, /Jesus/) + 1;
  verse(l212, 212, /the/i, /world/, 'The Lamb of God, which taketh away the sin of the world.', 'John 1:29', 1.4, jw);
  S.cam({ ...WIDE, pos: [-0.2, 1.25, 0.6], to: { pos: [-0.55, 1.2, 0.45] } }, { t: at(l212, 212, /the/i, jw) - 0.2 });
  S.music('stop', { t: l212.t1 + 0.6, fadeOut: 2.5 });

  // ---------------------------------------------------------------- "Let's thank Him." The prayer.
  const l213 = S.at(l212.t1 + 0.4).line(213, { cam: { frame: 'dad', size: 'MS', side: 10, height: 0.02 }, face: 'happy', energy: 0.5, look: false });
  S.music('cue:prayer', { t: l213.t1 + 0.1, gain: 0.2, fadeIn: 1.5, fadeOut: 2.5, dur: 22 });
  const tB = l213.t1 + 0.4;
  const bow = { neck: [18, 0, 0], head: [22, 0, 0] };
  for (const n of ['dad', 'mom', 'eternity', 'blessing', 'grace']) S.look(n, null, { t: tB });
  S.pose(['dad', 'mom', 'eternity', 'blessing'], bow, { t: tB, blend: 0.6 });
  S.pose('grace', { ...bow, arms: W('chest', [0.0, -0.28, 0.3], [0.6, -1, -0.2], [0, -80, 0]) }, { t: tB, blend: 0.6 });
  S.face(['dad', 'mom', 'eternity', 'blessing', 'grace'], 'prayer', { t: tB + 0.3, blend: 0.6 });
  S.pose('truth', { head: [12, 0, 0] }, { t: tB + 0.5, blend: 0.8 });
  S.cam({ ...WIDE, pos: [-0.15, 1.3, 1.0], to: { pos: [-0.85, 1.15, 0.55] } }, { t: tB - 0.1 });
  const l214 = S.at(tB + 1.0).line(214, { face: 'prayer', energy: 0.4, look: false });
  S.cam({ pos: [GL[0] + 0.95, 1.12, GL[1] + 0.15], look: [GL[0] - 0.1, 1.0, GL[1] - 0.15], fov: 44, to: { pos: [GL[0] + 0.85, 1.1, GL[1] + 0.1] } }, { t: at(l214, 214, /Jesus/) - 0.3 });
  const l215 = S.at(l214.t1 + 0.5).line(215, { cam: { frame: 'grace', size: 'CU', side: 20, height: 0.05 }, face: 'prayer', energy: 0.5, look: false });
  S.face('grace', 'happy', { t: l215.t1 - 0.2 });
  // everyone laughs
  const tLa = l215.t1 + 0.1;
  S.pose(['dad', 'mom', 'eternity', 'blessing', 'grace'], { neck: [0, 0, 0], head: [-4, 0, 0] }, { t: tLa, blend: 0.4 });
  S.face(['dad', 'mom', 'eternity', 'blessing', 'grace'], 'joy', { t: tLa + 0.1 });
  S.gest(['dad', 'mom', 'eternity', 'blessing'], 'bounce', { t: tLa + 0.15, dur: 0.6, amt: 0.4 });
  S.look(['dad', 'mom'], 'grace', { t: tLa + 0.1 }).look(['eternity', 'blessing'], 'grace', { t: tLa + 0.2 });
  S.cam({ ...WIDE, pos: [-0.25, 1.25, 0.8] }, { t: tLa });
  const l216 = S.at(tLa + 1.0).line(216, { face: 'happy', energy: 0.7, look: false });
  S.gest('truth', 'wag', { t: l216.t0, dur: 1.5 });

  // ---------------------------------------------------------------- Dad goes to close the chest. "Light. 1958."
  const tUp = l216.t1 + 0.8;
  S.place('grace', DS[0] + fw[0] * 0.02, DS[1] + fw[1] * 0.02, CY - 10, { t: tUp + 0.6, y: S.seatY('grace', 0.56) });
  S.pose('grace', { spine: [-4, 0, 0], 'thigh.L': [-88, 0, 4], 'thigh.R': [-88, 0, -4], 'shin.L': [88, 0, 0], 'shin.R': [88, 0, 0],
    arms: W('chest', [0.0, -0.28, 0.3], [0.6, -1, -0.2], [0, -80, 0]) }, { t: tUp + 0.6, blend: 0.3 });
  S.pose('dad', 'stand', { t: tUp + 0.5, blend: 0.5 });
  S.move('dad', -2.05, -0.15, { t: tUp + 0.6, dur: 0.8, y: 0, yaw: [CH.x, CH.z] });
  S.move('dad', CH.x, CH.z + 0.68, { t: tUp + 1.45, dur: 1.9, yaw: 180 });
  S.cam({ pos: [0.15, 1.35, 0.65], look: [-1.25, 0.8, -1.8], fov: 44, to: { pos: [0.05, 1.3, 0.35] } }, { t: tUp + 0.5 });
  const tCl = tUp + 3.4;
  S.pose('dad', { spine: [24, 0, 0], chest: [12, 0, 0], head: [16, 0, 0], armR: W('world', [CH.x + 0.15, 0.95, CH.z - 0.2], [0.6, -1, -0.2], [0, -80, 0]) }, { t: tCl, blend: 0.4 });
  S.look('dad', [CH.x, 0.4, CH.z], { t: tCl + 0.2 }).look('dad', [CH.x, 0.45, CH.z + 0.15], { t: tCl + 3.6 });
  S.key('chestGlow', 0.55, { t: tCl, dur: 0.8 });
  S.sfx('creak', { t: tCl + 0.3, gain: 0.3 });
  // he stops
  S.cam({ pos: [CH.x + 0.1, 1.15, CH.z + 0.55], look: [CH.x - 0.02, 0.4, CH.z - 0.02], fov: 34, to: { pos: [CH.x + 0.06, 0.95, CH.z + 0.35] } }, { t: tCl + 0.9 });
  S.music('cue:mystery', { t: tCl + 1.0, gain: 0.34, fadeIn: 0.05, fadeOut: 2 });
  S.key('pageGlow', 0, { t: 0 }).key('pageGlow', 1, { t: tCl + 1.0, dur: 1.5 });
  S.face('dad', 'surprised', { t: tCl + 1.4 }).pose('dad', { spine: [30, 0, 0], chest: [14, 0, 0], head: [22, 0, 0], armR: W('world', [CH.x + 0.15, 0.98, CH.z - 0.22], [0.6, -1, -0.2], [0, -80, 0]) }, { t: tCl + 1.4, blend: 0.8 });
  S.pose('dad', { spine: [6, 0, 0], chest: [4, 0, 0], head: [8, 0, 0] }, { t: tCl + 3.4, blend: 1.0 });
  // the map's view from inside the chest, up into his face (the camera before was below and beside his bent head: all hair and ceiling)
  const l217 = S.at(tCl + 4.1).line(217, { cam: { pos: [CH.x + 0.16, 0.86, CH.z + 0.12], look: [CH.x + 0.01, 1.51, CH.z + 0.57], fov: 40, to: { fov: 37 } }, face: 'awe', energy: 0.3, look: false, gain: 0.95 });
  // the three kids look at each other
  const tK = l217.t1 + 0.4;
  S.cam({ pos: [-0.75, 1.12, 0.45], look: [-2.6, 0.95, -0.1], fov: 44, to: { pos: [-0.9, 1.1, 0.35] } }, { t: tK });
  S.look('grace', 'eternity', { t: tK + 0.1 }).look('eternity', 'blessing', { t: tK + 0.2 }).look('blessing', 'grace', { t: tK + 0.35 }).look('mom', 'dad', { t: tK });
  S.face(KIDS, 'awe', { t: tK + 0.1 });
  S.gfx('wash', { t: tK + 2.6, dur: 2.4, in: 1.6, out: 0.01, color: '#140e10', amt: 1 });
  S.at(tK + 4.2);
  S.end();

  // ---------------------------------------------------------------- per-frame state
  const tmp = new THREE.Vector3();
  S.every((t, Sc) => {
    const st = set.state; st.power = 0; st.blackoutT = 99; st.flash = Sc.val('flash', t, 0);
    candA.userData.update(t, Sc.val('candleA', t, 1)); candB.userData.update(t + 7, 1);
    newC.forEach((c, i) => c.userData.update(t + i * 2.3, Sc.val('c' + i, t, 0)));
    set.lamp.userData.set({ glow: Sc.val('glow', t, 0), rainbow: Sc.val('rainbow', t, 0), sweep: Sc.val('sweep', t, -1.3), spark: -1, smoke: -1, flicker: 0, t });
    // in Grace's lap the lamp would blow her dress out: a softer falloff and a little less output while she holds it
    const near = Sc.val('lampNear', t, 0), Ll = set.lamp.userData.light;
    Ll.decay = 1.8 - 0.8 * near; Ll.intensity *= 1 - 0.45 * near; set.lamp.userData.glassM.emissiveIntensity *= 1 - 0.5 * near;
    const k = Sc.val('lampSmoke', t, -1);
    lampSmoke.visible = k >= 0 && k < 1;
    if (lampSmoke.visible) {
      lampSmoke.position.set(LAMP.x + 0.03 + 0.03 * Math.sin(t * 3), LAMP.y + 0.1 + k * 0.22, LAMP.z + 0.06);
      lampSmoke.scale.setScalar(0.03 + k * 0.09); lampSmoke.material.opacity = Math.sin(Math.PI * k) * 0.45;
    }
    const cg = Sc.val('chestGlow', t, 0), op = Sc.val('lidOpen', t, 0);
    chest.userData.seam.material.opacity = cg * (1 - op);
    innerGlow.material.opacity = op * 0.32 * cg;
    chestLight.intensity = cg * (0.5 + 0.5 * op) * 0.9;
    pivot.rotation.x = -1.75 * op;
    const pOn = Sc.val('pageOn', t, 0);
    page.visible = pOn > 0.5;
    page.userData.mat.emissiveIntensity = 0.05 + 0.16 * Sc.val('pageGlow', t, 0) * (0.85 + 0.15 * Math.sin(t * 2.2));
    map.userData.update(t, { u: Sc.val('mapU', t, 1), pulse: 0, blaze: 0, race: -1 });
    sw.userData.update(t, Sc.val('swirlK', t, 0), Sc.val('swirl', t, 0));
    burst.material.opacity = Sc.val('burst', t, 0);
    const sel = Sc.chars.selah; sel.root.scale.setScalar(Sc.val('selahScale', t, 1));
  });
  S.after((t, Sc) => {
    const Lt = set.lights;
    const warm = Sc.val('warm', t, 0), g = Sc.val('glow', t, 0);
    Lt.hemi.color.set('#5a68b8').lerp(new THREE.Color('#c99a6e'), warm * 0.8);
    Lt.hemi.groundColor.set('#241a2e').lerp(new THREE.Color('#3a2618'), warm);
    Lt.hemi.intensity = 0.5 + 0.22 * warm;
    Lt.key.intensity = 0; Lt.key.visible = false;
    Lt.rim.intensity = 0.5; Lt.rim.color.set('#8fa6e8');
    Lt.windowLight.intensity = 1.0 + set.state.flash * 6;
    set.lamp.getWorldPosition(tmp);
    const cf = Sc.val('couch', t, 0);
    fill.position.set(tmp.x + lerp(0.3, 0.9, cf), tmp.y + lerp(0.95, 0.85, cf), tmp.z + lerp(0.9, 0.25, cf)); fill.intensity = 2.6 * Math.min(1.3, g);
    // Selah's glow in the chest
    const sl = Sc.val('selahLit', t, 0), sel = Sc.chars.selah;
    selahGlow.visible = sl > 0.01 && sel.root.visible;
    if (selahGlow.visible) { (sel.bones.chest || sel.bones.spine || sel.root).getWorldPosition(tmp); selahGlow.position.copy(tmp).add(new THREE.Vector3(0, 0.05, -0.12)); selahGlow.material.opacity = 0.16 * sl; }
    // gold dust on Grace's yellow boots
    const gr = Sc.chars.grace, dA = 1 - smooth(14, 40, t);
    dust.forEach((s, i) => {
      s.visible = dA > 0.01; if (!s.visible) return;
      gr.bones[i % 2 ? 'foot.L' : 'foot.R'].getWorldPosition(tmp);
      const a = i * 2.4 + t * 0.7;
      s.position.set(tmp.x + Math.cos(a) * 0.06, tmp.y + 0.02 + (i % 3) * 0.03, tmp.z + Math.sin(a) * 0.06);
      s.material.opacity = dA * (0.35 + 0.65 * Math.max(0, Math.sin(t * 5 + i * 1.7)));
    });
    // rain dripping off Dad
    const dr = Sc.val('drip', t, 0), dad = Sc.chars.dad;
    drips.forEach((s, i) => {
      s.visible = dr > 0.01 && dad.root.visible; if (!s.visible) return;
      const ph = ((t * 0.9 + i * 0.37) % 1);
      dad.bones[i % 3 === 0 ? 'head' : i % 2 ? 'upperarm.L' : 'upperarm.R'].getWorldPosition(tmp);
      s.position.set(tmp.x + Math.sin(i * 3.1) * 0.12, tmp.y - ph * (tmp.y - 0.02), tmp.z + Math.cos(i * 2.3) * 0.1);
      s.material.opacity = dr * 0.7 * (1 - ph);
    });
  });
}
