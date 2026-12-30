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
    window.stage.render();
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
