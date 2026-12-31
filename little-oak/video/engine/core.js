// Little Oak animation engine — core helpers (pure functions of time t).
'use strict';
const SCR_W = 1920, SCR_H = 1080;
// art style: 1 = the storybook look of Episodes 1-2 (outlined); 2 = the folk-modern look (flat geometric planes, patterned,
// gouache-textured; see little-oak/bible/ART_STYLE_V2.md). Pages choose with ?style=1|2; the default is set here.
const STYLE_DEFAULT = 2;  // style 2 (folk-modern) is the series look; ?style=1 renders the original style
const STYLE_V2 = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('style') || String(STYLE_DEFAULT)) === '2';
const V2_LATE = [];   // style-2 files push functions here; they run after the episode's shot files load (to restyle set pieces an episode defines on SETS/RW)
const EXTRA_DEFS = []; // art files push ()=>'<linearGradient .../><pattern .../>' here; added to every plate's and the stage's <defs>
const OUT = '#3b2719';            // storybook outline
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : lerp(a, b, t);
const Ease = {
  lin: t => t,
  io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  sine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  out5: t => 1 - Math.pow(1 - t, 5),
  back: t => { if (t <= 0) return 0; if (t >= 1) return 1; const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1,
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
};
// measured text width (px) in a loaded web font, so labels can be fitted to their boxes
let _mctx = null;
function textW(str, size, fam = 'Fraunces', wt = 900, ls = 0, italic = false) {
  if (!_mctx) _mctx = document.createElement('canvas').getContext('2d');
  _mctx.font = `${italic ? 'italic ' : ''}${wt} ${size}px "${fam}"`;
  return _mctx.measureText(String(str)).width + (ls || 0) * String(str).length;
}
// the largest size <= size at which str fits in maxW
const fitSize = (str, maxW, size, fam, wt, ls, italic) => { const w = textW(str, size, fam, wt, ls, italic); return w > maxW ? size * maxW / w : size; };
// progress of t through [a,b], eased
const prog = (t, a, b, e = Ease.io) => e(clamp((t - a) / ((b - a) || 1e-6)));
// 0→1→0 envelope: rises over [a,a+r], holds, falls over [b-f,b]
const env = (t, a, b, r = .3, f = r) => Math.min(prog(t, a, a + r, Ease.sine), 1 - prog(t, b - f, b, Ease.sine));
// keyframes: [[t,v],...] (v number or array); per-key easing optional as 3rd element
function kf(t, keys, e = Ease.io) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, ei] = keys[i];
      return mix(v0, v1, (ei || e)(clamp((t - t0) / ((t1 - t0) || 1e-6))));
    }
  }
  return keys[keys.length - 1][1];
}
// deterministic hash noise
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); }
function hstr(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function noise(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1; }
const f1 = v => (Math.round(v * 10) / 10).toString();
const f2 = v => (Math.round(v * 100) / 100).toString();
const tr = (x, y, s = 1, r = 0, sx) => `translate(${f1(x)} ${f1(y)})` + (r ? ` rotate(${f2(r)})` : '') + (sx !== undefined ? ` scale(${f2(sx)} ${f2(s)})` : (s !== 1 ? ` scale(${(Math.round(s * 1e4) / 1e4)})` : ''));
const G = (t, inner, extra = '') => `<g transform="${t}"${extra ? ' ' + extra : ''}>${inner}</g>`;
const op = (o, inner) => o >= .999 ? inner : (o <= .001 ? '' : `<g opacity="${f2(o)}">${inner}</g>`);
let _uid = 0; const uid = p => `${p}${++_uid}`;
// escape for SVG text; apostrophes inside words become typographic (TURNIP’S, Today’s)
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/(\w)'(\w)/g, '$1\u2019$2');
// camera: look at world point (x,y) with zoom z and roll r, on a 1920x1080 stage
const camT = (x, y, z = 1, r = 0) => `translate(960 540) scale(${z}) rotate(${r}) translate(${f1(-x)} ${f1(-y)})`;

// ───────── timeline access (window.TL is loaded from timeline.json) ─────────
let TL = null;
const B = id => { const b = TL.beats[id]; if (!b) throw new Error('no beat ' + id); return b; };
const S = id => B(id).start;           // beat start (s)
const En = id => B(id).end;            // beat end (s)
const Mid = id => (S(id) + En(id)) / 2;
function clipsFor(who) { return TL.clips.filter(c => c.who === who); }
const _clipCache = {};
function mouth(who, t) {
  const list = _clipCache[who] || (_clipCache[who] = clipsFor(who));
  for (const c of list) {
    if (t >= c.start - .02 && t < c.end + .05) {
      const fi = (t - c.start) * TL.fps;
      const i = Math.floor(fi), fr = fi - i;
      const a = c.env[clamp(i, 0, c.env.length - 1)] || 0, b = c.env[clamp(i + 1, 0, c.env.length - 1)] || 0;
      return clamp(lerp(a, b, fr) * 1.15);
    }
  }
  return 0;
}
function talking(who, t) { const list = _clipCache[who] || (_clipCache[who] = clipsFor(who)); return list.some(c => t >= c.start && t < c.end); }
function speakerAt(t) { for (const c of TL.clips) if (t >= c.start && t < c.end) return c.who; return null; }
// natural blinking: every 2.5–5.5 s, ~0.15 s
function blinkOf(who, t) {
  const seed = hstr(who) * 100, p = 3.4 + 1.6 * hash(seed);
  const k = Math.floor((t + seed) / p), local = (t + seed) - k * p;
  const at = .3 + hash(seed + k * 13.1) * (p - .7);
  const d = local - at;
  if (d < 0 || d > .16) { // occasional double blink
    const d2 = d - .26; if (hash(seed + k * 7.7) > .78 && d2 >= 0 && d2 <= .16) return 1 - Math.abs(d2 / .08 - 1);
    return 0;
  }
  return 1 - Math.abs(d / .08 - 1);
}
