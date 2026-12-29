// Character rig: flat-vector busts with lip-sync, blinking, emotions and gaze.
import { C, F, rr, circle, ellipse, linGrad, radGrad, rgba, shade, text, hash, glowCircle, clamp, lerp, ease } from './lib.mjs';

export const CHARS = {
  eli:    { name: 'ELI BROOKS', tag: '13 · artist · space nerd · built SPARK', color: '#FF7A45', skin: '#F2C29A', hair: '#6B4226', hairStyle: 'messy', shirt: '#FF7A45', outfit: 'hoodie', eye: '#4A3420' },
  maya:   { name: 'MAYA OKAFOR', tag: '14 · future doctor · choir singer', color: '#8E6CFF', skin: '#8A5536', hair: '#1C120D', hairStyle: 'puffs', shirt: '#7B61FF', outfit: 'tee', eye: '#2A1A10', band: '#FFC24B' },
  arjun:  { name: 'ARJUN MEHTA', tag: '13 · new kid from Pune · chess champion', color: '#2FBF9B', skin: '#B88158', hair: '#15110E', hairStyle: 'neat', shirt: '#2FA88B', outfit: 'collar', eye: '#24170F', glasses: true },
  lily:   { name: 'LILY CHEN', tag: '14 · runs the group chat', color: '#FF6FA8', skin: '#F6D8BC', hair: '#15121C', hairStyle: 'long', shirt: '#FF6FA8', outfit: 'tee', eye: '#20160F' },
  ruth:   { name: 'MS. RUTH ALVAREZ', tag: '72 · retired nurse · runs the Lighthouse', color: '#4CC38A', skin: '#C68C64', hair: '#DCD6CF', hairStyle: 'bun', shirt: '#3FAF7C', outfit: 'cardigan', eye: '#3A2618', glasses: true, old: true },
  kayden: { name: 'KAYDEN', tag: '8th grade', color: '#3A7BFF', skin: '#EDB98F', hair: '#8A5A2B', hairStyle: 'buzz', shirt: '#3A7BFF', outfit: 'jersey', eye: '#3D6B9A' },
  raj:    { name: 'UNCLE RAJ', tag: "Arjun's uncle · runs the laundromat", color: '#6E86B8', skin: '#A6714B', hair: '#2A2420', hairStyle: 'short', shirt: '#5A6B8C', outfit: 'collar', eye: '#24170F', mustache: true, adult: true },
  toby:   { name: 'TOBY WALSH', tag: '12 · 7th grade · always writing', color: '#8DB35E', skin: '#F4D3B5', hair: '#B5562A', hairStyle: 'mop', shirt: '#6C8A4E', outfit: 'sweater', eye: '#3F6B4A', freckles: true, small: true },
  spark:  { name: 'SPARK', tag: 'hover-drone · hologram projector', color: '#3FE0FF', drone: true },
};

const EMO = {
  neutral: { bi: 0, bo: 0, mouth: 'soft', eye: 1 },
  happy: { bi: 5, bo: 4, mouth: 'smile', eye: 1 },
  laugh: { bi: 7, bo: 6, mouth: 'grin', eye: 'squint' },
  excited: { bi: 11, bo: 9, mouth: 'grin', eye: 1.12 },
  sad: { bi: 12, bo: -7, mouth: 'frown', eye: 0.82, tilt: -0.04, look: 0.5 },
  ashamed: { bi: 10, bo: -5, mouth: 'frown', eye: 0.72, tilt: -0.06, look: 1 },
  hurt: { bi: 10, bo: -5, mouth: 'frown', eye: 0.85, tilt: -0.03 },
  worried: { bi: 11, bo: -2, mouth: 'flat', eye: 1.05 },
  nervous: { bi: 9, bo: 0, mouth: 'wavy', eye: 1.05 },
  angry: { bi: -12, bo: 6, mouth: 'frown', eye: 0.86 },
  upset: { bi: 8, bo: -3, mouth: 'frown', eye: 1.05 },
  surprised: { bi: 15, bo: 15, mouth: 'o', eye: 1.28 },
  kind: { bi: 4, bo: 2, mouth: 'smile', eye: 0.92, tilt: 0.03 },
  serious: { bi: -4, bo: 0, mouth: 'flat', eye: 0.95 },
  thinking: { bi: 9, bo: -3, mouth: 'side', eye: 0.95, tilt: 0.05, lookUp: 1 },
  determined: { bi: -7, bo: 3, mouth: 'firm', eye: 1 },
  shy: { bi: 5, bo: 0, mouth: 'soft', eye: 0.88, tilt: -0.03, look: 0.6 },
  annoyed: { bi: -7, bo: 4, mouth: 'flat', eye: 0.72 },
  defensive: { bi: 8, bo: 3, mouth: 'flat', eye: 1.05, tilt: -0.02 },
  whisper: { bi: 0, bo: 0, mouth: 'soft', eye: 1 },
  radio: { bi: 0, bo: 0, mouth: 'soft', eye: 1 },
};

