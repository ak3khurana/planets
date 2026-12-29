// Thumbnails by the bible's grammar (section 8): one hero face with a big emotion, scale contrast,
// at most three Hindi words in heavy outlined Baloo, warm/cool contrast, the sun-sprout mark bottom-left.
// node thumb.js spec.json   (spec: a list of thumbnails; see pilot/thumbs.json)
const fs = require('fs');
const path = require('path');
const C = require('./lib/core');
const S = require('./lib/scene');
const A = require('./lib/assets');
const { load, renderShot, indexBy } = require('./render');

const { W, H } = C;

function fakePerf(id, open = 0.85, round = 0.2) {
  return { actor: id, t0: 0, t1: 10, kind: 'talk', v: Array.from({ length: 240 }, () => [open, round]) };
}

async function one(spec, outDir) {
  const actors = spec.actors.map((a) => ({ keys: {}, view: 'f', scale: 1, look: 'cam', emotion: 'neutral', ...a, sprite: a.sprite || a.id.replace(/\d+$/, '') }));
  const shot = { t0: 0, t1: 10, set: spec.set, sky: spec.sky || 'day', preset: spec.preset || 'day', actors, cam: [{ t: 0, ...spec.cam }],
    props: spec.props || [], free: [], particles: spec.particles || null, vignette: spec.vignette ?? 0.35, dof: spec.dof ?? false };
  const TL = { duration: 10, fps: 24, shots: [shot], fx: spec.glory ? [{ kind: 'glory', t0: 0, t1: 10, k: spec.glory, fade: 0.01 }] : [],
    perfs: actors.filter((a) => a.open != null).map((a) => fakePerf(a.id, a.open, a.round || 0.2)),
    emotions: actors.map((a) => ({ actor: a.id, t: 0, e: a.emotion })), looks: actors.filter((a) => a.lookAt).map((a) => ({ actor: a.id, t: 0, target: a.lookAt })),
    actions: (spec.actions || []), captions: [], noWatermark: true };
  const R = await load(TL);
  const G = { perfByActor: indexBy(TL.perfs), emoByActor: indexBy(TL.emotions), actByActor: indexBy(TL.actions), lookByActor: indexBy(TL.looks), screenPos: {} };
  const cv = C.createCanvas(W, H), ctx = cv.getContext('2d');
  const draw = () => { G.screenPos = {}; renderShot(ctx, R, TL, G, shot, spec.t ?? 1.3); };
  draw();
  while (await A.settle()) draw();
  // punch: saturation and a little contrast, like a poster
  const cv2 = C.createCanvas(W, H), c2 = cv2.getContext('2d');
  c2.filter = 'saturate(1.18) contrast(1.06)'; c2.drawImage(cv, 0, 0); c2.filter = 'none';
  // words: up to three, stacked, heavy outline; colours from the spec (warm text on cool sky or the reverse)
  const lines = spec.words || [];
  let y = spec.wordsY ?? H * 0.2;
  c2.textAlign = spec.wordsAlign || 'center'; c2.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    const size = (spec.wordsSize || 210) * (ln.scale || 1);
    c2.save(); c2.translate(spec.wordsX ?? W * 0.72, y); c2.rotate(ln.rot ?? (i % 2 ? 0.03 : -0.04));
    c2.shadowColor = 'rgba(0,0,0,0.45)'; c2.shadowBlur = 30; c2.shadowOffsetY = 12;
    S.outlinedText(c2, ln.text, 0, 0, size, ln.fill || '#FFD23F', ln.stroke || '#3a1405', 'Baloo', '800', 0.2);
    c2.restore();
    y += size * 1.02;
  });
  S.drawLogoMark(c2, W * 0.065, H * 0.88, 70, 1);
  const out = path.join(outDir, spec.out);
  fs.writeFileSync(out, cv2.toBuffer('image/png'));
  // phone-size check image alongside (168x94 → upscaled ×2 for viewing)
  const sm = C.createCanvas(336, 188); sm.getContext('2d').drawImage(cv2, 0, 0, 336, 188);
  fs.writeFileSync(out.replace(/\.png$/, '_phone.png'), sm.toBuffer('image/png'));
  console.log('thumb', out);
}

(async () => {
  const specPath = process.argv[2];
  const outDir = process.argv[3] || path.dirname(specPath);
  fs.mkdirSync(outDir, { recursive: true });
  for (const s of JSON.parse(fs.readFileSync(specPath, 'utf8'))) await one(s, outDir);
})().catch((e) => { console.error(e); process.exit(1); });
