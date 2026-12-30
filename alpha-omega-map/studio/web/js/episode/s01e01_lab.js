// S01E01 The Light Lab: the DARK switch that does nothing, the candle in the black box (LIE #1 BUSTED), light whipping
// round the globe, the prism rainbow, Kami the chameleon bending light (and turning plaid), what Truth sees, and the
// Selah Stop quiz with Echo as game-show host.
import * as THREE from 'three';
import { smooth, clamp, lerp } from '../kit.js';

export const set = 'lab';
export const cast = ['eternity', 'blessing', 'grace', 'truth', 'selah', 'kami', 'echo'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });

export async function build(S, { stage, set, chars }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const at = (l, n, re, from) => l.t0 + word(n, wi(n, re, from));
  const vw = (n, a, b, lead) => L[n].words.slice(a, b).map(w => [w[0], w[1] - L[n].words[a][1] + lead, w[2] - L[n].words[a][1] + lead]);
  const has = (n) => !!chars[n];
  const KIDS = ['grace', 'eternity', 'blessing', 'selah'];

  // ---------------------------------------------------------------- 0:00 the doorway
  S.gfx('wash', { t: 0, dur: 1.0, in: 0.01, out: 0.9, color: '#dff2ff' });
  S.music('cue:wonder', { t: 0.1, gain: 0.3, fadeIn: 0.3, fadeOut: 2 });
  S.sfx('magic_shimmer', { t: 0.2, gain: 0.4 }).sfx('electric_hum', { t: 0, dur: 300, gain: 0.05 });
  S.place('eternity', 7.6, 0.0, -90).place('grace', 8.3, 0.55, -90).place('blessing', 8.4, -0.55, -90).place('selah', 8.1, 0.95, -90).place('truth', 8.0, 0.3, -90);
  S.place('kami', 2.06, -2.3, 30, { y: 2.2 }).pose('kami', 'lie', { t: 0, blend: 0 });
  S.place('echo', 30, 0, -90, { y: 40 });
  S.face(KIDS, 'awe', { t: 0, blend: 0 });
  S.look('eternity', [0, 4.6, -1], { t: 0 }).look('grace', [2, 3, -3], { t: 0 }).look('blessing', [0, 3.2, 3], { t: 0 }).look('selah', [0, 1.6, 0], { t: 0 });
  S.cam({ pos: [3.4, 1.25, 1.3], look: [7.6, 1.45, 0.0], fov: 38, to: { pos: [4.2, 1.3, 1.0] } }, { t: 0 });
  const l112 = S.at(0.9).line(112, { face: 'awe', energy: 0.7, look: false, beats: false });
  S.look('eternity', [-4, 3.5, -3], { t: l112.t0 + 1.4 }).look('eternity', [-2, 1.5, 2], { t: l112.t0 + 2.6 });
  // his point of view: the whole room of light
  S.cam({ pos: [7.0, 1.55, 0.15], look: [0, 1.7, -1.2], fov: 62, to: { pos: [6.2, 1.6, 0.1], fov: 58 } }, { t: l112.t0 + 1.6 });
  S.sfx('harp_gliss_up', { t: l112.t0 + 1.6, gain: 0.35 });
  S.cam({ frame: 'eternity', size: 'MCU', side: 14 }, { t: l112.t1 - 0.9 });
  const l113 = S.line(113, { cam: { frame: 'selah', size: 'MCU', side: -12, height: -0.05 }, face: 'happy', energy: 0.8, gap: 0.2 });
  S.look('selah', 'eternity', { t: l113.t0 - 0.2 });
  const l114 = S.line(114, { cam: { frame: 'eternity', size: 'MS', side: 8 }, face: 'joy', energy: 1.5, gap: 0.1 });
  S.gest('eternity', 'bounce', { t: l114.t0, dur: 0.6 });

  // ---------------------------------------------------------------- everyone runs in
  const P = { eternity: [-1.0, -1.35], grace: [0.35, -0.7], blessing: [-2.55, -0.75], selah: [0.95, -0.25], truth: [-0.35, -0.45] };
  let t = l114.t1 + 0.1;
  S.sfx('whoosh', { t, gain: 0.35 });
  S.cam({ pos: [4.6, 2.7, 3.6], look: [0.2, 0.8, -1.2], fov: 52, to: { pos: [3.6, 2.5, 3.2] } }, { t });
  for (const [n, [x, z]] of Object.entries(P)) S.move(n, x, z, { t: t + (n.length % 3) * 0.15, dur: 3.0, mode: 'run' });
  S.look(KIDS, null, { t });
  S.turn('eternity', 180, { t: t + 3.1, dur: 0.4 }).turn('grace', [-1.0, -1.35], { t: t + 3.2 }).turn('blessing', [-1.0, -1.35], { t: t + 3.3 }).turn('selah', [-1.0, -1.35], { t: t + 3.2 }).turn('truth', [-1.0, -1.35], { t: t + 3.2 });
  S.face(KIDS, 'happy', { t: t + 2.5 });
  S.at(t + 3.4);
  // "Grace. Your question. Go."
  S.turn('eternity', [0.35, -0.7], { t: S.cursor - 0.2, dur: 0.4 });
  const l115 = S.line(115, { cam: { pos: [1.6, 1.25, 0.9], look: [-0.35, 1.2, -1.05], fov: 46 }, face: 'focused', energy: 1.1, gap: 0.2 });
  S.pose('eternity', 'gameShow', { t: l115.t0 + 0.9, blend: 0.3 }).pose('eternity', 'stand', { t: l115.t1 + 0.3, blend: 0.4 });
  const l116 = S.line(116, { cam: { frame: 'grace', size: 'MCU', side: -10 }, face: 'worried', energy: 0.8, gap: 0.5 });
  S.pose('grace', 'holdBook', { t: l116.t0, blend: 0.4 }).pose('grace', 'stand', { t: l116.t1 + 0.6, blend: 0.4 });
  // WHAT DO YOU THINK? Selah turns to the viewer; a ticking beat to answer out loud
  const tY = l116.t1 + 0.35, SY = P.selah, CY = [SY[0] + 0.5, SY[1] + 0.78];
  S.turn('selah', CY, { t: tY - 0.4, dur: 0.5 });
  S.cam({ pos: [CY[0], 0.5, CY[1]], look: [SY[0], 0.46, SY[1]], fov: 28, to: { pos: [CY[0] - 0.07, 0.49, CY[1] - 0.1] } }, { t: tY });
  S.look('selah', [CY[0], 0.52, CY[1]], { t: tY - 0.1 }).face('selah', 'happy', { t: tY });
  S.gest('selah', 'headTilt', { t: tY + 0.9, dur: 1.0 });
  S.gfx('tryit', { t: tY + 0.15, dur: 2.9, head: 'WHAT DO YOU THINK?', sub: 'Is the dark bigger than the light? Say it out loud!', x: 0.5, y: 0.17 });
  S.sfx('plink', { t: tY + 0.2, gain: 0.35 }).sfx('drumroll', { t: tY + 1.5, gain: 0.22, dur: 1.6 });

  // ---------------------------------------------------------------- the DARK switch
  const LEVER = [-1.0, 1.3, -2.12];
  t = tY + 3.1;
  S.turn('selah', [-1.0, -1.35], { t: t - 0.3, dur: 0.5 });
  S.move('eternity', -0.95, -1.62, { t, dur: 0.5, yaw: 180 });
  S.music('cue:lab', { t, gain: 0.16, fadeIn: 1.5, fadeOut: 2, loop: true });
  S.cam({ pos: [-0.05, 1.45, -1.85], look: [-1.3, 1.22, -2.2], fov: 42 }, { t: t + 0.2 });
  S.look('eternity', [-1.0, 1.35, -2.2], { t }).look(['grace', 'blessing', 'selah'], [-1.9, 1.1, -2.2], { t: t + 0.2 });
  const flips = [t + 0.9, t + 1.8, t + 2.35, t + 2.75, t + 3.1];
  S.pose('eternity', { armR: W('world', [LEVER[0] - 0.02, LEVER[1] + 0.12, LEVER[2] + 0.06], [0.3, -1, 0.4], [0, -60, -20]) }, { t: t + 0.4, blend: 0.4 });
  flips.forEach((f, i) => {
    S.key('lever', i % 2 ? 0 : 1, { t: f, dur: 0.12, ease: 'out' });
    S.sfx('click_switch', { t: f + 0.05, gain: 0.55 });
  });
  S.look('eternity', [-1.95, 1.1, -2.25], { t: flips[0] + 0.2 }).look('eternity', [-1.0, 1.35, -2.2], { t: flips[1] - 0.1 }).look('eternity', [-1.95, 1.1, -2.25], { t: flips[4] + 0.15 });
  S.pose('eternity', 'shrug', { t: flips[4] + 0.5, blend: 0.35 }).face('eternity', 'mischief', { t: flips[4] + 0.4 });
  S.turn('eternity', [0.4, 1.5], { t: flips[4] + 0.4, dur: 0.5 });
  // 117: no such thing as a dark-bulb
  S.at(flips[4] + 0.9);
  const l117 = S.line(117, { cam: { frame: 'eternity', size: 'MS', side: 24 }, face: 'happy', energy: 1.1 });
  S.pose('eternity', 'stand', { t: l117.t0 + 0.6, blend: 0.5 });
  S.look('eternity', [-1.95, 1.1, -2.25], { t: at(l117, 117, /dark-bulb/i) - 0.4 }).look('eternity', 'grace', { t: at(l117, 117, /tried/i) });
  S.gest('eternity', 'flinch', { t: at(l117, 117, /tried/i) - 0.1, dur: 0.5 });
  S.cam({ group: ['grace', 'blessing', 'selah'], size: 'MS', side: 0, height: -0.05 }, { t: at(l117, 117, /isn't/i) - 0.1 });
  S.face(['grace', 'blessing'], 'thinking', { t: at(l117, 117, /isn't/i) });
  S.cam({ frame: 'eternity', size: 'MCU', side: 18 }, { t: at(l117, 117, /left/i) - 0.6 });
  S.pose('eternity', 'present', { t: at(l117, 117, /what's/i), blend: 0.4 }).pose('eternity', 'stand', { t: l117.t1, blend: 0.4 });

  // ---------------------------------------------------------------- the candle in the black box
  const BOX = [-2.55, 1.18, -2.0];
  t = S.cursor;
  S.move('eternity', -2.2, -1.2, { t, dur: 1.1, yaw: [-2.55, -2.0] });
  S.look('eternity', BOX, { t: t + 0.3 }).look(['grace', 'blessing', 'selah'], BOX, { t: t + 0.6 });
  S.move('grace', -0.4, -0.75, { t: t + 0.3, dur: 1.0 }); S.move('blessing', -2.95, -0.45, { t: t + 0.3, dur: 0.8 }); S.move('selah', -1.2, -0.45, { t: t + 0.2, dur: 1.4 });
  S.at(t + 1.2);
  const l118 = S.line(118, { cam: { frame: 'eternity', size: 'MS', side: -60, fov: 40 }, face: 'focused', energy: 1.0, look: false });
  const tCandle = at(l118, 118, /tiny/i) + 0.1;
  S.key('roomDim', 0.75, { t: l118.t0 + 0.4, dur: 1.2 });
  S.pose('eternity', { armR: W('world', [BOX[0] + 0.05, BOX[1] + 0.32, BOX[2] + 0.12], [0.3, -1, 0.4], [0, -60, -20]) }, { t: tCandle - 0.9, blend: 0.4 }).pose('eternity', 'stand', { t: tCandle + 0.15, blend: 0.4 });
  S.sfx('match_strike', { t: tCandle - 0.35, gain: 0.5 });
  S.key('candle', 1, { t: tCandle, dur: 0.5, ease: 'out' });
  S.cam({ pos: [-3.05, 1.36, -1.0], look: [-2.55, 1.13, -2.0], fov: 36, to: { pos: [-2.95, 1.32, -1.2] } }, { t: tCandle - 0.5 });
  S.face(['grace', 'blessing'], 'awe', { t: tCandle + 0.3 });
  S.cam({ pos: [-1.85, 1.22, -2.05], look: [-1.2, 1.0, -0.4], fov: 56 }, { t: at(l118, 118, /dark/i, 12) - 0.3 });
  S.key('roomDim', 0, { t: l118.t1 + 2, dur: 2.0 });
  // 119 Blessing, John 1:5
  const l119 = S.line(119, { cam: { frame: 'blessing', size: 'MCU', side: -14 }, face: 'calm', energy: 0.9, gap: 0.4 });
  S.pose('blessing', 'holdBook', { t: l119.t0 - 0.3, blend: 0.4 }).pose('blessing', 'stand', { t: l119.t1 + 0.5, blend: 0.4 });
  const q119 = 1, e119 = wi(119, /not/i, 8) + 1;
  S.gfx('verse', { t: l119.t0 + word(119, q119) - 0.3, dur: word(119, e119) - word(119, q119) + 3.2, text: 'And the light shineth in darkness; and the darkness comprehended it not.', ref: 'John 1:5', words: vw(119, q119, e119, 0.3) });
  // LIE #1 BUSTED
  t = l119.t1 + 0.15;
  S.cam({ pos: [-0.3, 1.5, 1.6], look: [-1.6, 1.0, -1.4], fov: 50 }, { t });
  S.gfx('busted', { t, dur: 2.0, sub: 'LIE #1: "The dark is bigger than the light."' });
  S.gfx('score', { t: t + 0.4, dur: 4.2, n: 1, tick: 0.7 });
  S.sfx('timpani_roll_hit', { t, gain: 0.5 }).sfx('ding_correct', { t: t + 1.1, gain: 0.5 }).sfx('crowd_cheer_small', { t: t + 0.2, gain: 0.35 });
  S.gest('truth', 'bark', { t: t + 0.5, dur: 0.4 }).gest('truth', 'spinHop', { t: t + 1.0, dur: 0.9 }).sfx('dog_bark', { t: t + 0.5, gain: 0.45 }).sfx('dog_bark2', { t: t + 1.2, gain: 0.35 });
  S.face(KIDS, 'joy', { t: t + 0.1 });
  S.pose(['grace', 'eternity'], 'cheer', { t: t + 0.15, blend: 0.25 }).pose(['grace', 'eternity'], 'stand', { t: t + 2.0, blend: 0.5 });
  S.gfx('tryit', { t: t + 2.3, dur: 4.4, sub: 'One small flashlight vs. a dark room. Who wins?', x: 0.5, y: 0.2 });
  S.sfx('xylo_run_up', { t: t + 2.3, gain: 0.35 });
  S.at(t + 5.0);

  // ---------------------------------------------------------------- light is FAST: round the globe
  const GL = [-3.3, 1.85, 0.6];
  t = S.cursor;
  S.move('eternity', -2.25, 0.35, { t: t - 1.6, dur: 1.3, yaw: [GL[0], GL[2]] });
  S.move('grace', -1.3, 0.95, { t: t - 1.4, dur: 1.2, yaw: [GL[0], GL[2]] }); S.move('blessing', -2.6, -0.55, { t: t - 1.5, dur: 0.6, yaw: [GL[0], GL[2]] }); S.move('selah', -1.5, 0.1, { t: t - 1.4, dur: 1.0, yaw: [GL[0], GL[2]] }); S.move('truth', -1.1, 0.4, { t: t - 1.3, dur: 1.2, yaw: [GL[0], GL[2]] });
  const l120 = S.line(120, { cam: { frame: 'eternity', size: 'MCU', side: -40, fov: 34 }, face: 'mischief', energy: 1.3, gap: 0.15 });
  const tSnap = at(l120, 120, /FAST/i);
  S.pose('eternity', { armR: W('chest', [-0.55, 0.55, 0.5], [0, -1, 0], [0, -90, 0]) }, { t: tSnap - 0.35, blend: 0.2 }).gest('eternity', 'whip', { t: tSnap - 0.1, dur: 0.4 });
  S.sfx('spark_pop', { t: tSnap, gain: 0.6 }).sfx('whoosh', { t: tSnap + 0.05, gain: 0.55, rate: 1.4 });
  S.key('beamRun', -1, { t: 0 }).key('beamRun', 0, { t: tSnap - 0.01 }).key('beamRun', 1, { t: tSnap, ease: 'linear', dur: 1.0 }).key('beamRun', -1, { t: tSnap + 1.02 });
  S.cam({ pos: [-1.75, 2.05, 1.75], look: GL, fov: 42 }, { t: tSnap - 0.05 });
  S.face(['grace', 'blessing'], 'surprised', { t: tSnap + 0.2 }).look(['grace', 'blessing', 'selah'], GL, { t: tSnap });
  S.pose('eternity', 'stand', { t: l120.t1 + 0.2, blend: 0.4 });
  S.at(Math.max(S.cursor, tSnap + 1.4));
  const l121 = S.line(121, { cam: { frame: 'eternity', size: 'MCU', side: -26 }, face: 'joy', energy: 1.2 });
  S.gfx('fact', { t: l121.t0 + word(121, 2) - 0.2, dur: 6.2, title: 'THE SPEED OF LIGHT', value: 299792, unit: 'km/s', sub: '7.5 times around the Earth, every second!' });
  S.sfx('xylo_run_up', { t: l121.t0 + word(121, 2), gain: 0.3 });
  S.cam({ pos: [-1.75, 2.05, 1.75], look: GL, fov: 40 }, { t: at(l121, 121, /seven/i) - 0.2 });
  S.key('beamRun', 0, { t: at(l121, 121, /seven/i) - 0.01 }).key('beamRun', 1, { t: at(l121, 121, /seven/i), ease: 'linear', dur: 1.0 }).key('beamRun', -1, { t: at(l121, 121, /seven/i) + 1.02 });
  S.sfx('whoosh', { t: at(l121, 121, /seven/i), gain: 0.4, rate: 1.5 });
  S.cam({ frame: 'eternity', size: 'MS', side: -24 }, { t: at(l121, 121, /ONE/) - 0.5 });
  S.pose('eternity', { armR: W('chest', [-0.4, 0.75, 0.3], [0, -1, 0], [0, -90, 0]) }, { t: at(l121, 121, /ONE/) - 0.2, blend: 0.25 }).pose('eternity', 'stand', { t: l121.t1 + 0.3, blend: 0.4 });
  // 122 Grace tries to snap
  const l122 = S.line(122, { cam: { frame: 'grace', size: 'MCU', side: 14 }, face: 'frustrated', energy: 0.9, gap: 0.3 });
  S.pose('grace', { armR: W('chest', [-0.35, 0.4, 0.45], [0, -1, 0], [0, -90, 0]) }, { t: l122.t0 - 0.3, blend: 0.25 });
  S.gest('grace', 'beat', { t: l122.t0 + 0.2, dur: 0.4 }).gest('grace', 'beat', { t: l122.t0 + 0.8, dur: 0.4 });
  S.pose('grace', 'stand', { t: l122.t1 + 0.1, blend: 0.4 }).face('grace', 'sheepish', { t: l122.t1 });

  // ---------------------------------------------------------------- the prism and the rainbow
  const PR = [2.0, 1.55, -2.0];
  t = S.cursor;
  S.move('eternity', 1.15, -1.05, { t: t - 0.2, dur: 2.0, yaw: [PR[0], PR[2]] });
  S.move('grace', 0.4, -0.05, { t: t - 0.1, dur: 1.8, yaw: [PR[0], PR[2]] }); S.move('blessing', -0.4, -0.55, { t, dur: 2.2, yaw: [PR[0], PR[2]] }); S.move('selah', 0.95, 0.35, { t, dur: 2.0, yaw: [PR[0], PR[2]] }); S.move('truth', -0.1, 0.3, { t: t + 0.1, dur: 1.8, yaw: [PR[0], PR[2]] });
  S.look(KIDS, PR, { t: t + 0.5 });
  S.cam({ pos: [-0.6, 1.7, 1.6], look: [1.6, 1.3, -1.6], fov: 50 }, { t: t - 0.2 });
  S.at(t + 1.9);
  const l125 = S.line(125, { cam: { frame: 'eternity', size: 'MS', side: 26 }, face: 'joy', energy: 1.2, look: false });
  const tW = at(l125, 125, /White/i), tAll = at(l125, 125, /ALL/);
  S.key('white', 1, { t: tW - 0.1, dur: 0.3 }).sfx('magic_shimmer', { t: tW - 0.1, gain: 0.35 });
  S.key('fan', 1, { t: tAll, dur: 0.9, ease: 'out' }).sfx('harp_gliss_up', { t: tAll, gain: 0.45 });
  S.cam({ pos: [0.2, 1.75, 2.2], look: [2.4, 1.45, -1.4], fov: 56, to: { pos: [0.5, 1.8, 1.9] } }, { t: tAll - 0.2 });
  S.face(['grace', 'blessing'], 'awe', { t: tAll + 0.3 });
  S.cam({ group: ['grace', 'selah', 'blessing'], size: 'MS', side: -40, height: 0.05 }, { t: at(l125, 125, /Newton/i) - 0.2 });
  S.gfx('fact', { t: at(l125, 125, /Newton/i), dur: 3.8, title: 'ISAAC NEWTON', value: 1666, count: 1.0, fmt: (v) => String(Math.round(v)), sub: 'splits white light with a prism' });
  S.cam({ pos: [0.2, 1.75, 2.2], look: [2.4, 1.45, -1.4], fov: 52 }, { t: at(l125, 125, /raindrops/i) - 0.2 });
  S.cam({ frame: 'eternity', size: 'MCU', side: 30 }, { t: at(l125, 125, /rainbow/i) - 0.5 });
  S.pose('eternity', 'armsUp', { t: at(l125, 125, /rainbow/i) - 0.1, blend: 0.3 }).pose('eternity', 'stand', { t: l125.t1 + 0.5, blend: 0.4 });

  // ---------------------------------------------------------------- Kami
  const KAMI = [2.06, 2.2, -2.3];
  const tint = [[0, 0, '#e4f2ff']];   // [t, dur, color]: Kami starts disguised as crystal
  const l126 = S.line(126, { cam: { pos: [1.45, 2.3, -1.05], look: [KAMI[0], KAMI[1] + 0.12, KAMI[2]], fov: 34 }, energy: 0.5, gap: 0.25, look: false });
  S.look(KIDS, 'kami', { t: l126.t0 + 0.2 }).face(KIDS, 'surprised', { t: l126.t0 + 0.3 }).gest('eternity', 'flinch', { t: l126.t0 + 0.1, dur: 0.5 });
  S.pose('kami', 'alert', { t: l126.t0 - 0.2, blend: 0.4 }).look('kami', [0.6, 1.2, 0], { t: l126.t0 });
  tint.push([l126.t0 + 0.1, 1.0, '#3fbf5a']);
  S.sfx('magic_sparkle_down', { t: l126.t0 + 0.1, gain: 0.35 });
  const l127 = S.line(127, { cam: { pos: [1.55, 2.32, -1.25], look: [KAMI[0], KAMI[1] + 0.1, KAMI[2]], fov: 30 }, face: 'happy', energy: 0.8, look: false });
  tint.push([at(l127, 127, /crystals/i), 0.8, '#f2c230']);
  tint.push([at(l127, 127, /closer/i), 0.8, '#2f7fe0']);
  tint.push([at(l127, 127, /different/i), 0.8, '#3fbf5a']);
  S.sfx('magic_shimmer', { t: at(l127, 127, /crystals/i), gain: 0.25 }).sfx('magic_shimmer', { t: at(l127, 127, /closer/i), gain: 0.25 });
  S.cam({ pos: [2.3, 1.95, -1.35], look: [0.8, 1.1, -0.5], fov: 42, to: { pos: [2.22, 1.92, -1.3] } }, { t: at(l127, 127, /closer/i) + 0.6 });
  S.cam({ pos: [1.55, 2.32, -1.25], look: [KAMI[0], KAMI[1] + 0.1, KAMI[2]], fov: 30 }, { t: at(l127, 127, /different/i) - 0.3 });
  const l128 = S.line(128, { cam: { frame: 'grace', size: 'MCU', side: 22 }, face: 'awe', energy: 1.0, to: 'kami' });
  S.face('grace', 'joy', { t: at(l128, 128, /bending/i) });
  const l129 = S.line(129, { cam: { pos: [1.55, 2.32, -1.25], look: [KAMI[0], KAMI[1] + 0.1, KAMI[2]], fov: 32 }, face: 'joy', energy: 1.2, gap: 0.3, look: false });
  S.gest('kami', 'nod', { t: l129.t0, dur: 0.5 });
  // 130 red + green + blue; Kami tries them all at once
  const l130 = S.line(130, { cam: { frame: 'eternity', size: 'MS', side: 18 }, face: 'happy', energy: 1.1, to: 'grace' });
  S.cam({ pos: [1.1, 2.6, -0.6], look: [2.3, 3.0, -3.2], fov: 40 }, { t: at(l130, 130, /Red/i) - 0.2 });
  S.cam({ pos: [1.55, 2.32, -1.25], look: [KAMI[0], KAMI[1] + 0.1, KAMI[2]], fov: 32 }, { t: l130.t1 - 0.5 });
  tint.push([l130.t1 - 0.4, 0.6, '#d03030']); tint.push([l130.t1 + 0.0, 0.5, '#30c040']); tint.push([l130.t1 + 0.35, 0.5, '#3060e0']);
  const tPlaid = l130.t1 + 0.75;
  S.key('plaid', 0, { t: 0 }).key('plaid', 1, { t: tPlaid, dur: 0.5 });
  S.sfx('boing', { t: tPlaid, gain: 0.4, rate: 0.8 }).sfx('spark_pop', { t: tPlaid + 0.1, gain: 0.3 });
  S.at(tPlaid + 0.9);
  const l131 = S.line(131, { cam: { pos: [2.3, 1.45, -0.9], look: [0.4, 1.15, -0.4], fov: 50 }, face: 'joy', energy: 1.5, gap: 0.2, to: 'kami' });
  S.face(['eternity', 'blessing'], 'joy', { t: l131.t0 }).gest(['grace'], 'bounce', { t: l131.t0, dur: 0.6 }).gest(['blessing'], 'nod', { t: l131.t0 + 0.4, dur: 0.6 });
  const l132 = S.line(132, { cam: { pos: [1.55, 2.32, -1.25], look: [KAMI[0], KAMI[1] + 0.1, KAMI[2]], fov: 32 }, face: 'embarrassed', energy: 0.6, look: false, gap: 0.5 });
  S.key('plaid', 0, { t: l132.t1 + 0.1, dur: 0.8 });
  tint.push([l132.t1 + 0.1, 0.9, '#3fbf5a']);
  // 133-135 what Truth sees
  const l133 = S.line(133, { cam: { frame: 'grace', size: 'MCU', side: 16 }, face: 'thinking', energy: 0.9 });
  S.look('grace', 'eternity', { t: l133.t0 - 0.2 }).look('truth', 'grace', { t: l133.t0 + 0.6 });
  const l134 = S.line(134, { cam: { frame: 'eternity', size: 'MCU', side: 14 }, face: 'focused', energy: 1.0 });
  S.cam({ pos: [-1.3, 2.75, -0.7], look: [-2.8, 3.0, -2.6], fov: 38 }, { t: at(l134, 134, /three/i) - 0.2 });
  S.cam({ frame: 'truth', size: 'MCU', side: 10 }, { t: at(l134, 134, /Truth/i) - 0.3 });
  S.gest('truth', 'headTilt', { t: at(l134, 134, /red/i), dur: 1.2 });
  S.cam({ frame: 'eternity', size: 'MCU', side: 14 }, { t: at(l134, 134, /brownish/i) - 0.6 });
  const l135 = S.line(135, { cam: { frame: 'grace', size: 'MCU', side: -18 }, face: 'joy', energy: 1.5, gap: 0.2 });
  S.gest('grace', 'bounce', { t: l135.t0, dur: 0.6 }).gest('truth', 'headTilt', { t: l135.t0 + 0.6, dur: 1.2 }).sfx('dog_whine', { t: l135.t1 - 0.2, gain: 0.25 });
  S.music('stop', { t: l135.t1, fadeOut: 0.5 });

  // ---------------------------------------------------------------- SELAH STOP! Echo bursts in
  const EH = [1.45, 0.45];
  // Echo's game-show podium rises out of the floor
  let tPod = 1e9;
  const pod = new THREE.Group();
  const podM = new THREE.MeshStandardMaterial({ color: '#c0161d', roughness: 0.4, emissive: new THREE.Color('#ff3040'), emissiveIntensity: 0.25 });
  const podC = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.5, 32), podM); podC.position.y = 0.25; pod.add(podC);
  const podT = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 32), new THREE.MeshStandardMaterial({ color: '#ffcf3f', roughness: 0.3, metalness: 0.5, emissive: new THREE.Color('#ffcf3f'), emissiveIntensity: 0.3 })); podT.position.y = 0.51; pod.add(podT);
  const podR = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.014, 8, 48), new THREE.MeshBasicMaterial({ color: '#fff2c0' })); podR.rotation.x = Math.PI / 2; podR.position.y = 0.28; pod.add(podR);
  pod.position.set(EH[0], -0.6, EH[1]); set.root.add(pod);
  t = l135.t1 + 0.4;
  S.sfx('screech', { t: t - 0.2, gain: 0.55 }).sfx('flap', { t: t + 0.6, gain: 0.45 });
  S.place('echo', 9.5, 0.4, -90, { t: t - 0.05, y: 2.2 });
  S.move('echo', 4, 0.8, { t, dur: 0.6, y: 2.0 }); S.move('echo', EH[0], EH[1], { t: t + 0.6, dur: 0.7, y: 0.53, yaw: -12 });
  tPod = t;
  for (let k = 0; k < 5; k++) S.pose('echo', k % 2 ? 'stand' : 'cheer', { t: t + k * 0.26, blend: 0.12 });
  S.cam({ pos: [3.2, 1.4, 3.6], look: [2.0, 1.5, 0.5], fov: 50 }, { t: t - 0.15 });
  S.look(KIDS, 'echo', { t: t + 0.2 });
  // everyone lines up behind the host
  const Q = { blessing: [-1.55, -0.7], grace: [-0.75, -0.35], truth: [-0.2, 0.0], selah: [0.3, -0.1], eternity: [0.85, -0.6] };
  for (const [n, [x, z]] of Object.entries(Q)) S.move(n, x, z, { t: t + 0.6, dur: 1.1, yaw: 0 });
  S.key('show', 1, { t: t + 1.3, dur: 0.3 });
  S.music('cue:quiz', { t: t + 1.3, gain: 0.42, fadeIn: 0.01, fadeOut: 0.4 });
  const QCAM = { pos: [0.0, 1.75, 3.6], look: [0.0, 0.1, -0.6], fov: 46 };
  const EYE = [QCAM.pos[0], QCAM.pos[1] + 0.1, QCAM.pos[2]];
  S.at(t + 1.4);
  const l136 = S.line(136, { cam: { frame: 'echo', size: 'MCU', side: 0, height: 0.04 }, face: 'joy', energy: 1.6, look: false });
  S.look('echo', EYE, { t: l136.t0 }).pose('echo', 'cheer', { t: l136.t0, blend: 0.2 }).pose('echo', 'stand', { t: l136.t1 - 0.3, blend: 0.4 });
  S.cam(QCAM, { t: l136.t0 + 1.4 });
  S.face(KIDS, 'joy', { t: l136.t0 + 0.6 });
  S.gfx('wash', { t: l136.t0 + 1.35, dur: 0.25, in: 0.05, out: 0.2, color: '#ffffff', amt: 0.5 });

  // three questions: question line, 5-second countdown with everyone looking at YOU, reveal + confetti, answer line
  const QS = [
    { q: 137, a: 138, text: 'In the beginning, what did God create?', opts: ['just the sun', 'the heaven and the earth', 'just the animals'] },
    { q: 139, a: 140, text: 'Which came first?', opts: ['the sun', 'light', 'the moon'] },
    { q: 141, a: 142, text: 'How fast is light?', opts: ['race-car fast', '300,000 km a second', 'cheetah fast'] },
  ];
  S.at(S.cursor + 0.1);
  QS.forEach((qq, i) => {
    const lq = S.line(qq.q, { cam: { frame: 'echo', size: 'MCU', side: i % 2 ? -8 : 8, height: 0.04 }, face: 'joy', energy: 1.4, look: false, gap: 0 });
    S.look('echo', EYE, { t: lq.t0 });
    S.cam(QCAM, { t: lq.t0 + word(qq.q, 2) - 0.2 });
    const t5 = lq.t1 + 0.25, tR = t5 + 5.0;
    const dur = tR + 0.6 + L[qq.a].dur + 0.6 - lq.t0;
    S.gfx('quiz', { t: lq.t0 + word(qq.q, 2) - 0.25, dur, q: qq.text, options: qq.opts, answer: 1, ringAt: t5 - (lq.t0 + word(qq.q, 2) - 0.25), ring: 5, reveal: tR - (lq.t0 + word(qq.q, 2) - 0.25), title: `SELAH STOP! QUESTION ${i + 1}` });
    S.sfx('whoosh', { t: lq.t0 + word(qq.q, 2) - 0.25, gain: 0.35, rate: 1.2 });
    // countdown: everybody looks straight down the lens and thinks
    S.music('cue:think', { t: t5, gain: 0.4, fadeIn: 0.01, fadeOut: 0.3, dur: 5.3 });
    S.look([...KIDS, 'echo'], EYE, { t: t5 + 0.1 });
    S.face(KIDS, 'thinking', { t: t5 + 0.1 }).face('echo', 'mischief', { t: t5 });
    S.pose('grace', 'thinkChin', { t: t5 + 0.3, blend: 0.4 }).pose('blessing', 'thinkChin', { t: t5 + 0.6, blend: 0.4 }).pose('eternity', 'armsCrossed', { t: t5 + 0.5, blend: 0.4 });
    S.gest('truth', 'headTilt', { t: t5 + 1.2, dur: 1.4 }).gest('selah', 'nod', { t: t5 + 2.5, dur: 0.8 });
    S.cam({ ...QCAM, to: { pos: [0.0, 1.68, 3.15] } }, { t: t5 });
    // reaction intercuts while YOU think: a thinker, a funny face, then back to the line-up for the reveal
    const thinker = ['grace', 'blessing', 'eternity'][i], funny = ['truth', 'selah', 'echo'][i];
    S.cam({ frame: thinker, size: 'MCU', side: i === 1 ? 12 : -12, height: 0.02, fov: 30 }, { t: t5 + 1.6 });
    S.cam({ frame: funny, size: funny === 'echo' ? 'MCU' : 'CU', side: 8, height: funny === 'echo' ? 0.04 : 0.0, fov: 30 }, { t: t5 + 2.9 });
    if (funny === 'echo') S.gest('echo', 'headTilt', { t: t5 + 3.0, dur: 0.9 });
    if (funny === 'selah') S.gest('selah', 'headTilt', { t: t5 + 3.0, dur: 0.9 });
    S.cam({ ...QCAM, fov: 44, to: { pos: [0.0, 1.72, 3.4] } }, { t: t5 + 4.0 });
    // reveal
    S.gfx('confetti', { t: tR, dur: 3.2 });
    S.sfx('ding_correct', { t: tR, gain: 0.6 }).sfx('crowd_cheer_small', { t: tR + 0.05, gain: 0.45 }).sfx('cymbal_swell_reveal', { t: tR - 0.6, gain: 0.25 });
    S.face([...KIDS, 'echo'], 'joy', { t: tR });
    S.pose(['grace', 'eternity', 'blessing', 'echo'], 'cheer', { t: tR + 0.05, blend: 0.2 }).pose(['grace', 'eternity', 'blessing', 'echo'], 'stand', { t: tR + 1.2, blend: 0.5 });
    S.gest('truth', 'spinHop', { t: tR + 0.1, dur: 0.9 }).gest('selah', 'hop', { t: tR + 0.1, dur: 0.5 });
    S.cam({ group: ['grace', 'truth', 'selah'], size: 'MS', side: 0, height: 0.0, fov: 34 }, { t: tR + 0.9 });
    S.at(tR + 0.6);
    const la = S.line(qq.a, { face: 'joy', energy: 1.5, look: false, gap: 0.6 });
    S.look('echo', EYE, { t: la.t0 });
    S.look(KIDS, 'echo', { t: la.t0 + 0.3 });
  });
  S.cam({ frame: 'echo', size: 'MCU', side: 6, height: 0.04 }, { t: S.cursor - 0.65 });
  const l143 = S.at(S.cursor - 0.3).line(143, { face: 'calm', energy: 0.4, look: false, gap: 0.2 });
  S.face(['grace', 'eternity'], 'happy', { t: l143.t1 });
  S.key('show', 0, { t: l143.t1 + 0.2, dur: 0.8 });
  S.gfx('wash', { t: l143.t1 + 0.4, dur: 1.2, in: 0.7, out: 0.01, color: '#fff3d6' });
  S.sfx('whoosh', { t: l143.t1 + 0.5, gain: 0.5 });
  S.at(l143.t1 + 1.6);

  // ---------------------------------------------------------------- every frame
  S.after((tt, Sc) => {
    const st = set.state;
    st.lever = Sc.val('lever', tt, 0); st.candle = Sc.val('candle', tt, 0);
    st.beamRun = Sc.val('beamRun', tt, -1); st.white = Sc.val('white', tt, 0); st.fan = Sc.val('fan', tt, 0); st.show = Sc.val('show', tt, 0);
    set.update(tt);
    const dim = Sc.val('roomDim', tt, 0);
    set.lights.hemi.intensity = lerp(1.0, 0.35, dim); set.lights.key.intensity = lerp(1.6, 0.5, dim);
    // Kami's skin: the newest colour sweeps over the one before it
    if (has('kami')) {
      let k = 0; for (let i = 0; i < tint.length; i++) if (tt >= tint[i][0]) k = i;
      const [t0, d, c] = tint[k];
      const from = k > 0 ? tint[k - 1][2] : null;
      chars.kami.setTint(c, d > 0 ? smooth(t0, t0 + d, tt) : 1, from);
      chars.kami.setPlaid(Sc.val('plaid', tt, 0));
    }
    if (has('echo')) chars.echo.root.scale.setScalar(0.72);
    pod.position.y = -0.6 + 0.6 * smooth(tPod - 0.2, tPod + 0.55, tt); podR.material.color.setHSL((tt * 0.5) % 1, 0.9, 0.75);
  });
  S.end();
}