// What listeners feel when someone else talks with a given emotion.
export function listenerEmotion(e) {
  if (['sad', 'hurt', 'ashamed'].includes(e)) return 'sad';
  if (['surprised', 'upset'].includes(e)) return 'worried';
  if (['laugh', 'happy', 'excited'].includes(e)) return 'happy';
  if (e === 'angry') return 'worried';
  if (e === 'kind') return 'kind';
  return 'neutral';
}

function hairBack(g, c) {
  g.fillStyle = c.hair;
  switch (c.hairStyle) {
    case 'long':
      g.beginPath();
      g.moveTo(-108, -480); g.bezierCurveTo(-120, -620, 120, -620, 108, -480);
      g.lineTo(125, -300); g.quadraticCurveTo(0, -270, -125, -300); g.closePath(); g.fill();
      break;
    case 'puffs':
      for (const sx of [-1, 1]) {
        circle(g, sx * 92, -568, 62); g.fill();
        g.fillStyle = shade(c.hair, 0.12);
        for (let k = 0; k < 7; k++) { circle(g, sx * 92 + Math.cos(k) * 34, -568 + Math.sin(k * 1.7) * 30, 10); g.fill(); }
        g.fillStyle = c.hair;
      }
      break;
    case 'bun':
      circle(g, 0, -598, 46); g.fill();
      g.strokeStyle = shade(c.hair, -0.15); g.lineWidth = 3;
      g.beginPath(); g.arc(0, -598, 30, 0.5, 2.6); g.stroke();
      break;
    default: break;
  }
}

