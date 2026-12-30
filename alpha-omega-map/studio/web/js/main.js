// Entry point. The Node driver calls window.api.* to set up and render frames.
import * as THREE from 'three';
import { Stage, lightRig } from './engine.js';
import { Character } from './character.js';
import { buildLivingRoom, SPOTS } from './sets/livingroom.js';
import { POSES, QPOSES, EXPR, Track, perform } from './acting.js';
import { Scene } from './timeline.js';
import { ROOM } from './sets/livingroom.js';
import { Gfx, loadFonts } from './gfx.js';
import { buildDeep } from './sets/deep.js';
import { buildTitles, buildPassage } from './sets/mapworld.js';
import { buildMargins, buildLab, buildPath } from './sets/margins.js';
import { buildGarden } from './sets/garden.js';
import { buildGym, GYM } from './sets/gym.js';
import { buildWaters } from './sets/waters.js';
import { buildIce } from './sets/ice.js';
import { buildLab2 } from './sets/lab2.js';
import { buildRoof } from './sets/roof.js';

// Portrait (Shorts) reframing. Every shot was composed for 16:9; a 9:16 frame keeps a narrow column of it. The column
// pans (camera yaw, never past the edges of the 16:9 frame) to the character speaking in that shot, and the vertical
// field of view opens (1.45x, up to 2.3x for close-ups, so a head stays under ~34% of the frame height). Within a shot the
// column eases from one speaker to the next over half a second; a speaker who is off the 16:9 frame (a voice from
// another room) pulls nothing, smoothly, so the shot keeps its own centre.
const lerpN = (a, b, u) => a + (b - a) * u;
const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
function talkList(S) {
  if (S._talks) return S._talks;
  const all = [];
  for (const [n, tr] of Object.entries(S.tracks)) for (const tk of tr.talks) all.push({ t0: tk.t0, t1: tk.t1, n });
  // a line spoken by several characters at once (KIDS, ALL) has no single subject
  for (const a of all) a.group = all.some(b => b !== a && Math.abs(b.t0 - a.t0) < 0.01 && Math.abs(b.t1 - a.t1) < 0.01);
  return (S._talks = all.filter(a => !a.group).sort((a, b) => a.t0 - b.t0));
}
function portraitFrame(t, cam) {
  const S = window.S, vk0 = +(params.get('vk') || 1.45), VKMAX = 2.3;
  const vc = S.vcams.find(c => c.t <= t && t < c.until);
  if (vc) { const keep = S.cams; S.cams = [vc, { ...vc, t: vc.until }]; S.camera(t); S.cams = keep; return; }
  const tanL = Math.tan(cam.fov * Math.PI / 360), halfW = tanL * 16 / 9;
  let c0 = 0, c1 = S.dur;
  for (const c of S.cams) { if (c.t <= t + 1e-6) c0 = c.t; else { c1 = c.t; break; } }
  const segs = talkList(S).filter(s => s.t1 > c0 && s.t0 < c1);
  cam.updateMatrixWorld();
  const inv = cam.matrixWorldInverse.clone();
  // what one speaker asks of the frame: pan (in 16:9 NDC), field of view, and how much it counts (0 when off-frame)
  const want = (s) => {
    const c = s && S.chars[s.n];
    if (!c || !c.root.visible) return { p: 0, vk: vk0, w: 0 };
    const v = c.headPoint().applyMatrix4(inv);
    if (v.z > -0.05) return { p: 0, vk: vk0, w: 0 };
    const d = -v.z, xl = v.x / d / halfW, yl = v.y / d / tanL;
    const w = (1 - sstep(0.95, 1.25, Math.abs(xl))) * (1 - sstep(1.0, 1.4, Math.abs(yl)));
    const hh = (c.meta.headTop - c.meta.chin) || 0.27;
    return { p: xl, vk: Math.min(VKMAX, Math.max(vk0, hh / (0.68 * d * tanL))), w, wc: w * (1 - sstep(0.5, 0.85, Math.abs(xl))) };
  };
  // the field of view opens for the nearest head on screen, speaking or not (a max of smooth terms, so no jumps)
  let p = 0, vk = vk0;
  for (const n of Object.keys(S.chars)) { const x = want({ n }); if (x.w) vk = Math.max(vk, lerpN(vk0, x.vk, x.wc)); }
  if (segs.length) {
    let k = 0;
    for (let i = 0; i < segs.length; i++) if (segs[i].t0 - 0.2 <= t) k = i;
    const cur = want(segs[k]), prev = k > 0 ? want(segs[k - 1]) : cur;
    const b = k > 0 ? sstep(0, 1, (t - (segs[k].t0 - 0.2)) / 0.5) : 1;
    const pmax = Math.max(0, (halfW - tanL * vk * 9 / 16) / halfW);
    const pan = (x) => Math.max(-pmax, Math.min(pmax, x.p)) * x.w;
    p = lerpN(pan(prev), pan(cur), b);
  }
  cam.fov = 2 * Math.atan(tanL * vk) * 180 / Math.PI;
  cam.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), -Math.atan(p * halfW));
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

