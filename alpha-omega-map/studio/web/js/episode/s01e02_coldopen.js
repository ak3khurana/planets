// S01E02 cold open: the drop. Extreme slow motion through the gym light with the science fair upside-down inside it,
// PLINK on the Sunrise Lamp, Eternity looking up at a raining ceiling, the fair revealed under a spreading stain,
// Blessing's last cotton cloud and his soggy cirrus, every head tilting up, Grace's colour test for Truth, the PA,
// and three new drops walking across the ceiling. SMASH CUT to the titles.
import * as THREE from 'three';
import { SPOTS, ROW_Z, GYM, STAIN, PA, BL } from '../sets/gym.js';
import { smooth, clamp, lerp, std } from '../kit.js';

export const set = 'gym';
export const episode = 's01e02';
export const cast = ['eternity', 'blessing', 'grace', 'truth'];

const W = (at, p, pole = [0.4, -1, -0.3], h = [0, -70, 0]) => ({ at, p, pole, h });
const G = 9.8;

// A drop of water seen up close: a true ball lens. Each pixel refracts in through the front of the sphere and out
// through the back, so the world behind it shows up small and upside-down, the way a real drop shows it.
function heroDrop(r = 0.012) {
  const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  const cubeCam = new THREE.CubeCamera(0.02, 80, rt);
  const mat = new THREE.ShaderMaterial({
    uniforms: { env: { value: rt.texture }, C: { value: new THREE.Vector3() }, R: { value: r }, tint: { value: new THREE.Color('#e4f2ff') } },
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform samplerCube env; uniform vec3 C; uniform float R; uniform vec3 tint; varying vec3 vW;
      void main() {
        vec3 v = normalize(vW - cameraPosition);
        vec3 n = normalize(vW - C);
        vec3 d1 = refract(v, n, 1.0 / 1.333);
        vec3 P2 = vW + d1 * (-2.0 * dot(d1, vW - C));
        vec3 n2 = normalize(P2 - C);
        vec3 d2 = refract(d1, -n2, 1.333);
        if (dot(d2, d2) < 0.01) d2 = reflect(d1, -n2);
        vec3 refr = textureCube(env, d2).rgb;
        vec3 refl = textureCube(env, reflect(v, n)).rgb;
        float f = 0.02 + 0.98 * pow(1.0 - max(dot(-v, n), 0.0), 5.0);
        gl_FragColor = vec4(mix(refr * tint, refl * 1.2, f), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), mat);
  mesh.visible = false;
  return {
    mesh, cubeCam,
    update(stage, pos, t) {
      // a falling drop wobbles between squashed and stretched (its surface tension ringing) and slowly turns
      const w = Math.sin(t * 2 * Math.PI * 0.9);
      mesh.position.copy(pos); mesh.scale.set(1 + 0.05 * w, 1 - 0.07 * w, 1 + 0.05 * w); mesh.rotation.y = t * 0.6;
      mat.uniforms.C.value.copy(pos);
      mesh.visible = false;
      cubeCam.position.copy(pos);
      cubeCam.update(stage.renderer, stage.scene);
      mesh.visible = true;
    },
  };
}

// The bead that runs down the lamp's glass after the hit: it slides, sticks, slides, the way water does.
function bead() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.008, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#dff0ff', roughness: 0.02,
    transparent: true, opacity: 0.85, clearcoat: 1, emissive: new THREE.Color('#ffd7a0'), emissiveIntensity: 0.3 }));
  const rim = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: '#24507a', transparent: true, opacity: 0.6, side: THREE.BackSide }));
  rim.scale.setScalar(1.22); m.add(rim);
  m.visible = false; m.scale.y = 1.35;
  return m;
}

// Two cards for Grace's test.
function card(color) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.004), std(color, 0.6));
  m.castShadow = true;
  return m;
}

// A small cotton-ball cloud: Blessing's last one.
function cotton() {
  const g = new THREE.Group();
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 1, sheen: 1, sheenColor: new THREE.Color('#ffffff') });
  [[0, 0, 0, 0.03], [0.03, 0.005, 0, 0.024], [-0.028, 0.0, 0.004, 0.022], [0.012, 0.022, 0, 0.02]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), m); s.position.set(x, y, z); s.scale.z = 0.6; g.add(s);
  });
  return g;
}