function hairFront(g, c, t) {
  g.fillStyle = c.hair;
  switch (c.hairStyle) {
    case 'messy': {
      g.beginPath();
      g.moveTo(-100, -470);
      g.bezierCurveTo(-112, -560, -60, -610, 0, -604);
      g.bezierCurveTo(70, -612, 116, -560, 100, -470);
      g.lineTo(84, -520); g.lineTo(62, -505); g.lineTo(44, -540); g.lineTo(14, -515); g.lineTo(-8, -545); g.lineTo(-34, -512); g.lineTo(-58, -538); g.lineTo(-76, -505); g.lineTo(-88, -520);
      g.closePath(); g.fill();
      // tufts
      for (const [x, y, r] of [[-60, -598, 26], [-10, -618, 28], [44, -610, 26], [84, -588, 20]]) { circle(g, x, y, r); g.fill(); }
      g.fillStyle = shade(c.hair, 0.15);
      g.beginPath(); g.moveTo(-40, -590); g.quadraticCurveTo(0, -606, 40, -592); g.lineTo(36, -584); g.quadraticCurveTo(0, -596, -38, -582); g.fill();
      break;
    }
    case 'puffs':
      g.beginPath(); g.moveTo(-98, -478); g.bezierCurveTo(-106, -614, 106, -614, 98, -478);
      g.quadraticCurveTo(70, -545, 0, -548); g.quadraticCurveTo(-70, -545, -98, -478); g.fill();
      g.fillStyle = c.band; rr(g, -96, -560, 192, 20, 10); g.fill();
      break;
    case 'neat':
      g.beginPath(); g.moveTo(-104, -450);
      g.bezierCurveTo(-124, -642, 118, -660, 104, -452); g.lineTo(96, -472);
      g.bezierCurveTo(92, -530, 60, -553, 10, -553); g.quadraticCurveTo(-40, -556, -62, -574);
      g.quadraticCurveTo(-86, -540, -96, -470); g.closePath(); g.fill();
      g.strokeStyle = shade(c.hair, 0.22); g.lineWidth = 4;
      g.beginPath(); g.moveTo(-50, -604); g.quadraticCurveTo(-56, -588, -62, -574); g.stroke();
      g.beginPath(); g.moveTo(-20, -600); g.quadraticCurveTo(40, -598, 80, -560); g.stroke();
      break;
    case 'long':
      g.beginPath(); g.moveTo(-104, -470); g.bezierCurveTo(-112, -600, 112, -600, 104, -470);
      g.lineTo(96, -510); g.lineTo(-96, -510); g.closePath(); g.fill();
      g.fillRect(-92, -540, 184, 36);
      g.fillStyle = shade(c.hair, 0.12);
      for (let k = -3; k <= 3; k++) { g.fillRect(k * 26 - 2, -536, 3, 26); }
      break;
    case 'bun':
      g.beginPath(); g.moveTo(-100, -470); g.bezierCurveTo(-112, -624, 112, -624, 100, -470);
      g.quadraticCurveTo(60, -545, 0, -548); g.quadraticCurveTo(-60, -545, -100, -470); g.fill();
      g.strokeStyle = shade(c.hair, -0.12); g.lineWidth = 2.5;
      for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 22, -578); g.quadraticCurveTo(k * 30, -555, k * 42, -530); g.stroke(); }
      break;
    case 'buzz':
    case 'short': {
      const top = c.hairStyle === 'buzz' ? -632 : -646;
      g.beginPath(); g.moveTo(-102, -455); g.bezierCurveTo(-112, top, 112, top, 102, -455); g.lineTo(94, -474);
      g.quadraticCurveTo(84, -548, 0, -556); g.quadraticCurveTo(-84, -548, -94, -474); g.closePath(); g.fill();
      g.strokeStyle = shade(c.hair, 0.18); g.lineWidth = 3;
      for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * 20, -588); g.lineTo(k * 24, -562); g.stroke(); }
      break;
    }
    case 'mop':
      g.beginPath(); g.moveTo(-108, -455); g.bezierCurveTo(-120, -648, 120, -648, 108, -455);
      for (let k = 6; k >= -6; k--) g.lineTo(k * 17, -505 + (k % 2 ? 12 : 0));
      g.closePath(); g.fill();
      break;
    default: break;
  }
}