const SETS = {
  livingroom: (stage) => ({ set: buildLivingRoom(stage), bounds: ROOM }),
  deep: (stage) => ({ set: buildDeep(stage), bounds: null }),
  waters: (stage) => ({ set: buildWaters(stage), bounds: null }),
  ice: (stage) => ({ set: buildIce(stage), bounds: null }),
  icepath: (stage) => ({ set: buildIce(stage, { path: true }), bounds: null }),
  titles: (stage) => ({ set: buildTitles(stage), bounds: null }),
  passage: (stage) => ({ set: buildPassage(stage), bounds: null }),
  margins: async (stage) => ({ set: await buildMargins(stage), bounds: null }),
  lab: async (stage) => ({ set: await buildLab(stage), bounds: null }),
  lab2: async (stage) => ({ set: await buildLab2(stage), bounds: null }),
  path: async (stage) => ({ set: await buildPath(stage), bounds: null }),
  garden: async (stage) => ({ set: await buildGarden(stage), bounds: null }),
  gym: async (stage) => ({ set: await buildGym(stage), bounds: GYM }),
  gymEmpty: async (stage) => ({ set: await buildGym(stage, { crowd: false }), bounds: GYM }),
  roof: async (stage) => ({ set: await buildRoof(stage), bounds: null }),
};

const params = new URLSearchParams(location.search);
const W = +(params.get('w') || 1920), H = +(params.get('h') || 1080);

