// 2D props (staff, harp, sling, stones, spear, horn, storybook...), full-screen cards and transitions.
const { W, H, createCanvas, clamp, lerp, smooth, easeOut, easeInOut, easeBack, hash, track, rgba, roundRect } = require('./core');
const S = require('./scene');
const A = require('./assets');
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- prop painters (size s = reference px)
function wood(ctx, x0, y0, x1, y1) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#a87442'); g.addColorStop(0.5, '#7a4e26'); g.addColorStop(1, '#5a3618'); return g; }

const PAINT = {
  staff(ctx, s) {
    ctx.lineCap = 'round'; ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = s * 0.06;
    const path = () => { ctx.beginPath(); ctx.moveTo(0, s * 0.55); ctx.lineTo(0, -s * 0.55); ctx.arc(-s * 0.13, -s * 0.55, s * 0.13, 0, Math.PI, true); ctx.lineTo(-s * 0.26, -s * 0.47); };
    path(); ctx.stroke();
    ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = s * 0.04; path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,170,0.5)'; ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(-s * 0.01, s * 0.5); ctx.lineTo(-s * 0.01, -s * 0.5); ctx.stroke();
  },
  harp(ctx, s) { // kinnor / lyre
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#5a3412'; ctx.lineWidth = s * 0.075;
    const frame = () => { ctx.beginPath(); ctx.moveTo(-s * 0.22, -s * 0.38); ctx.bezierCurveTo(-s * 0.32, -s * 0.05, -s * 0.22, s * 0.3, 0, s * 0.32); ctx.bezierCurveTo(s * 0.22, s * 0.3, s * 0.32, -s * 0.05, s * 0.22, -s * 0.38); };
    frame(); ctx.stroke();
    ctx.strokeStyle = '#c8902f'; ctx.lineWidth = s * 0.05; frame(); ctx.stroke();
    ctx.strokeStyle = '#7a4a1a'; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(-s * 0.27, -s * 0.36); ctx.lineTo(s * 0.27, -s * 0.36); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,245,220,0.9)'; ctx.lineWidth = s * 0.008;
    for (let i = 0; i < 6; i++) { const x = lerp(-s * 0.15, s * 0.15, i / 5); ctx.beginPath(); ctx.moveTo(x, -s * 0.36); ctx.lineTo(x * 0.5, s * 0.22); ctx.stroke(); }
    ctx.fillStyle = '#ffd166'; for (const x of [-0.27, 0.27]) { ctx.beginPath(); ctx.arc(x * s, -s * 0.36, s * 0.04, 0, TAU); ctx.fill(); }
  },
  stone(ctx, s) {
    const g = ctx.createRadialGradient(-s * 0.03, -s * 0.03, s * 0.01, 0, 0, s * 0.1);
    g.addColorStop(0, '#e6e2da'); g.addColorStop(1, '#7d776e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.09, s * 0.07, 0.3, 0, TAU); ctx.fill();
  },
  pouch(ctx, s) {
    ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.11, s * 0.13, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = s * 0.02; ctx.beginPath(); ctx.moveTo(-s * 0.06, -s * 0.1); ctx.quadraticCurveTo(0, -s * 0.05, s * 0.06, -s * 0.1); ctx.stroke();
  },
  sling(ctx, s, t, p) { // spinning sling: a whirl of rope with the pouch
    const spin = p.spinning ? t * 14 : 0;
    ctx.strokeStyle = '#6b4320'; ctx.lineWidth = s * 0.018; ctx.lineCap = 'round';
    if (p.spinning) {
      ctx.strokeStyle = 'rgba(120,80,40,0.35)'; ctx.lineWidth = s * 0.03;
      ctx.beginPath(); ctx.ellipse(0, -s * 0.05, s * 0.42, s * 0.14, 0, 0, TAU); ctx.stroke();
      const px = Math.cos(spin) * s * 0.42, py = -s * 0.05 + Math.sin(spin) * s * 0.14;
      ctx.strokeStyle = '#6b4320'; ctx.lineWidth = s * 0.018; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(px, py); ctx.stroke();
      ctx.save(); ctx.translate(px, py); PAINT.pouch(ctx, s * 0.6); ctx.restore();
    } else {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.05, s * 0.25, 0, s * 0.42); ctx.stroke();
      ctx.save(); ctx.translate(0, s * 0.45); PAINT.pouch(ctx, s * 0.6); ctx.restore();
    }
  },
  spear(ctx, s) {
    ctx.lineCap = 'round'; ctx.strokeStyle = '#3e2410'; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(0, s * 0.9); ctx.lineTo(0, -s * 0.8); ctx.stroke();
    ctx.strokeStyle = '#7a4e26'; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(0, s * 0.9); ctx.lineTo(0, -s * 0.8); ctx.stroke();
    const g = ctx.createLinearGradient(-s * 0.08, 0, s * 0.08, 0); g.addColorStop(0, '#6e4416'); g.addColorStop(0.5, '#e0a95a'); g.addColorStop(1, '#6e4416');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -s * 1.12); ctx.quadraticCurveTo(s * 0.12, -s * 0.9, s * 0.05, -s * 0.78); ctx.lineTo(-s * 0.05, -s * 0.78); ctx.quadraticCurveTo(-s * 0.12, -s * 0.9, 0, -s * 1.12); ctx.fill();
  },
  horn(ctx, s) { // horn of oil
    const g = ctx.createLinearGradient(-s * 0.2, 0, s * 0.2, 0); g.addColorStop(0, '#f5e6c4'); g.addColorStop(1, '#b89a62');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-s * 0.06, -s * 0.2); ctx.quadraticCurveTo(-s * 0.3, s * 0.05, s * 0.18, s * 0.2); ctx.quadraticCurveTo(-s * 0.18, -s * 0.0, s * 0.06, -s * 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffc94a'; ctx.fillRect(-s * 0.07, -s * 0.24, s * 0.14, s * 0.05);
  },
  oil(ctx, s, t) { // golden drops / glow pouring
    for (let i = 0; i < 5; i++) { const y = ((t * 2 + i / 5) % 1) * s * 0.4; ctx.fillStyle = `rgba(255,205,80,${0.9 - y / (s * 0.5)})`; ctx.beginPath(); ctx.ellipse(0, y, s * 0.02, s * 0.03, 0, 0, TAU); ctx.fill(); }
  },
  book(ctx, s, t, p) { // Nani's glowing storybook
    const open = p.open == null ? 1 : p.open;
    const g = ctx.createRadialGradient(0, -s * 0.1, 0, 0, -s * 0.1, s * 0.8);
    g.addColorStop(0, `rgba(255,236,160,${0.6 * open})`); g.addColorStop(1, 'rgba(255,236,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -s * 0.1, s * 0.8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8b1e1e'; roundRect(ctx, -s * 0.48 * open - s * 0.04, -s * 0.2, s * 0.96 * open + s * 0.08, s * 0.42, s * 0.03); ctx.fill();
    for (const sd of [-1, 1]) {
      ctx.fillStyle = '#fff6dc';
      ctx.beginPath(); ctx.moveTo(0, -s * 0.16); ctx.quadraticCurveTo(sd * s * 0.25 * open, -s * 0.22, sd * s * 0.46 * open, -s * 0.17);
      ctx.lineTo(sd * s * 0.46 * open, s * 0.17); ctx.quadraticCurveTo(sd * s * 0.25 * open, s * 0.12, 0, s * 0.18); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(140,100,60,0.4)'; ctx.lineWidth = s * 0.006;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sd * s * 0.08 * open, -s * 0.08 + i * s * 0.06); ctx.lineTo(sd * s * 0.38 * open, -s * 0.09 + i * s * 0.06); ctx.stroke(); }
    }
  },
  basket(ctx, s) { // woven basket of bread and roasted grain
    ctx.fillStyle = '#f2c46b'; for (const [x, y, r] of [[-0.09, -0.1, 0.07], [0.0, -0.13, 0.08], [0.09, -0.1, 0.07]]) { ctx.beginPath(); ctx.ellipse(x * s, y * s, r * s, r * s * 0.7, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#b87a2e'; ctx.beginPath(); ctx.moveTo(-s * 0.17, -s * 0.08); ctx.lineTo(s * 0.17, -s * 0.08); ctx.lineTo(s * 0.13, s * 0.07); ctx.lineTo(-s * 0.13, s * 0.07); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a4a16'; ctx.lineWidth = s * 0.012;
    for (let i = 0; i < 3; i++) { const y = -s * 0.04 + i * s * 0.04; ctx.beginPath(); ctx.moveTo(-s * (0.16 - i * 0.013), y); ctx.lineTo(s * (0.16 - i * 0.013), y); ctx.stroke(); }
    ctx.lineWidth = s * 0.018; ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.15, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  },
  cup(ctx, s) { // kulhad
    const g = ctx.createLinearGradient(-s * 0.08, 0, s * 0.08, 0); g.addColorStop(0, '#9c4a22'); g.addColorStop(0.5, '#d07a44'); g.addColorStop(1, '#8a3f1c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-s * 0.08, -s * 0.08); ctx.lineTo(s * 0.08, -s * 0.08); ctx.lineTo(s * 0.06, s * 0.08); ctx.lineTo(-s * 0.06, s * 0.08); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b3a1e'; ctx.beginPath(); ctx.ellipse(0, -s * 0.08, s * 0.08, s * 0.025, 0, 0, TAU); ctx.fill();
  },
  bell(ctx, s, t) {
    ctx.save(); ctx.rotate(Math.sin(t * 14) * 0.3);
    const g = ctx.createLinearGradient(-s * 0.1, 0, s * 0.1, 0); g.addColorStop(0, '#8a6516'); g.addColorStop(0.5, '#ffd86b'); g.addColorStop(1, '#8a6516');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-s * 0.03, -s * 0.12); ctx.quadraticCurveTo(-s * 0.1, -s * 0.05, -s * 0.11, s * 0.08); ctx.lineTo(s * 0.11, s * 0.08); ctx.quadraticCurveTo(s * 0.1, -s * 0.05, s * 0.03, -s * 0.12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3c0a'; ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.025, 0, TAU); ctx.fill(); ctx.restore();
  },
  helmet_big(ctx, s) { // Saul's armour helmet, comically big on the pea
    const g = ctx.createLinearGradient(-s * 0.6, 0, s * 0.6, 0); g.addColorStop(0, '#5e3b14'); g.addColorStop(0.45, '#c08a3e'); g.addColorStop(1, '#4e300e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.62, s * 0.5, 0, Math.PI, 0); ctx.lineTo(s * 0.66, s * 0.08); ctx.lineTo(-s * 0.66, s * 0.08); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d33'; ctx.beginPath(); ctx.ellipse(0, -s * 0.55, s * 0.08, s * 0.16, 0, 0, TAU); ctx.fill();
  },
  zzz(ctx, s, t) { ctx.fillStyle = '#fff'; ctx.font = `800 ${s * 0.2}px Baloo`; for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = 1 - u; ctx.fillText('z', u * s * 0.2, -u * s * 0.5); } ctx.globalAlpha = 1; },
  stars(ctx, s, t) { // dizzy stars circling
    for (let i = 0; i < 4; i++) { const a = t * 4 + i * TAU / 4; ctx.save(); ctx.translate(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.08); ctx.fillStyle = '#ffd54f'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? s * 0.025 : s * 0.06; ctx.lineTo(Math.cos(k * Math.PI / 5 - Math.PI / 2) * r, Math.sin(k * Math.PI / 5 - Math.PI / 2) * r); } ctx.fill(); ctx.restore(); }
  },
  heart(ctx, s, t) { const k = 1 + 0.1 * Math.sin(t * 8); ctx.scale(k, k); ctx.fillStyle = '#ff4f6d'; ctx.beginPath(); ctx.moveTo(0, s * 0.06); ctx.bezierCurveTo(-s * 0.12, -s * 0.03, -s * 0.06, -s * 0.12, 0, -s * 0.05); ctx.bezierCurveTo(s * 0.06, -s * 0.12, s * 0.12, -s * 0.03, 0, s * 0.06); ctx.fill(); },
  sweat(ctx, s) { ctx.fillStyle = 'rgba(160,210,255,0.9)'; ctx.beginPath(); ctx.moveTo(0, -s * 0.06); ctx.quadraticCurveTo(s * 0.05, s * 0.02, 0, s * 0.04); ctx.quadraticCurveTo(-s * 0.05, s * 0.02, 0, -s * 0.06); ctx.fill(); },
  exclaim(ctx, s) { S.outlinedText(ctx, '!', -s * 0.05, 0, s * 0.35, '#ffd54f', '#5a3c0a'); },
  question(ctx, s) { S.outlinedText(ctx, '?', -s * 0.07, 0, s * 0.35, '#ffffff', '#1b3a6b'); },
};

// props attached to an actor: {kind, on, off:[x,y] in sprite heights from the ground point, rot, scale, layer, t0, t1, keys}
function drawProps(ctx, shot, it, ev, t, layer) {
  for (const p of shot.props || []) {
    if (p.on !== it.a.id || (p.layer || 'front') !== layer) continue;
    if (p.t0 != null && (t < p.t0 || t > p.t1)) continue;
    const hpx = it.b.v.h * it.k;
    const off = track((p.keys || {}).off, t, p.off || [0.5, -0.5]);
    const rot = track((p.keys || {}).rot, t, p.rot || 0);
    const sc = track((p.keys || {}).scale, t, p.scale || 1);
    const flip = p.flip ? -1 : 1;
    ctx.save();
    ctx.translate(it.gx + ev.st.dx * it.k + off[0] * hpx * flip, it.gy + ev.st.dy * it.k + off[1] * hpx);
    ctx.rotate(rot + (p.bob ? Math.sin(t * 2.2) * 0.06 : 0) + ev.st.rot * 0.5);
    ctx.scale(flip, 1);
    PAINT[p.kind] && PAINT[p.kind](ctx, hpx * sc, t, p);
    ctx.restore();
  }
}

// free props flying in world space: {kind, path:[[t,x,d,z]], spin, scale(world units)}
function drawFree(ctx, shot, t, project) {
  for (const p of shot.free || []) {
    if (t < p.path[0][0] || t > p.path[p.path.length - 1][0]) continue;
    const pos = track(p.path.map(([tt, x, d, z]) => [tt, [x, d, z], p.ease || 'linear']), t, p.path[0].slice(1));
    const [x, y, sc] = project(pos[0], pos[1], pos[2]);
    const s = sc * (p.scale || 1);
    if (p.trail) { // motion streak
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
      const pp = track(p.path.map(([tt, a, b, c]) => [tt, [a, b, c], p.ease || 'linear']), t - 0.06, p.path[0].slice(1));
      const [x2, y2] = project(pp[0], pp[1], pp[2]);
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x, y); ctx.stroke();
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate((p.spin || 0) * t);
    PAINT[p.kind] && PAINT[p.kind](ctx, s, t, p);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- cards
const _off = {};
function offscreen(k) { if (!_off[k]) _off[k] = createCanvas(W, H); return _off[k]; }

function drawCard(ctx, R, TL, G, shot, t, renderSet) {
  const c = shot.card, u = t - shot.t0, d = shot.t1 - shot.t0;
  if (c.type === 'black') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  if (c.type === 'image') {
    // a finished picture (the episode's thumbnail) shown full frame with a slow push-in, a sparkle sweep
    // and an optional label band at the bottom (series and episode number)
    const im = R.images[c.image];
    const z = 1 + (c.zoom || 0.06) * easeInOut(clamp(u / Math.max(0.1, d)));
    if (im) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.drawImage(im, -W / 2, -H / 2, W, H); ctx.restore(); }
    const sw = clamp((u - 0.25) / 1.1);
    if (sw > 0 && sw < 1) {
      const x = lerp(-W * 0.3, W * 1.3, sw), g = ctx.createLinearGradient(x - 160, 0, x + 160, H * 0.2);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,250,220,0.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (c.label) {
      const a = clamp((u - 0.6) / 0.5) * clamp((d - u) / 0.4);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(20,40,20,0.55)'; roundRect(ctx, W / 2 - 470, H * 0.885, 940, 84, 42); ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      S.outlinedText(ctx, c.label, W / 2, H * 0.885 + 44, 48, '#fff8e7', '#1b3a1b', 'Baloo', '700', 0.14);
      ctx.globalAlpha = 1;
    }
    return;
  }
  if (c.type === 'title' || c.type === 'end' || c.type === 'verse') {
    if (c.plate && R.plates[c.plate]) { // blurred living background
      const inner = { ...shot, card: null, set: c.plate, sky: c.sky || 'gold', preset: c.preset || 'day', actors: c.actors || [], cam: c.cam, dof: true, particles: c.particles || 'sparkle', props: [], free: [] };
      renderSet(ctx, R, TL, G, inner, t);
      ctx.fillStyle = c.type === 'verse' ? 'rgba(20,12,40,0.38)' : 'rgba(255,240,200,0.18)'; ctx.fillRect(0, 0, W, H);
    } else {
      S.drawSky(ctx, c.sky || 'gold', t, 0);
      S.particles(ctx, 'sparkle', t);
    }
  }
  if (c.type === 'title') {
    const k = easeBack(clamp(u / 0.9));
    S.drawLogoMark(ctx, W / 2, H * 0.3, 120 * k, clamp(u / 0.4));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const a2 = clamp((u - 0.7) / 0.5);
    ctx.globalAlpha = a2;
    S.outlinedText(ctx, c.channel || 'आनंद बगिया', W / 2, H * 0.5, 64, S.BRAND.leaf, '#fff8e7', 'Baloo', '800', 0.2);
    ctx.globalAlpha = clamp((u - 1.3) / 0.5);
    ctx.save(); ctx.translate(W / 2, H * 0.66); const s3 = 1 + 0.08 * Math.max(0, 1 - (u - 1.3) / 0.4); ctx.scale(s3, s3);
    S.outlinedText(ctx, c.title, 0, 0, 118, '#ffffff', '#7a3a08', 'Baloo', '800', 0.18); ctx.restore();
    ctx.globalAlpha = clamp((u - 2.0) / 0.5);
    S.outlinedText(ctx, c.subtitle || '', W / 2, H * 0.8, 46, '#fff3c4', '#5a3a08', 'Baloo', '700', 0.18);
    ctx.globalAlpha = clamp((d - u) / 0.5);
    ctx.globalAlpha = 1;
  } else if (c.type === 'verse') {
    // memory verse: words light up as they are read (c.words: [[t, word], ...]), reference beneath
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    S.outlinedText(ctx, c.heading || 'याद करने का वचन', W / 2, H * 0.18, 56, S.BRAND.sun, '#3a2410', 'Baloo', '800', 0.18);
    const lines = c.lines; // [[word indices...], ...]
    const size = 92;
    ctx.font = `800 ${size}px Baloo`;
    lines.forEach((ln, li) => {
      const ws = ln.map((i) => c.words[i][1]);
      const widths = ws.map((w) => ctx.measureText(w).width);
      const gap = size * 0.3, tot = widths.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
      let x = W / 2 - tot / 2;
      const y = H * 0.42 + li * size * 1.3;
      ln.forEach((wi, j) => {
        const tw = c.words[wi][0];
        const on = t >= tw;
        const pop = on ? Math.max(0, 1 - (t - tw) / 0.3) : 0;
        ctx.save(); ctx.translate(x + widths[j] / 2, y); ctx.scale(1 + 0.15 * pop, 1 + 0.15 * pop);
        ctx.textAlign = 'center';
        S.outlinedText(ctx, ws[j], 0, 0, size, on ? '#ffe082' : 'rgba(255,255,255,0.85)', '#2a1808', 'Baloo', '800', 0.16);
        ctx.restore();
        x += widths[j] + gap;
      });
    });
    ctx.globalAlpha = clamp((u - 0.8) / 0.5);
    S.outlinedText(ctx, c.ref, W / 2, H * 0.42 + lines.length * size * 1.3 + 20, 52, '#c5f0a4', '#1b3a1b', 'Baloo', '700', 0.18);
    ctx.globalAlpha = 1;
  } else if (c.type === 'end') {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    S.drawLogoMark(ctx, W * 0.25, H * 0.3, 110, clamp(u / 0.5));
    ctx.globalAlpha = clamp((u - 0.4) / 0.5);
    S.outlinedText(ctx, c.title || 'फिर मिलेंगे!', W * 0.25, H * 0.55, 84, '#ffffff', '#7a3a08');
    S.outlinedText(ctx, c.next || '', W * 0.25, H * 0.7, 50, '#fff3c4', '#5a3a08', 'Baloo', '700');
    S.outlinedText(ctx, c.line3 || '', W * 0.25, H * 0.8, 40, '#ffffff', '#1b3a1b', 'Baloo', '700');
    ctx.globalAlpha = 1;
    // end-screen safe zones on the right (YouTube video + subscribe elements) — soft frames
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4;
    for (const [x, y, w, h] of [[W * 0.53, H * 0.12, W * 0.4, H * 0.36], [W * 0.53, H * 0.54, W * 0.4, H * 0.36]]) { roundRect(ctx, x, y, w, h, 24); ctx.stroke(); }
  } else if (c.type === 'book') {
    // Nani's storybook: the next scene appears as a sepia illustration on the page, then we fly into it
    const inner = c.inner;
    const oc = offscreen('book'), ox = oc.getContext('2d');
    ox.save(); renderSet(ox, R, TL, G, { ...inner, t0: shot.t0, t1: shot.t1 }, t); ox.restore();
    S.drawSky(ctx, 'night', t, 0);
    ctx.fillStyle = 'rgba(30,20,10,0.6)'; ctx.fillRect(0, 0, W, H);
    const z = easeInOut(clamp((u - (c.hold || 1.2)) / (d - (c.hold || 1.2))));
    const pw = lerp(W * 0.36, W * 1.0, z), ph = pw * 9 / 16;
    const cx = W / 2, cy = lerp(H * 0.5, H / 2, z);
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, pw);
    glow.addColorStop(0, 'rgba(255,230,150,0.5)'); glow.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    if (z < 0.98) {
      ctx.fillStyle = '#7a1c1c'; roundRect(ctx, cx - pw * 1.04 - 10, cy - ph * 0.56, pw * 2.08 + 20, ph * 1.12, 18); ctx.fill();
      ctx.fillStyle = '#fbf0d6'; roundRect(ctx, cx - pw * 1.02, cy - ph * 0.53, pw * 2.04, ph * 1.06, 10); ctx.fill();
    }
    const sep = clamp(1 - z * 1.4);
    ctx.save();
    ctx.beginPath(); ctx.rect(cx - pw / 2, cy - ph / 2, pw, ph); ctx.clip();
    ctx.filter = `sepia(${sep}) saturate(${1 - 0.3 * sep}) brightness(${1 + 0.08 * sep})`;
    ctx.drawImage(oc, cx - pw / 2, cy - ph / 2, pw, ph);
    ctx.filter = 'none';
    ctx.restore();
    if (z < 0.98) { // page gutter and the left page's text lines
      ctx.fillStyle = 'rgba(120,80,40,0.25)'; ctx.fillRect(cx - pw * 0.52 - 6, cy - ph * 0.5, 6, ph);
      ctx.strokeStyle = 'rgba(120,90,60,0.35)'; ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(cx - pw * 0.98, cy - ph * 0.35 + i * ph * 0.1); ctx.lineTo(cx - pw * 0.58, cy - ph * 0.35 + i * ph * 0.1); ctx.stroke(); }
    }
    S.particles(ctx, 'sparkle', t, 1.2);
  } else if (c.type === 'shadow') {
    drawShadowTheatre(ctx, R, c, u, t);
  }
}

// ---------------------------------------------------------------- shadow-puppet flashback (lion & bear)
function lionPath(ctx, s) {
  ctx.beginPath();
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = s * (0.34 + (i % 2) * 0.07); ctx.lineTo(-s * 0.55 + Math.cos(a) * r, -s * 0.55 + Math.sin(a) * r); }
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -s * 0.35, s * 0.62, s * 0.27, 0, 0, TAU); ctx.fill();
  for (const x of [-0.45, -0.2, 0.25, 0.5]) { ctx.fillRect(x * s - s * 0.05, -s * 0.2, s * 0.1, s * 0.22); }
  ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(s * 0.6, -s * 0.4); ctx.quadraticCurveTo(s * 0.95, -s * 0.7, s * 0.85, -s * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.86, -s * 0.87, s * 0.06, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-s * 0.72, -s * 0.52, s * 0.14, s * 0.11, 0, 0, TAU); ctx.fill();
}
function bearPath(ctx, s) {
  ctx.beginPath(); ctx.ellipse(0, -s * 0.42, s * 0.62, s * 0.38, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(-s * 0.62, -s * 0.62, s * 0.24, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(-s * 0.72, -s * 0.84, s * 0.08, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-s * 0.5, -s * 0.84, s * 0.08, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-s * 0.86, -s * 0.58, s * 0.1, s * 0.07, 0, 0, TAU); ctx.fill();
  for (const x of [-0.38, -0.12, 0.2, 0.42]) ctx.fillRect(x * s - s * 0.07, -s * 0.15, s * 0.14, s * 0.17);
}

function drawShadowTheatre(ctx, R, c, u, t) {
  // warm parchment screen lit from behind by a flickering lamp
  const fl = 0.92 + 0.08 * Math.sin(t * 13) * Math.sin(t * 7.3);
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 50, W / 2, H * 0.5, W * 0.7);
  g.addColorStop(0, `rgba(255,${Math.round(200 * fl)},120,1)`); g.addColorStop(0.6, '#d9893a'); g.addColorStop(1, '#5a2a0c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(60,25,5,0.85)';
  ctx.beginPath(); ctx.moveTo(0, H * 0.82); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H * 0.82 + 12 * Math.sin(x * 0.01)); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  const ink = '#2a1206';
  ctx.fillStyle = ink; ctx.strokeStyle = ink;
  // beats (seconds from card start): lamb grazes; beast creeps in; David leaps; beast flees; David hugs the lamb
  const beast = c.beast || 'lion';
  const lamb = R.sprites.lamb, david = R.sprites.david;
  const lx = W * 0.5 + (u > 6 ? (u - 6) * 40 : 0);
  if (lamb) {
    const v = lamb.views.f, sil = A.silhouette(v.img, 'lamb_f', ink), k = 0.42;
    const grab = clamp((u - 2.2) / 0.6) * (u < 4.5 ? 1 : clamp(1 - (u - 4.5) / 0.6));
    ctx.drawImage(sil, lx - v.w * k / 2 + grab * 180, H * 0.82 - v.h * k - grab * 60, v.w * k, v.h * k);
  }
  const bx = u < 4.2 ? lerp(W * 1.2, W * 0.72, easeOut(clamp((u - 0.8) / 1.6))) : lerp(W * 0.72, W * 1.4, easeInOut(clamp((u - 4.2) / 1.2)));
  ctx.save(); ctx.translate(bx, H * 0.82); ctx.scale(u < 4.2 ? 1 : -1, 1);
  (beast === 'lion' ? lionPath : bearPath)(ctx, 330);
  ctx.restore();
  if (david) {
    const v = david.views.r, sil = A.silhouette(v.img, 'david_r', ink), k = 0.5;
    const dx = u < 3.2 ? lerp(-W * 0.2, W * 0.28, easeOut(clamp((u - 2.4) / 0.8))) : lerp(W * 0.28, W * 0.5, easeInOut(clamp((u - 3.2) / 0.8)));
    const hop = u > 2.4 && u < 4.2 ? Math.abs(Math.sin((u - 2.4) * 7)) * 80 : 0;
    ctx.drawImage(sil, dx - v.w * k / 2, H * 0.82 - v.h * k - hop, v.w * k, v.h * k);
    // staff
    ctx.save(); ctx.translate(dx + 70, H * 0.82 - 160 - hop); ctx.rotate(u > 3.0 && u < 4.4 ? Math.sin(u * 14) * 0.6 : 0.15); PAINT.staff(ctx, 380); ctx.restore();
  }
  S.vignette(ctx, 0.55, '#2a1004');
}

// ---------------------------------------------------------------- transitions (cv = new shot, cv2 = previous shot)
function transition(ctx, cv, ctx2, cv2, type, u, t) {
  ctx.save();
  if (type === 'dissolve') { ctx.globalAlpha = 1 - u; ctx.drawImage(cv2, 0, 0); }
  else if (type === 'glow') {
    ctx.globalAlpha = 1 - u; ctx.drawImage(cv2, 0, 0);
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.85; ctx.fillStyle = '#fff3cf'; ctx.fillRect(0, 0, W, H);
  } else if (type === 'iris') {
    const r = Math.hypot(W, H) * 0.6 * easeInOut(u);
    ctx.globalCompositeOperation = 'destination-in'; // keep the new shot inside the circle
    ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'destination-over'; ctx.drawImage(cv2, 0, 0);
  } else if (type === 'wipe') {
    const x = W * easeInOut(u);
    ctx.beginPath(); ctx.rect(x, 0, W - x, H); ctx.clip(); ctx.drawImage(cv2, 0, 0);
  } else if (type === 'fadeblack') {
    const a = u < 0.5 ? 1 : 0;
    if (a) ctx.drawImage(cv2, 0, 0);
    ctx.fillStyle = `rgba(0,0,0,${Math.sin(u * Math.PI)})`; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

module.exports = { PAINT, drawProps, drawFree, drawCard, transition };
