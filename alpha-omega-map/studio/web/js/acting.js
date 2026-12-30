// Acting: body poses, gestures, expressions, walking, breathing, blinking, looking and talking.
// Everything is a pure function of time, so any frame can be rendered on its own.
import * as THREE from 'three';

const { clamp, lerp } = THREE.MathUtils;
export const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const bell = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
// smooth deterministic noise in [-1, 1]
export function noise(t, seed = 0) {
  const s = seed * 12.9898;
  return (Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 2.9 + s * 1.3) * 0.3 + Math.sin(t * 5.3 + s * 0.7) * 0.2);
}
function hash(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

// ---------------------------------------------------------------- human poses
// Body bones are Euler degrees [x, y, z] on each bone's rest frame (YXZ): spine X+ bends forward, head X+ looks down,
// head Y+ turns to the character's left, thigh X- lifts the leg forward, shin X+ bends the knee.
// Arms are placed by IK: arms (both, mirrored), armL or armR = {at, p, pole, h} (see Character.ikTarget):
// p is in arm lengths, x outward from the body for that side, y up, z forward.
const DOWN = { at: 'upperarm.%', p: [0.13, -0.95, 0.06], pole: [0.25, 0, -1], h: [0, -8, -4] };
const A = (p, pole = [0.4, -0.3, -1], h = [0, 0, 0], at = 'upperarm.%') => ({ at, p, pole, h });
export const ARM_DOWN = DOWN;
export const POSES = {
  stand: {},
  relaxed: { hips: [0, 0, 2], spine: [0, 0, -1.5], 'thigh.L': [0, 0, 2], 'thigh.R': [-4, 0, 2], 'shin.R': [8, 0, 0],
    armL: A([0.12, -0.88, 0.2], [0.3, 0, -1], [0, -10, 0]) },
  handsOnHips: { chest: [-3, 0, 0], arms: A([0.36, 0.1, -0.02], [1, 0.1, -0.5], [0, -60, -30], 'hips') },
  armsCrossed: { chest: [-2, 0, 0], armL: A([-0.28, -0.16, 0.30], [0.5, -1, -0.1], [0, -70, 10], 'chest'),
    armR: A([-0.30, -0.08, 0.36], [0.5, -1, -0.1], [0, -70, 10], 'chest') },
  present: { chest: [-5, 0, 0], arms: A([0.5, -0.5, 0.5], [0.35, -1, -0.3], [0, -75, 10]) },
  gameShow: { chest: [-6, 0, -3], head: [-6, 0, 4], armR: A([0.45, 0.8, 0.25], [1, 0, -0.2], [0, -40, 0]),
    armL: A([0.45, -0.45, 0.55], [0.4, -1, -0.3], [0, -80, 0]) },
  point: { chest: [-2, -8, 0], armR: A([0.12, 0.1, 0.98], [0.3, -1, 0], [0, -90, 0]) },
  thinkChin: { head: [4, 0, -6], armR: A([0.05, -0.1, 0.12], [0.2, -1, 0.1], [-20, -90, 0], 'chin'),
    armL: A([-0.12, -0.32, 0.32], [0.4, -1, -0.2], [0, -80, 0], 'chest') },
  pray: { head: [16, 0, 0], neck: [8, 0, 0], arms: A([0.035, -0.06, 0.34], [0.8, -1, -0.3], [-25, -85, 0], 'chest') },
  holdBook: { head: [12, 0, 0], arms: A([0.17, -0.3, 0.45], [0.6, -1, -0.3], [0, -60, 0], 'chest') },
  workBench: { spine: [10, 0, 0], chest: [8, 0, 0], neck: [8, 0, 0], head: [12, 0, 0],
    arms: A([0.16, -0.42, 0.62], [0.6, -1, -0.2], [20, -80, 0], 'chest') },
  shrug: { head: [0, 0, 6], arms: A([0.48, -0.55, 0.35], [0.3, -1, -0.4], [0, -110, -20]) },
  scared: { spine: [5, 0, 0], neck: [-4, 0, 0], arms: A([0.14, -0.16, 0.22], [0.5, -1, 0], [-20, -80, 0], 'chin'),
    'thigh.L': [-8, 0, 0], 'shin.L': [14, 0, 0], rootY: -0.02 },
  cheer: { chest: [-8, 0, 0], head: [-10, 0, 0], arms: A([0.38, 0.9, 0.12], [1, 0, 0], [0, -20, 0]) },
  armsUp: { head: [-14, 0, 0], arms: A([0.5, 0.82, 0.28], [1, 0.2, -0.3], [0, -60, 0]) },
  ashamed: { spine: [8, 0, 0], chest: [6, 0, 0], neck: [12, 0, 0], head: [18, 0, 0],
    arms: A([0.06, -0.05, 0.28], [0.6, -0.4, -1], [0, -80, 0], 'hips') },
  crouch: { spine: [25, 0, 0], chest: [10, 0, 0], head: [-25, 0, 0], 'thigh.L': [-95, 0, 6], 'thigh.R': [-95, 0, -6],
    'shin.L': [130, 0, 0], 'shin.R': [130, 0, 0], 'foot.L': [-30, 0, 0], 'foot.R': [-30, 0, 0],
    arms: A([0.02, 0.1, 0.12], [0.6, -0.3, -1], [0, -60, 0], 'shin.%'), rootYrel: -0.52 },
  // one knee down (Mom at Grace's level), both knees down (at the chest), sitting on the floor hugging knees
  kneel: { spine: [4, 0, 0], 'thigh.L': [-82, 0, 6], 'shin.L': [84, 0, 0], 'foot.L': [-4, 0, 0], 'thigh.R': [4, 0, -4], 'shin.R': [92, 0, 0],
    'foot.R': [-30, 0, 0], armL: A([0.0, 0.16, 0.1], [0.6, -0.3, -1], [0, -60, 0], 'shin.%'), armR: A([0.05, -0.9, 0.12]), rootYrel: -0.46 },
  kneelBoth: { spine: [10, 0, 0], chest: [4, 0, 0], 'thigh.L': [-6, 0, 5], 'thigh.R': [-6, 0, -5], 'shin.L': [96, 0, 0], 'shin.R': [96, 0, 0],
    'foot.L': [-35, 0, 0], 'foot.R': [-35, 0, 0], arms: A([0.12, -0.75, 0.35], [0.5, -0.4, -1], [0, -50, 0]), rootYrel: -0.47 },
  sitFloor: { spine: [14, 0, 0], chest: [8, 0, 0], head: [-6, 0, 0], 'thigh.L': [-55, 0, 8], 'thigh.R': [-55, 0, -8], 'shin.L': [125, 0, 0], 'shin.R': [125, 0, 0],
    'foot.L': [-20, 0, 0], 'foot.R': [-20, 0, 0], arms: A([0.06, 0.12, 0.2], [0.6, -0.3, -1], [0, -70, 0], 'shin.%'), rootYrel: -0.88 },
  sit: { spine: [-6, 0, 0], 'thigh.L': [-88, 0, 4], 'thigh.R': [-88, 0, -4], 'shin.L': [88, 0, 0], 'shin.R': [88, 0, 0],
    arms: A([-0.02, 0.12, -0.2], [0.5, -0.3, -1], [0, -50, 0], 'shin.%') },
  sitLean: { spine: [10, 0, 0], chest: [6, 0, 0], 'thigh.L': [-88, 0, 4], 'thigh.R': [-88, 0, -4], 'shin.L': [88, 0, 0], 'shin.R': [88, 0, 0],
    arms: A([0.0, 0.14, 0.02], [0.6, -0.5, -1], [0, -60, 0], 'shin.%') },
  leanDoor: { hips: [0, 0, -4], spine: [0, 0, -5], chest: [0, 0, -4], head: [0, 0, 8],
    armL: A([0.42, 0.62, 0.05], [1, -0.3, -0.5], [0, -30, 0]), armR: A([0.36, 0.1, -0.02], [1, 0.1, -0.5], [0, -60, -30], 'hips'),
    'thigh.L': [0, 0, -3], 'thigh.R': [-6, 0, 3], 'shin.R': [10, 0, 0] },
  reachOut: { chest: [4, 0, 0], armR: A([0.15, -0.05, 0.97], [0.3, -1, 0], [0, -90, 0]), armL: A([0.13, -0.85, 0.25]) },
  holdLamp: { head: [10, 0, 0], arms: A([0.24, -0.3, 0.42], [0.6, -1, -0.2], [0, -60, 0], 'chest') },
  handsFace: { spine: [4, 0, 0], head: [8, 0, 0], arms: A([0.18, 0.02, 0.06], [0.7, -1, 0], [-10, -80, 0], 'eyes') },
  phone: { head: [10, 0, 0], armR: A([0.06, -0.36, 0.4], [0.5, -1, -0.2], [10, -80, 0], 'chest') },
  hug: { chest: [4, 0, 0], arms: A([0.1, -0.12, 0.52], [1, -0.2, 0], [0, -80, 0], 'chest') },
  carry: { arms: A([0.2, -0.38, 0.4], [0.6, -1, -0.2], [0, -60, 0], 'chest') },
  flashlight: { armR: A([0.15, -0.25, 0.75], [0.4, -1, -0.2], [0, -90, 0]) },
  pointSelf: { chest: [-4, 0, 0], head: [-6, 0, 0], armR: A([0.02, -0.08, 0.16], [0.8, -1, -0.2], [-10, -100, 0], 'chest'), armL: A([0.13, -0.9, 0.12]) },
  leanIn: { spine: [10, 0, 0], chest: [8, 0, 0], head: [-8, 0, 0], arms: A([0.2, -0.7, 0.35], [0.4, -0.5, -1], [0, -40, 0]) },
  fists: { chest: [-4, 0, 0], arms: A([0.3, -0.42, 0.42], [0.8, -1, -0.3], [0, -70, 0]) },
  peek: { spine: [6, 0, 8], chest: [4, 0, 6], head: [0, 10, -8], arms: A([0.25, -0.55, 0.45], [0.6, -1, -0.3], [0, -60, 0]) },
};

// ---------------------------------------------------------------- four-legged poses (Truth, Selah)
export const QPOSES = {
  stand: {},
  sit: { hips: [30, 0, 0], spine: [-12, 0, 0], chest: [-14, 0, 0], neck: [-8, 0, 0], 'bleg.L': [-60, 0, 0], 'bleg.R': [-60, 0, 0],
    'bleg2.L': [70, 0, 0], 'bleg2.R': [70, 0, 0], 'fleg.L': [-10, 0, 0], 'fleg.R': [-10, 0, 0], rootY: -0.05 },
  bow: { hips: [-14, 0, 0], chest: [14, 0, 0], neck: [-18, 0, 0], 'fleg.L': [-55, 0, 0], 'fleg.R': [-55, 0, 0], 'fleg2.L': [10, 0, 0],
    'fleg2.R': [10, 0, 0], tail1: [-40, 0, 0], rootY: -0.02 },
  lie: { 'fleg.L': [-80, 0, 0], 'fleg.R': [-80, 0, 0], 'fleg2.L': [-5, 0, 0], 'fleg2.R': [-5, 0, 0], 'bleg.L': [-75, 0, 10],
    'bleg.R': [-75, 0, -10], 'bleg2.L': [100, 0, 0], 'bleg2.R': [100, 0, 0], rootY: -0.11, neck: [10, 0, 0] },
  alert: { neck: [-12, 0, 0], head: [-6, 0, 0], tail1: [-30, 0, 0], 'ear.L': [-10, 0, 0] },
  cower: { hips: [8, 0, 0], neck: [18, 0, 0], head: [10, 0, 0], tail1: [50, 0, 0], 'ear.L': [40, 0, 30], 'ear.R': [30, 0, -20], rootY: -0.03 },
  growl: { chest: [6, 0, 0], neck: [10, 0, 0], head: [-8, 0, 0], 'ear.L': [45, 0, 35], 'ear.R': [35, 0, -25], tail1: [-10, 0, 0],
    'fleg.L': [-8, 0, 0], 'fleg.R': [-8, 0, 0], rootY: -0.01 },
};

// ---------------------------------------------------------------- faces
export const EXPR = {
  neutral: { smile: 0.2, lidTop: 0.8, lidBot: 0.15, browUp: 0, browAngle: 0 },
  happy: { smile: 0.65, lidTop: 0.78, lidBot: 0.35, browUp: 0.15, browAngle: 0 },
  joy: { smile: 1.0, lidTop: 0.85, lidBot: 0.45, browUp: 0.45, browAngle: 0.1, open: 0.25 },
  awe: { smile: 0.15, lidTop: 1.0, lidBot: 0.05, browUp: 0.8, browAngle: 0.3, open: 0.35, round: 0.6 },
  surprised: { smile: 0.0, lidTop: 1.0, lidBot: 0.0, browUp: 1.0, browAngle: 0.0, open: 0.45, round: 0.8 },
  fear: { smile: -0.4, lidTop: 1.0, lidBot: 0.05, browUp: 0.7, browAngle: 0.9, open: 0.15 },
  scared: { smile: -0.65, lidTop: 1.0, lidBot: 0.05, browUp: 0.85, browAngle: 0.9, open: 0.1, round: 0.55 },
  worried: { smile: -0.2, lidTop: 0.85, lidBot: 0.15, browUp: 0.4, browAngle: 0.8 },
  sad: { smile: -0.6, lidTop: 0.55, lidBot: 0.25, browUp: 0.2, browAngle: 1.0 },
  hurt: { smile: -0.45, lidTop: 0.6, lidBot: 0.3, browUp: 0.3, browAngle: 0.9 },
  frustrated: { smile: -0.4, lidTop: 0.62, lidBot: 0.3, browUp: -0.4, browAngle: -0.9 },
  brave: { smile: 0.15, lidTop: 0.72, lidBot: 0.3, browUp: -0.2, browAngle: -0.45 },
  proud: { smile: 0.55, lidTop: 0.62, lidBot: 0.35, browUp: 0.2, browAngle: -0.2, sideMouth: 0.3 },
  mischief: { smile: 0.75, lidTop: 0.6, lidBot: 0.4, browUp: 0.1, browAngle: -0.4, sideMouth: 0.5 },
  thinking: { smile: 0.0, lidTop: 0.7, lidBot: 0.25, browUp: 0.3, browAngle: 0.2, sideMouth: -0.6, browL: 0.5 },
  sheepish: { smile: 0.1, lidTop: 0.8, lidBot: 0.2, browUp: 0.5, browAngle: 0.8, sideMouth: 0.6 },
  embarrassed: { smile: 0.3, lidTop: 0.6, lidBot: 0.3, browUp: 0.3, browAngle: 0.6, blush: 0.5 },
  focused: { smile: 0.0, lidTop: 0.62, lidBot: 0.3, browUp: -0.3, browAngle: -0.3, sideMouth: 0.3 },
  calm: { smile: 0.35, lidTop: 0.68, lidBot: 0.3, browUp: 0.05, browAngle: 0.1 },
  gasp: { smile: 0.2, lidTop: 1.0, lidBot: 0.0, browUp: 1.0, browAngle: 0.2, open: 0.6, round: 0.7 },
  prayer: { smile: 0.1, lidTop: 0.03, lidBot: 0.3, browUp: 0.15, browAngle: 0.35 },
  angry: { smile: -0.5, lidTop: 0.7, lidBot: 0.35, browUp: -0.6, browAngle: -1.0, open: 0.1 },
  whisper: { smile: 0.1, lidTop: 0.95, lidBot: 0.1, browUp: 0.6, browAngle: 0.25, round: 0.3 },
};
const FACE_KEYS = ['smile', 'lidTop', 'lidBot', 'browUp', 'browAngle', 'open', 'round', 'sideMouth', 'browL', 'browR', 'blush'];

// ---------------------------------------------------------------- gestures (additive, time-local)
// Each returns bone offsets for local time u in [0,1] over its duration (plus optional root moves).
export const GESTURES = {
  nod: (u) => ({ head: [14 * bell(u * 2 % 1) * (u < 1 ? 1 : 0), 0, 0] }),
  shake: (u) => ({ head: [0, 18 * Math.sin(u * Math.PI * 4) * bell(u), 0] }),
  tilt: (u) => ({ head: [0, 0, 12 * bell(u)] }),
  bounce: (u) => ({ rootY: 0.06 * Math.abs(Math.sin(u * Math.PI * 4)) * bell(u) }),
  hop: (u) => ({ rootY: 0.12 * bell(u), 'thigh.L': [-20 * bell(u), 0, 0], 'thigh.R': [-20 * bell(u), 0, 0], 'shin.L': [35 * bell(u), 0, 0], 'shin.R': [35 * bell(u), 0, 0] }),
  popUp: (u) => { const k = bell(clamp((u - 0.3) / 0.6, 0, 1)); return { rootY: 0.10 * bell(clamp((u - 0.35) / 0.4, 0, 1)), over: { ...A([0.5, 0.75, 0.2], [1, 0, -0.2], [0, -40, 0]), w: k } }; },
  drumroll: (u) => { const a = 0.07 * Math.sin(u * Math.PI * 22) * bell(u); return { dL: [0, a, 0], dR: [0, -a, 0], head: [-4 * bell(u), 0, 0] }; },
  whip: (u) => { const k = bell(u), ang = u * Math.PI * 3; return { chest: [0, -15 * k, 0], overR: { ...A([0.3 + 0.25 * Math.cos(ang), 0.95, 0.2 + 0.25 * Math.sin(ang)], [1, 0, -0.2], [0, -40, 0]), w: k } }; },
  flinch: (u) => { const k = u < 0.15 ? u / 0.15 : 1 - ease((u - 0.15) / 0.85); return { spine: [-6 * k, 0, 0], neck: [-10 * k, 0, 0], rootY: 0.03 * k, over: { ...A([0.16, -0.05, 0.25], [0.6, -1, 0], [-20, -80, 0], 'chin'), w: k } }; },
  shrugG: (u) => ({ dL: [0.12 * bell(u), 0.08 * bell(u), 0.1 * bell(u)], dR: [0.12 * bell(u), 0.08 * bell(u), 0.1 * bell(u)], head: [0, 0, 8 * bell(u)] }),
  pushGlasses: (u) => ({ head: [4 * bell(u), 0, 0], overR: { ...A([-0.02, 0.0, 0.1], [0.4, -1, 0], [-30, -90, 0], 'eyes'), w: bell(u) } }),
  flipLoupe: (u) => ({ head: [-6 * bell(u), 0, 0], overL: { ...A([0.2, 0.06, 0.04], [0.8, -0.6, 0], [-20, -60, 0], 'eyes'), w: bell(u) } }),
  tinker: (u) => ({ dL: [0.02 * Math.sin(u * 40), 0.03 * Math.sin(u * 31), 0.02 * Math.sin(u * 23)], dR: [0.02 * Math.sin(u * 33 + 1), 0.03 * Math.sin(u * 37), 0.02 * Math.sin(u * 29)], 'hand.R': [0, 0, 15 * Math.sin(u * 27)] }),
  beat: (u) => ({ dR: [0.06 * bell(u), 0.22 * bell(u), 0.28 * bell(u)], chest: [0, -4 * bell(u), 0] }),
  beatL: (u) => ({ dL: [0.06 * bell(u), 0.22 * bell(u), 0.28 * bell(u)], chest: [0, 4 * bell(u), 0] }),
  beat2: (u) => ({ dL: [0.1 * bell(u), 0.2 * bell(u), 0.25 * bell(u)], dR: [0.1 * bell(u), 0.2 * bell(u), 0.25 * bell(u)], chest: [-3 * bell(u), 0, 0] }),
  wave: (u) => { const k = bell(u); return { overR: { ...A([0.45 + 0.12 * Math.sin(u * Math.PI * 8), 0.72, 0.18], [1, 0, -0.2], [0, -60, 0]), w: k } }; },
  lookUp: (u) => ({ neck: [-12 * bell(u), 0, 0], head: [-18 * bell(u), 0, 0] }),
  clap: (u) => { const k = bell(u), c = Math.abs(Math.sin(u * Math.PI * 8)); return { over: { ...A([0.04 + 0.16 * c, -0.05, 0.42], [0.8, -1, -0.2], [-20, -85, 0], 'chest'), w: k } }; },
    // dogs
  bark: (u) => { const k = bell(clamp(u * 1.6, 0, 1)); return { neck: [-14 * k, 0, 0], head: [-10 * k, 0, 0], chest: [-4 * k, 0, 0], rootY: 0.01 * k }; },
  wag: (u) => ({ tail1: [-20, 35 * Math.sin(u * Math.PI * 18) * bell(u), 0], tail2: [0, 25 * Math.sin(u * Math.PI * 18 - 0.8) * bell(u), 0], hips: [0, 3 * Math.sin(u * Math.PI * 18) * bell(u), 0] }),
  headTilt: (u) => ({ head: [0, 0, 22 * bell(u)], 'ear.L': [0, 0, 10 * bell(u)] }),
  spinHop: (u) => ({ rootY: 0.06 * Math.abs(Math.sin(u * Math.PI * 2)), rootYaw: 360 * ease(u) }),
  pounce: (u) => ({ rootY: 0.15 * bell(u), chest: [-20 * bell(u), 0, 0], 'fleg.L': [-50 * bell(u), 0, 0], 'fleg.R': [-50 * bell(u), 0, 0] }),
};

// ---------------------------------------------------------------- walk/run cycles
function walkCycle(phase, amt, kid, run) {
  const s = Math.sin(phase), c = Math.cos(phase);
  const A = (run ? 38 : 24) * amt, K = (run ? 60 : 35) * amt;
  const o = {
    'thigh.L': [-A * s, 0, 0], 'thigh.R': [A * s, 0, 0],
    'shin.L': [K * Math.max(0, -Math.sin(phase - 0.9)), 0, 0], 'shin.R': [K * Math.max(0, Math.sin(phase - 0.9)), 0, 0],
    'foot.L': [8 * amt * c, 0, 0], 'foot.R': [-8 * amt * c, 0, 0],
    dL: [0.02 * amt, (run ? 0.3 : 0.04) * amt, -(run ? 0.45 : 0.26) * amt * s], dR: [0.02 * amt, (run ? 0.3 : 0.04) * amt, (run ? 0.45 : 0.26) * amt * s],
    hips: [0, 6 * amt * s, 2 * amt * c], chest: [run ? 10 * amt : 2 * amt, -7 * amt * s, 0],
    head: [0, 4 * amt * s, 0],
    rootY: (run ? 0.05 : 0.025) * amt * Math.abs(Math.cos(phase)) * (kid ? 1.4 : 1) - 0.01 * amt,
  };
  return o;
}
function trotCycle(phase, amt) {
  const s = Math.sin(phase);
  return {
    'fleg.L': [-30 * amt * s, 0, 0], 'bleg.R': [-30 * amt * s, 0, 0], 'fleg.R': [30 * amt * s, 0, 0], 'bleg.L': [30 * amt * s, 0, 0],
    'fleg2.L': [25 * amt * Math.max(0, s), 0, 0], 'fleg2.R': [25 * amt * Math.max(0, -s), 0, 0],
    'bleg2.L': [30 * amt * Math.max(0, -s), 0, 0], 'bleg2.R': [30 * amt * Math.max(0, s), 0, 0],
    tail1: [-25, 20 * Math.sin(phase * 2), 0], neck: [-4, 0, 0], rootY: 0.02 * amt * Math.abs(Math.cos(phase)),
  };
}

// ---------------------------------------------------------------- the per-frame performance
function addPose(dst, src, w = 1) {
  for (const [k, v] of Object.entries(src)) {
    if (k === 'rootY' || k === 'rootYaw' || k === 'rootYrel') { dst[k] = (dst[k] || 0) + v * w; continue; }
    if (k === 'arms' || k === 'armL' || k === 'armR') {
      const ik = dst.ik || (dst.ik = { L: { base: [], over: [], d: [0, 0, 0] }, R: { base: [], over: [], d: [0, 0, 0] } });
      if (k !== 'armR') ik.L.base.push([v, w]);
      if (k !== 'armL') ik.R.base.push([v, w]);
      continue;
    }
    if (k === 'over' || k === 'overL' || k === 'overR') {
      const ik = dst.ik || (dst.ik = { L: { base: [], over: [], d: [0, 0, 0] }, R: { base: [], over: [], d: [0, 0, 0] } });
      if (k !== 'overR') ik.L.over.push([v, (v.w ?? 1) * w]);
      if (k !== 'overL') ik.R.over.push([v, (v.w ?? 1) * w]);
      continue;
    }
    if (k === 'dL' || k === 'dR') {
      const ik = dst.ik || (dst.ik = { L: { base: [], over: [], d: [0, 0, 0] }, R: { base: [], over: [], d: [0, 0, 0] } });
      const d = ik[k[1]].d; d[0] += v[0] * w; d[1] += v[1] * w; d[2] += v[2] * w;
      continue;
    }
    const d = dst[k] || (dst[k] = [0, 0, 0]);
    d[0] += v[0] * w; d[1] += v[1] * w; d[2] += v[2] * w;
  }
}

// Track: everything one character does in a scene. Built by the timeline, evaluated per frame.
export class Track {
  constructor(name, opts = {}) {
    this.name = name;
    this.quad = !!opts.quad;
    this.kid = !!opts.kid;
    this.seed = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
    this.places = [];   // {t, x, z, yaw, mode: 'walk'|'run'|'slide'|'cut', y}
    this.poses = [];    // {t, name, blend}
    this.gestures = []; // {t, dur, name, amt}
    this.looks = [];    // {t, target}
    this.faces = [];    // {t, name, blend, amt}
    this.talks = [];    // {t0, t1, line}
    this.hidden = [];   // [t0, t1] ranges when the character is off stage
    this.vis = [];      // {t, visible}
  }

  stateAt(list, t) {
    let cur = null, prev = null;
    for (const k of list) { if (k.t <= t) { prev = cur; cur = k; } else break; }
    return [prev, cur];
  }

  // root position and facing at time t, plus speed for the walk cycle
  root(t) {
    const P = this.places;
    if (!P.length) return { x: 0, z: 0, yaw: 0, speed: 0, dist: 0, y: 0 };
    let i = 0;
    while (i + 1 < P.length && P[i + 1].t <= t) i++;
    const a = P[i], b = P[i + 1];
    let dist = 0;
    for (let k = 0; k < i; k++) if (P[k + 1].mode !== 'cut') dist += Math.hypot(P[k + 1].x - P[k].x, P[k + 1].z - P[k].z);
    if (!b || t <= a.t || b.mode === 'cut' || b.from === undefined || t < b.from) {
      return { x: a.x, z: a.z, yaw: a.yaw, speed: 0, dist, y: a.y || 0 };
    }
    // moving from a to b between b.from and b.t
    const u = clamp((t - b.from) / (b.t - b.from), 0, 1);
    const e = b.mode === 'slide' ? easeOut(u) : ease(u);
    const x = lerp(a.x, b.x, e), z = lerp(a.z, b.z, e);
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const heading = Math.atan2(b.x - a.x, b.z - a.z);
    const turnIn = ease(u / 0.25), turnOut = ease((u - 0.8) / 0.2);
    let yaw = a.yaw;
    if (len > 0.05) yaw = angLerp(angLerp(a.yaw, heading, turnIn), b.yaw, turnOut);
    else yaw = angLerp(a.yaw, b.yaw, e);
    const speed = len / (b.t - b.from) * (6 * u * (1 - u)) ; // ease profile speed
    return { x, z, yaw, speed, dist: dist + len * e, y: lerp(a.y || 0, b.y || 0, e), mode: b.mode };
  }

  evaluate(t, ch, world) {
    const pose = {};
    // base pose with blending
    const lib = this.quad ? QPOSES : POSES;
    const [pp, cp] = this.stateAt(this.poses, t);
    const curName = cp ? cp.name : 'stand';
    const cur = typeof curName === 'string' ? (lib[curName] || lib.stand) : curName;
    if (cp && pp && t - cp.t < cp.blend) {
      const w = ease((t - cp.t) / cp.blend);
      const prv = typeof pp.name === 'string' ? (lib[pp.name] || lib.stand) : pp.name;
      addPose(pose, prv, 1 - w); addPose(pose, cur, w);
    } else addPose(pose, cur, 1);
    // locomotion
    const r = this.root(t);
    if (r.speed > 0.02) {
      const run = r.mode === 'run';
      const stride = this.quad ? 0.22 : (this.kid ? 0.55 : 0.75) * (run ? 1.6 : 1);
      const amt = clamp(r.speed / (run ? 2.2 : 1.0), 0, 1);
      addPose(pose, this.quad ? trotCycle(r.dist / stride * Math.PI, amt) : walkCycle(r.dist / stride * Math.PI, amt, this.kid, run), 1);
    }
    // gestures
    for (const g of this.gestures) {
      if (t < g.t || t > g.t + g.dur) continue;
      const fn = GESTURES[g.name];
      if (fn) addPose(pose, fn((t - g.t) / g.dur), g.amt ?? 1);
    }
    // breathing and idle life
    const sd = this.seed;
    const br = Math.sin(t * (this.kid ? 1.9 : 1.5) + sd);
    addPose(pose, this.quad
      ? { chest: [br * 1.2, 0, 0], tail1: [0, 8 * noise(t * 0.8, sd), 0], 'ear.L': [3 * noise(t * 0.5, sd + 2), 0, 0] }
      : { chest: [br * 1.0, 0, 0], spine: [0, 0, 0.8 * noise(t * 0.35, sd)], hips: [0, 0, 0.6 * noise(t * 0.3, sd + 3)],
          dL: [0.008 * br, 0.006 * br, 0], dR: [0.008 * br, 0.006 * br, 0], head: [1.2 * noise(t * 0.4, sd + 5), 2 * noise(t * 0.3, sd + 7), 0.8 * noise(t * 0.33, sd + 9)] }, 1);
    // talking: lip sync plus head and brow emphasis
    const face = { ...EXPR.neutral };
    const [pf, cf] = this.stateAt(this.faces, t);
    if (cf) {
      const ex = EXPR[cf.name] || EXPR.neutral;
      const w = pf && t - cf.t < cf.blend ? ease((t - cf.t) / cf.blend) : 1;
      const px = pf ? EXPR[pf.name] || EXPR.neutral : EXPR.neutral;
      for (const k of FACE_KEYS) face[k] = lerp(px[k] ?? EXPR.neutral[k] ?? 0, ex[k] ?? EXPR.neutral[k] ?? 0, w);
    }
    let mouthOpen = 0, mouthRound = 0, talking = false;
    for (const tk of this.talks) {
      if (t < tk.t0 || t > tk.t1) continue;
      const L = tk.line, f = Math.floor((t - tk.t0) * 24 * (tk.rate || 1));
      const o = (L.open[f] || 0) / 99, rd = (L.round[f] || 0) / 99;
      mouthOpen = o; mouthRound = rd; talking = true;
      // a nod on loud syllables, small drifting tilt while speaking
      const o2 = (L.open[f + 2] || 0) / 99;
      addPose(pose, { head: [4 * (o2 - 0.3), 3 * noise(t * 0.9, sd + 11), 3 * noise(t * 0.7, sd + 13)], neck: [2 * (o - 0.3), 0, 0] }, tk.energy ?? 1);
      face.browUp += 0.25 * Math.max(0, o2 - 0.5) * (tk.energy ?? 1);
    }
    face.open = Math.max(face.open || 0, mouthOpen * (this.quad ? 0.9 : 0.85));
    face.round = lerp(face.round || 0, mouthRound * 0.7, talking ? 0.8 : 0);
    if (talking) face.smile = face.smile * 0.6;
    // blinks: every 2.5-5 s, plus one at each look change
    let blink = 0;
    const period = 3.4, k = Math.floor((t + hash(sd) * period) / period);
    const bt = k * period - hash(sd) * period + hash(k + sd) * 1.5;
    blink = Math.max(blink, bell(clamp((t - bt) / 0.16, 0, 1)));
    // looking: head toward a target (another character or a point)
    const [pl, cl] = this.stateAt(this.looks, t);
    let gaze = null;
    const targetPos = (look) => {
      if (!look || look.target == null) return null;
      if (typeof look.target === 'string') return world.headOf(look.target, t);
      return new THREE.Vector3(...look.target);
    };
    const tp = targetPos(cl);
    if (tp) {
      let target = tp;
      if (pl && t - cl.t < 0.4) {
        const pp2 = targetPos(pl);
        if (pp2) target = pp2.clone().lerp(tp, ease((t - cl.t) / 0.4));
      }
      if (t - cl.t < 0.2) blink = Math.max(blink, bell(clamp((t - cl.t) / 0.18, 0, 1)));
      gaze = target;
    }
    return { pose, face, blink, gaze, root: r };
  }
}

function angLerp(a, b, t) {
  let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  return a + d * t;
}

// Apply an evaluated performance to a Character (root, bones, face, gaze).
export function perform(ch, perf, t) {
  const { pose, face, blink, gaze, root } = perf;
  ch.root.position.set(root.x, root.y || 0, root.z);
  // the whole rotation is set every frame, so a tilt a scene adds afterwards (a fall, a lie-down) never accumulates
  ch.root.rotation.set(0, root.yaw + (pose.rootYaw || 0) * Math.PI / 180, 0);
  const base = ch.restPose || {};
  const merged = {};
  for (const [k, v] of Object.entries(pose)) if (k !== 'rootYaw') merged[k] = v;
  if (merged.rootYrel) merged.rootY = (merged.rootY || 0);
  if (!('rootY' in merged)) merged.rootY = 0;
  if (merged.rootYrel) { merged.rootY += merged.rootYrel * ch.meta.bones[0].pos[1]; }
  delete merged.ik; delete merged.rootYrel;
  ch.state.pose = merged;
  Object.assign(ch.state.face, face);
  ch.state.face.blink = blink;
  ch.state.face.gazeYaw = 0; ch.state.face.gazePitch = 0;
  ch.applyPose();
  if (!ch.meta.quad) solveArms(ch, pose.ik);
  if (ch.secondary) ch.secondary(t);   // creatures: tail / trunk sway (no-op without meta.sway)
  // head look-at, split across neck, head and eyes
  if (gaze) {
    ch.root.updateMatrixWorld(true);
    const head = ch.bones.head;
    const hp = head.getWorldPosition(new THREE.Vector3());
    const local = ch.root.worldToLocal(gaze.clone());
    const hl = ch.root.worldToLocal(hp.clone());
    const d = local.sub(hl);
    let yaw = Math.atan2(d.x, d.z) * 180 / Math.PI;
    let pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180 / Math.PI;
    const total = clamp(yaw, -110, 110);
    const ny = clamp(total * 0.35, -40, 40), hy = clamp(total * 0.45, -45, 45);
    const np = clamp(pitch * 0.3, -20, 25), hpch = clamp(pitch * 0.45, -25, 30);
    const add = (bone, x, y) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(x * Math.PI / 180, y * Math.PI / 180, 0, 'YXZ')); ch.bones[bone].quaternion.multiply(q); };
    if (ch.bones.neck) add('neck', np, ny);
    add('head', hpch, hy);
    ch.state.face.gazeYaw = clamp(total - ny - hy, -30, 30) * 0.9;
    ch.state.face.gazePitch = clamp(pitch - np - hpch, -20, 20);
  }
  ch.applyFace();
}

