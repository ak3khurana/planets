// A character on screen: skinned body, living eyes, painted face (brows, mouth, blush),
// and a pose/expression state that shots and acting drive every frame.
import * as THREE from 'three';

const D2R = Math.PI / 180;
const cache = {};

async function loadData(name) {
  if (!cache[name]) {
    cache[name] = Promise.all([
      fetch(`assets/chars/${name}.json`).then(r => r.json()),
      fetch(`assets/chars/${name}.bin`).then(r => r.arrayBuffer()),
    ]);
  }
  return cache[name];
}

// Creature eye options (from face meta, all optional): slit (vertical slit pupil, reptiles), irisSize / pupilSize
// (degrees of the eyeball, default 46 / 20), sclera (eye-white color, for animal eyes with little or no white).
// With any of them set, colors are written in true sRGB (the original path keeps the humans' look unchanged).
function irisTexture(color, opt = {}) {
  const S = 256, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d'), img = g.createImageData(S, S);
  const creature = !!(opt.slit || opt.sclera || opt.irisSize);
  let c = new THREE.Color(color), light = c.clone().lerp(new THREE.Color('#e8b878'), 0.35);
  if (creature) { light = c.clone().lerp(new THREE.Color('#fff2c0'), 0.18).convertLinearToSRGB(); c = c.clone().convertLinearToSRGB(); }
  const pupilA = opt.pupilSize ?? 20, irisA = opt.irisSize ?? 46;
  const sc = opt.sclera ? new THREE.Color(opt.sclera).convertLinearToSRGB() : null;
  for (let y = 0; y < S; y++) {
    const ang = (y / S) * 180;
    for (let x = 0; x < S; x++) {
      let r = 250, gg = 248, b = 244;
      if (sc) { r = sc.r * 255; gg = sc.g * 255; b = sc.b * 255; }
      const streak = 0.85 + 0.15 * Math.sin(x / S * Math.PI * 2 * 23) * Math.sin(x / S * Math.PI * 2 * 7 + 1);
      if (ang < irisA + 1.2) {
        const t = THREE.MathUtils.clamp((ang - pupilA) / (irisA - pupilA), 0, 1);
        const col = light.clone().lerp(c, 0.25 + 0.75 * t).multiplyScalar(streak * (t > 0.82 ? 0.55 : 1));
        let ir = col.r * 255, ig = col.g * 255, ib = col.b * 255;
        const edge = THREE.MathUtils.clamp((irisA + 1.2 - ang) / 1.2, 0, 1); // soft iris edge
        r = r * (1 - edge) + ir * edge; gg = gg * (1 - edge) + ig * edge; b = b * (1 - edge) + ib * edge;
        // slit pupil: an ellipse, narrow across and tall (x on the canvas is the angle around the view axis)
        const phi = x / S * Math.PI * 2;
        const pd = opt.slit ? Math.hypot(Math.cos(phi) * ang / 0.2, Math.sin(phi) * ang) : ang;
        const pe = THREE.MathUtils.clamp((pupilA + 1 - pd) / 1.6, 0, 1);
        r = r * (1 - pe) + 8 * pe; gg = gg * (1 - pe) + 6 * pe; b = b * (1 - pe) + 6 * pe;
      } else {
        const sh = 1 - Math.min(1, (ang - irisA) / 140) * 0.12; // faint shading toward the back
        r *= sh; gg *= sh; b *= sh * 1.01;
      }
      const i = (y * S + x) * 4;
      img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const patternCache = {};
function patternTexture(kind, base) {
  const key = kind + base;
  if (patternCache[key]) return patternCache[key];
  const S = 512, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  if (kind === 'stars') {
    g.fillStyle = '#F6C531';
    const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) star(i * 128 + 64 + (j % 2) * 64, j * 128 + 64, 20);
  } else if (kind === 'plaid') {
    g.globalAlpha = 0.28; g.fillStyle = '#1d3354';
    for (let i = 0; i < 4; i++) { g.fillRect(i * 128, 0, 44, S); g.fillRect(0, i * 128, S, 44); }
    g.globalAlpha = 0.5; g.fillStyle = '#F26A1B';
    for (let i = 0; i < 4; i++) { g.fillRect(i * 128 + 80, 0, 6, S); g.fillRect(0, i * 128 + 80, S, 6); }
    g.globalAlpha = 0.18; g.fillStyle = '#ffffff';
    for (let i = 0; i < 8; i++) { g.fillRect(i * 64 + 20, 0, 3, S); g.fillRect(0, i * 64 + 20, S, 3); }
  } else if (kind === 'fur') {
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * S, y = rnd() * S, l = 6 + rnd() * 14, light = rnd() < 0.5;
      g.strokeStyle = light ? `rgba(255,240,210,${0.10 + rnd() * 0.12})` : `rgba(90,50,10,${0.08 + rnd() * 0.12})`;
      g.lineWidth = 1 + rnd() * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 4, y + l); g.stroke();
    }
  } else if (kind === 'hair') {
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) {
      const x = rnd() * S, w = 1 + rnd() * 3, light = rnd() < 0.45;
      g.fillStyle = light ? `rgba(255,220,190,${0.05 + rnd() * 0.08})` : `rgba(0,0,0,${0.08 + rnd() * 0.14})`;
      g.fillRect(x, 0, w, S);
    }
  } else if (kind === 'circuit') {
    g.strokeStyle = 'rgba(255,220,170,0.45)'; g.lineWidth = 5; g.lineCap = 'round';
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 22; i++) {
      let x = rnd() * S, y = rnd() * S; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { if (rnd() < 0.5) x += (rnd() - 0.5) * 220; else y += (rnd() - 0.5) * 220; g.lineTo(x, y); }
      g.stroke(); g.fillStyle = 'rgba(255,220,170,0.6)'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
    }
  } else if (kind === 'scales' || kind === 'feathers') {
    // creatures: overlapping scallops, lighter in the middle and darker at the rim (kept subtle). Rows are drawn
    // top to bottom so each row overlaps the one above; spacing divides the tile so it repeats seamlessly.
    const fe = kind === 'feathers', r = fe ? 32 : 16, dy = fe ? 32 : 16;
    for (let row = -2; row <= S / dy + 1; row++) for (let col = -1; col <= S / (2 * r) + 1; col++) {
      const x = col * 2 * r + (row & 1 ? r : 0), y = row * dy, h = fe ? r * 1.5 : r;
      const gr = g.createRadialGradient(x, y - h * 0.2, 0, x, y, h * 1.02);
      gr.addColorStop(0.0, fe ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.09)');
      gr.addColorStop(0.7, 'rgba(255,255,255,0.0)'); gr.addColorStop(1, fe ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.22)');
      g.fillStyle = base; g.beginPath(); g.ellipse(x, y, r * 1.02, h, 0, 0, Math.PI); g.fill();
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 1.02, h, 0, 0, Math.PI); g.fill();
      if (fe) { g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h * 0.9); g.stroke(); }
    }
  } else if (kind === 'stripes') {
    // zebra-like: bold, slightly wavy dark bands that taper and fork now and then (base color shows between)
    let seed = 17; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#17161a';
    const N = 6, P = S / N;
    for (let i = 0; i < N; i++) {
      const y0 = i * P, w = P * (0.36 + rnd() * 0.14), ph = rnd() * 6.28, ph2 = rnd() * 6.28;
      for (const off of [-S, 0, S]) {
        g.beginPath();
        for (let x = 0; x <= S; x += 8) g.lineTo(x, off + y0 + 9 * Math.sin(x / S * Math.PI * 2 + ph) + 5 * Math.sin(x / S * Math.PI * 6 + ph2));
        for (let x = S; x >= 0; x -= 8) g.lineTo(x, off + y0 + w * (0.75 + 0.25 * Math.sin(x / S * Math.PI * 4 + ph2)) + 9 * Math.sin(x / S * Math.PI * 2 + ph));
        g.fill();
      }
    }
  } else if (kind === 'wrinkle') {
    // elephant skin: soft horizontal folds and a faint crackle
    let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) {
      const x = rnd() * S, y = rnd() * S, l = 10 + rnd() * 34, dark = rnd() < 0.7;
      g.strokeStyle = dark ? `rgba(30,25,30,${0.07 + rnd() * 0.10})` : `rgba(255,255,255,${0.05 + rnd() * 0.06})`;
      g.lineWidth = 1 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + l * 0.5, y + (rnd() - 0.5) * 8, x + l, y + (rnd() - 0.5) * 6); g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return (patternCache[key] = t);
}

