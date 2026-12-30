// S01E02 Tag: the family garden, afternoon. In Eternity's greenhouse a little peach tree labeled GENTLENESS has its
// first ripe peach, soft and glowing pink-gold. "Gentleness. In newer Bibles, that word is kindness." "Huh." Grace
// stares down a paper cup of soil with one seed in it: "Grow. ...Grow. ...GROW." "It takes about a week, Grace."
// "A WEEK?" The Map pulses in Blessing's satchel: waypoint three. Eternity unrolls it, thinks better of it, grabs a
// towel, holds it up like a shield, and reads Genesis 1:9 from behind it. FWUMP: a puff of dry, dusty dirt arcs right
// over the towel and lands on top of his head. "...I'm going to need a different towel." Everyone laughs. Then Truth's
// ears go flat; in the hedge a single acid-gold eye opens, and Drakon whispers the count.
import * as THREE from 'three';
import { canvasTex, glowSprite, glowTexture, rbox, rng, std } from '../kit.js';
import { mapScroll } from '../props.js';
import { GARDEN as G } from '../sets/garden.js';

export const set = 'garden';
export const episode = 's01e02';
export const cast = ['grace', 'eternity', 'blessing', 'truth'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const yawTo = (a, b) => THREE.MathUtils.radToDeg(Math.atan2(b[0] - a[0], b[1] - a[1]));

function leafy(radius, color, seed, detail = 2) {
  const g = new THREE.IcosahedronGeometry(radius, detail), P = g.attributes.position, r = rng(seed), v = new THREE.Vector3(), off = new Map();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const k = v.toArray().map(a => a.toFixed(4)).join();
    if (!off.has(k)) off.set(k, 0.82 + r() * 0.3);
    v.multiplyScalar(off.get(k)); P.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, std(color, 0.85, { flatShading: true }));
}

// the GENTLENESS peach tree in its pot (one ripe peach, a few green ones)
function peachTree() {
  const t = new THREE.Group(), bark = std('#6a4a32', 0.9);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 20), std('#d07a4a', 0.8)); pot.position.y = 0.18; t.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 24), std('#b8653a', 0.8)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.36; t.add(rim);
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(0.19, 20), std('#4a3424', 1)); dirt.rotation.x = -Math.PI / 2; dirt.position.y = 0.345; t.add(dirt);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.04, 0.6, 8), bark); trunk.position.y = 0.64; trunk.rotation.z = 0.06; t.add(trunk);
  for (const [rx, rz, l] of [[0.5, 0.35, 0.32], [-0.45, -0.45, 0.3], [0.25, -0.6, 0.28], [-0.5, 0.45, 0.3]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.02, l, 6), bark); b.position.y = 0.88; b.rotation.set(rx, 0, rz); b.translateY(l / 2); t.add(b);
  }
  [[0, 1.14, 0, 0.24], [0.18, 1.06, 0.04, 0.18], [-0.18, 1.07, -0.02, 0.19], [0.04, 1.04, 0.16, 0.17], [-0.04, 1.06, -0.17, 0.17], [0.06, 1.28, -0.04, 0.16]]
    .forEach(([x, y, z, rad], i) => { const c = leafy(rad, ['#4f8f3c', '#3f7f32', '#5f9f46'][i % 3], 520 + i); c.position.set(x, y, z); t.add(c); });
  const g = new THREE.SphereGeometry(0.032, 14, 10);
  for (const [x, y, z] of [[-0.2, 0.93, 0.08], [0.16, 0.92, -0.12], [-0.02, 0.95, -0.2]]) { const p = new THREE.Mesh(g, std('#9fbf52', 0.6)); p.position.set(x, y, z); t.add(p); }
  t.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return t;
}