function outfit(g, c, t) {
  const sh = c.shirt;
  // torso
  g.beginPath();
  g.moveTo(-60, -350);
  g.bezierCurveTo(-150, -345, -190, -320, -200, -250);
  g.lineTo(-222, 140); g.lineTo(222, 140); g.lineTo(200, -250);
  g.bezierCurveTo(190, -320, 150, -345, 60, -350);
  g.closePath();
  g.fillStyle = linGrad(g, -200, 0, 200, 0, [[0, shade(sh, -0.12)], [0.45, sh], [1, shade(sh, -0.18)]]);
  g.fill();
  g.strokeStyle = shade(sh, -0.35); g.lineWidth = 3; g.stroke();
  // sleeve seams
  g.strokeStyle = shade(sh, -0.25); g.lineWidth = 3;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 150, -330); g.quadraticCurveTo(s * 140, -200, s * 150, -60); g.stroke(); }
  switch (c.outfit) {
    case 'hoodie':
      g.fillStyle = shade(sh, -0.2);
      g.beginPath(); g.moveTo(-95, -360); g.quadraticCurveTo(0, -300, 95, -360); g.quadraticCurveTo(110, -320, 70, -300); g.quadraticCurveTo(0, -270, -70, -300); g.quadraticCurveTo(-110, -320, -95, -360); g.fill();
      g.strokeStyle = '#F4F1EA'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-28, -300); g.lineTo(-34, -210); g.moveTo(28, -300); g.lineTo(34, -205); g.stroke();
      rr(g, -95, -60, 190, 90, 26); g.fillStyle = shade(sh, -0.1); g.fill(); g.strokeStyle = shade(sh, -0.3); g.lineWidth = 3; g.stroke();
      // tiny planet logo
      glowCircle(g, 80, -220, 26, '#FFE3A1', 0.25);
      circle(g, 80, -220, 14); g.fillStyle = '#FFD06B'; g.fill();
      g.strokeStyle = '#FFF2C9'; g.lineWidth = 3; g.beginPath(); g.ellipse(80, -220, 24, 7, -0.3, 0, Math.PI * 2); g.stroke();
      break;
    case 'collar':
      g.fillStyle = '#F7F7F2';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -330); g.lineTo(s * 62, -356); g.lineTo(s * 70, -300); g.closePath(); g.fill(); g.strokeStyle = '#C9C9C0'; g.lineWidth = 2; g.stroke(); }
      g.fillStyle = shade(sh, -0.3); for (let k = 0; k < 3; k++) { circle(g, 0, -290 + k * 60, 6); g.fill(); }
      break;
    case 'tee':
      g.fillStyle = shade(sh, -0.25);
      g.beginPath(); g.moveTo(-58, -352); g.quadraticCurveTo(0, -300, 58, -352); g.lineTo(48, -352); g.quadraticCurveTo(0, -312, -48, -352); g.fill();
      if (c === CHARS.maya) { // stethoscope pin
        circle(g, -90, -240, 16); g.fillStyle = '#FFFFFF'; g.fill();
        g.strokeStyle = C.coral; g.lineWidth = 5; g.beginPath(); g.moveTo(-90, -250); g.lineTo(-90, -230); g.moveTo(-100, -240); g.lineTo(-80, -240); g.stroke();
      } else {
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.beginPath();
        g.moveTo(-14, -230); g.bezierCurveTo(-40, -262, -60, -220, -14, -192); g.bezierCurveTo(32, -220, 12, -262, -14, -230); g.stroke();
      }
      break;
    case 'cardigan':
      g.fillStyle = '#F3EEE2';
      g.beginPath(); g.moveTo(-60, -350); g.lineTo(60, -350); g.lineTo(30, 140); g.lineTo(-30, 140); g.closePath(); g.fill();
      g.strokeStyle = shade(sh, -0.3); g.lineWidth = 6;
      g.beginPath(); g.moveTo(-60, -350); g.lineTo(-36, 140); g.moveTo(60, -350); g.lineTo(36, 140); g.stroke();
      g.fillStyle = '#C9A15A'; for (let k = 0; k < 3; k++) { circle(g, -46, -220 + k * 70, 7); g.fill(); }
      // pocket with seed packet
      rr(g, 80, -120, 80, 70, 10); g.fillStyle = shade(sh, -0.12); g.fill();
      rr(g, 95, -150, 36, 46, 4); g.fillStyle = '#FFD36B'; g.fill();
      break;
    case 'jersey':
      text(g, '7', 0, -170, { font: F.title(130), color: '#FFFFFF', alpha: 0.9 });
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.beginPath(); g.moveTo(-60, -352); g.quadraticCurveTo(0, -310, 60, -352); g.stroke();
      break;
    case 'sweater':
      g.strokeStyle = shade(sh, -0.2); g.lineWidth = 2;
      for (let y = -300; y < 140; y += 26) { g.beginPath(); for (let x = -190; x < 190; x += 20) { g.moveTo(x, y); g.lineTo(x + 10, y + 8); g.lineTo(x + 20, y); } g.stroke(); }
      g.fillStyle = '#F2EFE6';
      g.beginPath(); g.moveTo(-50, -352); g.lineTo(0, -300); g.lineTo(50, -352); g.closePath(); g.fill();
      break;
    default: break;
  }
}

