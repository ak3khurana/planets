const cv = document.getElementById('c'), ctx = cv.getContext('2d');
async function init() {
  buildTextures(); buildTiles(); prepSpeech();
  const fams = ['800 40px Nunito', '900 40px "Cinzel Decorative"', '700 40px "Cinzel Decorative"', '700 40px Cinzel', '500 40px Garamond', 'italic 500 40px Garamond', '700 40px Fraunces'];
  await Promise.all(fams.map(f => document.fonts.load(f)));
  if (typeof buildScenes === 'function') buildScenes();
  window.READY = true;
}
window.renderFrame = (f) => { const t = f / FPS; director(ctx, t); };
window.renderTest = (name, t) => { TESTS[name](ctx, t); };
init();