// Triplanar mapping for fabric patterns (the meshes have no UVs).
function addTriplanar(mat, tex, scale) {
  mat.userData.hooks = mat.userData.hooks || [];
  mat.userData.key = (mat.userData.key || '') + '|tri';
  mat.userData.hooks.push((sh) => {
    sh.uniforms.triTex = { value: tex };
    sh.uniforms.triScale = { value: scale };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTriPos; varying vec3 vTriN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTriPos = position; vTriN = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTriPos; varying vec3 vTriN; uniform sampler2D triTex; uniform float triScale;')
      .replace('#include <map_fragment>', `
        vec3 bw = pow(abs(normalize(vTriN)), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        vec4 tx = texture2D(triTex, vTriPos.yz * triScale) * bw.x + texture2D(triTex, vTriPos.xz * triScale) * bw.y + texture2D(triTex, vTriPos.xy * triScale) * bw.z;
        diffuseColor.rgb *= tx.rgb;`);
  });
  mat.color.set('#ffffff');
}

// Hair (material flag `hair`): strands and clumps that run along the sculpted flow (per-vertex attribute hairT,
// written by the builder), darker crevices between locks (hairAO), and a two-band highlight across the strands
// (Kajiya-Kay: a bright narrow band shifted toward the roots and a wider tinted one toward the tips). The
// highlight rides on every direct light, shadows included, so it sits where the key light really falls.
function addHair(mat, opt) {
  const U = { hairSpec: { value: opt.spec ?? 0.9 }, hairFade: { value: new THREE.Vector2(...(opt.fade || [0.0, 0.0035])) },
    hairFadeTo: { value: new THREE.Color(opt.fadeTo || '#8a5a3e') } };
  mat.userData.hooks = mat.userData.hooks || [];
  mat.userData.key = (mat.userData.key || '') + '|hair' + (opt.coily ? 'c' : '');
  mat.userData.hairU = U;
  mat.specularIntensity = 0.2;
  mat.userData.hooks.push((sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 hairT; attribute vec2 hairAO;
        varying vec3 vHairTv; varying vec3 vHairTo; varying vec3 vHairPo; varying vec2 vHairAO;`)
      .replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
        vec3 hT = hairT;
        #ifdef USE_SKINNING
          hT = (skinMatrix * vec4(hT, 0.0)).xyz;
        #endif
        vHairTv = mat3(modelViewMatrix) * hT; vHairTo = hairT; vHairPo = position; vHairAO = hairAO;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vHairTv; varying vec3 vHairTo; varying vec3 vHairPo; varying vec2 vHairAO;
        uniform float hairSpec; uniform vec2 hairFade; uniform vec3 hairFadeTo;
        vec3 gHT; float gHS; float gHMask;
        float hHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float hNoise(vec3 x) {
          vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(hHash(i), hHash(i + vec3(1, 0, 0)), f.x), mix(hHash(i + vec3(0, 1, 0)), hHash(i + vec3(1, 1, 0)), f.x), f.y),
                     mix(mix(hHash(i + vec3(0, 0, 1)), hHash(i + vec3(1, 0, 1)), f.x), mix(hHash(i + vec3(0, 1, 1)), hHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
        }`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
        void RE_Direct_Hair(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal,
                            const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material,
                            inout ReflectedLight reflectedLight) {
          RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
          vec3 L = directLight.direction, N = geometryNormal, H = normalize(L + geometryViewDir);
          float ndl = saturate(dot(N, L));
          vec3 T1 = normalize(gHT + N * (0.12 + gHS * 0.30));
          vec3 T2 = normalize(gHT + N * (-0.10 + gHS * 0.45));
          float c1 = dot(T1, H), c2 = dot(T2, H);
          float s1 = pow(sqrt(max(0.0, 1.0 - c1 * c1)), 130.0);
          float s2 = pow(sqrt(max(0.0, 1.0 - c2 * c2)), 34.0);
          vec3 spec = vec3(1.0, 0.95, 0.88) * s1 * 0.055 + material.diffuseColor * s2 * 0.38;
          reflectedLight.directSpecular += directLight.color * spec * smoothstep(0.0, 0.3, ndl) * gHMask * hairSpec;
        }
        #undef RE_Direct
        #define RE_Direct RE_Direct_Hair`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec3 To = length(vHairTo) > 1e-4 ? normalize(vHairTo) : vec3(0.0, -1.0, 0.0);
          vec3 q = vHairPo;
          float al = dot(q, To);
          vec3 pp = q - To * al;
          ${opt.coily ? `
          float fine = hNoise(q * 520.0), clump = hNoise(q * 150.0 + 3.1);
          float fw = length(fwidth(q * 520.0));` : `
          float fine = hNoise(pp * 430.0 + To * al * 16.0);
          float clump = hNoise(pp * 120.0 + To * al * 4.0 + 3.1);
          float fw = length(fwidth(pp * 430.0));`}
          float fineAmt = 1.0 - smoothstep(0.35, 0.9, fw);
          float st = mix(0.5, fine, fineAmt) * 0.55 + clump * 0.45;
          diffuseColor.rgb *= mix(${opt.coily ? '0.62, 1.18' : '0.74, 1.14'}, st);
          float ao = clamp(vHairAO.x, 0.0, 1.0);
          diffuseColor.rgb *= mix(vec3(0.58, 0.53, 0.50), vec3(1.0), ao);
          // edges: where the hair thins out over the skin it lets the skin through, unevenly, strand by strand
          float fd = smoothstep(hairFade.x, hairFade.y, vHairAO.y + (fine - 0.5) * 0.0016 + (clump - 0.5) * 0.0012);
          diffuseColor.rgb = mix(hairFadeTo * mix(0.78, 0.95, fine), diffuseColor.rgb, fd);
          gHS = st - 0.5;
          gHMask = (0.45 + 0.55 * clump) * ao * fd;
          gHT = length(vHairTv) > 1e-4 ? normalize(vHairTv) : vec3(0.0, -1.0, 0.0);
        }`);
  });
}

// A soft rim of light (for Selah): brighter where the surface turns away from the camera.
function addGlow(mat, color, strength) {
  mat.userData.hooks = mat.userData.hooks || [];
  mat.userData.glow = { value: strength };
  mat.userData.key = (mat.userData.key || '') + '|glow';
  mat.userData.hooks.push((sh) => {
    sh.uniforms.glowColor = { value: new THREE.Color(color) };
    sh.uniforms.glowStrength = mat.userData.glow;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 glowColor; uniform float glowStrength;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2);
        totalEmissiveRadiance += glowColor * (0.25 + 1.6 * fr) * glowStrength;`);
  });
}

