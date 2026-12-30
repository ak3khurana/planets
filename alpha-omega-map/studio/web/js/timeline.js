// Timeline: a scene is authored with a cursor (S.line, S.wait, S.cam ...) and then evaluated as a pure function of time.
import * as THREE from 'three';
import { Track, perform, ease, noise, POSES, QPOSES, EXPR, GESTURES } from './acting.js';

// A misspelled or missing name used to fall back silently (Episode 1 asked for a 'scared' face that didn't exist,
// and Grace smiled through Act Three). Now a name the rig doesn't have stops the build.
function known(kind, table, name) { if (typeof name === 'string' && !(name in table) && !(kind === 'pose' && name in QPOSES)) throw new Error(`unknown ${kind} '${name}'`); return name; }

const { clamp, lerp } = THREE.MathUtils;
const D2R = Math.PI / 180;
const FAMILY = ['dad', 'mom', 'eternity', 'blessing', 'grace'];
const GROUPS = {
  ALL: FAMILY, KIDS: ['eternity', 'blessing', 'grace'], 'ALL THREE': ['eternity', 'blessing', 'grace'],
  'DAD AND MOM': ['dad', 'mom'],
};
// shot sizes in head heights (top of head to chin) shown vertically
const SIZES = { ECU: 0.75, CU: 1.45, MCU: 2.3, MS: 3.4, MWS: 5.2, WS: 8.5 };

export class Scene {
  constructor({ stage, set, chars, lines, bounds }) {
    this.stage = stage; this.set = set; this.chars = chars;
    this.lines = {}; for (const L of lines || []) this.lines[L.n] = L;
    this.bounds = bounds || null;
    this.tracks = {};
    for (const [n, c] of Object.entries(chars)) this.tracks[n] = new Track(n, { quad: !!c.meta.quad, kid: c.meta.height < 1.4 });
    this.cams = []; this.vcams = []; this.audio = []; this.chan = {}; this.props = {}; this.hooks = []; this.post = []; this.gfxItems = [];
    this.cursor = 0; this.dur = 0; this.lastCut = -9;
  }

  // ---------------------------------------------------------------- authoring
  at(t) { this.cursor = t; return this; }
  wait(dt) { this.cursor += dt; this.dur = Math.max(this.dur, this.cursor); return this; }
  T(o) { return o && o.t !== undefined ? o.t : this.cursor; }
  _end(t) { this.dur = Math.max(this.dur, t); }