export async function build(S, { stage, set }) {
  const L = S.lines;
  const word = (n, i) => L[n].words[Math.min(i, L[n].words.length - 1)][1];
  const wi = (n, re, from = 0) => { const k = L[n].words.findIndex((w, i) => i >= from && re.test(w[0])); return k < 0 ? 0 : k; };
  const lamp = SPOTS.lamp.clone();
  set.root.updateMatrixWorld(true);

  // ---------------------------------------------------------------- blocking
  const ET = [-1.0, ROW_Z + 0.62], BLS = [1.8, ROW_Z + 0.52], GR = [-0.12, ROW_Z + 0.7], TR = [0.36, ROW_Z + 0.84];
  S.place('eternity', ET[0], ET[1], [lamp.x, lamp.z]);
  S.place('blessing', BLS[0], BLS[1], [1.92, ROW_Z]);
  S.place('grace', GR[0], GR[1], [TR[0], TR[1]]);
  S.place('truth', TR[0], TR[1], [GR[0], GR[1]]);
  S.pose(['eternity', 'blessing', 'grace'], 'stand', { t: 0, blend: 0 }).pose('truth', 'sit', { t: 0, blend: 0 });
  S.face('eternity', 'fear', { t: 0, blend: 0 }).face('blessing', 'focused', { t: 0, blend: 0 }).face('grace', 'happy', { t: 0, blend: 0 });
  // in slow motion he watches the drop come down at his lamp
  S.look('truth', 'grace', { t: 0 });
  set.lamp.userData.set({ glow: 0.8, rainbow: 0, sweep: 0, spark: -1, smoke: -1, flicker: 0, t: 0 });
  set.state.stain = 0.55;

  // ---------------------------------------------------------------- 1. the drop, in extreme slow motion (0 - 4.0)
  // The drop hits the lamp's dome on the side that faces the close-up camera, 35 degrees down from the crown.
  const camDir = new THREE.Vector2(0.16, 0.30).normalize();
  const th0 = 30 * Math.PI / 180;
  const domeC = lamp.clone().add(new THREE.Vector3(0, 0.06, 0));
  const onDome = (th, out = 0) => new THREE.Vector3(domeC.x + camDir.x * Math.sin(th) * (0.07 + out), domeC.y + Math.cos(th) * (0.0875 + out * 1.25), domeC.z + camDir.y * Math.sin(th) * (0.07 + out));
  const hit = onDome(th0, 0.011);
  const SLOW = 4.0;
  const drop = heroDrop(0.012); set.root.add(drop.mesh);
  const dropAt = (t) => new THREE.Vector3(hit.x + 0.003 * Math.sin(t * 0.7), 1.5 - 0.034 * t, hit.z);
  // The camera sits on the line from Eternity's eyes through the drop, so his face (soft, horrified) is right behind
  // it, and inside it, upside-down, is Eternity and the whole fair. It tilts down slowly as the drop sinks through frame.
  const eyes0 = new THREE.Vector3(ET[0], 1.46, ET[1]), d0 = dropAt(0);
  const back = d0.clone().sub(eyes0).setY(0).normalize();
  const camP = d0.clone().addScaledVector(back, 0.15).add(new THREE.Vector3(0.012, -0.03, 0));
  S.cam({ pos: camP.toArray(), look: [d0.x, d0.y - 0.005, d0.z], fov: 30, ease: 'linear',
    to: { pos: camP.clone().addScaledVector(back, -0.02).add(new THREE.Vector3(0, -0.04, 0)).toArray(), look: dropAt(SLOW).add(new THREE.Vector3(0, 0.01, 0)).toArray() } }, { t: 0 });
  S.look('eternity', [d0.x, d0.y, d0.z], { t: 0 }).look('eternity', dropAt(SLOW).toArray(), { t: SLOW - 0.6 });
  const bokeh = stage.dof(0.15, 0.02, 0.02);
  S.music('cue:slowmo', { t: 0, gain: 0.45, fadeIn: 0.05, fadeOut: 0.15 });
  S.sfx('whoosh', { t: 0.15, gain: 0.35, rate: 0.45 });
  S.sfx('heartbeat', { t: 0.4, gain: 0.25 });
  S.at(0.55).line(1, { pitch: 0.6, look: false, gain: 1.1 });

  // ---------------------------------------------------------------- 2. PLINK on the lamp, real speed (4.0 - 5.9)
  const tP = SLOW + 0.38;
  S.cam({ pos: [lamp.x + 0.1, lamp.y + 0.16, lamp.z + 0.2], look: [lamp.x + 0.01, lamp.y + 0.11, lamp.z + 0.02], fov: 32,
    to: { pos: [lamp.x + 0.09, lamp.y + 0.15, lamp.z + 0.18] } }, { t: SLOW });
  set.drip(tP - Math.sqrt(2 * (GYM.h - hit.y) / G), { x: hit.x, z: hit.z, y: hit.y });
  S.music('stop', { t: tP - 0.05, fadeOut: 0.08 });
  S.sfx('plink_glass', { t: tP, gain: 1.0 });
  S.sfx('gym_walla', { t: tP - 0.02, gain: 0.28, dur: 34 });
  S.sfx('rain_loop', { t: tP - 0.02, gain: 0.1, dur: 34 });
  const bd = bead(); set.root.add(bd);
  const tB0 = tP + 0.25, tB1 = tP + 1.9;
  // ---------------------------------------------------------------- 3. Eternity stares at the bead, then up (5.9 - 9.7)
  const t3 = tP + 1.55;
  const eyeE = [ET[0], 1.46, ET[1]];
  S.cam({ pos: [lamp.x + 0.14, 1.2, lamp.z - 0.16], look: [eyeE[0] + 0.03, eyeE[1] - 0.04, eyeE[2]], fov: 36, to: { fov: 33 } }, { t: t3 });
  S.face('eternity', 'surprised', { t: tP + 0.05, blend: 0.15 });
  S.look('eternity', [hit.x, hit.y - 0.03, hit.z], { t: tP + 0.1 });
  S.look('eternity', onDome(70 * Math.PI / 180), { t: tP + 1.2 });
  const tUp = t3 + 1.3;
  S.look('eternity', [STAIN.x - 0.3, GYM.h, STAIN.z + 0.4], { t: tUp });
  S.face('eternity', 'worried', { t: tUp + 0.3 });
  const l1 = S.at(tUp + 0.75).line(2, { look: false, energy: 0.8 });

  // ---------------------------------------------------------------- 4. pull back: the Family Science Fair (9.7 - 13.4)
  const t4 = l1.t1 + 0.2;
  S.cam({ pos: [ET[0] + 0.2, 1.7, ET[1] + 1.2], look: [ET[0], 1.5, ET[1] - 0.6], fov: 40,
    to: { pos: [2.4, 2.3, ROW_Z + 7.5], look: [0.1, 3.4, ROW_Z - 0.8], fov: 58 } }, { t: t4 });
  S.key('stain', 0.55, { t: t4 }).key('stain', 1, { t: t4 + 0.4, dur: 3.0 });
  S.music('cue:leak', { t: t4 + 0.1, gain: 0.3, fadeIn: 0.3, offset: 5.0 });
  // the other two keep at their tables in the wide
  S.look('blessing', [1.92, 1.1, ROW_Z + 0.06], { t: 0 }).look('grace', 'truth', { t: 0 });

  // ---------------------------------------------------------------- 5. Blessing's last cloud, then he presents (13.4 - 18.4)
  const t5 = t4 + 3.9;
  // from the visitors' side, front-right: first his back as he presses the cloud on, then he turns round to present
  S.cam({ pos: [2.75, 1.18, ROW_Z + 1.6], look: [1.68, 1.12, ROW_Z + 0.22], fov: 38, to: { pos: [2.6, 1.16, ROW_Z + 1.45], fov: 36 } }, { t: t5 });
  const cloud = cotton(); set.root.add(cloud);
  S.prop('cloud', cloud);
  S.hold('cloud', 'blessing', 'L', { t: 0, off: [0, -0.05, 0.04] });
  const press = [1.62, 1.08, ROW_Z + 0.05 + 0.03];
  S.pose('blessing', { spine: [10, 0, 0], chest: [6, 0, 0], armL: W('world', [press[0], press[1], press[2] + 0.02], [0.5, -1, -0.2], [0, -80, 0]) }, { t: t5 + 0.1, blend: 0.45 });
  S.look('blessing', press, { t: t5 });
  S.put('cloud', press, [0, 0, 0], { t: t5 + 0.65 });
  S.sfx('pat_paper', { t: t5 + 0.62, gain: 0.35 });
  S.pose('blessing', 'stand', { t: t5 + 0.85, blend: 0.4 });
  S.turn('blessing', [2.6, ROW_Z + 1.7], { t: t5 + 0.95, dur: 0.5 });
  S.face('blessing', 'proud', { t: t5 + 1.0 });
  S.look('blessing', [2.7, 1.15, ROW_Z + 1.6], { t: t5 + 1.1 });
  const l2 = S.at(t5 + 1.4).line(3, { look: false, energy: 1.05 });
  S.pose('blessing', 'present', { t: l2.t0 + 0.1, blend: 0.4 });
  set.root.updateMatrixWorld(true);
  const cir = set.clouds.cirrus.getWorldPosition(new THREE.Vector3());
  const nL = new THREE.Vector3(Math.sin(0.55), 0, Math.cos(0.55));
  const cirTop = cir.clone().addScaledVector(nL, 0.022).add(new THREE.Vector3(0, 0.026, 0));

  // ---------------------------------------------------------------- 6. PLINK on the cirrus (18.4 - 19.7)
  const t6 = l2.t1 + 0.1, tC = t6 + 0.45;
  const cirCam = cir.clone().addScaledVector(nL, 0.42).add(new THREE.Vector3(0.05, 0.06, 0));
  S.cam({ pos: cirCam.toArray(), look: [cir.x, cir.y - 0.01, cir.z], fov: 30, to: { fov: 27 } }, { t: t6 });
  set.drip(tC - Math.sqrt(2 * (GYM.h - cirTop.y) / G), { x: cirTop.x, z: cirTop.z, y: cirTop.y, size: 0.9 });
  S.sfx('pat_paper', { t: tC, gain: 0.9 });
  S.key('sag', 0, { t: 0 }).key('sag', 1, { t: tC + 0.05, dur: 0.7, ease: 'out' });
  // the wet cotton greys a little as it soaks
  const cirMat = set.clouds.cirrus.children[0].material.clone();
  set.clouds.cirrus.children.forEach(c => (c.material = cirMat));
  const dry = new THREE.Color('#ffffff'), wet = new THREE.Color('#c9ced6');

  // ---------------------------------------------------------------- 7. "...soggy." from the soggy cloud's point of view (19.7 - 21.4)
  const t7 = tC + 1.15;
  S.pose('blessing', 'stand', { t: tC, blend: 0.3 });
  S.turn('blessing', [cir.x, cir.z], { t: tC + 0.1, dur: 0.45 });
  S.look('blessing', [cir.x, cir.y, cir.z], { t: tC + 0.2 });
  S.face('blessing', 'sheepish', { t: t7 - 0.2, blend: 0.2 });
  const cirPOV = cir.clone().addScaledVector(nL, 0.2).add(new THREE.Vector3(0.06, -0.06, 0));
  S.cam({ pos: cirPOV.toArray(), look: [BLS[0] - 0.02, 1.15, BLS[1]], fov: 40, to: { fov: 37 } }, { t: t7 });
  const l3 = S.at(t7 + 0.45).line(4, { look: false, energy: 0.6 });

  // ---------------------------------------------------------------- 8. every head along the row slowly tilts up (21.4 - 24.4)
  // from just under the stain, looking down the row of faces as they turn up to it
  const t8 = l3.t1 + 0.65;
  S.cam({ pos: [0.4, 4.1, ROW_Z - 0.25], look: [0.45, 0.9, ROW_Z + 0.95], fov: 46, to: { pos: [0.4, 3.8, ROW_Z - 0.2], fov: 44 } }, { t: t8 });
  const ceil = (x) => [x, GYM.h, ROW_Z - 0.1];
  S.pose('eternity', 'stand', { t: t8 - 0.4 });
  S.look('eternity', ceil(-0.4), { t: t8 + 0.3 });
  S.look('blessing', ceil(0.6), { t: t8 + 0.7 });
  S.look('grace', ceil(0.1), { t: t8 + 1.1 });
  S.look('truth', ceil(0.2), { t: t8 + 1.4 });
  S.face(['eternity', 'blessing'], 'worried', { t: t8 + 0.5 }).face('grace', 'surprised', { t: t8 + 1.2 });
  S.sfx('plink', { t: t8 + 1.8, gain: 0.35 });

  // ---------------------------------------------------------------- 9. Grace's colour test for Truth (24.4 - 28.6)
  // a low two-shot in profile, a little toward Grace; the cards cheat round to face both Truth and us
  const t9 = t8 + 3.0;
  S.cam({ pos: [0.32, 0.42, ROW_Z + 2.25], look: [0.06, 0.7, ROW_Z + 0.78], fov: 36, to: { pos: [0.31, 0.42, ROW_Z + 2.15] } }, { t: t9 });
  // Grace cheats toward the lens for her own shot (the turn happens on the cut), so the speaker's face reads, not her ear
  S.turn('grace', [0.5, ROW_Z + 1.7], { t: t9 - 0.05, dur: 0.02 });
  S.look('grace', 'truth', { t: t9 - 0.3 }).look('truth', 'grace', { t: t9 - 0.3 });
  S.face('grace', 'joy', { t: t9 - 0.3 });
  const blue = card('#2a6fd6'), yellow = card('#f2c230');
  set.root.add(blue, yellow);
  S.prop('blue', blue).prop('yellow', yellow);
  const tableTop = 0.56 + 0.004, gt = SPOTS.graceTable;
  // the scene's blue and yellow take the place of the set's, so there is only ever one of each
  set.cards[0].visible = set.cards[1].visible = false;
  const homeB = [gt.x - 0.2, tableTop, gt.z + 0.1], homeY = [gt.x - 0.07, tableTop, gt.z + 0.1];
  S.put('blue', homeB, [-90, 0, -8.6], { t: 0 });
  S.put('yellow', homeY, [-90, 0, -2.9], { t: 0 });
  const l4 = S.at(t9 + 0.3).line(5, { look: false, energy: 1.2 });
  const tY = l4.t0 + word(5, wi(5, /^yellow/i)) - 0.2;
  const tGood = l4.t0 + word(5, wi(5, /^Good/i));
  const showAt = [0.07, 0.5, GR[1] + 0.2], cardRot = [0, 30, 0];
  S.put('blue', showAt, cardRot, { t: l4.t0 - 0.25, dur: 0.3 });
  S.pose('grace', { armR: W('world', [showAt[0] - 0.02, showAt[1] - 0.09, showAt[2] + 0.01], [0.5, -1, -0.2], [0, -90, 0]) }, { t: l4.t0 - 0.25, blend: 0.3 });
  S.gest('truth', 'headTilt', { t: l4.t0 + 0.25, dur: 1.0 });
  S.put('blue', homeB, [-90, 0, -8.6], { t: tY - 0.05, dur: 0.3 });
  S.put('yellow', showAt, cardRot, { t: tY - 0.05, dur: 0.3 });
  S.pose('grace', { armL: W('world', [showAt[0] - 0.02, showAt[1] - 0.09, showAt[2] - 0.01], [0.5, -1, -0.2], [0, -90, 0]) }, { t: tY - 0.05, blend: 0.3 });
  S.gest('truth', 'headTilt', { t: tY + 0.3, dur: 1.0, amt: -1 });
  S.put('yellow', homeY, [-90, 0, -2.9], { t: tGood - 0.15, dur: 0.3 });
  // "Good!": hands come down to a clap and a hop (arms up would cover her face from this side)
  S.pose('grace', 'relaxed', { t: tGood - 0.15, blend: 0.25 });
  S.gest('grace', 'clap', { t: tGood, dur: 0.9 });
  S.gest('grace', 'hop', { t: tGood + 0.1, dur: 0.6 });
  S.gest('truth', 'wag', { t: tGood, dur: 1.6 });
  S.sfx('dog_bark2', { t: l4.t1 + 0.05, gain: 0.45 });

  // ---------------------------------------------------------------- 10. the PA (28.6 - 34.6)
  const t10 = l4.t1 + 0.45;
  S.cam({ pos: [PA.x - 0.9, 2.4, BL.front + 0.45], look: [PA.x, PA.y - 0.1, PA.z], fov: 34, to: { fov: 31 } }, { t: t10 });
  S.sfx('pa_chime', { t: t10 + 0.15, gain: 0.55 });
  const l5 = S.at(t10 + 1.15).line(6, { look: false, fx: 'pa', gain: 1.0 });
  const tJ = l5.t0 + word(6, wi(6, /^Judging/i));
  // Blessing, facing out again, hears "judging" and the fear arrives: the real one, about speaking (Act One plants it)
  S.turn('blessing', [BLS[0] + 0.2, BLS[1] + 2], { t: t10 + 0.5, dur: 0.5 });
  S.look('blessing', [BLS[0] + 0.25, 2.2, BLS[1] + 3], { t: t10 + 0.8 });
  S.cam({ pos: [BLS[0] + 0.35, 1.12, BLS[1] + 0.95], look: [BLS[0], 1.12, BLS[1]], fov: 34, to: { pos: [BLS[0] + 0.3, 1.12, BLS[1] + 0.8], fov: 31 } }, { t: tJ - 0.25 });
  S.face('blessing', 'worried', { t: tJ - 0.2, blend: 0.2 });
  S.look('blessing', [BLS[0] + 0.1, 0.9, BLS[1] + 1.2], { t: tJ + 0.9 });
  S.gest('blessing', 'flinch', { t: l5.t0 + word(6, wi(6, /^ten/i)), dur: 0.6, amt: 0.6 });
  S.sfx('heartbeat', { t: tJ + 0.4, gain: 0.3 });

  // ---------------------------------------------------------------- 11. PLINK. PLINK. PLINK. (34.6 - 37.3)
  // up near the ceiling, looking at the stain: three drops swell in a line and let go, one after another, toward Grace's table
  const t11 = l5.t1 + 0.35;
  S.cam({ pos: [0.1, 5.0, ROW_Z + 1.05], look: [0.05, GYM.h, ROW_Z + 0.1], fov: 40, to: { pos: [0.1, 5.15, ROW_Z + 0.95], fov: 37 } }, { t: t11 });
  const kidTop = 0.56 + 0.005;
  const xs = [-0.13, 0.04, 0.2];
  // the first one lets go: cut down to the table and wait for them, over the cards, Grace and Truth at the edge of frame
  const tFall = t11 + 0.75 + 0.7 + 0.12;
  S.cam({ pos: [0.72, 1.3, ROW_Z + 0.74], look: [-0.05, 0.6, ROW_Z + 0.16], fov: 46, to: { pos: [0.68, 1.24, ROW_Z + 0.7], fov: 43 } }, { t: tFall });
  S.face('grace', 'surprised', { t: tFall + 0.6, blend: 0.15 }).look('grace', [0.0, 0.56, ROW_Z + 0.15], { t: tFall + 0.5 });
  S.look('truth', [0.05, 0.6, ROW_Z + 0.15], { t: tFall + 0.7 });
  xs.forEach((x, i) => {
    const t0 = t11 + 0.75 + i * 0.42;
    set.drip(t0, { x, z: ROW_Z + 0.12, y: kidTop, size: 2.2 });
    S.sfx('plink', { t: t0 + Math.sqrt(2 * (GYM.h - kidTop) / G), gain: 0.8, rate: [1, 1.12, 1.26][i] });
  });
  const tEnd = t11 + 0.75 + 2 * 0.42 + Math.sqrt(2 * (GYM.h - kidTop) / G) + 0.25;
  S.music('stop', { t: tEnd - 0.05, fadeOut: 0.05 });
  S.at(tEnd).end();

  // ---------------------------------------------------------------- per frame
  S.after((t) => {
    // slow motion: the hero drop, the blur behind it
    const slow = t < SLOW;
    bokeh.enabled = slow;
    if (slow) drop.update(stage, dropAt(t), t); else drop.mesh.visible = false;
    // the lamp, dimmed in its own close-up so the drop and bead read against the glass instead of vanishing into the glow
    const lampCU = t >= SLOW && t < t3;
    set.lamp.userData.set({ glow: lampCU ? 0.2 : 0.8, rainbow: 0, sweep: 0, spark: -1, smoke: -1, flicker: 0, t });
    // the bead on the glass, sliding in fits and starts
    if (t >= tB0 && t < tB1 + 2) {
      const u = clamp((t - tB0) / (tB1 - tB0), 0, 1);
      const jerky = u + 0.035 * Math.sin(u * Math.PI * 6) * (1 - u);
      const th = th0 + (75 * Math.PI / 180 - th0) * smooth(0, 1, jerky);
      bd.visible = true; bd.position.copy(onDome(th, 0.004));
    } else bd.visible = false;
    // (set straight on the mesh: the set's own update has already run for this frame)
    const st = S.val('stain', t, 0.55), sc = 0.55 + 0.45 * st;
    set.state.stain = st; set.stain.material.opacity = st; set.stain.scale.set(sc, sc, 1);
    const sag = S.val('sag', t, 0);
    set.clouds.sag(sag); cirMat.color.copy(dry).lerp(wet, sag);
  });
}