function brows(g, c, e, dx) {
  g.strokeStyle = shade(c.hair === '#DCD6CF' ? '#9C948C' : c.hair, -0.1);
  g.lineWidth = 9; g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const inner = -514 - e.bi - (e.mouth === 'side' && s === 1 ? 6 : 0);
    const outer = -516 - e.bo;
    g.beginPath();
    g.moveTo(s * 18 + dx, inner);
    g.quadraticCurveTo(s * 40 + dx, Math.min(inner, outer) - 7, s * 62 + dx, outer);
    g.stroke();
  }
}

function eyes(g, c, e, st) {
  const open = st.blink;
  const sc = e.eye === 'squint' ? 1 : e.eye;
  const lx = clamp(st.look, -1, 1) * 6, ly = (e.look ? 4 * e.look : 0) - (e.lookUp ? 5 : 0);
  for (const s of [-1, 1]) {
    const x = s * 38, y = -478;
    if (e.eye === 'squint' || open < 0.15) {
      g.strokeStyle = '#2A1C14'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath();
      if (e.eye === 'squint') g.arc(x, y + 6, 14, Math.PI * 1.1, Math.PI * 1.9);
      else { g.moveTo(x - 15, y + 2); g.quadraticCurveTo(x, y + 8, x + 15, y + 2); }
      g.stroke();
      continue;
    }
    const ry = 21 * sc * open, rx = 17 * Math.min(1.15, sc);
    ellipse(g, x, y, rx, ry); g.fillStyle = '#FFFFFF'; g.fill();
    g.save(); ellipse(g, x, y, rx, ry); g.clip();
    circle(g, x + lx, y + ly + 2, 12.5); g.fillStyle = c.eye; g.fill();
    circle(g, x + lx, y + ly + 2, 6.5); g.fillStyle = '#0B0806'; g.fill();
    circle(g, x + lx + 4, y + ly - 3, 3.6); g.fillStyle = '#FFFFFF'; g.fill();
    // lids for low-energy emotions
    if (sc < 0.9) { g.fillStyle = c.skin; g.fillRect(x - 25, y - 30, 50, 30 * (1 - sc) * 1.5 + 2); }
    g.restore();
    g.strokeStyle = '#2A1C14'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }
}