  place(who, x, z, yaw, o = {}) {
    if (!this.tracks[who]) return this;
    const t = this.T(o);
    const yw = typeof yaw === 'number' ? yaw * D2R : Math.atan2(yaw[0] - x, yaw[1] - z);
    this.tracks[who].places.push({ t, x, z, yaw: yw, mode: 'cut', y: o.y || 0 });
    this.tracks[who].places.sort((a, b) => a.t - b.t);
    return this;
  }
  move(who, x, z, o = {}) {
    const tr = this.tracks[who], t0 = this.T(o);
    if (!tr) return t0 + (o.dur ?? 1);
    const prev = tr.root(t0);
    const dur = o.dur ?? Math.max(0.6, Math.hypot(x - prev.x, z - prev.z) / (o.mode === 'run' ? 2.2 : tr.quad ? 1.4 : 1.0));
    let yaw = o.yaw !== undefined ? (typeof o.yaw === 'number' ? o.yaw * D2R : Math.atan2(o.yaw[0] - x, o.yaw[1] - z)) : Math.atan2(x - prev.x, z - prev.z);
    tr.places.push({ t: t0 + dur, from: t0, x, z, yaw, mode: o.mode || 'walk', y: o.y ?? prev.y ?? 0 });
    tr.places.sort((a, b) => a.t - b.t);
    this._end(t0 + dur);
    return t0 + dur;
  }
  // root height that puts a character's seat on a surface of the given height
  seatY(who, h) { const m = this.chars[who].meta; const hip = m.bones[0].pos[1]; return h + 0.045 * m.height - hip; }
  turn(who, yaw, o = {}) {
    const tr = this.tracks[who], t0 = this.T(o);
    if (!tr) return this;
    const p = tr.root(t0);
    const yw = typeof yaw === 'number' ? yaw * D2R : Math.atan2(yaw[0] - p.x, yaw[1] - p.z);
    tr.places.push({ t: t0 + (o.dur ?? 0.5), from: t0, x: p.x, z: p.z, yaw: yw, mode: 'slide', y: p.y });
    tr.places.sort((a, b) => a.t - b.t);
    return this;
  }
  pose(who, name, o = {}) { known('pose', POSES, name); for (const w of this.who(who)) this.tracks[w].poses.push({ t: this.T(o), name, blend: o.blend ?? 0.45 }); this._sort(who, 'poses'); return this; }
  face(who, name, o = {}) { known('face', EXPR, name); for (const w of this.who(who)) this.tracks[w].faces.push({ t: this.T(o), name, blend: o.blend ?? 0.25 }); this._sort(who, 'faces'); return this; }
  gest(who, name, o = {}) { known('gesture', GESTURES, name); for (const w of this.who(who)) this.tracks[w].gestures.push({ t: this.T(o), dur: o.dur ?? 0.8, name, amt: o.amt ?? 1 }); return this; }
  look(who, target, o = {}) { for (const w of this.who(who)) if (w !== target) { this.tracks[w].looks.push({ t: this.T(o), target }); this._sort(w, 'looks'); } return this; }
  _sort(who, k) { for (const w of this.who(who)) this.tracks[w][k].sort((a, b) => a.t - b.t); }
  who(w) {
    if (Array.isArray(w)) return w.filter(x => this.tracks[x]);
    if (GROUPS[w]) return GROUPS[w].filter(x => this.tracks[x]);
    const k = String(w).toLowerCase();
    return this.tracks[k] ? [k] : [];
  }

  // dialogue: places the recorded line at the cursor, lip-syncs the speaker(s), turns listeners toward them
  line(n, o = {}) {
    const L = this.lines[n];
    if (!L) throw new Error('no line ' + n);
    const t0 = this.cursor + (o.lead ?? 0);
    const rate = o.rate || 1;
    const pitch = o.pitch || 1;   // < 1: the slow-motion voice (slower and lower together, like a tape run slow)
    const t1 = t0 + L.dur / rate / pitch;
    const speakers = o.who ? this.who(o.who) : this.who(L.who);
    for (const s of speakers) this.tracks[s].talks.push({ t0, t1, line: L, energy: o.energy ?? 1, rate: rate * pitch });
    if (L.voice) this.audio.push({ type: 'voice', who: L.who, file: L.voice, t: t0, gain: o.gain ?? 1, n, rate, pitch, fx: o.fx });
    if (o.look !== false && speakers.length === 1) {
      const listeners = Object.keys(this.tracks).filter(k => !speakers.includes(k) && !(o.noLook || []).includes(k));
      for (const l of listeners) if (!this.tracks[l].quad || o.dogLook) this.look(l, speakers[0], { t: t0 + 0.1 + (l.length % 3) * 0.08 });
    }
    if (o.face) for (const s of speakers) this.face(s, o.face, { t: t0 - 0.1 });
    if (o.to) for (const s of speakers) this.look(s, o.to, { t: t0 - 0.2 });
    if (o.beats !== false) for (const s of speakers) if (!this.tracks[s].quad) this._beats(s, L, t0, o.beats ?? 1);
    if (o.cam) this.cam(o.cam, { t: o.camAt ?? t0 - 0.12 });
    this.cursor = t1 + (o.gap ?? 0.3);
    this._end(t1);
    return { t0, t1 };
  }
  // hand beats on stressed syllables after a pause
  _beats(who, L, t0, amt) {
    let last = -9, quiet = 0, k = 0;
    for (let f = 0; f < L.open.length; f++) {
      const v = L.open[f];
      if (v < 25) { quiet++; continue; }
      const t = t0 + f / 24;
      if (quiet >= 4 && v > 60 && t - last > 1.6 && L.dur > 1.4) {
        this.tracks[who].gestures.push({ t: t - 0.12, dur: 0.75, name: (k++ % 3 === 2) ? 'beat2' : (k % 2 ? 'beat' : 'beatL'), amt: 0.8 * amt });
        last = t;
      }
      quiet = 0;
    }
  }

