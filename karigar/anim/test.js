const ctx = document.getElementById('c').getContext('2d');
window.ready = (async () => {
  await loadAll(['bench_night_lamp_close', 'mela_day_close'], ['chandu', 'golu', 'mitthu', 'munni', 'dada', 'kid0']);
})();
window.renderFrame = (t) => {
  const which = Math.floor(t);
  const ch = new Toy('chandu'), go = new Toy('golu'), mi = new Toy('mitthu'), mu = new Toy('munni'), da = new Toy('dada'), k0 = new Toy('kid0');
  if (which === 0) {
    ch.X = 0.5; ch.mouth = 0.7; ch.look = [0.6, 0.2]; ch.wheel = 0.4;
    go.X = -3.6; go.Y = 0.5; go.mouth = 0; go.smile = 1; go.rot.trunk = -0.4;
    mi.X = 3.6; mi.Y = 0.8; mi.mouth = 0.8; mi.rot.nearwing = -0.6; mi.dir = -1;
    renderScene(ctx, { cam: { plate: 'bench_night_lamp_close', X: 0, Z: 1.2, zoom: 1.0 }, grade: { tint: 'rgba(255,150,60,0.10)' }, chars: [ch, go, mi] });
  } else {
    mu.X = -1.5; mu.mouth = 0.6; mu.rot.arm = -2.4; mu.yaw = 0.2;
    k0.X = 1.8; k0.Y = 1; k0.dir = -1; k0.happyEyes = 1; k0.mouth = 0.9;
    da.X = 4.8; da.Y = 3; da.scale = 1.0; da.mouth = 0.3; da.yaw = -0.5; da.rot.arm = -0.8;
    ch.X = -4.2; ch.Y = -0.5; ch.mouth = 0.2; ch.happyEyes = 1;
    renderScene(ctx, { cam: { plate: 'mela_day_close', X: 0, Z: 2, zoom: 1.0 }, chars: [mu, k0, da, ch] });
  }
};