function mouth(g, c, e, amp, t) {
  const y = -416;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (amp > 0.06) {
    const o = clamp(amp, 0, 1);
    const smiley = ['smile', 'grin', 'soft', 'firm'].includes(e.mouth);
    const w = 22 + 12 * o + (smiley ? 6 : 0), h = 5 + 26 * o;
    g.save();
    g.beginPath();
    if (smiley) { g.moveTo(-w, y - 3); g.quadraticCurveTo(0, y + 2, w, y - 3); g.quadraticCurveTo(w * 0.8, y + h * 1.25, 0, y + h * 1.25); g.quadraticCurveTo(-w * 0.8, y + h * 1.25, -w, y - 3); }
    else if (e.mouth === 'frown') { g.moveTo(-w, y + 6); g.quadraticCurveTo(0, y - 6, w, y + 6); g.quadraticCurveTo(w * 0.7, y + h + 6, 0, y + h + 4); g.quadraticCurveTo(-w * 0.7, y + h + 6, -w, y + 6); }
    else g.ellipse(0, y + h * 0.4, w * 0.85, h * 0.75 + 2, 0, 0, Math.PI * 2);
    g.closePath();
    g.fillStyle = '#5A1E24'; g.fill();
    g.clip();
    g.fillStyle = '#FFFFFF'; g.fillRect(-w, y - 8, w * 2, 8 + h * 0.18);
    ellipse(g, 0, y + h * 1.25, w * 0.6, h * 0.45); g.fillStyle = '#E26A72'; g.fill();
    g.restore();
    g.strokeStyle = '#3A1418'; g.lineWidth = 3.5; g.stroke();
    return;
  }
  g.strokeStyle = '#3A1418'; g.lineWidth = 5.5;
  g.beginPath();
  switch (e.mouth) {
    case 'smile': g.moveTo(-26, y - 4); g.quadraticCurveTo(0, y + 18, 26, y - 4); g.stroke(); break;
    case 'grin':
      g.moveTo(-30, y - 6); g.quadraticCurveTo(0, y + 2, 30, y - 6); g.quadraticCurveTo(0, y + 34, -30, y - 6); g.closePath();
      g.fillStyle = '#5A1E24'; g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-30, y - 8, 60, 10); g.restore(); g.stroke(); break;
    case 'frown': g.moveTo(-22, y + 8); g.quadraticCurveTo(0, y - 6, 22, y + 8); g.stroke(); break;
    case 'flat': g.moveTo(-18, y + 2); g.lineTo(18, y + 2); g.stroke(); break;
    case 'firm': g.moveTo(-20, y + 2); g.quadraticCurveTo(0, y + 6, 20, y); g.stroke(); break;
    case 'wavy': g.moveTo(-22, y + 2); g.quadraticCurveTo(-11, y - 5, 0, y + 2); g.quadraticCurveTo(11, y + 9, 22, y + 2); g.stroke(); break;
    case 'o': g.ellipse(0, y + 4, 11, 14, 0, 0, Math.PI * 2); g.fillStyle = '#5A1E24'; g.fill(); g.stroke(); break;
    case 'side': g.moveTo(-10, y + 3); g.quadraticCurveTo(10, y + 6, 22, y - 4); g.stroke(); break;
    default: g.moveTo(-16, y); g.quadraticCurveTo(0, y + 8, 16, y); g.stroke();
  }
}

function face(g, c, st) {
  const e = EMO[st.emotion] || EMO.neutral;
  // ears
  g.fillStyle = shade(c.skin, -0.06);
  for (const s of [-1, 1]) { ellipse(g, s * 94, -462, 17, 25); g.fill(); }
  // head
  g.beginPath(); g.moveTo(0, -578);
  g.bezierCurveTo(70, -578, 100, -530, 98, -470);
  g.bezierCurveTo(96, -400, 60, -366, 0, -364);
  g.bezierCurveTo(-60, -366, -96, -400, -98, -470);
  g.bezierCurveTo(-100, -530, -70, -578, 0, -578);
  g.fillStyle = linGrad(g, -100, -580, 100, -360, [[0, shade(c.skin, 0.06)], [1, shade(c.skin, -0.06)]]);
  g.fill();
  // cheeks
  g.fillStyle = rgba('#FF7B7B', ['happy', 'laugh', 'excited', 'shy', 'ashamed', 'kind'].includes(st.emotion) ? 0.32 : 0.16);
  for (const s of [-1, 1]) { ellipse(g, s * 60, -436, 18, 11); g.fill(); }
  if (c.freckles) { g.fillStyle = shade(c.skin, -0.25); for (const [x, y] of [[-62, -446], [-50, -440], [-70, -436], [62, -446], [50, -440], [70, -436], [-4, -452], [6, -449]]) { circle(g, x, y, 2.6); g.fill(); } }
  if (c.old) {
    g.strokeStyle = shade(c.skin, -0.2); g.lineWidth = 2.5;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 62, -488); g.lineTo(s * 72, -494); g.moveTo(s * 62, -476); g.lineTo(s * 73, -476); g.stroke(); g.beginPath(); g.arc(s * 40, -420, 30, s > 0 ? -0.2 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.2); g.stroke(); }
  }
  eyes(g, c, e, st);
  brows(g, c, e, 0);
  // nose
  g.strokeStyle = shade(c.skin, -0.25); g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-4, -462); g.quadraticCurveTo(-10, -444, 2, -440); g.stroke();
  if (c.mustache) { g.fillStyle = c.hair; g.beginPath(); g.moveTo(-34, -428); g.quadraticCurveTo(0, -446, 34, -428); g.quadraticCurveTo(0, -424, -34, -428); g.fill(); }
  mouth(g, c, e, st.amp, st.t);
  if (c.glasses) {
    g.strokeStyle = c.old ? '#8A5A3C' : '#22262E'; g.lineWidth = 5;
    for (const s of [-1, 1]) { rr(g, s * 38 - 27, -502, 54, 46, 16); g.stroke(); }
    g.beginPath(); g.moveTo(-11, -484); g.quadraticCurveTo(0, -490, 11, -484); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.18)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 38 - 18, -496); g.lineTo(s * 38 - 4, -496); g.lineTo(s * 38 - 20, -470); g.closePath(); g.fill(); }
  }
}

