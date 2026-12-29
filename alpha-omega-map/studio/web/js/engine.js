// The stage: renderer, camera, lights and the finishing passes (bloom, grade, vignette, grain).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ENV } from './character.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, vignette: { value: 0.32 }, grain: { value: 0.035 }, seed: { value: 0 },
    lift: { value: new THREE.Vector3(0, 0, 0) }, gain: { value: new THREE.Vector3(1, 1, 1) },
    saturation: { value: 1.08 }, contrast: { value: 1.04 }, fade: { value: 0 }, fadeColor: { value: new THREE.Color(0, 0, 0) },
    flash: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float vignette, grain, seed, saturation, contrast, fade, flash;
    uniform vec3 lift, gain, fadeColor; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = c * gain + lift * (1.0 - c);
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(vec3(l), c, saturation);
      c = (c - 0.5) * contrast + 0.5;
      vec2 d = vUv - 0.5; d.x *= 1.25;
      c *= 1.0 - vignette * smoothstep(0.25, 0.85, length(d));
      c += (h(vUv * 1000.0) - 0.5) * grain;
      c = mix(c, vec3(1.0), flash);
      c = mix(c, fadeColor, fade);
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};

export class Stage {
  constructor(W = 1920, H = 1080, samples = 4) {
    this.W = W; this.H = H;
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }));
    r.setPixelRatio(1);
    r.setSize(W, H);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.95;
    document.body.appendChild(r.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, W / H, 0.05, 400);
    const pm = new THREE.PMREMGenerator(r);
    this.envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    // reflections only on characters (set through character.js ENV): lighting every wall with them is too slow
    ENV.map = this.envTex;
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples });
    this.composer = new EffectComposer(r, rt);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.55, 0.9);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);
    this.frame = 0;
  }

  // depth of field: the subject at `focus` metres stays sharp and the world behind it goes soft (added on first use)
  dof(focus = 3, aperture = 0.002, maxblur = 0.01) {
    if (!this.bokeh) { this.bokeh = new BokehPass(this.scene, this.camera, { focus, aperture, maxblur }); this.composer.insertPass(this.bokeh, 1); }
    const u = this.bokeh.uniforms; u.focus.value = focus; u.aperture.value = aperture; u.maxblur.value = maxblur;
    return this.bokeh;
  }

  render() {
    this.grade.uniforms.seed.value = (this.frame++ % 97) * 1.37;
    this.composer.render();
  }

  capture(q = 0.93) {
    return this.renderer.domElement.toDataURL('image/jpeg', q);
  }
}

// A soft three-point rig: key with soft shadows, cool fill from the sky, warm bounce, rim.
export function lightRig(scene, o = {}) {
  const g = new THREE.Group();
  const hemi = new THREE.HemisphereLight(o.sky || '#cfe0ff', o.ground || '#8a6a50', o.hemi ?? 0.9);
  g.add(hemi);
  const key = new THREE.DirectionalLight(o.keyColor || '#fff1dc', o.key ?? 2.6);
  key.position.set(...(o.keyPos || [2.5, 4.5, 3.5]));
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const s = o.shadowSize || 4;
  Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.1, far: 30 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  g.add(key, key.target);
  const rim = new THREE.DirectionalLight(o.rimColor || '#bcd4ff', o.rim ?? 1.6);
  rim.position.set(...(o.rimPos || [-3, 3.5, -4]));
  g.add(rim);
  const fill = new THREE.DirectionalLight(o.fillColor || '#ffd9b8', o.fill ?? 0.5);
  fill.position.set(...(o.fillPos || [-3, 1.5, 3]));
  g.add(fill);
  scene.add(g);
  return { group: g, hemi, key, rim, fill };
}