// Resolve the IK layers for both arms: weighted base poses, then deltas, then gesture overrides.
export function solveArms(ch, ik) {
  ch.root.updateMatrixWorld(true);
  const La = ch.armLength();
  const cq = ch.bones.chest.getWorldQuaternion(new THREE.Quaternion());
  for (const side of ['L', 'R']) {
    const L = ik ? ik[side] : { base: [], over: [], d: [0, 0, 0] };
    const sx = side === 'L' ? 1 : -1;
    let tw = 0;
    const pos = new THREE.Vector3(), pole = new THREE.Vector3(), h = [0, 0, 0];
    const acc = (spec, w) => {
      if (w <= 0) return;
      pos.addScaledVector(ch.ikTarget(spec, side), w);
      pole.addScaledVector(new THREE.Vector3(...(spec.pole || DOWN.pole)).normalize(), w);
      const hh = spec.h || [0, 0, 0];
      h[0] += hh[0] * w; h[1] += hh[1] * w; h[2] += hh[2] * w;
      tw += w;
    };
    for (const [spec, w] of L.base) acc(spec, w);
    if (tw < 1) acc(ch.meta.armDown || DOWN, 1 - tw);   // meta.armDown: a creature's own resting arm (T-rex arms, folded wings)
    pos.divideScalar(tw); pole.divideScalar(tw); h[0] /= tw; h[1] /= tw; h[2] /= tw;
    const d = L.d;
    if (d[0] || d[1] || d[2]) pos.add(new THREE.Vector3(d[0] * sx * La, d[1] * La, d[2] * La).applyQuaternion(cq));
    for (const [spec, w0] of L.over) {
      const w = clamp(w0, 0, 1);
      if (w <= 0) continue;
      pos.lerp(ch.ikTarget(spec, side), w);
      pole.lerp(new THREE.Vector3(...(spec.pole || DOWN.pole)).normalize(), w);
      const hh = spec.h || [0, 0, 0];
      for (let i = 0; i < 3; i++) h[i] = lerp(h[i], hh[i], w);
    }
    const extra = ch.state.pose['hand.' + side];
    ch.solveArm(side, pos, [pole.x, pole.y, pole.z], extra ? [h[0] + extra[0], h[1] + extra[1], h[2] + extra[2]] : h);
  }
}