export function drawSpark(g, x, y, s, st) {
  const { t } = st;
  const e = st.emotion || 'neutral';
  const bob = Math.sin(t * 2.2 + 1) * 10;
  g.save(); g.translate(x, y + bob); g.scale(s, s); g.rotate(Math.sin(t * 1.3) * 0.05);
  glowCircle(g, 0, 120, 120, C.cyan, 0.35);
  // thrust beams
  g.fillStyle = linGrad(g, 0, 60, 0, 200, [[0, rgba(C.cyan, 0.5)], [1, rgba(C.cyan, 0)]]);
  g.beginPath(); g.moveTo(-30, 60); g.lineTo(30, 60); g.lineTo(55, 200); g.lineTo(-55, 200); g.closePath(); g.fill();
  // arms + rotors
  g.strokeStyle = '#B8C4D6'; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-60, -20); g.lineTo(-118, -46); g.moveTo(60, -20); g.lineTo(118, -46); g.stroke();
  for (const sx of [-1, 1]) {
    const spin = t * 40 * sx;
    ellipse(g, sx * 122, -56, 62, 10); g.fillStyle = 'rgba(210,240,255,0.25)'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(sx * 122 - Math.cos(spin) * 58, -56 - Math.sin(spin) * 6); g.lineTo(sx * 122 + Math.cos(spin) * 58, -56 + Math.sin(spin) * 6); g.stroke();
    circle(g, sx * 122, -56, 9); g.fillStyle = '#8796AE'; g.fill();
  }
  // body
  circle(g, 0, 0, 78);
  g.fillStyle = radGrad(g, -26, -30, 6, 100, [[0, '#FFFFFF'], [0.6, '#DCE6F2'], [1, '#9FB1C9']]); g.fill();
  g.strokeStyle = '#7F90AA'; g.lineWidth = 4; g.stroke();
  // antenna
  g.strokeStyle = '#7F90AA'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -78); g.lineTo(0, -112); g.stroke();
  glowCircle(g, 0, -116, 20, e === 'worried' ? C.coral : C.gold, 0.6 + 0.4 * Math.sin(t * 6));
  circle(g, 0, -116, 8); g.fillStyle = e === 'worried' ? C.coral : C.gold; g.fill();
  // visor
  rr(g, -54, -38, 108, 64, 30); g.fillStyle = '#0D1630'; g.fill();
  g.save(); rr(g, -54, -38, 108, 64, 30); g.clip();
  g.strokeStyle = C.cyan; g.lineWidth = 7; g.lineCap = 'round'; g.shadowColor = C.cyan; g.shadowBlur = 16;
  const blink = st.blink < 0.2;
  g.beginPath();
  if (blink) { g.moveTo(-18, -8); g.lineTo(18, -8); }
  else if (['happy', 'excited', 'laugh'].includes(e)) { g.arc(0, 2, 17, Math.PI * 1.15, Math.PI * 1.85); }
  else if (['sad', 'worried', 'ashamed'].includes(e)) { g.arc(0, -22, 17, Math.PI * 0.2, Math.PI * 0.8); }
  else { g.arc(0, -8, 15, 0, Math.PI * 2); }
  g.stroke();
  if (!blink && !['happy', 'excited', 'laugh', 'sad', 'worried'].includes(e)) { circle(g, 4 + st.look * 5, -10, 5); g.fillStyle = C.cyan; g.fill(); }
  // voice bars
  g.shadowBlur = 8;
  for (let k = -3; k <= 3; k++) {
    const hgt = 2 + st.amp * 16 * (0.5 + 0.5 * Math.sin(t * 30 + k * 1.7)) * (1 - Math.abs(k) / 4);
    g.fillStyle = rgba(C.cyan, 0.9); g.fillRect(k * 9 - 3, 16 - hgt / 2, 6, hgt);
  }
  g.restore();
  g.restore();
}