window.THREE = THREE;
window.api = {
  // Turnaround sheet for checking a character's look.
  async preview(names, opts = {}) {
    const stage = new Stage(W, H);
    const { scene, camera } = stage;
    scene.background = new THREE.Color(opts.bg || '#9fb7d6');
    const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 64), new THREE.MeshStandardMaterial({ color: '#b9a58a', roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    lightRig(scene, { hemi: 0.55, key: 2.2, rim: 1.4, fill: 0.35 });
    stage.scene.environmentIntensity = 0.25;
    const chars = [];
    let x = 0;
    for (const n of names) {
      const c = await Character.load(n);
      scene.add(c.root);
      chars.push(c);
    }
    const gap = opts.gap ?? 0.75;
    const total = (chars.length - 1) * gap;
    chars.forEach((c, i) => { c.root.position.x = -total / 2 + i * gap; c.root.rotation.y = (opts.turn || 0) * Math.PI / 180; });
    window.stage = stage; window.chars = chars;
    return chars.length;
  },
  async room(cast) {
    const stage = new Stage(W, H, +(params.get('msaa') || 4));
    const set = buildLivingRoom(stage);
    const chars = [];
    for (const n of cast) {
      const c = await Character.load(n);
      stage.scene.add(c.root);
      const p = SPOTS[n];
      c.root.position.copy(p);
      c.root.lookAt(new THREE.Vector3(0.0, 0, 0.8).setY(0));
      chars.push(c);
    }
    window.stage = stage; window.chars = chars; window.set = set;
    return chars.length;
  },
  // one character in many poses, side by side
  async poseSheet(name, poses, exprs = [], gestures = []) {
    await window.api.preview(Array(poses.length).fill(name), { gap: 0.8 });
    window.chars.forEach((c, i) => {
      const tr = new Track(name, { quad: !!c.meta.quad, kid: c.meta.height < 1.4 });
      const x = c.root.position.x, z = c.root.position.z;
      tr.places.push({ t: 0, x, z, yaw: 0.35 });
      tr.poses.push({ t: 0, name: poses[i], blend: 0 });
      tr.faces.push({ t: 0, name: exprs[i] || 'neutral', blend: 0 });
      if (gestures[i]) tr.gestures.push({ t: 0, dur: 1, name: gestures[i] });
      perform(c, tr.evaluate(gestures[i] ? 0.5 : 0, c, { headOf: () => null }), 0); c.performed = true;
      c.applyFace();
    });
    return poses.length;
  },
  // build an episode scene: module web/js/episode/<id>.js exports {set, cast, build(S, ctx)}
  async scene(id) {
    const mod = await import(`./episode/${id}.js`);
    const stage = new Stage(W, H, +(params.get('msaa') || 4));
    const { set, bounds } = mod.set ? await SETS[mod.set](stage) : { set: null, bounds: null };
    if (set) stage.scene.add(set.root);
    const chars = {};
    for (const n of mod.cast) {
      let c;
      try { c = await Character.load(n); } catch (e) { console.warn('missing character', n); continue; }   // creatures still being built are skipped
      stage.scene.add(c.root); chars[n] = c;
    }
    const lines = await (await fetch(`assets/episode/${mod.episode || 's01e01'}/lines.json`)).json();
    if (!window.gfx) { await loadFonts(); window.gfx = new Gfx(); }
    const S = new Scene({ stage, set, chars, lines, bounds });
    await mod.build(S, { THREE, stage, set, chars });
    window.stage = stage; window.S = S; window.set = set; window.chars = Object.values(chars);
    return { dur: S.dur, audio: S.audioPlan(), gfx: S.gfxItems.map(g => [g.t, g.t + (g.dur ?? 3) + 0.05]) };
  },
  // the graphics layer alone, as a transparent PNG (null when nothing is on screen)
  overlay(t) {
    const items = window.S.gfxItems;
    if (!window.gfx.active(items, t).length) return null;
    return window.gfx.draw(items, t).toDataURL('image/png');
  },
  frame(t, q = 0.92) {
    window.S.evaluate(t);
    // portrait (Shorts): reframe the 16:9 shot for 9:16 (see portraitFrame), then put the camera back as it was
    const cam = window.stage.camera, fov0 = cam.fov, q0 = cam.quaternion.clone(), p0 = cam.position.clone(), portrait = cam.aspect < 1;
    if (portrait) portraitFrame(t, cam);
    window.stage.render();
    if (portrait) { cam.fov = fov0; cam.quaternion.copy(q0); cam.position.copy(p0); cam.updateProjectionMatrix(); }
    return window.stage.capture(q);
  },
  setState(st) { Object.assign(window.set.state, st); },
  pose(i, pose, face) {
    const c = window.chars[i];
    Object.assign(c.state.pose, pose || {});
    Object.assign(c.state.face, face || {});
  },
  shot(pos, look, fov = 30) {
    const cam = window.stage.camera;
    cam.fov = fov; cam.updateProjectionMatrix();
    cam.position.set(...pos); cam.lookAt(new THREE.Vector3(...look));
    for (const c of window.chars) if (!c.performed) c.update();
    if (window.set) window.set.update(window.set.state.t || 0);
    window.stage.render();
    return window.stage.capture();
  },
};
window.ready = true;