  cam(spec, o = {}) {
    const t = this.T(o);
    this.cams.push({ t, ...spec });
    this.cams.sort((a, b) => a.t - b.t);
    this.lastCut = t;
    return this;
  }
  key(channel, v, o = {}) {
    const c = this.chan[channel] || (this.chan[channel] = []);
    c.push({ t: this.T(o), v, dur: o.dur ?? 0, ease: o.ease ?? 'smooth' });
    c.sort((a, b) => a.t - b.t);
    return this;
  }
  // a portrait-only shot for the Shorts: from o.t until o.until it replaces the 16:9 camera when the frame is taller
  // than wide (same spec as cam; its fov is used as given)
  vcam(spec, o = {}) { this.vcams.push({ t: this.T(o), until: o.until, ...spec }); return this; }
  sfx(name, o = {}) { this.audio.push({ type: 'sfx', name, t: this.T(o), gain: o.gain ?? 1, dur: o.dur, rate: o.rate }); return this; }
  music(file, o = {}) { this.audio.push({ type: 'music', file, t: this.T(o), gain: o.gain ?? 0.5, fadeIn: o.fadeIn ?? 1, fadeOut: o.fadeOut ?? 1.5, dur: o.dur, offset: o.offset ?? 0, loop: !!o.loop }); return this; }
  // props: hold in a hand, or put somewhere (world pos + Euler degrees)
  prop(name, obj) { this.props[name] = { obj, keys: [] }; return this; }
  hold(name, who, side = 'R', o = {}) {
    if (!this.chars[who]) return this; this.props[name].keys.push({ t: this.T(o), who, side, off: o.off || [0, -0.06, 0.02], rot: o.rot || [0, 0, 0] }); this.props[name].keys.sort((a, b) => a.t - b.t); return this; }
  put(name, pos, rot = [0, 0, 0], o = {}) { this.props[name].keys.push({ t: this.T(o), pos, rot, dur: o.dur ?? 0, arc: o.arc || 0, hide: o.hide }); this.props[name].keys.sort((a, b) => a.t - b.t); return this; }
  // per-frame custom behaviour (must be a pure function of t)
  every(fn) { this.hooks.push(fn); return this; }
  // like every(), but runs after the set has updated its own lights (to override them)
  after(fn) { this.post.push(fn); return this; }
  // on-screen graphics (see gfx.js): S.gfx('lie', {t, dur, ...})
  gfx(kind, o = {}) { this.gfxItems.push({ kind, ...o, t: this.T(o) }); return this; }
  end(extra = 0) { this.dur = Math.max(this.dur, this.cursor + extra); return this.dur; }

  // ---------------------------------------------------------------- evaluation
  val(channel, t, def = 0) {
    const c = this.chan[channel];
    if (!c || !c.length) return def;
    let v = def, prev = def;
    for (const k of c) {
      if (k.t > t) break;
      prev = v;
      if (k.dur > 0 && t < k.t + k.dur) {
        const u = (t - k.t) / k.dur;
        const e = k.ease === 'linear' ? u : k.ease === 'out' ? 1 - Math.pow(1 - u, 3) : k.ease === 'in' ? u * u * u : ease(u);
        v = lerp(v, k.v, e);
        return v;
      }
      v = k.v;
    }
    return v;
  }

  headOf(name) {
    const c = this.chars[name];
    return c ? c.headPoint() : null;
  }