export function drawCharacter(g, id, x, y, s, st) {
  const c = CHARS[id];
  if (!c) return;
  if (c.drone) return drawSpark(g, x, y, s * 0.95, st);
  const ph = hash(id.length * 31 + id.charCodeAt(0)) * 6.28;
  const e = EMO[st.emotion] || EMO.neutral;
  const breath = 1 + 0.008 * Math.sin(st.t * 1.6 + ph);
  const bounce = -st.amp * 6;
  const sc = s * (c.small ? 0.9 : 1) * (c.adult ? 1.06 : 1);
  g.save();
  g.translate(x, y + bounce + (c.small ? 30 : 0));
  g.scale(sc, sc * breath);
  // body shadow on floor
  g.globalAlpha *= st.alpha ?? 1;
  outfit(g, c, st.t);
  // neck
  g.fillStyle = shade(c.skin, -0.12);
  rr(g, -34, -400, 68, 70, 20); g.fill();
  // head group with tilt
  const tilt = (e.tilt || 0) + Math.sin(st.t * 0.7 + ph) * 0.015 + (st.amp > 0.1 ? Math.sin(st.t * 3.1 + ph) * 0.02 : 0) + st.look * 0.025;
  g.translate(0, -400); g.rotate(tilt); g.translate(0, 400);
  hairBack(g, c);
  face(g, c, st);
  hairFront(g, c, st.t);
  g.restore();
}

export function blinkAt(id, t) {
  // deterministic blinking: 0 = closed, 1 = open
  const seed = id.charCodeAt(0) * 13 + id.length * 7;
  const period = 3.2 + hash(seed) * 2.2;
  const ph = (t + hash(seed + 1) * period) % period;
  if (ph < 0.07) return 1 - ph / 0.07;
  if (ph < 0.15) return (ph - 0.07) / 0.08;
  return 1;
}

export function nameTag(g, id, x, y, p) {
  const c = CHARS[id]; if (!c || p <= 0) return;
  const a = clamp(p * 3) * clamp((1 - p) * 4);
  const slide = (1 - ease.out(clamp(p * 3))) * -80;
  g.save(); g.globalAlpha *= a; g.translate(x + slide, y);
  g.font = F.title(46); const w1 = g.measureText(c.name).width;
  g.font = F.body2(28); const w2 = g.measureText(c.tag).width;
  const w = Math.max(w1, w2) + 70;
  rr(g, 0, 0, w, 122, 18); g.fillStyle = 'rgba(14,27,61,0.88)'; g.fill();
  rr(g, 0, 0, 14, 122, 7); g.fillStyle = c.color; g.fill();
  text(g, c.name, 36, 44, { font: F.title(46), align: 'left', color: '#FFFFFF' });
  text(g, c.tag, 36, 92, { font: F.body2(28), align: 'left', color: rgba('#FFFFFF', 0.85) });
  g.restore();
}