function tagTex(text) {
  return canvasTex(640, 220, (g, w, h) => {
    g.fillStyle = '#efd9a8'; g.fillRect(0, 0, w, h);
    const r = rng(31); g.strokeStyle = 'rgba(90,50,20,0.2)';
    for (let i = 0; i < 24; i++) { g.lineWidth = 1 + r() * 3; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 8, w * 0.7, y - 8, w, y + 4); g.stroke(); }
    g.fillStyle = '#b0405a'; g.font = 'bold 104px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 6);
  });
}

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const KIDS = ['grace', 'eternity', 'blessing'];

  // ---------------------------------------------------------------- the peach tree, the tag, the peach
  const PT = [3.6, -2.66];
  const tree = peachTree(); tree.position.set(PT[0], 0, PT[1]); set.root.add(tree);
  const PF = [PT[0] + 0.12, 0.93, PT[1] + 0.2];
  const peachM = new THREE.MeshStandardMaterial({ color: '#ffb27a', roughness: 0.55, emissive: new THREE.Color('#ff8a5c'), emissiveIntensity: 0.3,
    map: canvasTex(128, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(0.5, '#ff9a7a'); gr.addColorStop(1, '#ffc27a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) });
  const pg = new THREE.SphereGeometry(0.05, 24, 16), pp = pg.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pp.count; i++) { v.fromBufferAttribute(pp, i); const crease = 1 - 0.08 * Math.exp(-Math.pow(v.x / 0.012, 2)); pp.setXYZ(i, v.x, v.y * 0.98, v.z * crease); }
  pg.computeVertexNormals();
  const peach = new THREE.Mesh(pg, peachM); peach.position.set(...PF); peach.castShadow = true; set.root.add(peach);
  const leafP = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 4), std('#4f8f3c', 0.8)); leafP.scale.set(0.35, 0.08, 1); leafP.position.set(PF[0] + 0.02, PF[1] + 0.055, PF[2] - 0.01); leafP.rotation.y = 0.6; set.root.add(leafP);
  const peachGlow = glowSprite('#ffb48a', 0.2, 0.2); peachGlow.position.set(...PF); set.root.add(peachGlow);
  const peachLight = new THREE.PointLight('#ffb080', 0.4, 2.0, 2); peachLight.position.set(PF[0], PF[1], PF[2] + 0.12); set.root.add(peachLight);
  const TG = [PT[0] - 0.17, 0.9, PT[1] + 0.21];
  const tag = new THREE.Group(); tag.position.set(...TG);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.14, 4), std('#efe6d0', 0.9)); string.position.y = 0.07; tag.add(string);
  tag.add(rbox(0.2, 0.07, 0.008, 0.01, std('#efd9a8', 0.8)));
  const tface = new THREE.Mesh(new THREE.PlaneGeometry(0.196, 0.067), new THREE.MeshStandardMaterial({ map: tagTex('GENTLENESS'), roughness: 0.8, side: THREE.DoubleSide })); tface.position.z = 0.005; tag.add(tface);
  tag.rotation.y = 0.35; set.root.add(tag);

  // ---------------------------------------------------------------- props: satchel, Map, Grace's cup, towels, dirt
  const satchel = new THREE.Group();
  satchel.add(rbox(0.26, 0.2, 0.08, 0.025, std('#7a4a2a', 0.6)));
  const flap = rbox(0.27, 0.12, 0.02, 0.01, std('#6a3e22', 0.6)); flap.position.set(0, 0.05, 0.045); satchel.add(flap);
  const satGlow = glowSprite('#ffd36a', 0.8, 0); satGlow.position.set(0, 0.1, 0.09); satchel.add(satGlow);
  const satLight = new THREE.PointLight('#ffc860', 0, 1.6, 2); satLight.position.set(0, 0.12, 0.15); satchel.add(satLight);
  satchel.traverse(o => { if (o.isMesh) o.castShadow = true; });
  set.root.add(satchel); S.prop('satchel', satchel);
  const map = mapScroll(); set.root.add(map); S.prop('map', map);
  const cup = new THREE.Group();
  const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.085, 20, 1, true), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8,
    map: canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5aa0e0'; for (let x = 0; x < w; x += 32) { g.beginPath(); g.arc(x + 16, 22, 7, 0, 7); g.fill(); } g.fillStyle = '#e8b020'; g.fillRect(0, 44, w, 6); }) }));
  paper.position.y = 0.0425; cup.add(paper);
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), std('#f0eee6', 0.8)); base.rotation.x = -Math.PI / 2; base.position.y = 0.002; cup.add(base);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.038, 16), std('#4a3424', 1)); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.072; cup.add(soil);
  const seed = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), std('#c9a46a', 0.6)); seed.scale.set(1, 0.6, 1.4); seed.position.y = 0.075; cup.add(seed);
  set.root.add(cup); S.prop('cup', cup);
  // the folded towel on the edge of the raised bed, and the same towel opened out (a striped beach towel)
  const stripes = canvasTex(256, 256, (g, w, h) => { const c = ['#f4f1e8', '#3a8fd8', '#f4f1e8', '#f2c230']; for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 4]; g.fillRect(0, i * h / 8, w, h / 8); } });
  const towelM = new THREE.MeshPhysicalMaterial({ map: stripes, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide });
  const fold = rbox(0.3, 0.05, 0.2, 0.02, towelM); set.root.add(fold);
  const tg = new THREE.PlaneGeometry(0.62, 0.42, 16, 8), tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i); tp.setZ(i, 0.05 * Math.cos(x * 4.5) - 0.03 * (y + 0.21) * (y + 0.21) + 0.006 * Math.sin(x * 40 + y * 9)); }
  tg.computeVertexNormals();
  const towel = new THREE.Mesh(tg, towelM); towel.castShadow = true;
  const towelG = new THREE.Group(); towelG.add(towel); set.root.add(towelG); S.prop('towel', towelG);
  // the dirt: clods that arc out of the Map, a cloud of dust, and the little heap it leaves on his head
  const NC = 46, clods = [], clodM = std('#7a5634', 1), clodG = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < NC; i++) {
    const m = new THREE.Mesh(clodG, clodM); m.visible = false; set.root.add(m);
    const f = (x) => x - Math.floor(x);
    clods.push({ m, d: f(Math.sin(i * 12.9898) * 43758.5) * 0.12, ox: (f(Math.sin(i * 78.233) * 1234.5) - 0.5) * 0.16, oz: (f(Math.sin(i * 39.42) * 987.6) - 0.5) * 0.14, s: 0.008 + f(Math.sin(i * 7.1) * 333.3) * 0.012 });
  }
  const dustM = () => new THREE.SpriteMaterial({ map: glowTexture(), color: '#a08060', transparent: true, opacity: 0, depthWrite: false });
  const dust = []; for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(dustM()); set.root.add(s); dust.push(s); }
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#9a7a52', 1, { flatShading: true }));
  { const hp = heap.geometry.attributes.position, r = rng(9); for (let i = 0; i < hp.count; i++) { const k = 0.85 + r() * 0.3; hp.setXYZ(i, hp.getX(i) * k, hp.getY(i) * k, hp.getZ(i) * k); } heap.geometry.computeVertexNormals(); }
  heap.scale.set(1, 0.7, 1); heap.visible = false; set.root.add(heap);
  const trickle = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(dustM()); s.scale.setScalar(0.02); set.root.add(s); trickle.push(s); }

  // ---------------------------------------------------------------- blocking
  const BL = [3.95, -1.95], ET = [4.28, -2.28], GR = [4.82, -2.78], TR = [4.58, -1.62];
  S.place('blessing', BL[0], BL[1], yawTo(BL, [TG[0], TG[2]]));
  S.place('eternity', ET[0], ET[1], yawTo(ET, [PF[0], PF[2]]));
  S.place('grace', GR[0], GR[1], -8);
  S.place('truth', TR[0], TR[1], 200);
  S.pose(['eternity', 'blessing'], 'stand', { t: 0, blend: 0 }).pose('truth', 'sit', { t: 0, blend: 0 });
  const CUPPOSE = { armL: W('chest', [0.07, -0.22, 0.24], [0.6, -1, -0.2], [0, -60, 0]), armR: W('chest', [-0.07, -0.22, 0.24], [-0.6, -1, -0.2], [0, 60, 0]), neck: [12, 0, 0], head: [14, 0, 0] };
  S.pose('grace', CUPPOSE, { t: 0, blend: 0 });
  S.hold('cup', 'grace', 'chest', { t: 0, off: [0, -0.27, 0.24], rot: [0, 0, 0] });
  S.face(['eternity', 'blessing'], 'awe', { t: 0, blend: 0 }).face('grace', 'focused', { t: 0, blend: 0 });
  S.look(['eternity', 'blessing'], PF, { t: 0 });
  S.hold('satchel', 'blessing', 'spine', { t: 0, off: [0.17, -0.16, 0.02], rot: [0, 90, 0] });
  const MAPAT = [4.32, 1.0, -1.58];
  S.put('map', MAPAT, [20, 0, 0], { t: 0, hide: true });
  const FOLD = [5.12, 0.475, -2.05];
  fold.position.set(...FOLD); fold.rotation.y = 0.2;
  S.key('satGlow', 0, { t: 0 }).key('mapU', 0, { t: 0 }).key('pulse', 0, { t: 0 }).key('eye', 0, { t: 0 }).key('peach', 0.4, { t: 0 });
  S.key('door', 0, { t: 0 }).key('truckX', 40, { t: 0 });

  // ---------------------------------------------------------------- 0:00 afternoon; the peach ripened overnight
  S.sfx('birds_morning', { t: 0, gain: 0.22, dur: 60 }).sfx('wind_soft', { t: 0, gain: 0.12, dur: 60 });
  S.music('cue:mystery', { t: 0.1, gain: 0.28, fadeIn: 0.6, fadeOut: 1.5 });
  S.cam({ pos: [PF[0] - 0.3, 1.06, PF[2] + 0.78], look: [PF[0] - 0.05, 0.98, PF[2] - 0.05], fov: 32, to: { pos: [PF[0] - 0.24, 1.03, PF[2] + 0.58] } }, { t: 0 });
  S.key('peach', 1, { t: 0.5, dur: 1.8 });
  S.sfx('harp_gliss_up', { t: 0.4, gain: 0.3 }).sfx('magic_shimmer', { t: 1.2, gain: 0.25 });
  // Blessing reads the tag
  const BCAM = { pos: [3.18, 1.12, -2.38], look: [BL[0], 1.1, BL[1]], fov: 38 };
  S.look('blessing', TG, { t: 2.0 });
  const l133 = S.at(2.6).line(133, { cam: BCAM, face: 'thinking', energy: 0.7, look: false });
  S.gest('blessing', 'pushGlasses', { t: at(l133, 133, /In/) - 0.1 });
  S.look('blessing', 'eternity', { t: at(l133, 133, /that/) });
  S.face('blessing', 'happy', { t: at(l133, 133, /kindness/) });
  // "Huh."
  const ECAM = { pos: [ET[0] - 0.45, 1.5, ET[1] - 0.9], look: [ET[0], 1.48, ET[1]], fov: 34 };
  S.look('eternity', PF, { t: l133.t1 - 0.4 });
  const l134 = S.at(l133.t1 + 0.6).line(134, { cam: ECAM, face: 'thinking', energy: 0.4, look: false });
  S.look('eternity', 'blessing', { t: l134.t1 + 0.15 }).face('eternity', 'happy', { t: l134.t1 + 0.3 });
  S.gest('eternity', 'nod', { t: l134.t1 + 0.4, dur: 0.5 });

  // ---------------------------------------------------------------- Grace and the seed
  const tGr = l134.t1 + 1.4;
  const GCAM = (d, h = 0.0) => ({ pos: [GR[0] - 0.04, 0.86 + h, GR[1] + d], look: [GR[0] + 0.01, 0.84, GR[1]], fov: 34 });
  S.cam({ ...GCAM(1.3), to: { pos: [GR[0] - 0.04, 0.86, GR[1] + 1.12] } }, { t: tGr - 0.3 });
  const l135 = S.at(tGr + 0.4).line(135, { face: 'focused', energy: 1.0, look: false, beats: false });
  const g1 = at(l135, 135, /Grow/, 1), g2 = at(l135, 135, /Grow/, 2);
  S.cam(GCAM(0.85), { t: g1 - 0.05 });
  S.cam({ ...GCAM(0.55, 0.02), fov: 30 }, { t: g2 - 0.05 });
  S.face('grace', 'angry', { t: g2 - 0.1 });
  S.gest('grace', 'popUp', { t: g2, dur: 0.4 });
  S.sfx('boing', { t: g2 + 0.5, gain: 0.08 });
  // "It takes about a week, Grace."
  S.look('eternity', 'grace', { t: l135.t1 - 0.3 });
  const l136 = S.at(l135.t1 + 0.5).line(136, { cam: { pos: [5.32, 1.1, -2.91], look: [4.28, 1.4, -2.28], fov: 38 }, face: 'happy', energy: 0.6, look: false });
  S.face('grace', 'focused', { t: l136.t0 });
  // "A WEEK?"
  S.look('grace', 'eternity', { t: l136.t1 - 0.2 });
  const l137 = S.at(l136.t1 + 0.35).line(137, { cam: { ...GCAM(0.9), look: [GR[0] - 0.02, 0.98, GR[1]] }, face: 'surprised', energy: 1.5, look: false });
  S.gest('grace', 'popUp', { t: l137.t0, dur: 0.45 });
  S.face(['eternity', 'blessing'], 'happy', { t: l137.t1 });
  S.gest('truth', 'headTilt', { t: l137.t1 + 0.1, dur: 0.7 });

  // ---------------------------------------------------------------- the Map glows in Blessing's satchel: waypoint three
  const tS = l137.t1 + 0.9;
  S.key('satGlow', 1, { t: tS, dur: 0.7 });
  S.sfx('chime', { t: tS, gain: 0.3 }).sfx('map_hum', { t: tS + 0.1, gain: 0.2, dur: 3 });
  S.music('cue:openmap', { t: tS, gain: 0.26, fadeIn: 0.3, dur: 15, fadeOut: 1.5 });
  S.turn('blessing', [4.45, -1.35], { t: tS - 0.2, dur: 0.4 });
  S.cam({ pos: [4.42, 1.08, -1.42], look: [3.95, 0.9, -1.95], fov: 44 }, { t: tS - 0.1 });
  S.look(['grace', 'eternity'], [4.1, 0.75, -2.08], { t: tS + 0.3 }).look('blessing', [4.22, 0.72, -1.94], { t: tS + 0.3 });
  S.face(KIDS, 'surprised', { t: tS + 0.4 });
  // everyone shifts: Eternity to the middle, facing the door
  const tM = tS + 1.5, EC = [4.32, -2.0];
  S.move('eternity', EC[0], EC[1], { t: tM - 0.4, dur: 0.6, yaw: 0 });
  S.move('blessing', 3.82, -2.12, { t: tM - 0.3, dur: 0.6, yaw: yawTo([3.82, -2.12], EC) });
  S.move('grace', 4.92, -2.25, { t: tM - 0.4, dur: 0.6, yaw: yawTo([4.92, -2.25], EC) });
  const tF = tM + 0.3, fDur = 1.2;
  S.put('map', MAPAT, [20, 0, 0], { t: tF + fDur, hide: false });
  S.key('satGlow', 0.15, { t: tF, dur: 0.6 });
  S.sfx('whoosh', { t: tF, gain: 0.3, rate: 1.4 }).sfx('magic_shimmer', { t: tF + 0.2, gain: 0.3 });
  const FRONT = { pos: [4.32, 1.45, -0.35], look: [4.32, 1.15, -2.0], fov: 44 };
  S.cam(FRONT, { t: tF - 0.1 });
  S.look(['grace', 'blessing'], MAPAT, { t: tF + 0.6 }).look('eternity', MAPAT, { t: tF + 0.8 });
  const HOLD = { armL: W('chest', [0.36, -0.28, 0.38], [0.6, -1, -0.2], [0, -60, 0]), armR: W('chest', [-0.36, -0.28, 0.38], [-0.6, -1, -0.2], [0, 60, 0]) };
  S.pose('eternity', HOLD, { t: tF + fDur - 0.4, blend: 0.35 });
  S.key('mapU', 0.3, { t: tF + fDur + 0.2, dur: 1.0, ease: 'inOut' });
  S.sfx('page_flip', { t: tF + fDur + 0.25, gain: 0.35 });
  S.key('pulse', 1, { t: tF + fDur + 1.0, dur: 0.4 }).sfx('chime', { t: tF + fDur + 1.05, gain: 0.3 });
  S.face(KIDS, 'awe', { t: tF + fDur + 0.9 });
  // ...he thinks better of it. A look at us. The towel.
  const tThink = tF + fDur + 2.0;
  S.cam({ pos: [EC[0] + 0.05, 1.52, EC[1] + 1.05], look: [EC[0], 1.45, EC[1]], fov: 34 }, { t: tThink - 0.1 });
  S.look('eternity', [EC[0] + 0.05, 1.52, EC[1] + 1.05], { t: tThink + 0.2 });
  S.face('eternity', 'sheepish', { t: tThink + 0.3 });
  S.gest('eternity', 'pushGlasses', { t: tThink + 0.9 });
  const tGrab = tThink + 1.9;
  S.cam({ pos: [EC[0] - 0.3, 1.35, EC[1] + 1.45], look: [EC[0] + 0.35, 0.95, EC[1] - 0.05], fov: 46 }, { t: tGrab - 0.7 });
  S.turn('eternity', [FOLD[0], FOLD[2]], { t: tGrab - 0.6, dur: 0.4 });
  S.look('eternity', FOLD, { t: tGrab - 0.6 });
  S.pose('eternity', { ...HOLD, armR: W('world', [FOLD[0] - 0.08, FOLD[1] + 0.04, FOLD[2]], [-0.6, -1, -0.2], [0, 60, 0]), spine: [12, 0, 0], chest: [8, 0, 0] }, { t: tGrab - 0.35, blend: 0.3 });
  S.sfx('rustle', { t: tGrab, gain: 0.2 });
  const SHIELD = { armL: W('chest', [0.27, 0.2, 0.3], [0.6, -1, -0.4], [0, -80, 0]), armR: W('chest', [-0.27, 0.2, 0.3], [-0.6, -1, -0.4], [0, 80, 0]), neck: [6, 0, 0], head: [6, 0, 0] };
  S.turn('eternity', 0, { t: tGrab + 0.25, dur: 0.4 });
  S.pose('eternity', SHIELD, { t: tGrab + 0.3, blend: 0.35 });
  S.hold('towel', 'eternity', 'chest', { t: tGrab, off: [0, 0.08, 0.31], rot: [-6, 0, 0] });
  S.look('eternity', MAPAT, { t: tGrab + 0.6 });
  S.face('eternity', 'worried', { t: tGrab + 0.6 });
  S.face(['grace', 'blessing'], 'happy', { t: tGrab + 0.6 });
  // "And God said, Let the waters under the heaven be gathered together unto one place, and let the dry land appear"
  const l138 = S.at(tGrab + 1.3).line(138, { cam: { ...FRONT, pos: [4.36, 1.48, -0.5], to: { pos: [4.34, 1.48, -0.75] } }, face: 'worried', energy: 0.75, look: false, beats: false });
  const a138 = wi(138, /And/), b138 = wi(138, /appear/) + 1;
  S.gfx('verse', { t: l138.t0 + word(138, a138) - 0.3, dur: word(138, b138 - 1) - word(138, a138) + 2.2, text: 'And God said, Let the waters under the heaven be gathered together unto one place, and let the dry land appear.', ref: 'Genesis 1:9 (KJV)', words: vw(138, a138, b138, 0.3) });
  S.cam({ pos: [EC[0] + 0.95, 1.5, EC[1] + 0.3], look: [EC[0], 1.42, EC[1] + 0.12], fov: 40 }, { t: at(l138, 138, /gathered/) - 0.2 });
  // FWUMP
  const tFw = l138.t1 + 0.35, tLand = tFw + 0.72;
  S.cam({ pos: [5.35, 1.45, -1.55], look: [4.3, 1.4, -1.85], fov: 44 }, { t: tFw - 0.25 });
  S.sfx('whoosh', { t: tFw - 0.05, gain: 0.35, rate: 0.7 }).sfx('pat_paper', { t: tLand, gain: 0.7, rate: 0.6 }).sfx('bonk', { t: tLand, gain: 0.25, rate: 0.5 });
  S.key('pulse', 0.3, { t: tFw + 0.3, dur: 1 });
  S.gest('eternity', 'flinch', { t: tLand, dur: 0.5 });
  S.face('eternity', 'surprised', { t: tLand + 0.02, blend: 0.08 });
  S.face(['grace', 'blessing'], 'surprised', { t: tFw + 0.2, blend: 0.1 });
  S.look(['grace', 'blessing'], 'eternity', { t: tFw + 0.3 });
  // he lowers the towel. Dust everywhere.
  S.pose('eternity', { ...HOLD, armL: W('chest', [0.3, -0.12, 0.3], [0.6, -1, -0.2], [0, -60, 0]), armR: W('chest', [-0.3, -0.12, 0.3], [-0.6, -1, -0.2], [0, 60, 0]) }, { t: tLand + 0.9, blend: 0.4 });
  S.hold('towel', 'eternity', 'chest', { t: tLand + 0.9, off: [0, -0.1, 0.3], rot: [-10, 0, 0] });
  S.face('eternity', 'sheepish', { t: tLand + 1.0 });
  const l139 = S.at(tLand + 1.6).line(139, { cam: { pos: [EC[0] + 0.03, 1.55, EC[1] + 1.0], look: [EC[0], 1.52, EC[1]], fov: 34 }, face: 'sheepish', energy: 0.55, look: false });
  S.look('eternity', [EC[0] + 0.03, 1.55, EC[1] + 1.0], { t: l139.t0 + 0.3 });
  // everyone laughs
  const tL = l139.t1 + 0.15;
  S.face(['grace', 'blessing'], 'joy', { t: tL - 0.4 }).face('eternity', 'happy', { t: tL + 0.5 });
  S.gest(['grace', 'blessing'], 'bounce', { t: tL - 0.3, dur: 0.6 }).gest(['grace', 'blessing'], 'bounce', { t: tL + 0.3, dur: 0.6 }).gest('eternity', 'bounce', { t: tL + 0.6, dur: 0.6 });
  S.gest('grace', 'hop', { t: tL + 0.9, dur: 0.5 });
  S.gest('truth', 'spinHop', { t: tL, dur: 1.0 }).sfx('dog_bark2', { t: tL + 0.2, gain: 0.4 });
  S.sfx('xylo_run_up', { t: tL - 0.3, gain: 0.25 });
  S.cam({ pos: [4.3, 1.5, 0.35], look: [4.3, 1.05, -2.1], fov: 50 }, { t: tL - 0.4 });

  // ---------------------------------------------------------------- Truth's ears go flat; an eye in the hedge
  const tT = tL + 2.4;
  S.move('truth', 5.35, -0.35, { t: tT, dur: 1.1 });
  S.move('truth', 5.35, -0.35, { t: tT + 1.1, dur: 0.4, yaw: 72 });
  S.pose('truth', 'growl', { t: tT + 1.3, blend: 0.3 }).face('truth', 'angry', { t: tT + 1.3 });
  S.look('truth', [G.eye[0], G.eye[1], G.eye[2]], { t: tT + 1.2 });
  S.sfx('dog_growl', { t: tT + 1.45, gain: 0.55 });
  S.cam({ pos: [6.12, 0.42, 0.5], look: [5.3, 0.38, -0.4], fov: 44 }, { t: tT + 0.9 });
  const tEye = tT + 3.0;
  S.cam({ pos: [5.45, 0.5, -0.3], look: [6.6, 0.6, 0.9], fov: 40, to: { pos: [5.8, 0.55, 0.12] } }, { t: tEye - 1.0 });
  S.sfx('rustle', { t: tEye - 0.6, gain: 0.35 }).sfx('drakon_breath', { t: tEye + 0.1, gain: 0.35 });
  S.music('cue:drakon', { t: tEye - 0.2, gain: 0.22, fadeIn: 0.6, dur: 6, fadeOut: 0.05 });
  S.key('eye', 1, { t: tEye, dur: 0.6, ease: 'out' });
  const l140 = S.at(tEye + 0.5).line(140, { cam: { pos: [5.8, 0.6, 0.88], look: [6.58, 0.6, 0.9], fov: 32, to: { pos: [6.05, 0.6, 0.89] } }, camAt: tEye + 0.45, energy: 0.4, look: false });
  S.key('eyeLook', 0, { t: 0 }).key('eyeLook', -0.6, { t: l140.t0 + 0.6, dur: 0.4 }).key('eyeLook', 0.3, { t: l140.t0 + 1.8, dur: 0.5 });
  const tClose = l140.t1 + 0.35;
  S.key('eye', 0, { t: tClose, dur: 0.18, ease: 'in' });
  S.at(tClose + 0.35);
  S.end();

  // ---------------------------------------------------------------- per frame
  const et = chars.eternity;
  let HEADUP = null;    // head bone to the top of his hair (measured on the first frame, standing)
  const a = new THREE.Vector3(), q = new THREE.Vector3();
  S.every((t, Sc) => {
    set.state.door = 0; set.state.truckX = 40;
    set.state.eye = Sc.val('eye', t, 0); set.state.eyeLook = Sc.val('eyeLook', t, 0); set.state.pear = 0.55;
    const pk = Sc.val('peach', t, 0.4) * (0.92 + 0.08 * Math.sin(t * 2.1));
    peachM.emissiveIntensity = 0.1 + 0.22 * pk; peachGlow.material.opacity = 0.05 + 0.13 * pk; peachLight.intensity = 0.1 + 0.25 * pk;
    tag.rotation.z = Math.sin(t * 0.9) * 0.06;
    const sg = Sc.val('satGlow', t, 0) * (0.75 + 0.25 * Math.sin(t * 6)); satGlow.material.opacity = sg; satLight.intensity = 1.6 * sg;
    if (t < tF) map.visible = false;
    else if (t < tF + fDur) {
      satchel.getWorldPosition(a); const u = (t - tF) / fDur, e = u * u * (3 - 2 * u);
      map.visible = true;
      map.position.set(a.x + (MAPAT[0] - a.x) * e, a.y + (MAPAT[1] - a.y) * e + 0.35 * Math.sin(Math.PI * e), a.z + (MAPAT[2] - a.z) * e);
      map.rotation.set(20 * Math.PI / 180 * e, (1 - e) * 1.2, 0);
      map.scale.setScalar(0.35 + 0.65 * e);
    } else map.scale.setScalar(1);
    map.userData.update(t, { u: Sc.val('mapU', t, 0), pulse: Sc.val('pulse', t, 0), pulseAt: 2, egg: 0 });
    fold.visible = t < tGrab; towelG.visible = t >= tGrab;
  });
  S.after((t, Sc) => {
    // the dirt: out of the Map, up and over the towel, onto his head
    et.bones.head.getWorldPosition(a);
    if (HEADUP === null) HEADUP = 1.63 - (a.y - et.root.position.y);
    a.y += HEADUP;
    const src = [MAPAT[0], MAPAT[1] + 0.06, MAPAT[2]];
    for (const c of clods) {
      const k = (t - tFw - c.d) / (tLand - tFw);
      if (k < 0) { c.m.visible = false; continue; }
      if (k >= 1) { c.m.visible = k < 1.15; c.m.position.set(a.x + c.ox * 0.5, a.y - (k - 1) * 0.8, a.z + c.oz * 0.5); c.m.scale.setScalar(c.s); continue; }
      c.m.visible = true; c.m.scale.setScalar(c.s);
      c.m.position.set(src[0] + (a.x + c.ox * 0.6 - src[0]) * k, src[1] + (a.y - src[1]) * k + 0.75 * Math.sin(Math.PI * k) * (1 + c.oz), src[2] + (a.z + c.oz * 0.6 - src[2]) * k);
    }
    dust.forEach((s, i) => {
      const k = t - tLand - i * 0.02, life = 1.8;
      if (k < 0 || k > life) { s.material.opacity = 0; return; }
      const ang = i * 2.39;
      s.position.set(a.x + Math.cos(ang) * (0.08 + k * 0.18), a.y - 0.05 + k * 0.12 - (i % 3) * 0.06, a.z + Math.sin(ang) * (0.08 + k * 0.18));
      s.scale.setScalar(0.12 + k * 0.22); s.material.opacity = 0.55 * (1 - k / life);
    });
    heap.visible = t >= tLand + 0.05;
    if (heap.visible) { heap.position.set(a.x, a.y - 0.02, a.z + 0.02); heap.rotation.y = et.root.rotation.y; }
    trickle.forEach((s, i) => {
      const per = 0.8 + (i % 4) * 0.25, k = ((t + i * 0.31) % per) / per;
      s.position.set(a.x + Math.sin(i * 2.4) * 0.09, a.y - 0.08 - k * 0.6, a.z + Math.cos(i * 1.7) * 0.08);
      s.material.opacity = t > tLand + 0.3 ? (k < 0.85 ? 0.7 : 0) * Math.max(0, 1 - (t - tLand) / 8) : 0;
    });
  });
}