  evaluate(t) {
    const world = { headOf: (n) => this.headOf(n) };
    // pass 1: bodies (no gaze) so every head position is known; pass 2: gaze
    const perfs = {};
    for (const [n, tr] of Object.entries(this.tracks)) {
      const ch = this.chars[n];
      const p = tr.evaluate(t, ch, { headOf: () => null });
      perfs[n] = p;
      perform(ch, { ...p, gaze: null }, t);
      ch.root.visible = this.val('vis.' + n, t, 1) > 0.5;
    }
    for (const [n, tr] of Object.entries(this.tracks)) {
      if (!tr.looks.length) continue;
      const p = tr.evaluate(t, this.chars[n], world);
      if (p.gaze) perform(this.chars[n], p, t);
    }
    // props
    for (const pr of Object.values(this.props)) {
      let k = null;
      for (const x of pr.keys) if (x.t <= t) k = x;
      if (!k) continue;
      const o = pr.obj;
      if (k.who) {
        const hand = this.chars[k.who].bones[k.side.length === 1 ? 'hand.' + k.side : k.side];
        hand.updateMatrixWorld(true);
        const m = new THREE.Matrix4().compose(new THREE.Vector3(...k.off), new THREE.Quaternion().setFromEuler(new THREE.Euler(k.rot[0] * D2R, k.rot[1] * D2R, k.rot[2] * D2R)), new THREE.Vector3(1, 1, 1));
        m.premultiply(hand.matrixWorld);
        if (o.parent) { const inv = o.parent.matrixWorld.clone().invert(); m.premultiply(inv); }
        m.decompose(o.position, o.quaternion, new THREE.Vector3());
      } else {
        o.position.set(...k.pos);
        o.rotation.set(k.rot[0] * D2R, k.rot[1] * D2R, k.rot[2] * D2R);
        const i = pr.keys.indexOf(k), pk = pr.keys[i - 1];
        if (k.dur > 0 && t < k.t + k.dur && pk && pk.pos) {
          const e = ease((t - k.t) / k.dur);
          o.position.lerpVectors(new THREE.Vector3(...pk.pos), new THREE.Vector3(...k.pos), e);
          if (k.arc) o.position.y += k.arc * Math.sin(Math.PI * e);
          const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(pk.rot[0] * D2R, pk.rot[1] * D2R, pk.rot[2] * D2R));
          o.quaternion.slerpQuaternions(q0, o.quaternion.clone(), e);
        }
      }
      if (k.hide !== undefined) o.visible = !k.hide;
    }
    for (const fn of this.hooks) fn(t, this);
    if (this.set && this.set.update) this.set.update(t);
    this.camera(t);
    for (const fn of this.post) fn(t, this);
    const g = this.stage.grade.uniforms;
    g.seed.value = (t * 24) % 97;
    g.fade.value = this.val('fade', t, 0);
    g.fadeColor.value.set(this.fadeColor || '#000000');
  }

  // ---------------------------------------------------------------- camera
  camera(t) {
    const cam = this.stage.camera;
    let i = -1;
    for (let k = 0; k < this.cams.length; k++) if (this.cams[k].t <= t) i = k;
    // a shot that frames a character not in the scene falls back to the last shot that can be drawn
    const ok = (c) => !(c.frame || c.two || c.group || c.ots) || [c.frame, ...(c.two || c.group || c.ots || [])].filter(Boolean).every(n => this.chars[n]);
    while (i >= 0 && !ok(this.cams[i])) i--;
    if (i < 0) return;
    const s = this.cams[i];
    const tEnd = i + 1 < this.cams.length ? this.cams[i + 1].t : this.dur;
    const u = clamp((t - s.t) / Math.max(0.01, tEnd - s.t), 0, 1);
    const e = s.ease === 'linear' ? u : ease(u);
    let pos, look, fov = s.fov ?? 35;
    const H = (n) => this.chars[n].headPoint();
    const fwd = (n) => { const y = this.chars[n].root.rotation.y; return new THREE.Vector3(Math.sin(y), 0, Math.cos(y)); };
    if (s.pos) {
      pos = new THREE.Vector3(...s.pos); look = new THREE.Vector3(...s.look);
      if (s.to) {
        pos.lerp(new THREE.Vector3(...(s.to.pos || s.pos)), e);
        look.lerp(new THREE.Vector3(...(s.to.look || s.look)), e);
        if (s.to.fov) fov = lerp(fov, s.to.fov, e);
      }
    } else if (s.frame || s.two || s.group) {
      const names = s.frame ? [s.frame] : (s.two || s.group);
      const ch0 = this.chars[names[0]];
      const hh = (ch0.meta.headTop - ch0.meta.chin) || 0.27;
      let P = new THREE.Vector3(), F = new THREE.Vector3();
      for (const n of names) { P.add(H(n)); F.add(fwd(n)); }
      P.divideScalar(names.length);
      if (s.facing !== undefined) F.set(Math.sin(s.facing * D2R), 0, Math.cos(s.facing * D2R));
      else if (names.length === 1) { const y = this.faceYaw(names[0], s.t + 0.4); F.set(Math.sin(y), 0, Math.cos(y)); }
      else F.normalize();
      if (s.auto !== false) s.sideAdj = s.sideAdj ?? this.clearSide(s, names, F, fov);
      let span = (SIZES[s.size || 'MCU'] || 2.3) * hh;
      if (names.length > 1) {
        let w = 0, top = -9, bot = 9;
        for (const n of names) { w = Math.max(w, H(n).distanceTo(P)); top = Math.max(top, H(n).y); bot = Math.min(bot, this.chars[n].root.position.y); }
        span = Math.max(span, (w * 2 + hh * 2.2) / (16 / 9));
        if (s.size === 'WS' || s.size === 'MWS') span = Math.max(span, (top - bot) * (s.size === 'WS' ? 1.35 : 0.9));
      }
      span *= lerp(1, 1 - (s.push || 0), e);
      const side = ((s.side ?? 15) + (s.sideAdj || 0) + (s.orbit || 0) * e) * D2R;
      const dir = F.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), side);
      const dist = span / 2 / Math.tan(fov / 2 * D2R);
      const hgt = (s.height ?? 0) + (s.rise || 0) * e;
      look = P.clone().add(new THREE.Vector3(0, -span * (s.drop ?? 0.14), 0));
      if (s.size === 'WS' || s.size === 'MWS') look.y = lerp(look.y, (P.y + (this.chars[names[0]].root.position.y)) / 2, 0.6);
      pos = look.clone().add(dir.clone().multiplyScalar(dist)).add(new THREE.Vector3(0, hgt, 0));
      look.y += hgt * 0.35;
      if (s.thirds) { const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize(); look.addScaledVector(right, -s.thirds * span * 0.3); }
    } else if (s.ots) {
      const [a, b] = s.ots;
      const A = H(a), B = H(b);
      const d = A.clone().sub(B); d.y = 0; d.normalize();
      const right = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize();
      const sideK = s.flip ? -1 : 1;
      pos = A.clone().addScaledVector(d, s.back ?? 0.55).addScaledVector(right, sideK * (s.wide ?? 0.32)).add(new THREE.Vector3(0, s.height ?? 0.06, 0));
      look = B.clone().add(new THREE.Vector3(0, -0.05, 0)).addScaledVector(right, sideK * 0.12);
      fov = s.fov ?? 32;
      if (s.push) pos.lerp(look, s.push * e);
    }
    // keep the camera inside the room
    if (this.bounds && !s.free) {
      const b = this.bounds, m = 0.12;
      pos.x = clamp(pos.x, b.x0 + m, b.x1 - m); pos.z = clamp(pos.z, b.z0 + m, b.z1 - m); pos.y = clamp(pos.y, 0.15, b.h - 0.12);
    }
    if (s.shake) {
      const k = s.shake;
      pos.x += noise(t * 1.3, 1) * 0.012 * k; pos.y += noise(t * 1.1, 2) * 0.01 * k;
      look.x += noise(t * 0.9, 3) * 0.01 * k; look.y += noise(t * 1.2, 4) * 0.008 * k;
    }
    // a jolt for impacts
    const jolt = this.val('jolt', t, 0);
    if (jolt) { pos.x += Math.sin(t * 90) * 0.02 * jolt; pos.y += Math.cos(t * 77) * 0.015 * jolt; }
    cam.position.copy(pos);
    cam.fov = fov; cam.updateProjectionMatrix();
    cam.up.set(0, 1, 0);
    cam.lookAt(look);
    if (s.roll) cam.rotateZ(s.roll * D2R);
  }

  // which way a character's face points at time ts: body yaw turned most of the way toward what they look at
  faceYaw(n, ts) {
    const tr = this.tracks[n], r = tr.root(ts);
    let yaw = r.yaw;
    const [, cl] = tr.stateAt(tr.looks, ts);
    if (cl && cl.target != null) {
      const tp = typeof cl.target === 'string' ? (this.tracks[cl.target] ? this.tracks[cl.target].root(ts) : null) : { x: cl.target[0], z: cl.target[2] };
      if (tp) {
        const a = Math.atan2(tp.x - r.x, tp.z - r.z);
        let d = ((a - yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        yaw += clamp(d, -1.7, 1.7) * 0.75;
      }
    }
    return yaw;
  }
  // Pick the smallest change of camera angle that keeps people and furniture out of the way. Uses only the blocking at
  // the start of the shot, so every frame of the shot agrees no matter which frame is rendered first.
  clearSide(s, names, F, fov) {
    const ts = s.t + 0.4;
    const pos0 = {}, people = [];
    for (const [n, tr] of Object.entries(this.tracks)) {
      const r = tr.root(ts), m = this.chars[n].meta;
      pos0[n] = new THREE.Vector3(r.x, (r.y || 0) + (m.eyeLine || m.height * 0.6), r.z);
      if (!names.includes(n) && this.val('vis.' + n, ts, 1) > 0.5) people.push({ x: r.x, z: r.z, rad: m.quad ? 0.2 : 0.17 + 0.06 * m.height, h: m.height + (r.y || 0) });
    }
    const P = new THREE.Vector3(); for (const n of names) P.add(pos0[n]); P.divideScalar(names.length);
    const ch0 = this.chars[names[0]], hh = (ch0.meta.headTop - ch0.meta.chin) || 0.27;
    let span = (SIZES[s.size || 'MCU'] || 2.3) * hh;
    if (names.length > 1) { let w = 0; for (const n of names) w = Math.max(w, pos0[n].distanceTo(P)); span = Math.max(span, (w * 2 + hh * 2.2) / (16 / 9)); }
    const dist = span / 2 / Math.tan(fov / 2 * D2R);
    const obst = (this.set && this.set.obstacles) || [];
    const b = this.bounds;
    const blocked = (side) => {
      const dir = F.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ((s.side ?? 15) + side) * D2R);
      const cam = P.clone().addScaledVector(dir, dist).add(new THREE.Vector3(0, s.height ?? 0, 0));
      let cost = 0;
      if (b && (cam.x < b.x0 + 0.15 || cam.x > b.x1 - 0.15 || cam.z < b.z0 + 0.15 || cam.z > b.z1 - 0.15)) cost += 1;
      for (let k = 0; k <= 12; k++) {
        const q = cam.clone().lerp(P, k / 14);
        for (const p of people) if (q.y < p.h + 0.05 && Math.hypot(q.x - p.x, q.z - p.z) < p.rad + (k === 0 ? 0.15 : 0)) cost += 2;
        for (const o of obst) if (q.x > o[0] && q.x < o[3] && q.y > o[1] && q.y < o[4] && q.z > o[2] && q.z < o[5]) cost += 2;
      }
      return cost;
    };
    let best = 0, bc = blocked(0);
    if (bc === 0) return 0;
    for (const a of [15, -15, 30, -30, 45, -45, 60, -60, 80, -80, 100, -100]) {
      const c = blocked(a);
      if (c < bc) { bc = c; best = a; }
      if (c === 0) break;
    }
    return best;
  }

  // everything the audio mixer needs
  audioPlan() { return { dur: this.dur, events: this.audio }; }
}