// Kami's color change, shown as light moving through the skin rather than paint (material flag `shift`).
// Character.setTint(color, amount) and setPlaid(amount) drive it: amount 0..1 sweeps the change from the
// head (+z) to the tail with a glowing front; changed skin keeps a faint inner light and an iridescent sparkle.
// setTint's third argument `from` is the colour already in the skin, so a new colour sweeps over the last one.
function addShift(mat) {
  const U = (mat.userData.shift = { tint: { value: new THREE.Color('#ffffff') }, amt: { value: 0 }, plaid: { value: 0 },
    zr: { value: new THREE.Vector2(-0.3, 0.3) }, from: { value: new THREE.Color('#ffffff') }, fromOn: { value: 0 } });
  mat.userData.hooks = mat.userData.hooks || [];
  mat.userData.key = (mat.userData.key || '') + '|shift';
  mat.userData.hooks.push((sh) => {
    Object.assign(sh.uniforms, { shTint: U.tint, shAmt: U.amt, shPlaid: U.plaid, shZ: U.zr, shFrom: U.from, shFromOn: U.fromOn });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vShP; varying vec3 vShN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShP = position; vShN = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vShP; varying vec3 vShN; uniform vec3 shTint, shFrom; uniform float shAmt, shPlaid, shFromOn; uniform vec2 shZ;
        float shFront(float a) { return mix(shZ.y + 0.03, shZ.x - 0.03, a); }
        float shMask(float a) { if (a <= 0.001) return 0.0; if (a >= 0.999) return 1.0;   // exact ends, whatever shZ is
          float f = shFront(a); return smoothstep(f - 0.015, f + 0.015, vShP.z); }
        vec3 shBand(float s) { s = fract(s); vec3 c = vec3(0.62, 0.05, 0.06);
          if (s < 0.32) c = vec3(0.03, 0.17, 0.09); if (abs(s - 0.16) < 0.03) c = vec3(0.04, 0.05, 0.25);
          if (abs(s - 0.64) < 0.022) c = vec3(0.95, 0.75, 0.2); return c; }
        vec3 shTartan(vec2 q) { q /= 0.05; return 0.5 * (shBand(q.x) + shBand(q.y)) * (0.85 + 0.15 * step(0.5, fract((q.x + q.y) * 6.0))); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float shT = shMask(shAmt), shP = shMask(shPlaid);
        float shL = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
        diffuseColor.rgb = mix(diffuseColor.rgb, shFrom * (0.55 + 0.9 * shL), shFromOn * 0.85);   // the previous colour
        diffuseColor.rgb = mix(diffuseColor.rgb, shTint * (0.55 + 0.9 * shL), shT * 0.85);
        vec3 shW = pow(abs(normalize(vShN)), vec3(4.0)); shW /= (shW.x + shW.y + shW.z);
        vec3 shPl = shTartan(vShP.yz) * shW.x + shTartan(vShP.xz) * shW.y + shTartan(vShP.xy) * shW.z;
        diffuseColor.rgb = mix(diffuseColor.rgb, shPl, shP * 0.9);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float shE = 0.0;
        if (shAmt > 0.001 && shAmt < 0.999) shE += exp(-pow((vShP.z - shFront(shAmt)) / 0.02, 2.0));
        if (shPlaid > 0.001 && shPlaid < 0.999) shE += exp(-pow((vShP.z - shFront(shPlaid)) / 0.02, 2.0));
        float shS = pow(0.5 + 0.5 * sin(vShP.x * 420.0) * sin(vShP.y * 390.0 + vShP.z * 170.0), 8.0);
        totalEmissiveRadiance += shTint * (shE * 0.9 + shT * (0.10 + 0.25 * shS)) + shFrom * (shFromOn * (1.0 - shT) * (0.10 + 0.25 * shS));`);
  });
}

function finishHooks(mat) {
  const hooks = mat.userData.hooks;
  if (hooks) {
    mat.onBeforeCompile = (sh) => hooks.forEach(h => h(sh));
    const key = mat.userData.key;
    mat.customProgramCacheKey = () => key;   // different hooks must not share one compiled shader
  }
}

export const ENV = { map: null, intensity: 0.4 };

function makeMaterial(m) {
  const mat = new THREE.MeshPhysicalMaterial({
    envMap: ENV.map, envMapIntensity: ENV.intensity,
    color: m.color || '#ffffff', roughness: m.roughness ?? 0.6, metalness: m.metalness ?? 0,
    sheen: m.sheen ?? 0, sheenColor: new THREE.Color(m.sheenColor || '#ffffff'), sheenRoughness: 0.6,
    clearcoat: m.clearcoat ?? 0, clearcoatRoughness: 0.15,
  });
  // m.patternScale (repeats per meter) overrides the default, so big and small creatures share one pattern
  if (m.pattern) addTriplanar(mat, patternTexture(m.pattern, m.color), m.patternScale ||
    ({ stars: 7, plaid: 5, hair: 6, circuit: 3, fur: 9, scales: 3, feathers: 4, stripes: 2.5, wrinkle: 4 })[m.pattern] || 3);
  if (m.skin) { mat.emissive = new THREE.Color('#5a1e10'); mat.emissiveIntensity = 0.10; }
  if (m.glow) addGlow(mat, m.glow, 1.0);
  if (m.shift) addShift(mat);
  if (m.hair) addHair(mat, m.hair);
  finishHooks(mat);
  return mat;
}

export class Character {
  static async load(name) {
    const [meta, bin] = await loadData(name);
    return new Character(name, meta, bin);
  }

  constructor(name, meta, bin) {
    this.name = name;
    this.meta = meta;
    this.root = new THREE.Group();
    this.root.name = name;
    // skeleton
    this.bones = {};
    const list = [];
    for (const b of meta.bones) {
      const bone = new THREE.Bone();
      bone.name = b.name;
      const p = b.pos;
      if (b.parent) {
        const pp = meta.bones.find(x => x.name === b.parent).pos;
        bone.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]);
        this.bones[b.parent].add(bone);
      } else {
        bone.position.set(p[0], p[1], p[2]);
      }
      bone.userData.rest = bone.quaternion.clone();
      this.bones[b.name] = bone;
      list.push(bone);
    }
    this.skeleton = new THREE.Skeleton(list);
    this.root.add(this.bones[meta.bones[0].name]);
    this.meshes = {};
    this.root.updateMatrixWorld(true);
    for (const g of meta.groups) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bin, g.position, g.count * 3), 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(bin, g.normal, g.count * 3), 3));
      geo.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(bin, g.skinIndex, g.count * 4), 4));
      geo.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(bin, g.skinWeight, g.count * 4), 4));
      if (g.hairT !== undefined) {
        geo.setAttribute('hairT', new THREE.BufferAttribute(new Float32Array(bin, g.hairT, g.count * 3), 3));
        geo.setAttribute('hairAO', new THREE.BufferAttribute(new Float32Array(bin, g.hairAO, g.count * 2), 2));
      }
      if (g.uv !== undefined) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bin, g.uv, g.count * 2), 2));
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(bin, g.index, g.tris * 3), 1));
      let mat;
      if (g.decal) {
        this.faceCanvas = document.createElement('canvas');
        this.faceCanvas.width = this.faceCanvas.height = 1024;
        this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
        this.faceTex.colorSpace = THREE.SRGBColorSpace;
        this.faceTex.anisotropy = 4;
        mat = new THREE.MeshStandardMaterial({ map: this.faceTex, transparent: true, depthWrite: false, roughness: 0.55,
          polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      } else {
        mat = makeMaterial(g.mat);
      }
      const mesh = new THREE.SkinnedMesh(geo, mat);
      mesh.castShadow = !g.decal;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      if (g.decal) mesh.renderOrder = 2;
      this.root.add(mesh);
      mesh.bind(this.skeleton);
      this.meshes[g.name] = mesh;
    }
    this.face = meta.face ? this.buildFace(meta.face) : null;
    this.state = {
      face: { lidTop: 0.8, lidBot: 0.15, browUp: 0, browAngle: 0, browL: 0, browR: 0, smile: 0.25, open: 0, round: 0,
              wide: 0, blink: 0, blush: 0, gazeYaw: 0, gazePitch: 0, sideMouth: 0 },
      pose: {},
    };
    const a = (meta.armAngle || 42) - 9;
    this.restPose = meta.quad ? {} : { 'upperarm.L': [4, 0, -a], 'upperarm.R': [4, 0, a], 'forearm.L': [-10, 0, 0], 'forearm.R': [-10, 0, 0],
                      'hand.L': [0, -10, 0], 'hand.R': [0, 10, 0] };
    Object.assign(this.state.pose, this.restPose);
    this._lastFace = '';
  }

  buildFace(F) {
    const head = this.bones.head;
    const hp = this.meta.bones.find(b => b.name === 'head').pos;
    const r = F.eyeR;
    const irisTex = irisTexture(F.iris, F);   // F.slit / F.irisSize / F.pupilSize / F.sclera for creature eyes
    const eyeMat = new THREE.MeshPhysicalMaterial({ map: irisTex, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, envMap: ENV.map, envMapIntensity: 0.8 });
    // F.eyeGlow: eyes faintly lit from within (Drakon's acid-gold eyes stay readable in the dark)
    if (F.eyeGlow) { eyeMat.emissiveMap = irisTex; eyeMat.emissive = new THREE.Color('#ffffff'); eyeMat.emissiveIntensity = F.eyeGlow; }
    // F.lidMat: creatures give their lids the body's own material (scales, feathers) instead of skin
    const lidMat = makeMaterial(F.lidMat || { color: F.lid, roughness: 0.5, sheen: 0.35, sheenColor: '#ffb08a', skin: true });
    const lashMat = new THREE.MeshStandardMaterial({ color: '#1a100c', roughness: 0.6 });
    const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const eyes = [];
    for (const e of F.eyes) {
      const socket = new THREE.Group();
      socket.position.set(e[0] - hp[0], e[1] - hp[1], e[2] - hp[2]);
      socket.scale.set(1, 1.11, 1);
      head.add(socket);
      const eyeGeo = new THREE.SphereGeometry(r, 48, 32);
      eyeGeo.rotateX(Math.PI / 2);
      const ball = new THREE.Mesh(eyeGeo, eyeMat);
      ball.castShadow = false;
      socket.add(ball);
      // upper and lower lids: thin skin shells that close over the eye
      const up = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidMat);
      const lo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.045, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidMat);
      const upPivot = new THREE.Group(), loPivot = new THREE.Group();
      upPivot.add(up); loPivot.add(lo);
      socket.add(upPivot, loPivot);
      const lash = new THREE.Mesh(new THREE.TorusGeometry(r * 1.05, r * (F.lashes ? 0.075 : 0.05), 8, 40, Math.PI * 1.0), lashMat);
      lash.rotation.x = Math.PI / 2;
      upPivot.add(lash);
      if (F.lashes) {
        const wing = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.06, r * 0.35, 4, 8), lashMat);
        const sx = Math.sign(e[0]);
        wing.position.set(sx * r * 1.0, r * 0.12, r * 0.25);
        wing.rotation.set(0, 0, sx * -1.0);
        upPivot.add(wing);
      }
      // catchlights stay put while the eye turns
      const g1 = new THREE.Mesh(new THREE.CircleGeometry(r * 0.17, 20), glintMat);
      const n1 = new THREE.Vector3(-0.38, 0.42, 1).normalize();
      g1.position.copy(n1.clone().multiplyScalar(r * 1.004));
      g1.lookAt(n1.clone().multiplyScalar(r * 3));
      const g2 = new THREE.Mesh(new THREE.CircleGeometry(r * 0.07, 12), glintMat);
      const n2 = new THREE.Vector3(0.25, -0.2, 1).normalize();
      g2.position.copy(n2.clone().multiplyScalar(r * 1.004));
      g2.lookAt(n2.clone().multiplyScalar(r * 3));
      socket.add(g1, g2);
      eyes.push({ socket, ball, upPivot, loPivot, glints: [g1, g2], side: Math.sign(e[0]) });
    }
    return { F, eyes };
  }

  // ---------------------------------------------------------------- per-frame update
  applyPose() {
    const P = this.state.pose;
    for (const [name, bone] of Object.entries(this.bones)) {
      bone.quaternion.copy(bone.userData.rest);
      const r = P[name];
      if (r) bone.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * D2R, r[1] * D2R, r[2] * D2R, 'YXZ')));
    }
    if (P.rootY !== undefined) this.bones.hips.position.y = this.meta.bones[0].pos[1] + P.rootY;
  }

  // ---------------------------------------------------------------- two-bone arm IK
  // spec: {at: bone name ('%' = this side) | 'chin' | 'eyes' | 'world', p: [x, y, z] offset in arm lengths in the anchor's
  // frame (x points outward for this side), pole: elbow direction in the chest frame (x outward), h: hand Euler degrees}
  armLength() {
    if (this._La) return this._La;
    const B = (n) => new THREE.Vector3(...this.meta.bones.find(b => b.name === n).pos);
    return (this._La = B('upperarm.L').distanceTo(B('forearm.L')) + B('forearm.L').distanceTo(B('hand.L')));
  }
  ikTarget(spec, side) {
    const sx = side === 'L' ? 1 : -1, La = this.armLength();
    const p = spec.p || [0, 0, 0];
    if (spec.at === 'world') return new THREE.Vector3(...p);
    let bone, local;
    if (spec.at === 'chin' || spec.at === 'eyes') {
      bone = this.bones.head;
      const hy = this.meta.bones.find(b => b.name === 'head').pos[1];
      const front = (this.meta.headTop - this.meta.chin) * 0.42;
      local = spec.at === 'chin' ? new THREE.Vector3(0, this.meta.chin - hy, front * 0.85) : new THREE.Vector3(0, this.meta.eyeLine - hy, front * 1.15);
    } else {
      bone = this.bones[(spec.at || 'upperarm.%').replace('%', side)];
      local = new THREE.Vector3();
    }
    local.add(new THREE.Vector3(p[0] * sx * La, p[1] * La, p[2] * La));
    return bone.localToWorld(local);
  }
  solveArm(side, target, poleLocal, h) {
    const up = this.bones['upperarm.' + side], fo = this.bones['forearm.' + side], ha = this.bones['hand.' + side];
    const chest = up.parent;
    const S = up.getWorldPosition(new THREE.Vector3());
    const a = fo.position.length(), b = ha.position.length();
    const toT = target.clone().sub(S);
    let d = toT.length();
    const dir = d > 1e-6 ? toT.clone().divideScalar(d) : new THREE.Vector3(0, -1, 0);
    d = THREE.MathUtils.clamp(d, Math.abs(a - b) + 1e-3, (a + b) * 0.9995);
    const cq = chest.getWorldQuaternion(new THREE.Quaternion());
    const sx = side === 'L' ? 1 : -1;
    const pole = new THREE.Vector3(poleLocal[0] * sx, poleLocal[1], poleLocal[2]).normalize().applyQuaternion(cq);
    let n = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
    if (n.lengthSq() < 1e-6) n = new THREE.Vector3(0, 0, -1).applyQuaternion(cq).sub(dir.clone().multiplyScalar(dir.z)).normalize();
    n.normalize();
    const cosA = THREE.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
    const sinA = Math.sqrt(1 - cosA * cosA);
    const E = S.clone().add(dir.clone().multiplyScalar(a * cosA)).add(n.clone().multiplyScalar(a * sinA));
    const T = S.clone().add(dir.clone().multiplyScalar(d));
    const u = E.clone().sub(S).normalize(), f = T.clone().sub(E).normalize();
    // elbow hinge: local X in the rest frame; forearm X- bends forward
    let hinge = f.clone().cross(u);
    if (hinge.lengthSq() < 1e-8) hinge = u.clone().cross(n);
    hinge.normalize();
    const basis = (dirv, x) => {
      const xx = x.clone().sub(dirv.clone().multiplyScalar(x.dot(dirv))).normalize();
      const zz = dirv.clone().cross(xx);
      return new THREE.Matrix4().makeBasis(dirv, xx, zz);
    };
    const X = new THREE.Vector3(1, 0, 0);
    const c1 = fo.position.clone().normalize(), c2 = ha.position.clone().normalize();
    const Rw1 = new THREE.Quaternion().setFromRotationMatrix(basis(u, hinge).multiply(basis(c1, X).transpose()));
    up.quaternion.copy(cq.clone().invert().multiply(Rw1));
    const Rw2 = new THREE.Quaternion().setFromRotationMatrix(basis(f, hinge).multiply(basis(c2, X).transpose()));
    fo.quaternion.copy(Rw1.clone().invert().multiply(Rw2));
    ha.quaternion.setFromEuler(new THREE.Euler((h[0] || 0) * D2R, (h[1] || 0) * sx * D2R, (h[2] || 0) * sx * D2R, 'YXZ'));
    up.updateMatrixWorld(true);
  }

  applyFace() {
    if (!this.face) return;
    const f = this.state.face;
    const blink = THREE.MathUtils.clamp(f.blink, 0, 1);
    // F.lidScale (creatures): <1 keeps the upper lids lower in every expression (a villain's half-lidded scheming)
    const top = THREE.MathUtils.lerp(f.lidTop * (this.face.F.lidScale ?? 1), 0, blink);
    for (const e of this.face.eyes) {
      const yaw = THREE.MathUtils.clamp(f.gazeYaw, -35, 35) * D2R, pitch = THREE.MathUtils.clamp(f.gazePitch, -25, 25) * D2R;
      e.ball.rotation.set(-pitch, yaw, 0);
      // lids follow the gaze a little
      const upA = THREE.MathUtils.lerp(16, -64, top) - f.gazePitch * 0.35;
      e.upPivot.rotation.set(upA * D2R, 0, (e.side * f.browAngle * 8) * D2R);
      const loA = THREE.MathUtils.lerp(62, 12, THREE.MathUtils.clamp(f.lidBot + blink * 0.25, 0, 1)) - f.gazePitch * 0.2;
      e.loPivot.rotation.set(loA * D2R, 0, 0);
      e.glints.forEach(g => (g.visible = blink < 0.5));
    }
    // jaw lip sync (creatures with a `jaw` bone): rest x pose x open, so calling this twice in a frame is harmless.
    // meta.jawOpen = degrees at open 1 (X axis, positive opens downward).
    const jaw = this.bones.jaw;
    if (jaw && this.meta.jawOpen) {
      const r = this.state.pose.jaw || [0, 0, 0];
      jaw.quaternion.copy(jaw.userData.rest)
        .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * D2R, r[1] * D2R, r[2] * D2R, 'YXZ')))
        .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.max(0, f.open) * this.meta.jawOpen * D2R));
    }
    // sculpted brows (creatures with brow.L / brow.R bones): lift by browUp (+browL/R) * meta.browLift meters and
    // tilt by browAngle * meta.browTilt degrees (+ = worried, inner ends up). Set from rest each call, so idempotent.
    for (const [n, s] of [['brow.L', 1], ['brow.R', -1]]) {
      const b = this.bones[n];
      if (!b) continue;
      const rest = b.userData.restPos || (b.userData.restPos = b.position.clone());
      const up = (f.browUp + (s > 0 ? f.browL || 0 : f.browR || 0)) * (this.meta.browLift ?? 0.02);
      b.position.set(rest.x, rest.y + up, rest.z);
      b.quaternion.copy(b.userData.rest).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1),
        -s * f.browAngle * (this.meta.browTilt ?? 12) * D2R));
    }
    this.paintFace();
  }

  paintFace() {
    const f = this.state.face, F = this.face.F;
    const key = ['smile', 'open', 'round', 'wide', 'browUp', 'browAngle', 'browL', 'browR', 'blush', 'sideMouth']
      .map(k => (f[k] || 0).toFixed(2)).join(',');
    if (key === this._lastFace) return;
    this._lastFace = key;
    const [x0, y0, x1, y1] = F.rect;
    const S = 1024, g = this.faceCanvas.getContext('2d');
    const U = (x) => (x - x0) / (x1 - x0) * S, V = (y) => (1 - (y - y0) / (y1 - y0)) * S;
    const px = S / (x1 - x0); // pixels per meter
    g.clearRect(0, 0, S, S);
    // blush
    const bl = THREE.MathUtils.clamp(F.blush + f.blush, 0, 1);
    if (bl > 0.01) {
      for (const s of [-1, 1]) {
        const cx = U(s * F.eyes[0][0] * 1.15 * Math.sign(F.eyes[0][0])), cy = V(F.eyes[0][1] - F.eyeR * 1.55);
        const rad = F.eyeR * 1.15 * px;
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        gr.addColorStop(0, `rgba(230,90,90,${0.42 * bl})`);
        gr.addColorStop(1, 'rgba(230,90,90,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rad, rad * 0.75, 0, 0, 7); g.fill();
      }
    }
    // brows
    g.strokeStyle = F.browColor; g.lineCap = 'round';
    for (const e of (F.browColor ? F.eyes : [])) {
      const s = Math.sign(e[0]);
      const raise = (f.browUp + (s > 0 ? f.browL : f.browR)) * F.eyeR * 0.55;
      const cx = U(e[0]), cy = V(F.browY + raise);
      const w = F.browW * px, ang = f.browAngle * 0.35; // + = worried (inner ends up)
      const inner = [cx - s * w * 0.5, cy - Math.sin(ang) * w * 0.5 * 1.0];
      const outer = [cx + s * w * 0.5, cy + Math.sin(ang) * w * 0.5 * 0.6];
      g.lineWidth = F.eyeR * px * 0.32;
      g.beginPath();
      g.moveTo(inner[0], inner[1]);
      g.quadraticCurveTo(cx, cy - w * 0.16, outer[0], outer[1]);
      g.stroke();
    }
    // F.noMouth: creatures with a jaw bone or beak show the mouth in geometry, so nothing is painted
    if (F.noMouth) { this.faceTex.needsUpdate = true; return; }
    // mouth
    const mw = F.mouthW * px * (1 + 0.25 * f.wide - 0.4 * f.round);
    const cx = U(F.mouth[0]) + f.sideMouth * F.mouthW * px * 0.25, cy = V(F.mouth[1]);
    const smile = f.smile * mw * 0.22;
    const open = f.open * F.mouthW * px * 0.62;
    const L = [cx - mw / 2, cy - smile], R = [cx + mw / 2, cy - smile];
    const upperY = cy - smile * 0.15 - open * 0.15 - f.round * open * 0.2;
    const lowerY = cy + open + smile * 0.35;
    g.lineJoin = 'round';
    if (open < 1.5) {
      g.strokeStyle = '#4a1a14'; g.lineWidth = F.eyeR * px * 0.16;
      g.beginPath(); g.moveTo(...L); g.quadraticCurveTo(cx, cy + smile * 0.9, ...R); g.stroke();
      // tiny corner dimples for a smile
      if (f.smile > 0.3) {
        g.lineWidth = F.eyeR * px * 0.08;
        for (const [p, s] of [[L, -1], [R, 1]]) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + s * mw * 0.06, p[1] - mw * 0.05); g.stroke(); }
      }
    } else {
      // a frown (fear, anger, sadness) arches the upper lip and flattens the lower one, so an open mouth reads as
      // scared or upset instead of the laughing "D" a smile makes
      const frown = Math.max(0, -f.smile);
      const upC = upperY - frown * open * 0.95, loC = lowerY + open * 0.25 - frown * open * 0.55;
      const path = () => {
        g.beginPath();
        g.moveTo(...L);
        const ux = f.round * mw * 0.1;
        g.bezierCurveTo(L[0] + mw * 0.2 - ux, upC, R[0] - mw * 0.2 + ux, upC, ...R);
        g.bezierCurveTo(R[0] - mw * 0.05 + ux, loC, L[0] + mw * 0.05 - ux, loC, ...L);
        g.closePath();
      };
      path(); g.fillStyle = '#5c1d1d'; g.fill();
      g.save(); path(); g.clip();
      g.fillStyle = '#f2f0ea'; g.fillRect(cx - mw, upperY - mw, mw * 2, mw + open * 0.22 + 2);  // upper teeth
      g.fillStyle = '#d9667a'; g.beginPath(); g.ellipse(cx, lowerY + open * 0.18, mw * 0.32, open * 0.4, 0, 0, 7); g.fill(); // tongue
      g.restore();
      g.strokeStyle = '#4a1a14'; g.lineWidth = F.eyeR * px * 0.1; path(); g.stroke();
    }
    this.faceTex.needsUpdate = true;
  }

  update() {
    this.applyPose();
    this.applyFace();
  }

  // Secondary motion for creatures (only when meta.sway is set, so the family, Truth and Selah are unchanged):
  // tail1..3 and trunk1..3 sway gently on top of the pose. A pure function of t; perform() calls it after the pose.
  secondary(t) {
    if (this.bones['pig.L']) this.pigtails(t);
    const amp = this.meta.sway;
    if (!amp) return;
    const s = this.name.length * 1.37;
    const add = (n, x, y) => {
      const b = this.bones[n];
      if (b) b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x * D2R, y * D2R, 0, 'YXZ')));
    };
    for (let i = 1; i <= 3; i++) {
      add('tail' + i, amp * 1.5 * Math.sin(t * 0.9 - i * 0.6 + s), amp * 4.5 * Math.sin(t * 1.25 - i * 0.7 + s));
      add('trunk' + i, amp * 3.5 * Math.sin(t * 0.8 - i * 0.55 + s), amp * 3 * Math.sin(t * 0.6 - i * 0.8 + s));
    }
  }

  // Grace's pigtails: they keep hanging when she tilts her head (half the head's tilt is taken back out),
  // and bounce a little with her breathing and her head's nods. A pure function of t and the current pose.
  pigtails(t) {
    this.root.updateMatrixWorld(true);
    const head = this.bones.head, qh = new THREE.Quaternion(), qr = new THREE.Quaternion();
    head.getWorldQuaternion(qh); this.root.getWorldQuaternion(qr);
    const e = new THREE.Euler().setFromQuaternion(qr.clone().invert().multiply(qh), 'YXZ');
    for (const [n, s] of [['pig.L', 1], ['pig.R', -1]]) {
      const b = this.bones[n];
      const keep = new THREE.Euler(-e.x * 0.5, 0, -e.z * 0.55, 'YXZ');       // undo half the nod and tilt
      const sway = new THREE.Euler((2.2 * Math.sin(t * 2.1 + s) + 6 * e.x) * D2R, 0,
                                   s * (2.6 * Math.sin(t * 1.7 + 0.8 * s) + 4 * Math.sin(e.y * 2)) * D2R, 'YXZ');
      b.quaternion.multiply(new THREE.Quaternion().setFromEuler(keep)).multiply(new THREE.Quaternion().setFromEuler(sway));
    }
  }

  // Kami (materials with `shift`): color change as light in the skin. amount 0..1 sweeps it from head to tail.
  shiftMats() {
    return Object.values(this.meshes).map(m => m.material).filter(m => m.userData.shift);
  }
  // from: the colour already showing (null = his own skin), so green -> gold sweeps gold over green, not over turquoise.
  setTint(color, amount = 1, from = null) {
    for (const m of this.shiftMats()) {
      const U = m.userData.shift;
      U.tint.value.set(color); U.amt.value = amount;
      U.fromOn.value = from ? 1 : 0; if (from) U.from.value.set(from);
      if (this.meta.shiftZ) U.zr.value.set(...this.meta.shiftZ);
    }
  }
  setPlaid(amount = 1) {
    for (const m of this.shiftMats()) {
      m.userData.shift.plaid.value = amount;
      if (this.meta.shiftZ) m.userData.shift.zr.value.set(...this.meta.shiftZ);
    }
  }

  worldOf(bone, offset = [0, 0, 0]) {
    this.root.updateMatrixWorld(true);
    return this.bones[bone].localToWorld(new THREE.Vector3(...offset));
  }

  headPoint() {
    const hp = this.meta.bones.find(b => b.name === 'head').pos;
    return this.worldOf('head', [0, this.meta.eyeLine - hp[1], 0.05]);
  }
}
