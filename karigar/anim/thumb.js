// Thumbnail + watermark generator (same engine, same characters)
const ctx = document.getElementById('c').getContext('2d');
window.ready = loadAll(['mela_day_close'], ['chandu', 'golu', 'mitthu', 'munni']);
function outlined(ctx, txt, x, y, size, fill, stroke, lw, font = '800', fam = '"Baloo 2"') {
  ctx.font = `${font} ${size}px ${fam}`; ctx.lineJoin = 'round'; ctx.textAlign = 'center';
  ctx.lineWidth = size * lw; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}
function badge(ctx, x, y, r) {
  ctx.save(); ctx.translate(x, y);
  const rings = ['#c8341f', '#f2b705', '#1f8a4c', '#2d64c8', '#c8341f', '#f2b705'];
  ctx.fillStyle = '#6b3a1c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  for (let i = 0; i < rings.length; i++) { ctx.fillStyle = rings[i]; ctx.beginPath(); ctx.arc(0, 0, r * (0.94 - i * 0.075), 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, TAU); ctx.fill();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,0.45)'); g.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  outlined(ctx, 'का', 0, r * 0.2, r * 0.62, '#c8341f', '#fff4dc', 0, '400', '"Yatra One"');
  ctx.restore();
}
window.renderFrame = (which) => {
  if (which === 1) {          // 150x150 watermark on transparent
    ctx.clearRect(0, 0, W, H); badge(ctx, 75, 75, 72); return;
  }
  const C = { chandu: new Toy('chandu'), golu: new Toy('golu'), mitthu: new Toy('mitthu'), munni: new Toy('munni') };
  const { chandu: ch, golu: go, mitthu: mi, munni: mu } = C;
  ch.X = 1.3; ch.Y = -1.2; ch.Z = 0.7; ch.rock = -0.22; ch.rockAt = 'wheel3'; ch.happyEyes = 0; ch.mouth = 0.85; ch.look = [0.2, 0.2]; ch.brow = 0.5; ch.scale = 1.12; ch.blush = 0.6;
  ch.dir = -1;
  go.X = -3.6; go.Y = 0.6; go.rot.trunk = -1.1; go.happyEyes = 1; go.mouth = 0.7; go.blush = 0.6;
  mi.X = 4.6; mi.Y = 1.4; mi.Z = 2.4; mi.hide = ['stand']; mi.rot.nearwing = -1.5; mi.rot.farwing = 1.0; mi.mouth = 0.9; mi.dir = -1;
  mu.X = -0.6; mu.Y = 4.2; mu.scale = 0.8; mu.rot.arm = -2.4; mu.happyEyes = 1; mu.mouth = 0.8; mu.yaw = 0.2;
  renderScene(ctx, {
    cam: { plate: 'mela_day_close', X: 0.6, Z: 2.2, zoom: 1.08 }, chars: [ch, go, mi, mu],
    over: (x, Cx) => { const [px, py] = Cx.P.proj(ch.X, ch.Y, 2); sparkleBurst(x, 5, px, py, 0.55, 0, 40, 520); },
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // punchy colour + vignette
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,190,80,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  const g = ctx.createRadialGradient(W * 0.55, H * 0.6, H * 0.3, W / 2, H / 2, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,10,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // title
  ctx.save(); ctx.translate(540, 215); ctx.rotate(-0.06);
  const tg = ctx.createLinearGradient(0, -160, 0, 30); tg.addColorStop(0, '#fff27a'); tg.addColorStop(0.5, '#ffb703'); tg.addColorStop(1, '#fb5607');
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  outlined(ctx, 'टगडम-टगडम!', 0, 0, 196, tg, '#4a1503', 0.15);
  ctx.restore();
  ctx.save(); ctx.translate(470, 345); ctx.rotate(-0.06);
  ctx.fillStyle = '#c8341f'; ctx.beginPath(); ctx.roundRect(-330, -70, 660, 96, 48); ctx.fill();
  outlined(ctx, 'लकड़ी का घोड़ा', 0, 0, 78, '#ffffff', '#4a1503', 0.0, '800');
  ctx.restore();
  badge(ctx, W - 120, H - 120, 80);
};
