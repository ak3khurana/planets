// ringwindow2.js: Episode 2 Ring Window scenes ("Silver in the Sacks"). Additive: it adds keys to the global RW and defines no globals.
// Reverence Rule: Bible people are real humans, painted with dignity. No coins in Joseph's era (silver is weighed as lumps and rings); coins only in Lydia.
//
// API (all coordinates are plate coordinates, 1920x1080; Live layers go INSIDE the same world() camera as their plate):
//   RW.definePlates2(only?, k = 2.0)  registers the plates below with definePlate (box 0,0,1920,1080). Call it in the Ep2 shot list before boot().
//   plate name    static painter             Live layer (light, no filters)            notes
//   rw_canaan     RW.canaan()                RW.canaanLive(t)                          famine; Jacob blesses his sons; Live: heat shimmer, dust, donkey ear flick
//   rw_granary    RW.granary()               RW.granaryLive(t, {t0})                   Egyptian granary; Live draws the balance beam (plate has none; o.beam:true adds a static one),
//                                                                                       the grain stream and motes; the beam swings and settles after t0 (set t0 = when the silver lands)
//   rw_joseph     RW.joseph()                RW.josephLive(t)                          Joseph's hidden tears; Live: breathing light and a tear that slides (6 s cycle)
//   rw_sack       RW.sackMouth()             RW.sackMouthLive(t)                       dusk at the inn; silver spills from the pouch in a sack; Live: lamp flame and glow, silver glints
//   rw_jacob2     RW.jacobDouble()           RW.jacobDoubleLive(t)                     Jacob presses double silver into Judah's hands, Benjamin behind; Live: headcloth end stirs, light, glints
//   rw_lydia      RW.lydia()                 RW.lydiaLive(t, {strike})                 ENGRAVING style (sepia hatching), Sardis market, moneyer with a lion's-head punch; the plate has no
//                                                                                       hammer arm: Live draws it. strike 0 = hammer raised, 1 = impact (spark); omit it for a 1.3 s cycle (RW.lydiaStrike(t))
//   rw_illum      RW.illuminated()           RW.illuminatedLive(t)                     illuminated page, oak-sprig initial; Live: sheen sliding over the gold leaf, twinkles
//   rw_illumH     RW.illuminated({initial:'H'})   (same Live)                          lettered initial: start the text "ow much better…"
//   RW.illuminatedText({text, ref, p, hl, size})   optional: sets the verse (IM Fell English) centered in the text rectangle; p = word reveal 0..1, hl = highlight as FX.verse.
//
// Composing (as Ep1 does with Eden): world([960, 560, 1.05], [[1, P('rw_joseph') + RW.josephLive(t)]]) + FX.letterbox(1).
//   Important content sits inside y 110..970 and survives zooms 1.05..1.6. Window opening: use the Ep1 r02 recipe with P('rw_canaan') inside the ellipse clip.
//   For the illuminated page prefer world([960, 540, 1.0], ...): the page (RW.ILLUM.page = x130 y126 w1660 h828) then sits fully inside the letterbox.
// Focal points: RW.FOCUS2.josephFace = [1234, 473] (between the eyes; a 1.6x push-in centered there stays inside the plate), RW.FOCUS2.josephTear = [1259, 488].
// Verse text rectangle: RW.ILLUM.text = {x: 520, y: 280, w: 1120, h: 460} (KJV text goes here); reference line centered at RW.ILLUM.ref = [1080, 806];
//   initial box RW.ILLUM.initial = {x: 270, y: 270, w: 200, h: 200}.
// Shared kit for other Ep2 code: RW.kit2 = {head, hand, limb, figure, broadCollar, backHead, donkey, donkeyEar, pouchS, silverBits, engrave, lionHead, electrum, SKIN, ESKIN, DEFS2, INK, ENG}.
// Colour: warm, medium saturation, no neon; no Live layer flashes the full screen.
'use strict';
(() => {
  // ───────── shared painting kit (private; exposed read-only as RW.kit2 for other Ep2 code) ─────────
  let _n = 0;
  const nid = p => `rw2${p}${++_n}`;
  const INK = '#4a2c1c';
  const rnd = seed => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const P2 = pts => pts.map((q, i) => `${i ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`).join(' ');
  const SKIN = {
    canaan: { l: '#e8bf98', b: '#cf9a72', d: '#9c654a', r: '#c9785e', lip: '#a8604e', lip2: '#bf7a66' },
    canaanOld: { l: '#e6bfa0', b: '#c99878', d: '#94654e', r: '#c47c66', lip: '#9e6256', lip2: '#b47a6a' },
    joseph: { l: '#e9c29c', b: '#cc9670', d: '#8e5a40', r: '#c87660', lip: '#a65a4a', lip2: '#bd7462' },
    egypt: { l: '#d49a6c', b: '#b0714a', d: '#7a4630', r: '#b8664a', lip: '#8a4a38', lip2: '#a05e4a' },
  };
  // the filters used inside the Ep2 painted plates (ids prefixed rw2 so they never meet Ep1's)
  const DEFS2 = `
<filter id="rw2wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".5"/></filter>
<filter id="rw2wcBig" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="18" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.2"/></filter>
<filter id="rw2b1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
<filter id="rw2b3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="rw2b6" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="rw2b12" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>
<filter id="rw2b30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
`;

  // ───────── a human head, 3/4 view ─────────
  // Local units: head 200 tall (crown y=-104, eye line y=0, chin y=+104), facing LEFT; dir=+1 mirrors it to face right.
  // o: x,y (eye-line center in parent coords), s (scale: s=1 → 208 px head), dir, skin, hair, hairStyle ('short'|'curly'|'wig'|'none'),
  //    beard (null|'short'|'full'|'long'), beardCol, age 0..1, cover {c1,c2,band} headcloth, shade (back-side shadow 0..1),
  //    ex {open, browIn, browDown, mouth, smile, tear, look:[dx,dy], lid}
  function head(o) {
    const id = nid('h'), sk = o.skin || SKIN.canaan, age = o.age || 0, sh = o.shade === undefined ? .45 : o.shade;
    const e = Object.assign({ open: 1, browIn: 0, browDown: 0, mouth: 0, smile: 0, tear: 0, look: [0, 0], lid: 0 }, o.ex || {});
    const hairC = o.hair || '#3a2418', beardC = o.beardCol || hairC;
    let d = `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="-70" y1="-40" x2="80" y2="30"><stop offset="0" stop-color="${sk.l}"/><stop offset=".45" stop-color="${sk.b}"/><stop offset="1" stop-color="${sk.d}"/></linearGradient>`;
    const SKULL = 'M6 -104 C46 -106 82 -78 86 -36 C89 -6 80 20 66 40 L58 52 C48 70 30 88 8 98 C-6 104 -20 106 -30 101 C-40 97 -44 90 -46 82 C-52 70 -56 58 -58 48 C-62 36 -64 26 -63 18 C-62 10 -60 6 -61 2 C-63 -4 -67 -8 -66 -14 C-64 -40 -56 -70 -40 -88 C-28 -100 -12 -104 6 -104Z';
    d += `<clipPath id="${id}c"><path d="${SKULL}"/></clipPath></defs>`;
    let s = '';
    // headcloth, back layer (behind the head and shoulders)
    if (o.cover) s += `<path d="M-72 -84 C-60 -128 64 -136 100 -72 C116 -36 112 30 118 92 C122 140 130 176 138 214 C100 230 30 234 -20 220 C-50 200 -70 160 -80 120 C-88 60 -84 -30 -72 -84Z" fill="${o.cover.c1}"/><path d="M-72 -84 C-60 -128 64 -136 100 -72 C116 -36 112 30 118 92 C122 140 130 176 138 214 C100 230 30 234 -20 220 C-50 200 -70 160 -80 120 C-88 60 -84 -30 -72 -84Z" fill="#000" opacity=".22"/>`;
    // long hair/wig back mass
    if (o.hairStyle === 'wig') s += `<path d="M-60 -70 C-56 -118 66 -130 98 -64 C112 -28 110 40 104 84 L30 90 C40 50 40 20 34 -6 C12 -40 -28 -54 -60 -70Z" fill="${hairC}"/>`;
    // neck
    if (o.neck !== false) s += `<path d="M-18 70 C-20 100 -22 130 -26 162 L58 166 C54 130 54 96 56 50Z" fill="${sk.b}"/><path d="M-18 70 C-20 100 -22 130 -26 162 L58 166 C54 130 54 96 56 50Z" fill="${sk.d}" opacity=".45"/>`;
    if (o.neck !== false) s += `<path d="M-20 92 C4 108 30 100 52 78 L54 110 C30 124 0 122 -22 114Z" fill="${sk.d}" opacity=".5" filter="url(#rw2b3)"/>`;
    // skull + face
    s += `<path d="${SKULL}" fill="url(#${id}g)"/>`;
    // painterly modelling inside the face
    let m = '';
    m += `<path d="M30 -60 C60 -40 66 20 50 70 C40 88 20 100 0 104 L60 120 L110 0 L90 -90Z" fill="${sk.d}" opacity="${f2(.55 * sh + .1)}" filter="url(#rw2b6)"/>`; // back-side shade
    m += `<ellipse cx="-16" cy="-62" rx="34" ry="20" fill="#fff" opacity=".16" filter="url(#rw2b6)"/>`; // forehead light
    m += `<ellipse cx="-4" cy="-12" rx="26" ry="10" fill="${sk.d}" opacity=".32" filter="url(#rw2b3)"/><ellipse cx="-50" cy="-10" rx="14" ry="8" fill="${sk.d}" opacity=".28" filter="url(#rw2b3)"/>`; // eye sockets
    m += `<ellipse cx="0" cy="34" rx="22" ry="14" fill="${sk.r}" opacity=".32" filter="url(#rw2b6)"/><ellipse cx="-56" cy="30" rx="8" ry="10" fill="${sk.r}" opacity=".22" filter="url(#rw2b3)"/>`; // cheeks
    m += `<ellipse cx="-50" cy="22" rx="8" ry="12" fill="#fff" opacity=".18" filter="url(#rw2b3)"/>`; // far cheekbone light
    m += `<path d="M-30 -2 C-32 14 -36 28 -38 40 C-32 44 -26 46 -24 50 C-20 40 -22 20 -26 -2Z" fill="${sk.d}" opacity=".35" filter="url(#rw2b3)"/>`; // near side of nose
    m += `<path d="M-36 -6 C-40 12 -46 26 -50 36" stroke="#fff" stroke-width="5" opacity=".28" fill="none" filter="url(#rw2b1)"/>`; // nose bridge light
    m += `<ellipse cx="-36" cy="56" rx="12" ry="4" fill="${sk.d}" opacity=".35" filter="url(#rw2b1)"/>`; // under-nose
    m += `<ellipse cx="-28" cy="82" rx="16" ry="6" fill="${sk.d}" opacity=".35" filter="url(#rw2b3)"/><ellipse cx="-30" cy="92" rx="10" ry="5" fill="#fff" opacity=".16" filter="url(#rw2b3)"/>`; // chin
    if (age > 0) {
      m += `<g stroke="${sk.d}" fill="none" stroke-width="2" opacity="${f2(.6 * age)}"><path d="M-46 -52 C-24 -58 0 -58 22 -52"/><path d="M-42 -40 C-22 -45 -2 -45 18 -40"/><path d="M-36 -28 C-34 -22 -30 -20 -28 -18"/><path d="M22 4 l10 -3 M22 9 l11 1 M21 14 l9 5"/><path d="M-6 14 C-2 20 4 22 10 22"/></g>`;
      m += `<path d="M-26 40 C-18 50 -12 58 -8 70" stroke="${sk.d}" stroke-width="3" fill="none" opacity="${f2(.5 * age + .15)}" filter="url(#rw2b1)"/>`;
    } else m += `<path d="M-24 46 C-18 54 -12 60 -8 68" stroke="${sk.d}" stroke-width="3" fill="none" opacity=".22" filter="url(#rw2b1)"/>`;
    s += `<g clip-path="url(#${id}c)">${m}</g>`;
    // ear (hidden by headcloth / wig)
    if (!o.cover && o.hairStyle !== 'wig') s += `<path d="M40 -8 C52 -18 64 -6 62 12 C60 28 54 42 44 44 C40 32 42 10 40 -8Z" fill="${sk.b}"/><path d="M46 0 C54 -4 58 6 56 16 C54 26 50 32 46 34" stroke="${sk.d}" stroke-width="3" fill="none" opacity=".7"/><path d="M40 -8 C52 -18 64 -6 62 12 C60 28 54 42 44 44" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".45"/>`;
    // eyes
    const eye = (cx, cy, w, h, near) => {
      const eid = nid('e');
      const ax = cx - w / 2, bx = cx + w / 2, ay = cy + (near ? 1 : 1.5), by = cy - 1;
      const op = clamp(e.open), hu = h * (.55 + .7 * op) * (1 - e.lid * .5), hl = h * .6;
      const alm = `M${f1(ax)} ${f1(ay)} C${f1(ax + w * .22)} ${f1(cy - hu)} ${f1(ax + w * .7)} ${f1(cy - hu * 1.05)} ${f1(bx)} ${f1(by)} C${f1(ax + w * .72)} ${f1(cy + hl)} ${f1(ax + w * .3)} ${f1(cy + hl)} ${f1(ax)} ${f1(ay)}Z`;
      const ir = w * (near ? .24 : .27), ix = cx + e.look[0] * w * .18 + (near ? -1 : -1.5), iy = cy + e.look[1] * h * .3 - .5;
      let g = `<defs><clipPath id="${eid}"><path d="${alm}"/></clipPath></defs>`;
      g += `<path d="${alm}" fill="#f1e8dc"/>`;
      g += `<g clip-path="url(#${eid})"><circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(ir)}" fill="#5a3620"/><circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(ir * .72)}" fill="#7a4a2a" opacity=".6"/><circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(ir * .45)}" fill="#1a0e08"/>`;
      g += `<path d="M${f1(ax - 2)} ${f1(cy - hu - 6)} L${f1(bx + 2)} ${f1(cy - hu - 6)} L${f1(bx + 2)} ${f1(cy - hu * .2)} C${f1(cx)} ${f1(cy - hu * .55)} ${f1(cx)} ${f1(cy - hu * .55)} ${f1(ax - 2)} ${f1(cy - hu * .2)}Z" fill="${sk.d}" opacity=".35"/></g>`;
      g += `<circle cx="${f1(ix - ir * .35)}" cy="${f1(iy - ir * .4)}" r="${f1(ir * .22)}" fill="#fff" opacity=".9"/>`;
      // lids
      g += `<path d="M${f1(ax - 1)} ${f1(ay + .5)} C${f1(ax + w * .22)} ${f1(cy - hu)} ${f1(ax + w * .7)} ${f1(cy - hu * 1.05)} ${f1(bx + 2)} ${f1(by + 1)}" stroke="${INK}" stroke-width="${near ? 2.8 : 2.3}" fill="none"/>`;
      g += `<path d="M${f1(ax + w * .15)} ${f1(cy - hu - 5)} C${f1(ax + w * .4)} ${f1(cy - hu - 9)} ${f1(ax + w * .75)} ${f1(cy - hu - 9)} ${f1(bx)} ${f1(cy - hu - 3)}" stroke="${sk.d}" stroke-width="1.8" fill="none" opacity=".7"/>`;
      g += `<path d="M${f1(ax + w * .2)} ${f1(cy + hl * .85)} C${f1(ax + w * .45)} ${f1(cy + hl * 1.05)} ${f1(ax + w * .75)} ${f1(cy + hl * .95)} ${f1(bx)} ${f1(by)}" stroke="${sk.d}" stroke-width="1.4" fill="none" opacity=".6"/>`;
      if (e.tear > 0) g += `<path d="M${f1(ax + w * .12)} ${f1(cy + hl * .8)} C${f1(ax + w * .45)} ${f1(cy + hl * 1.15)} ${f1(ax + w * .75)} ${f1(cy + hl * 1.05)} ${f1(bx - 1)} ${f1(by + 1)}" stroke="#eef6fa" stroke-width="2.2" fill="none" opacity="${f2(.85 * e.tear)}"/>`;
      return g;
    };
    s += eye(1, 0, 34, 10, true) + eye(-47, 1.5, 21, 8.5, false);
    // brows
    const brow = (x0, y0, x1, y1, t0, t1, arch) => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - arch;
      return `<path d="M${f1(x0)} ${f1(y0 - t0 / 2)} Q${f1(mx)} ${f1(my - (t0 + t1) / 4)} ${f1(x1)} ${f1(y1 - t1 / 2)} L${f1(x1)} ${f1(y1 + t1 / 2)} Q${f1(mx)} ${f1(my + (t0 + t1) / 4)} ${f1(x0)} ${f1(y0 + t0 / 2)}Z" fill="${o.browCol || hairC}"/>`;
    };
    const bi = e.browIn * 6 - e.browDown * 5, bu = (e.browUp || 0) * 7;
    s += brow(-16, -17 - bi - bu, 25, -15 + e.browIn * 1.5 - bu, 7, 3, 4 - e.browIn * 2 + bu * .3) + brow(-37, -18 - bi - bu, -60, -14 - bu, 6, 2.5, 2 - e.browIn + bu * .2);
    if (bu > 3) s += `<path d="M-40 -44 C-20 -50 0 -50 20 -44 M-36 -34 C-18 -39 0 -39 16 -34" stroke="${sk.d}" stroke-width="1.8" fill="none" opacity=".45"/>`;
    if (e.browIn > .3) s += `<path d="M-24 ${f1(-26 - bi)} C-22 -30 -18 -34 -14 ${f1(-36 - bi * .5)}" stroke="${sk.d}" stroke-width="1.6" fill="none" opacity=".5"/>`;
    // nose: soft wing and tip, no hard loops
    s += `<path d="M-30 -3 C-33 14 -38 28 -44 38" stroke="${sk.d}" stroke-width="2" fill="none" opacity=".45" filter="url(#rw2b1)"/>`;
    s += `<path d="M-37 40 C-31 37 -25 42 -26 48 C-27 51 -31 52 -34 51.5" stroke="${sk.d}" stroke-width="2.4" fill="none" opacity=".75"/>`;
    s += `<path d="M-49 41 C-54 45 -51 51 -45 51.5" stroke="${sk.d}" stroke-width="2" fill="none" opacity=".6"/>`;
    s += `<path d="M-46 51.5 C-42 53 -38 53 -34 51.5" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".45"/>`;
    s += `<ellipse cx="-40" cy="50" rx="3.4" ry="1.7" fill="#3a1e14" opacity=".55"/><ellipse cx="-46" cy="43" rx="3" ry="2.4" fill="#fff" opacity=".22" filter="url(#rw2b1)"/>`;
    s += `<path d="M-34 54 C-34 57 -33 59 -32 60.5" stroke="${sk.d}" stroke-width="2.4" fill="none" opacity=".25" filter="url(#rw2b1)"/>`;
    // soft ink contour of the face's front edge
    s += `<path d="M-40 -88 C-56 -70 -64 -40 -66 -14 C-67 -8 -63 -4 -61 2 C-60 6 -62 10 -63 18 C-64 26 -62 36 -58 48 C-56 58 -52 70 -46 82 C-44 90 -40 97 -30 101 C-20 106 -6 104 8 98 C30 88 48 70 58 52" stroke="${INK}" stroke-width="1.8" fill="none" opacity=".4"/>`;
    // beard (drawn before the mouth, so the lips sit in it)
    if (o.beard) {
      const bl = o.beard === 'long' ? 1 : o.beard === 'full' ? .45 : 0;
      const by = 112 + bl * 120, wx = bl * 14;
      const bd = `M40 -8 C46 14 52 40 50 ${f1(66 + bl * 16)} C${f1(50 + wx)} ${f1(by - 64)} ${f1(26 + wx * .5)} ${f1(by - 14)} ${f1(-2)} ${f1(by)} C${f1(-26)} ${f1(by - 6)} ${f1(-52 - wx)} ${f1(by - 30)} ${f1(-60 - wx)} ${f1(by - 58)} C${f1(-66 - wx)} ${f1(by - 80)} -68 56 -64 28 C-60 36 -58 44 -54 52 C-46 50 -40 50 -34 53 C-26 50 -14 50 -4 54 C8 40 22 24 30 8 C33 2 36 -4 40 -8Z`;
      s += `<path d="${bd}" fill="${beardC}"/>`;
      const r = rnd(Math.round((o.x || 1) * 7 + (o.y || 3)));
      let st = '';
      for (let i = 0; i < 50 + bl * 60; i++) {
        const u = r(), x0 = lerp(-62 - wx, 46 + wx, u), y0 = lerp(30, by - 18, r());
        st += `<path d="M${f1(x0)} ${f1(y0)} q${f1((r() - .5) * 8)} ${f1(8 + r() * 14)} ${f1((r() - .5) * 6 + (x0 > -10 ? -3 : 3))} ${f1(14 + r() * 18)}" stroke="${r() > .5 ? o.beardHi || '#fff' : o.beardLo || '#000'}" stroke-width="${f1(1.2 + r() * 1.4)}" opacity="${f2(.14 + r() * .2)}" fill="none"/>`;
      }
      st += `<path d="M20 20 C40 60 30 ${f1(by - 30)} 0 ${f1(by)} L80 ${f1(by)} L80 0Z" fill="#000" opacity=".22" filter="url(#rw2b6)"/>`;
      s += `<g clip-path="url(#${id}b)">${st}</g><defs><clipPath id="${id}b"><path d="${bd}"/></clipPath></defs>`;
      s += `<path d="${bd}" stroke="${INK}" stroke-width="1.4" opacity=".25" fill="none"/>`;
    }
    // mouth
    const mo = e.mouth, sm = e.smile * 3;
    if (mo > .05) {
      const oh = 4 + mo * 16;
      s += `<path d="M-46 ${f1(64 - sm)} C-40 ${f1(62 - oh * .2)} -20 ${f1(61 - oh * .2)} -8 ${f1(63 - sm)} C-16 ${f1(64 + oh)} -38 ${f1(65 + oh)} -46 ${f1(64 - sm)}Z" fill="#4a1e18"/>`;
      s += `<path d="M-42 ${f1(63.5)} C-34 ${f1(62)} -20 ${f1(62)} -12 ${f1(63)} L-13 ${f1(65 + oh * .18)} C-24 ${f1(66 + oh * .15)} -34 ${f1(66 + oh * .15)} -41 ${f1(65.5 + oh * .1)}Z" fill="#efe4d6" opacity=".85"/>`;
      s += `<path d="M-46 ${f1(64 - sm)} C-40 ${f1(60 - oh * .2)} -34 ${f1(59 - oh * .2)} -30 ${f1(61 - oh * .2)} C-26 ${f1(59 - oh * .2)} -18 ${f1(59 - oh * .2)} -8 ${f1(63 - sm)} C-18 ${f1(62 - oh * .2)} -38 ${f1(62 - oh * .2)} -46 ${f1(64 - sm)}Z" fill="${sk.lip}"/>`;
      s += `<path d="M-42 ${f1(66 + oh)} C-34 ${f1(72 + oh)} -18 ${f1(71 + oh)} -12 ${f1(65 + oh * .8)} C-22 ${f1(67 + oh * 1.1)} -34 ${f1(67 + oh * 1.1)} -42 ${f1(66 + oh)}Z" fill="${sk.lip2}"/>`;
    } else {
      s += `<path d="M-46 ${f1(64 - sm)} C-40 61 -34 59.5 -30 61.5 C-26 59.5 -18 59.5 -8 ${f1(63 - sm)} C-18 65.5 -38 66.5 -46 ${f1(64 - sm)}Z" fill="${sk.lip}"/>`;
      s += `<path d="M-44 65.5 C-36 73 -18 73 -11 64.5 C-20 67.5 -36 67.5 -44 65.5Z" fill="${sk.lip2}"/><path d="M-36 68.5 C-30 70 -24 70 -20 68.5" stroke="#fff" stroke-width="1.6" opacity=".3" fill="none"/>`;
      s += `<path d="M-47 ${f1(64.5 - sm)} C-36 66.5 -20 66.5 -7 ${f1(63.5 - sm)}" stroke="#5a2a20" stroke-width="1.8" fill="none"/>`;
      s += `<path d="M-30 76 C-26 78 -22 78 -18 76" stroke="${sk.d}" stroke-width="3" opacity=".35" fill="none" filter="url(#rw2b1)"/>`;
    }
    if (o.beard) {
      s += `<path d="M-54 64 C-54 54 -44 49 -32 53 C-22 49 -8 50 2 60 C-4 64 -12 60 -18 59.5 C-26 58.5 -36 59 -44 62.5 C-48 65 -52 68 -54 64Z" fill="${beardC}"/>`;
      s += `<path d="M-48 58 q4 -3 8 -1 M-40 56 q4 -2 8 0 M-24 55 q5 -1 9 2 M-14 56 q5 0 9 3" stroke="${o.beardHi || '#fff'}" stroke-width="1.4" opacity=".3" fill="none"/>`;
    }
    // hair
    if (o.hairStyle !== 'none' && !o.cover) {
      if (o.hairStyle === 'wig') {
        s += `<path d="M-66 -54 C-64 -108 30 -128 80 -102 C104 -84 108 -30 104 20 L102 82 C80 88 56 88 34 82 C38 52 38 22 34 2 C30 -26 22 -48 4 -58 L-40 -62 C-52 -62 -60 -60 -66 -54Z" fill="${hairC}"/><path d="M-62 -58 C-40 -64 -10 -64 6 -58" stroke="#000" stroke-width="2" opacity=".3" fill="none"/>`;
        let st = ''; for (let i = 0; i < 14; i++) { const a = -50 + i * 10; st += `<path d="M${a} ${f1(-60 - Math.sin((i / 13) * 3) * 50)} C${a + 10} -40 ${a + 30} 0 ${a + 40} 40" stroke="#fff" stroke-width="1.5" opacity=".1" fill="none"/>`; }
        s += `<g clip-path="url(#${id}w)">${st}</g><defs><clipPath id="${id}w"><path d="M-66 -54 C-64 -108 30 -128 80 -102 C104 -84 108 -30 104 20 L102 82 C80 88 56 88 34 82 C38 52 38 22 34 2 C30 -26 22 -48 4 -58 L-40 -62 C-52 -62 -60 -60 -66 -54Z"/></clipPath></defs>`;
      } else {
        const hd = o.hairStyle === 'curly'
          ? 'M-62 -46 C-70 -70 -60 -96 -40 -108 C-30 -124 0 -128 20 -122 C40 -130 70 -116 80 -100 C98 -90 104 -60 98 -36 C102 -10 90 22 74 46 C70 40 64 30 62 14 C62 2 56 -8 48 -12 C44 -12 42 -10 42 -6 C42 6 42 14 40 20 L32 18 C30 4 30 -14 26 -26 C22 -42 10 -54 -8 -62 C-20 -68 -40 -70 -52 -62 C-58 -58 -60 -52 -62 -46Z'
          : 'M-62 -50 C-70 -92 -36 -122 8 -124 C60 -126 100 -94 98 -46 C98 -14 88 18 72 44 C68 40 64 30 62 16 C62 2 56 -8 48 -12 C44 -12 42 -10 42 -6 C42 6 42 14 40 18 L33 16 C31 2 32 -12 28 -24 C24 -34 18 -40 12 -44 C8 -52 0 -56 -8 -58 C-14 -66 -24 -68 -32 -64 C-40 -68 -52 -64 -56 -58 C-60 -56 -62 -54 -62 -50Z';
        s += `<path d="${hd}" fill="${hairC}"/>`;
        const r = rnd(11 + Math.round(o.y || 0)); let st = '';
        const curls = o.hairStyle === 'curly' ? 40 : 30;
        for (let i = 0; i < curls; i++) { const x0 = -50 + r() * 140, y0 = -110 + r() * 100; if (x0 < -40 && y0 > -60) continue; st += `<path d="M${f1(x0)} ${f1(y0)} q${f1(6 + r() * 6)} ${f1(-6 - r() * 4)} ${f1(12 + r() * 6)} ${f1(2)}" stroke="${r() > .45 ? '#fff' : '#000'}" stroke-width="${f1(1.4 + r() * 1.6)}" opacity="${f2(.1 + r() * .14)}" fill="none"/>`; }
        for (let i = 0; i < 26; i++) { const x0 = -50 + i * 5.6, y0 = -112 + Math.abs(i - 10) * 1.4; st += `<path d="M${f1(x0 + 20)} ${f1(y0)} C${f1(x0)} ${f1(y0 + 20)} ${f1(x0 - 14)} ${f1(y0 + 40)} ${f1(x0 - 24 - (i % 3) * 4)} ${f1(y0 + 56 + (i % 4) * 6)}" stroke="${o.hairHi || '#8a6040'}" stroke-width="${f1(1.6 + (i % 3) * .6)}" opacity="${f2(.18 + (i % 4) * .05)}" fill="none"/>`; }
        st += `<ellipse cx="0" cy="-96" rx="44" ry="14" fill="#fff" opacity=".1" filter="url(#rw2b3)"/>`;
        s += `<g clip-path="url(#${id}hh)">${st}</g><defs><clipPath id="${id}hh"><path d="${hd}"/></clipPath></defs>`;
        s += `<path d="M-58 -50 C-44 -64 -24 -66 -8 -60 C10 -52 24 -40 28 -24" stroke="${hairC}" stroke-width="4" fill="none" opacity=".5" filter="url(#rw2b1)"/>`;
      }
    }
    // tears: reddened rims, a glistening trail and a drop on the lit cheek
    if (e.tear > 0) {
      s += `<ellipse cx="2" cy="6" rx="22" ry="9" fill="${sk.r}" opacity="${f2(.28 * e.tear)}" filter="url(#rw2b3)"/><ellipse cx="-47" cy="8" rx="13" ry="7" fill="${sk.r}" opacity="${f2(.22 * e.tear)}" filter="url(#rw2b3)"/>`;
      if (e.tear > .5) s += `<path d="M-3 9 C-2 20 0 30 1 40" stroke="#fff" stroke-width="2.6" opacity=".55" fill="none" filter="url(#rw2b1)"/><path d="M1 37 C-2 42 -1.5 47 1.5 48 C4.5 47 5 42 1 37Z" fill="#f4fbff" opacity=".85"/><circle cx="0.6" cy="43" r="1.1" fill="#fff"/><path d="M-12 7.5 C-4 9.5 8 9 17 3" stroke="#fff" stroke-width="1.8" opacity=".7" fill="none"/>`;
    }
    if (o.rim) s += `<path d="M-40 -88 C-56 -70 -64 -40 -66 -14 C-67 -8 -63 -4 -61 2 C-60 6 -62 10 -63 18 C-64 26 -62 36 -58 48 C-56 58 -52 70 -46 82 C-44 90 -40 97 -30 101" stroke="${o.rim}" stroke-width="4" fill="none" opacity=".75" filter="url(#rw2b1)"/>`;
    if (o.circlet) s += `<path d="M-60 -60 C-30 -76 20 -80 56 -66 C70 -60 82 -50 90 -40" stroke="#c8961e" stroke-width="8" fill="none"/><path d="M-60 -62 C-30 -78 20 -82 56 -68" stroke="#ffe8a0" stroke-width="2.4" fill="none" opacity=".8"/>`;
    // headcloth, front layer
    if (o.cover) {
      const cv = o.cover;
      const fd = 'M-66 -62 C-60 -104 34 -122 84 -86 C106 -62 110 0 106 60 C106 110 114 160 122 210 C104 222 76 224 60 214 C58 170 54 128 52 92 C50 50 50 10 44 -24 C36 -50 -20 -62 -66 -62Z';
      s += `<path d="${fd}" fill="${cv.c1}"/>`;
      if (cv.c2) { let st = ''; for (let i = 0; i < 6; i++) st += `<path d="M${-60 + i * 30} -130 C${-40 + i * 30} -60 ${30 + i * 16} 40 ${60 + i * 12} 220" stroke="${cv.c2}" stroke-width="${i % 2 ? 4 : 9}" fill="none" opacity=".7"/>`; s += `<g clip-path="url(#${id}f)">${st}</g><defs><clipPath id="${id}f"><path d="${fd}"/></clipPath></defs>`; }
      s += `<path d="M44 -24 C50 10 50 50 52 92 C54 128 58 170 60 214" stroke="${INK}" stroke-width="2" opacity=".35" fill="none"/>`;
      s += `<path d="M40 -10 C60 20 64 80 70 120 C74 160 80 190 84 212" stroke="#000" stroke-width="10" opacity=".18" fill="none" filter="url(#rw2b3)"/>`;
      s += `<path d="M-60 -92 C-20 -118 50 -112 84 -80" stroke="#fff" stroke-width="10" opacity=".14" fill="none" filter="url(#rw2b3)"/>`;
      if (cv.band) s += `<path d="M-68 -60 C-40 -72 0 -76 40 -64 C54 -60 66 -54 74 -48" stroke="${cv.band}" stroke-width="9" fill="none"/><path d="M-68 -63 C-40 -75 0 -79 40 -67" stroke="#fff" stroke-width="2" opacity=".25" fill="none"/>`;
    }
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) scale(${f2((o.dir || -1) * -(o.s || 1))} ${f2(o.s || 1)})${o.tilt ? ` rotate(${f2(o.tilt)} 10 110)` : ''}">${d}${s}</g>`;
  }


  // ───────── hands (local: wrist at 0,0, pointing +x; ~130 units long) ─────────
  function hand(type, sk, o = {}) {
    const ln = `stroke="${INK}" stroke-width="2.2" stroke-opacity=".5"`;
    let s = '';
    const fing = (pts, w) => { const d = `M${pts.map(q => q.map(f1).join(' ')).join(' L')}`; return `<path d="${d}" stroke="${INK}" stroke-opacity=".55" stroke-width="${f1(w + 4)}" fill="none"/><path d="${d}" stroke="${sk.b}" stroke-width="${f1(w)}" fill="none"/>`; };
    if (type === 'fist') { // gripping something vertical at x≈46
      s += `<path d="M-6 -26 C20 -34 56 -36 74 -24 C86 -14 86 18 74 30 C56 40 20 36 -6 26Z" fill="${sk.b}" ${ln}/>`;
      s += `<path d="M44 -30 C54 -20 56 -4 50 4 M60 -26 C70 -14 70 2 64 10 M70 -16 C78 -4 78 10 72 18" stroke="${sk.d}" stroke-width="2.4" fill="none" opacity=".7"/>`;
      s += `<path d="M6 -24 C24 -40 50 -44 58 -34 C60 -28 52 -24 44 -24 C30 -22 20 -18 10 -14Z" fill="${sk.l}" ${ln}/>`;
      s += `<path d="M-6 10 C20 20 50 28 74 26" stroke="${sk.d}" stroke-width="6" opacity=".35" fill="none" filter="url(#rw2b3)"/>`;
    } else if (type === 'cup') { // palm up, fingers together, slight cup (side view)
      s += `<path d="M-6 -16 C30 -18 70 -16 104 -14 C120 -13 128 -6 124 2 C110 14 70 24 30 24 C10 24 -4 18 -6 12Z" fill="${sk.b}" ${ln}/>`;
      s += `<path d="M40 -15 C70 -20 100 -22 116 -16" stroke="${sk.d}" stroke-width="2" fill="none" opacity=".6"/>`;
      s += `<path d="M20 -14 C36 -28 56 -32 66 -28 C70 -24 64 -20 56 -19 C44 -16 34 -12 26 -8Z" fill="${sk.l}" ${ln}/>`;
      s += `<path d="M0 12 C40 22 90 14 120 0" stroke="${sk.d}" stroke-width="6" opacity=".3" fill="none" filter="url(#rw2b3)"/>`;
    } else if (type === 'bless') { // raised open palm facing out, fingers up (+x is up the fingers)
      s += `<path d="M-4 -26 C24 -30 52 -30 62 -24 L66 22 C50 30 20 30 -4 26Z" fill="${sk.b}" ${ln}/>`;
      [[-20, 118, 13], [-6, 132, 13], [8, 128, 12.5], [21, 112, 11]].forEach(([y, len, w]) => { s += fing([[60, y], [len * .72, y * 1.08], [len, y * 1.12]], w); });
      s += fing([[18, 26], [40, 40], [58, 44]], 14);
      s += `<ellipse cx="34" cy="0" rx="26" ry="20" fill="${sk.l}" opacity=".35" filter="url(#rw2b3)"/>`;
    } else if (type === 'flat') { // palm laid flat (on the chest, a shoulder, a table), fingers together
      s += `<path d="M-4 -24 C30 -30 60 -28 76 -22 C100 -20 124 -16 138 -8 C146 -2 144 8 134 10 C110 14 90 16 70 22 C40 30 14 30 -4 24Z" fill="${sk.b}" ${ln}/>`;
      s += `<path d="M76 -10 C100 -8 120 -4 136 0 M74 4 C96 6 116 6 132 6" stroke="${sk.d}" stroke-width="2" fill="none" opacity=".55"/>`;
      s += `<path d="M18 -22 C40 -40 62 -46 76 -42 C80 -38 74 -32 64 -30 C48 -26 34 -20 24 -14Z" fill="${sk.l}" ${ln}/>`;
      s += `<path d="M0 14 C40 24 90 18 130 8" stroke="${sk.d}" stroke-width="7" opacity=".3" fill="none" filter="url(#rw2b3)"/>`;
    } else if (type === 'open') { // reaching / relaxed open hand, fingers slightly curled
      s += `<path d="M-4 -24 C24 -28 52 -26 66 -18 L70 20 C52 28 20 28 -4 24Z" fill="${sk.b}" ${ln}/>`;
      [[-15, 120, 12], [-3, 130, 12], [9, 124, 11.5], [20, 108, 10]].forEach(([y, len, w]) => { s += fing([[62, y], [len * .75, y * 1.05], [len, y * 1.05 + 10]], w); });
      s += fing([[16, -22], [48, -40], [68, -44]], 13);
    } else { // 'rest': hanging, fingers curled
      s += `<path d="M-4 -22 C24 -26 50 -24 66 -16 C84 -8 92 8 84 22 C70 32 30 30 -4 22Z" fill="${sk.b}" ${ln}/>`;
      s += `<path d="M60 -12 C76 -2 80 10 74 20 M48 -14 C62 -4 66 10 60 22" stroke="${sk.d}" stroke-width="2.2" fill="none" opacity=".6"/>`;
      s += fing([[14, -20], [40, -30], [58, -26]], 12);
    }
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) rotate(${f2(o.a || 0)}) scale(${f2(o.s || 1)} ${f2((o.s || 1) * (o.flip ? -1 : 1))})">${s}</g>`;
  }
  // a tapered limb (sleeve or bare arm) through shoulder A, elbow B, wrist C
  function limb(A, B, C, wa, wb, wc, fill, o = {}) {
    const id = nid('l');
    const nrm = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const n1 = nrm(A, B), n2 = nrm(B, C), nb = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2];
    const L = (p, n, w) => [p[0] + n[0] * w / 2, p[1] + n[1] * w / 2], Rr = (p, n, w) => [p[0] - n[0] * w / 2, p[1] - n[1] * w / 2];
    const a1 = L(A, n1, wa), b1 = L(B, nb, wb), c1 = L(C, n2, wc), a2 = Rr(A, n1, wa), b2 = Rr(B, nb, wb), c2 = Rr(C, n2, wc);
    const d = `M${f1(a1[0])} ${f1(a1[1])} Q${f1(b1[0])} ${f1(b1[1])} ${f1(c1[0])} ${f1(c1[1])} L${f1(c2[0])} ${f1(c2[1])} Q${f1(b2[0])} ${f1(b2[1])} ${f1(a2[0])} ${f1(a2[1])}Z`;
    let s = `<path d="${d}" fill="${fill}"/>`;
    if (o.shade) s += `<g clip-path="url(#${id})"><path d="M${f1(a2[0])} ${f1(a2[1])} Q${f1(b2[0])} ${f1(b2[1])} ${f1(c2[0])} ${f1(c2[1])}" stroke="${o.shade}" stroke-width="${f1(wb * .7)}" opacity=".45" fill="none" filter="url(#rw2b6)"/><path d="M${f1(a1[0])} ${f1(a1[1])} Q${f1(b1[0])} ${f1(b1[1])} ${f1(c1[0])} ${f1(c1[1])}" stroke="#fff" stroke-width="${f1(wb * .3)}" opacity=".14" fill="none" filter="url(#rw2b6)"/></g><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>`;
    if (o.open) s += `<path d="M${f1(c1[0])} ${f1(c1[1])} L${f1(c2[0])} ${f1(c2[1])}" stroke="${o.open}" stroke-width="12" opacity=".6"/>`;
    s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-opacity=".4"/>`;
    return s;
  }
  // ───────── a standing robed figure, 3/4 view ─────────
  // Local units = head units (head 208 tall), figure ≈ 1460 tall, feet at y=0, facing LEFT (dir=+1 mirrors).
  // o: x,y (feet), s (px per unit), dir, robe {c1, c2, pat:'stripes'|'zig'|'band', pc:[...], hem, trim}, kilt (Egyptian: bare chest + linen kilt),
  //    mantle {c1,c2,edge}, sash, collar (gold broad collar), head {...head() options}, back (seen from behind),
  //    arms {near:{e,w,hand,ha,hs,flip,bare}, far:{...}}, stride, hold (svg between body and near arm), front (svg on top)
  function figure(o) {
    const id = nid('f'), sk = (o.head && o.head.skin) || SKIN.canaan, rb = o.robe || { c1: '#b9946a' };
    const hem = rb.hem === undefined ? -40 : rb.hem, st = o.stride || 0, c2 = rb.c2 || '#000';
    const kilt = !!o.kilt, legs = hem < -200;
    let s = '';
    // silhouette: sloping shoulders, chest, gathered waist, flared skirt
    const top = `M-36 -1212 C-70 -1204 -104 -1186 -124 -1150 C-140 -1120 -146 -1060 -142 -1000 C-140 -930 -132 -840 -124 -770`;
    const skirt = `C${f1(-150 - st * 30)} -600 ${f1(-180 - st * 40)} ${f1(Math.max(-400, hem - 300))} ${f1(-200 - st * 46)} ${f1(hem + 6)} C-110 ${f1(hem + 26)} 90 ${f1(hem + 34)} ${f1(222 + st * 30)} ${f1(hem + 16)} C${f1(206 + st * 20)} ${f1(Math.max(-400, hem - 300))} 170 -600 146 -770`;
    const up = `C156 -850 172 -960 172 -1060 C172 -1120 154 -1164 112 -1190 C80 -1208 30 -1218 -36 -1212Z`;
    const robeD = top + ' ' + skirt + ' ' + up;
    const torsoD = `M-30 -1214 C-70 -1206 -110 -1190 -130 -1150 C-146 -1110 -140 -1040 -128 -980 C-118 -920 -112 -860 -110 -790 L136 -790 C140 -860 150 -940 160 -1000 C172 -1060 168 -1130 140 -1170 C110 -1200 50 -1218 -30 -1214Z`;
    const kiltD = `M-128 -800 C-40 -780 60 -780 150 -800 C${f1(170 + st * 20)} -620 ${f1(196 + st * 30)} -480 ${f1(206 + st * 30)} ${f1(hem + 10)} C100 ${f1(hem + 30)} -80 ${f1(hem + 24)} ${f1(-180 - st * 40)} ${f1(hem + 4)} C${f1(-160 - st * 30)} -500 -140 -640 -128 -800Z`;
    // legs and feet
    const foot = (x, y, a, near) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(a)})"><path d="M28 -34 C8 -38 -40 -28 -76 -12 C-88 -6 -86 6 -72 8 L36 8 C44 0 40 -26 28 -34Z" fill="${near ? sk.b : sk.d}"/><path d="M-82 9 L42 9" stroke="#5a3a22" stroke-width="8"/><path d="M-34 -24 L-12 8 M8 -32 L-2 8" stroke="#5a3a22" stroke-width="5" opacity=".9"/></g>`;
    const calf = (x0, x1, near) => { // knee (x0, under the hem) to ankle (x1, -40): shin in front, calf muscle behind
      const y0 = hem + 20, L = Math.hypot(x1 - x0, -40 - y0), ang = Math.atan2(-40 - y0, x1 - x0) * 180 / Math.PI - 90;
      const d = `M-34 0 C-42 ${f1(L * .3)} -30 ${f1(L * .72)} -20 ${f1(L)} L22 ${f1(L)} C30 ${f1(L * .74)} 54 ${f1(L * .36)} 40 0Z`;
      return `<g transform="translate(${f1(x0)} ${f1(y0)}) rotate(${f2(ang)})"><path d="${d}" fill="${near ? sk.b : sk.d}" stroke="${INK}" stroke-width="2" stroke-opacity=".35"/>` + (near ? `<path d="M30 ${f1(L * .1)} C44 ${f1(L * .36)} 28 ${f1(L * .7)} 16 ${f1(L * .95)}" stroke="${sk.d}" stroke-width="14" opacity=".45" fill="none" filter="url(#rw2b3)"/><path d="M-26 ${f1(L * .1)} C-32 ${f1(L * .4)} -24 ${f1(L * .7)} -16 ${f1(L * .9)}" stroke="#fff" stroke-width="8" opacity=".18" fill="none" filter="url(#rw2b3)"/>` : '') + `</g>`;
    };
    const fx = -86 - st * 120, nx = 50 + st * 100;
    if (legs) s += calf(-70 - st * 40, fx + 10, false) + calf(60 + st * 30, nx - 6, true);
    s += foot(fx, -6, -st * 8, false) + foot(nx, 4, st * 6, true);
    // far arm (behind the body)
    const arm = (a, near) => {
      if (!a) return '';
      const A = near ? [124, -1128] : [-100, -1120];
      const bare = a.bare || (kilt && !a.sleeve);
      const capC = bare ? sk.b : (a.sleeve || rb.c1);
      let g = `<ellipse cx="${A[0] + (near ? 6 : -4)}" cy="${A[1] + 18}" rx="${bare ? 50 : 62}" ry="${bare ? 58 : 70}" fill="${capC}"/>`;
      g += bare ? limb(A, a.e, a.w, 88, 66, 46, sk.b, { shade: sk.d }) : limb(A, a.e, a.w, 118, 102, a.wide || 104, a.sleeve || rb.c1, { shade: c2, open: c2 });
      if (near) g += `<path d="M${A[0] - 50} ${A[1] - 30} C${A[0] - 20} ${A[1] - 58} ${A[0] + 40} ${A[1] - 50} ${A[0] + 62} ${A[1] + 10}" stroke="${INK}" stroke-width="2.2" stroke-opacity=".4" fill="none"/>`;
      if (a.band) g += `<path d="M${f1(a.w[0] - 22)} ${f1(a.w[1] - 30)} L${f1(a.w[0] + 22)} ${f1(a.w[1] + 30)}" stroke="${a.band}" stroke-width="14"/>`;
      if (a.hand) g += hand(a.hand, sk, { x: a.w[0], y: a.w[1], a: a.ha || 0, s: a.hs || 1, flip: a.flip });
      return g;
    };
    s += arm(o.arms && o.arms.far, false);
    s += `<defs><clipPath id="${id}r"><path d="${robeD}"/></clipPath><linearGradient id="${id}sh" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient></defs>`;
    if (kilt) {
      // bare torso (skin) with soft modelling, then the linen kilt
      s += `<path d="${torsoD}" fill="${sk.b}"/><g clip-path="url(#${id}t)"><path d="M70 -1120 C120 -1000 126 -880 104 -780 L220 -760 L220 -1220Z" fill="${sk.d}" opacity=".6" filter="url(#rw2b12)"/><ellipse cx="-40" cy="-1060" rx="70" ry="50" fill="#fff" opacity=".13" filter="url(#rw2b12)"/><path d="M-120 -990 C-60 -960 60 -958 150 -990" stroke="${sk.d}" stroke-width="16" opacity=".22" fill="none" filter="url(#rw2b6)"/><ellipse cx="0" cy="-860" rx="6" ry="9" fill="${sk.d}" opacity=".5"/></g><defs><clipPath id="${id}t"><path d="${torsoD}"/></clipPath></defs><path d="${torsoD}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-opacity=".4"/>`;
      s += `<path d="${kiltD}" fill="${rb.c1}"/><g clip-path="url(#${id}k)"><path d="M-40 -790 L-80 ${f1(hem + 30)} M0 -790 L-20 ${f1(hem + 30)} M40 -790 L40 ${f1(hem + 30)} M80 -790 L110 ${f1(hem + 30)} M120 -790 L170 ${f1(hem + 30)}" stroke="${c2}" stroke-width="4" opacity=".35"/><path d="M60 -780 L-10 ${f1(hem + 30)} L120 ${f1(hem + 30)}Z" fill="#fff" opacity=".35"/><rect x="-300" y="-900" width="600" height="900" fill="url(#${id}sh)"/></g><defs><clipPath id="${id}k"><path d="${kiltD}"/></clipPath></defs><path d="${kiltD}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-opacity=".4"/>`;
      s += `<path d="M-130 -806 C-40 -784 60 -784 152 -806" stroke="${o.sash || rb.c2 || '#d8c8a0'}" stroke-width="18" fill="none"/>`;
    } else {
      s += `<path d="${robeD}" fill="${rb.c1}"/>`;
      let inner = '';
      if (rb.pat === 'stripes') { const pc = rb.pc || ['#7a3b2a', '#e9dcc0']; for (let i = -6; i < 8; i++) inner += `<path d="M${i * 56} -1260 C${i * 58 + 6} -900 ${i * 62 - 4} -700 ${i * 74 - 10} 40" stroke="${pc[(i + 12) % pc.length]}" stroke-width="${i % 3 === 0 ? 20 : 8}" fill="none" opacity=".8"/>`; }
      if (rb.pat === 'zig') { const pc = rb.pc || ['#b8402e', '#2e4f8a', '#efe6d0']; for (let j = 0; j < 10; j++) { const y = -1160 + j * 118; let d = `M-260 ${y}`; for (let x = -260; x <= 280; x += 36) d += ` L${x + 18} ${y + (Math.round(x / 36) % 2 ? 18 : -18)}`; inner += `<path d="${d}" stroke="${pc[j % pc.length]}" stroke-width="11" fill="none" opacity=".8"/><path d="M-260 ${y + 40} H280" stroke="${pc[(j + 1) % pc.length]}" stroke-width="7" opacity=".65"/>`; } }
      if (rb.pat === 'band') { const pc = rb.pc || ['#8a3a2a']; inner += `<path d="M-300 ${f1(hem - 60)} C-100 ${f1(hem - 40)} 100 ${f1(hem - 30)} 300 ${f1(hem - 50)}" stroke="${pc[0]}" stroke-width="30" fill="none"/><path d="M-300 ${f1(hem - 96)} C-100 ${f1(hem - 76)} 100 ${f1(hem - 66)} 300 ${f1(hem - 86)}" stroke="${pc[1] || pc[0]}" stroke-width="8" fill="none"/>`; }
      if (rb.pleats) for (let i = -8; i < 10; i++) inner += `<path d="M${i * 22} -760 C${i * 24} -500 ${i * 27} -300 ${i * 30} ${f1(hem + 20)}" stroke="${c2}" stroke-width="2.4" opacity=".28" fill="none"/>`;
      // drapery: folds converge on the belt, light on the front edge
      const fy = hem + 10;
      inner += `<g fill="none" stroke="${c2}" opacity=".4" filter="url(#rw2b6)"><path d="M-50 -740 C-70 -500 -100 -260 -124 ${f1(fy)}" stroke-width="22"/><path d="M80 -740 C92 -500 110 -260 136 ${f1(fy)}" stroke-width="26"/><path d="M14 -720 C16 -460 8 -260 2 ${f1(fy)}" stroke-width="12"/><path d="M110 -1150 C60 -1000 40 -900 30 -800" stroke-width="14"/><path d="M-80 -1100 C-40 -980 -20 -880 -10 -800" stroke-width="10"/></g>`;
      inner += `<g fill="none" stroke="#fff" opacity=".2" filter="url(#rw2b3)"><path d="M-90 -720 C-112 -480 -140 -250 -160 ${f1(fy)}" stroke-width="14"/><path d="M40 -720 C50 -480 60 -250 66 ${f1(fy)}" stroke-width="10"/><path d="M-100 -1120 C-110 -1000 -110 -900 -104 -800" stroke-width="12"/></g>`;
      inner += `<rect x="-300" y="-1300" width="600" height="1400" fill="url(#${id}sh)"/>`;
      inner += `<path d="M-300 ${f1(hem - 20)} H300 V${f1(hem + 60)} H-300Z" fill="${c2}" opacity=".25" filter="url(#rw2b6)"/>`;
      s += `<g clip-path="url(#${id}r)">${inner}</g>`;
      s += `<path d="${robeD}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-opacity=".45"/>`;
      if (o.sash) s += `<path d="M-128 -800 C-40 -778 60 -778 150 -802 L148 -738 C60 -718 -40 -718 -124 -740Z" fill="${o.sash}" stroke="${INK}" stroke-width="2" stroke-opacity=".4"/><path d="M-126 -770 C-40 -750 60 -750 150 -772" stroke="#fff" stroke-width="5" opacity=".2" fill="none"/><path d="M96 -744 C102 -690 98 -630 106 -570 M116 -744 C126 -694 124 -644 132 -594" stroke="${o.sash}" stroke-width="16" fill="none"/>`;
    }
    if (o.mantle) { const m = o.mantle; const md = `M150 -1150 C176 -1100 186 -900 194 -700 C200 -560 206 -400 210 -280 L124 -250 C64 -420 4 -640 -116 -900 C-90 -1000 -40 -1100 20 -1176 C60 -1192 120 -1184 150 -1150Z`; s += `<path d="${md}" fill="${m.c1}"/><g clip-path="url(#${id}m)"><path d="M136 -1120 C116 -900 86 -700 46 -520 M84 -1150 C44 -1000 4 -900 -56 -820 M170 -1000 C170 -800 180 -600 190 -400" stroke="${m.c2 || '#000'}" stroke-width="18" opacity=".35" fill="none" filter="url(#rw2b6)"/><path d="M110 -1170 C150 -1100 160 -900 170 -700" stroke="#fff" stroke-width="12" opacity=".15" fill="none" filter="url(#rw2b3)"/></g><defs><clipPath id="${id}m"><path d="${md}"/></clipPath></defs><path d="${md}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-opacity=".4"/>`; if (m.edge) s += `<path d="M-116 -900 C4 -640 64 -420 124 -250" stroke="${m.edge}" stroke-width="12" fill="none"/>`; }
    // neck, collar, head
    if (!o.back) s += `<path d="M-36 -1290 C-38 -1250 -40 -1226 -44 -1196 L54 -1190 C50 -1222 50 -1250 52 -1300Z" fill="${sk.b}"/><path d="M-36 -1290 C-38 -1250 -40 -1226 -44 -1196 L54 -1190 C50 -1222 50 -1250 52 -1300Z" fill="${sk.d}" opacity=".5"/>`;
    if (!kilt) s += `<path d="M-62 -1210 C-30 -1184 30 -1180 82 -1204" stroke="${rb.trim || c2}" stroke-width="12" fill="none" opacity=".55"/>`;
    if (o.collar) s += broadCollar(10, -1196, 1);
    if (o.behind) s += o.behind;
    if (o.back) s += backHead(Object.assign({ x: -4, y: -1350, s: 1 }, o.head || {}));
    else s += head(Object.assign({ x: -10, y: -1350, s: 1, neck: false }, o.head || {}));
    if (o.hold) s += o.hold;
    s += arm(o.arms && o.arms.near, true);
    if (o.front) s += o.front;
    const sc = o.s || .3;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f2((o.dir || -1) * -sc)} ${f2(sc)})">${s}</g>`;
  }
  // Egyptian broad collar (wesekh): rows of gold, carnelian, lapis and faience beads
  function broadCollar(x, y, k, o = {}) {
    const G = '#c89a3a', rows = o.rows || [G, '#45587a', G, '#8e4a3c', G, '#4f776c', G]; // muted gold, lapis, carnelian, faience (series colour standard)
    let s = '';
    rows.forEach((c, i) => {
      const r = 44 + i * 11, d = `M${-r * 1.25} ${-8 + i * 1.5} C${-r} ${f1(r * .9)} ${r} ${f1(r * .9)} ${r * 1.25} ${-8 + i * 1.5}`;
      s += `<path d="${d}" stroke="${c}" stroke-width="10" fill="none"/>`;
      s += `<path d="${d}" stroke="${c === G ? '#f6e4b0' : '#000'}" stroke-width="3" fill="none" opacity="${c === G ? .5 : .22}" stroke-dasharray="3 6"/>`;
    });
    const r = 44 + rows.length * 11; for (let i = 0; i < 19; i++) { const u = i / 18, a = Math.PI * (.08 + .84 * u); s += `<path d="M${f1(-Math.cos(a) * r * 1.2)} ${f1(Math.sin(a) * r * .82 - 6)} l0 13" stroke="#b88a34" stroke-width="6" stroke-linecap="round"/>`; }
    s += `<path d="M-56 -6 C-42 40 42 40 56 -6" stroke="${INK}" stroke-width="2" opacity=".25" fill="none"/><path d="M${-r * 1.24} -4 C${-r} ${f1(r * .98)} ${r} ${f1(r * .98)} ${r * 1.24} -4" stroke="${INK}" stroke-width="2" opacity=".3" fill="none"/>`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${s}</g>`;
  }
  // the back of a head (for figures seen from behind)
  function backHead(o) {
    const hairC = o.hair || '#3a2418';
    let s = `<path d="M-74 -40 C-80 -110 70 -120 80 -40 C86 10 70 70 40 100 L-40 100 C-70 70 -78 10 -74 -40Z" fill="${hairC}"/>`;
    if (o.cover) s = `<path d="M-90 -50 C-90 -130 90 -130 92 -50 C96 30 110 120 130 200 L-130 200 C-110 120 -94 30 -90 -50Z" fill="${o.cover.c1}"/><path d="M-60 -100 C-20 -60 20 -60 60 -100" stroke="${o.cover.band || '#000'}" stroke-width="10" opacity=".7" fill="none"/>` + (o.cover.c2 ? `<path d="M-30 -116 C-30 0 -40 100 -50 200 M30 -116 C30 0 40 100 50 200" stroke="${o.cover.c2}" stroke-width="10" opacity=".6" fill="none"/>` : '');
    s += `<path d="M-70 -60 C-40 -110 40 -110 70 -60" stroke="#fff" stroke-width="10" opacity=".12" fill="none"/>`;
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) scale(${f2(o.s || 1)})">${s}</g>`;
  }
  // ───────── a donkey, side view (local: hooves at y=0, facing LEFT, withers ≈ 650 tall: use s ≈ 1.45 × the riders' figure s) ─────────
  // o: x,y,s,dir, earNear:false omits the near ear (a Live layer flicks it with RW.kit2.donkeyEar), headDown 0..1, pack {c1,c2,full}, lead [x,y]
  function donkey(o) {
    const c = o.col || '#8e8072', cl = '#e2d8ca', cd = '#61574c', hd = o.headDown || 0;
    let s = '';
    const legF = (x, dx, col) => `<path d="M${x - 50} -440 C${x - 46} -330 ${x - 34 + dx} -260 ${x - 30 + dx} -220 C${x - 28 + dx} -150 ${x - 24 + dx} -80 ${x - 24 + dx} -44 L${x + 14 + dx} -44 C${x + 14 + dx} -80 ${x + 12 + dx} -150 ${x + 10 + dx} -220 C${x + 14 + dx} -270 ${x + 30} -350 ${x + 40} -430Z" fill="${col}"/><path d="M${x - 30 + dx} -46 L${x + 18 + dx} -46 L${x + 22 + dx} 0 L${x - 36 + dx} 0Z" fill="#2e2620"/><path d="M${x - 26 + dx} -110 L${x + 12 + dx} -110 L${x + 14 + dx} -46 L${x - 26 + dx} -46Z" fill="${cl}" opacity=".35"/>`;
    const legH = (x, dx, col) => `<path d="M${x - 70} -560 C${x - 60} -440 ${x - 10} -330 ${x + 20 + dx} -250 C${x + 26 + dx} -200 ${x + 4 + dx} -120 ${x + 2 + dx} -44 L${x + 38 + dx} -44 C${x + 40 + dx} -120 ${x + 54 + dx} -200 ${x + 50 + dx} -260 C${x + 70} -340 ${x + 84} -450 ${x + 74} -560Z" fill="${col}"/><path d="M${x + dx} -46 L${x + 42 + dx} -46 L${x + 46 + dx} 0 L${x - 6 + dx} 0Z" fill="#2e2620"/>`;
    s += legF(-170, -10, cd) + legH(300, 20, cd);
    s += `<path d="M370 -590 C408 -520 412 -420 404 -320" stroke="${cd}" stroke-width="16" fill="none"/><path d="M404 -330 C390 -296 406 -264 420 -276 C426 -300 418 -326 404 -330Z" fill="#3a3028"/>`;
    // body barrel
    s += `<path d="M-280 -470 C-306 -560 -250 -650 -150 -656 C0 -636 120 -628 240 -646 C330 -656 386 -600 384 -520 C382 -456 350 -400 296 -380 C200 -340 0 -330 -160 -342 C-236 -352 -266 -406 -280 -470Z" fill="${c}"/>`;
    s += `<path d="M-250 -420 C-120 -360 120 -350 320 -392 C312 -360 270 -342 210 -336 C60 -324 -80 -326 -190 -346 C-230 -360 -246 -384 -250 -420Z" fill="${cl}" opacity=".85"/>`;
    s += `<path d="M-200 -640 C-60 -646 120 -640 330 -630" stroke="#fff" stroke-width="22" opacity=".12" fill="none" filter="url(#rw2b6)"/><path d="M-160 -380 C0 -350 200 -350 330 -400" stroke="#000" stroke-width="30" opacity=".12" fill="none" filter="url(#rw2b6)"/>`;
    s += `<path d="M-150 -652 C0 -634 120 -630 250 -644" stroke="${cd}" stroke-width="8" opacity=".55" fill="none"/><path d="M-176 -640 C-166 -580 -160 -520 -168 -460" stroke="${cd}" stroke-width="12" opacity=".5" fill="none"/>`;
    // neck and head (tilts down to graze/eat with headDown)
    s += `<g transform="rotate(${f2(-hd * 38)} -230 -560)">`;
    s += `<path d="M-150 -650 C-230 -700 -330 -790 -392 -826 L-444 -640 C-390 -566 -320 -500 -280 -462Z" fill="${c}"/><path d="M-150 -656 C-230 -710 -330 -796 -388 -834" stroke="#3a3028" stroke-width="24" fill="none"/>`;
    s += `<path d="M-400 -822 C-338 -872 -322 -1010 -332 -1070 C-352 -1040 -380 -920 -414 -830Z" fill="${cd}"/>`; // far ear
    s += `<path d="M-396 -816 C-452 -792 -562 -702 -614 -628 C-642 -592 -638 -548 -604 -530 C-580 -520 -548 -528 -520 -550 C-490 -572 -444 -604 -424 -644 C-404 -684 -380 -764 -396 -816Z" fill="${c}"/>`;
    s += `<path d="M-588 -628 C-618 -612 -640 -586 -634 -560 C-628 -534 -598 -524 -570 -534 C-556 -546 -560 -590 -588 -628Z" fill="${cl}"/><ellipse cx="-618" cy="-584" rx="8" ry="6" fill="#2e2620" transform="rotate(-40 -618 -584)"/><path d="M-628 -552 C-610 -544 -592 -544 -576 -550" stroke="#4a3a30" stroke-width="3" fill="none"/>`;
    s += `<path d="M-430 -800 C-470 -760 -540 -690 -600 -620" stroke="#fff" stroke-width="16" opacity=".14" fill="none" filter="url(#rw2b3)"/>`;
    s += `<path d="M-470 -640 C-470 -600 -450 -580 -430 -580" stroke="#000" stroke-width="20" opacity=".12" fill="none" filter="url(#rw2b6)"/>`;
    s += `<ellipse cx="-478" cy="-742" rx="15" ry="11" fill="${cl}" opacity=".55"/><ellipse cx="-480" cy="-742" rx="8.5" ry="7.5" fill="#1e1814"/><circle cx="-483" cy="-745" r="3" fill="#fff" opacity=".8"/>`;
    s += `<path d="M-430 -800 C-470 -770 -540 -700 -560 -650 L-540 -640 L-470 -650 C-450 -680 -420 -740 -430 -800 M-560 -650 L-600 -620" stroke="#6a3a22" stroke-width="9" fill="none"/>`;
    if (o.earNear !== false) s += donkeyEar(0);
    if (o.lead) s += `<path d="M-596 -622 Q${f1((o.lead[0] - 596) / 2 - 150)} ${f1(Math.max(o.lead[1], -600) + 160)} ${f1(o.lead[0])} ${f1(o.lead[1])}" stroke="#6a3a22" stroke-width="7" fill="none"/>`;
    s += `</g>`;
    s += legF(-130, 10, c) + legH(330, -6, c);
    if (o.pack) s += `<path d="M-130 -640 C-40 -680 120 -680 210 -640 L224 -470 C120 -440 -60 -440 -146 -470Z" fill="${o.pack.c1}" stroke="${INK}" stroke-width="3" stroke-opacity=".4"/><path d="M-138 -560 C-40 -540 120 -540 216 -560" stroke="${o.pack.c2}" stroke-width="16" fill="none"/><path d="M-110 -630 C-70 -590 -60 -530 -70 -470 M184 -630 C174 -590 174 -530 184 -476" stroke="#000" stroke-width="10" opacity=".15" fill="none"/>` + (o.pack.full ? `<path d="M-160 -640 C-220 -620 -236 -470 -180 -410 L-108 -420 C-130 -500 -124 -590 -104 -640Z M244 -640 C300 -620 316 -470 260 -410 L188 -420 C210 -500 204 -590 184 -640Z" fill="${o.pack.c2}" stroke="${INK}" stroke-width="3" stroke-opacity=".4"/>` : '');
    const sc = o.s || .4;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f2((o.dir || -1) * -sc)} ${f2(sc)})">${s}</g>`;
  }
  // near ear of the donkey (rot in degrees; root at the poll)
  function donkeyEar(rot) { return `<g transform="rotate(${f2(rot)} -396 -826)"><path d="M-410 -820 C-430 -900 -420 -1010 -396 -1074 C-366 -1020 -360 -900 -380 -816Z" fill="#8e8072" stroke="#61574c" stroke-width="3"/><path d="M-400 -850 C-406 -920 -402 -990 -394 -1030" stroke="#e8dccc" stroke-width="9" opacity=".7" fill="none"/><path d="M-398 -1050 C-392 -1066 -388 -1072 -394 -1076" stroke="#2e2620" stroke-width="10"/></g>`; }
  // a small leather pouch of silver (local: base at 0,0, ~120 units tall)
  function pouchS(o = {}) {
    const c = o.c || '#8a5a34';
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) rotate(${f2(o.a || 0)}) scale(${f2(o.s || 1)})"><path d="M-50 -60 C-70 -30 -64 0 -40 8 C-10 16 20 16 44 6 C66 -6 66 -40 46 -64 C30 -70 -30 -70 -50 -60Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-opacity=".6"/><path d="M-30 -66 C-20 -90 -10 -104 -22 -116 M30 -66 C22 -92 12 -104 24 -116 M-24 -112 C-8 -100 8 -100 24 -112" stroke="${c}" stroke-width="12" fill="none"/><path d="M-36 -70 C-10 -78 14 -78 38 -70" stroke="#3a2416" stroke-width="7" fill="none"/><path d="M-34 -40 C-30 -10 -10 2 10 2" stroke="#fff" stroke-width="7" opacity=".18" fill="none"/><path d="M30 -50 C40 -24 30 -4 14 4" stroke="#000" stroke-width="10" opacity=".2" fill="none"/></g>`;
  }
  // silver: irregular hacksilver lumps and plain rings (weighed, never coins)
  function silverBits(cx, cy, n, sc, seed, ringP = .34, spread = 1) {
    const r = rnd(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - .5) * 56 * sc * Math.sqrt(n) * spread, y = cy + (r() - .5) * 22 * sc * Math.sqrt(n * .6) * spread, k = sc * (.7 + r() * .6);
      if (r() > 1 - ringP) s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(15 * k)}" ry="${f1(7 * k)}" fill="none" stroke="#7a7e86" stroke-width="${f1(6.5 * k)}"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(15 * k)}" ry="${f1(7 * k)}" fill="none" stroke="#c6cad0" stroke-width="${f1(4 * k)}"/><path d="M${f1(x - 11 * k)} ${f1(y - 4 * k)} q${f1(11 * k)} ${f1(-5 * k)} ${f1(22 * k)} 0" stroke="#fff" stroke-width="${f1(1.8 * k)}" fill="none" opacity=".9"/>`;
      else {
        const pts = [], m = 9, rr0 = (9 + r() * 6) * k, el = .6 + r() * .25;
        for (let j = 0; j < m; j++) { const a = j / m * 6.283, rr = rr0 * (.75 + r() * .4); pts.push([x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr * el]); }
        let d = ''; for (let j = 0; j < m; j++) { const p0 = pts[j], p1 = pts[(j + 1) % m], mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; d += (j ? ` Q${f1(p0[0])} ${f1(p0[1])} ` : `M${f1(mx)} ${f1(my)} Q${f1(p1[0])} ${f1(p1[1])} `) + (j ? `${f1(mx)} ${f1(my)}` : ''); }
        const pm = pts.map(q => q.map(f1).join(' '));
        const dd = `M${f1((pts[0][0] + pts[1][0]) / 2)} ${f1((pts[0][1] + pts[1][1]) / 2)} ` + pts.map((q, j) => { const nq = pts[(j + 2) % m], c = pts[(j + 1) % m]; return `Q${f1(c[0])} ${f1(c[1])} ${f1((c[0] + nq[0]) / 2)} ${f1((c[1] + nq[1]) / 2)}`; }).join(' ') + 'Z';
        s += `<path d="${dd}" fill="#a9aeb6" stroke="#5e626a" stroke-width="${f1(1.6 * k)}"/><path d="M${f1(x - 2 * k)} ${f1(y + rr0 * el * .2)} q${f1(8 * k)} ${f1(4 * k)} ${f1(13 * k)} ${f1(-2 * k)}" stroke="#6e727a" stroke-width="${f1(3 * k)}" opacity=".6" fill="none"/><path d="M${f1(x - 9 * k)} ${f1(y - 3 * k)} q${f1(6 * k)} ${f1(-5 * k)} ${f1(13 * k)} ${f1(-2 * k)}" stroke="#fff" stroke-width="${f1(2.8 * k)}" opacity=".9" fill="none"/>`;
      }
    }
    return s;
  }



  // ───────── shared painting helpers ─────────
  const paperOver = (blotch = .5, grain = .32) => `<rect width="1920" height="1080" filter="url(#blotch)" style="mix-blend-mode:multiply" opacity="${blotch}"/><rect width="1920" height="1080" filter="url(#paper)" style="mix-blend-mode:multiply" opacity="${grain}"/>`;
  const defs2 = extra => `<defs>${WC_DEFS}${DEFS2}${extra || ''}</defs>`;
  const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rad = (id, stops, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  // cracked earth: a jittered cell network, larger cells toward the viewer
  function cracks(y0, y1, seed, col = '#7a5232') {
    const r = rnd(seed); let s = ''; const rows = [];
    let y = y0, k = 0;
    while (y < y1 + 60) { const h = 10 + (y - y0) * .12; const row = []; for (let x = -60; x < 1990; x += h * (2.2 + r() * .8)) row.push([x + (r() - .5) * h, y + (r() - .5) * h * .5]); rows.push(row); y += h; k++; }
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j], w = .6 + j * .12;
      for (let i = 0; i < row.length - 1; i++) if (r() > .12) s += `<path d="M${f1(row[i][0])} ${f1(row[i][1])} L${f1((row[i][0] + row[i + 1][0]) / 2 + (r() - .5) * 8)} ${f1((row[i][1] + row[i + 1][1]) / 2 + (r() - .5) * 6)} L${f1(row[i + 1][0])} ${f1(row[i + 1][1])}" stroke="${col}" stroke-width="${f1(w * (.6 + r() * .8))}" fill="none" opacity="${f2(.35 + r() * .3)}"/>`;
      if (j < rows.length - 1) { const nx = rows[j + 1]; for (let i = 0; i < row.length; i++) { if (r() > .55) continue; const q = nx[Math.min(nx.length - 1, Math.round(i * nx.length / row.length))]; s += `<path d="M${f1(row[i][0])} ${f1(row[i][1])} L${f1(q[0] + (r() - .5) * 10)} ${f1(q[1])}" stroke="${col}" stroke-width="${f1(w * (.5 + r() * .7))}" fill="none" opacity="${f2(.3 + r() * .3)}"/>`; } }
    }
    return s;
  }
  // a withered grapevine on its stake
  function deadVine(x, y, k, seed) {
    const r = rnd(seed);
    let s = `<path d="M${f1(x + 14 * k)} ${f1(y)} L${f1(x + 10 * k)} ${f1(y - 120 * k)}" stroke="#8a6a48" stroke-width="${f1(6 * k)}"/>`;
    s += `<path d="M${f1(x)} ${f1(y)} C${f1(x - 8 * k)} ${f1(y - 30 * k)} ${f1(x + 10 * k)} ${f1(y - 50 * k)} ${f1(x + 2 * k)} ${f1(y - 80 * k)}" stroke="#5a3e2a" stroke-width="${f1(9 * k)}" fill="none"/>`;
    for (let i = 0; i < 4; i++) { const a = -1.6 + (r() - .5) * 2.2, l = (40 + r() * 50) * k; const ex = x + 2 * k + Math.cos(a) * l, ey = y - 80 * k + Math.sin(a) * l * .7; s += `<path d="M${f1(x + 2 * k)} ${f1(y - 80 * k)} Q${f1(x + Math.cos(a) * l * .5 + 10 * k)} ${f1(y - 80 * k + Math.sin(a) * l * .2)} ${f1(ex)} ${f1(ey)}" stroke="#6a4a32" stroke-width="${f1(3.4 * k)}" fill="none"/>`; if (r() > .4) s += `<path d="M${f1(ex)} ${f1(ey)} c${f1(6 * k)} ${f1(-4 * k)} ${f1(14 * k)} ${f1(2 * k)} ${f1(10 * k)} ${f1(10 * k)} c${f1(-4 * k)} ${f1(6 * k)} ${f1(-12 * k)} ${f1(2 * k)} ${f1(-10 * k)} ${f1(-10 * k)}Z" fill="${r() > .5 ? '#a8783a' : '#c8a058'}" opacity=".9"/>`; }
    return s;
  }
  // a gnarled, withered tree
  function deadTree(x, y, k, seed) {
    const r = rnd(seed);
    let s = `<path d="M${f1(x - 40 * k)} ${f1(y)} C${f1(x - 20 * k)} ${f1(y - 160 * k)} ${f1(x - 50 * k)} ${f1(y - 300 * k)} ${f1(x - 10 * k)} ${f1(y - 420 * k)} L${f1(x + 20 * k)} ${f1(y - 410 * k)} C${f1(x)} ${f1(y - 300 * k)} ${f1(x + 30 * k)} ${f1(y - 160 * k)} ${f1(x + 46 * k)} ${f1(y)}Z" fill="#6a5040"/>`;
    s += `<path d="M${f1(x - 10 * k)} ${f1(y - 40 * k)} C${f1(x - 30 * k)} ${f1(y - 160 * k)} ${f1(x - 10 * k)} ${f1(y - 300 * k)} ${f1(x)} ${f1(y - 400 * k)}" stroke="#a88a6a" stroke-width="${f1(8 * k)}" opacity=".5" fill="none"/>`;
    const br = (x0, y0, a, l, w, d) => { if (d > 3) return ''; const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; let g = `<path d="M${f1(x0)} ${f1(y0)} Q${f1((x0 + x1) / 2 + (r() - .5) * l * .3)} ${f1((y0 + y1) / 2 + (r() - .5) * l * .3)} ${f1(x1)} ${f1(y1)}" stroke="#5e4636" stroke-width="${f1(w)}" fill="none"/>`; g += br(x1, y1, a - .4 - r() * .3, l * .7, w * .62, d + 1) + br(x1, y1, a + .3 + r() * .3, l * .66, w * .6, d + 1); if (d === 3 && r() > .5) g += `<path d="M${f1(x1)} ${f1(y1)} c5 -4 12 1 9 8 c-4 5 -10 2 -9 -8Z" fill="#b08a48"/>`; return g; };
    s += br(x, y - 400 * k, -1.9, 150 * k, 20 * k, 0) + br(x, y - 380 * k, -1.0, 140 * k, 18 * k, 0) + br(x - 10 * k, y - 300 * k, -2.6, 120 * k, 14 * k, 1);
    return s;
  }
  // a black goat-hair tent (right side), opening facing left
  function tent(x, y, k) {
    let s = `<g transform="translate(${x} ${y}) scale(${k})">`;
    s += `<path d="M-40 0 L-20 -330 L700 -350 L760 0Z" fill="#2a201a"/>`; // interior shadow / back wall
    s += `<path d="M20 -250 C140 -270 260 -270 380 -250 L380 -10 L20 -10Z" fill="#3e2e24"/>`;
    s += `<path d="M40 -10 C120 -40 260 -40 360 -10Z" fill="#8a3a2a"/><path d="M60 -20 C140 -40 240 -40 330 -20" stroke="#d8b060" stroke-width="5" fill="none" stroke-dasharray="14 10"/>`; // rug
    s += `<path d="M300 -10 C290 -60 300 -100 320 -110 C340 -100 350 -60 340 -10Z" fill="#b8784a"/><path d="M306 -104 L334 -104" stroke="#7a4a2a" stroke-width="6"/>`; // water jar
    // the roof: woven strips, sagging between the poles
    let roof = `M-120 -300 C-60 -400 40 -420 120 -400 C220 -440 340 -460 440 -430 C540 -460 660 -440 760 -390 L800 -300 C700 -320 600 -330 520 -320 C420 -330 300 -330 200 -320 C100 -320 0 -320 -120 -300Z`;
    s += `<path d="${roof}" fill="#3a2e28"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M-110 ${-310 - i * 22} C60 ${-336 - i * 22} 500 ${-350 - i * 22} 790 ${-310 - i * 18}" stroke="${i % 2 ? '#4a3a30' : '#2a201c'}" stroke-width="14" fill="none" opacity=".8"/>`;
    s += `<path d="M-120 -300 C0 -320 100 -320 200 -320 C300 -330 420 -330 520 -320 C600 -330 700 -320 800 -300" stroke="#6a5444" stroke-width="6" fill="none"/>`;
    s += `<path d="M-60 -380 C40 -410 120 -404 200 -420" stroke="#8a7464" stroke-width="10" opacity=".4" fill="none"/>`;
    // side curtain hanging on the right, front flap tied up
    s += `<path d="M520 -320 C540 -200 530 -100 560 0 L780 0 L800 -300Z" fill="#30251f"/><path d="M560 -300 L580 0 M640 -300 L660 0 M720 -300 L730 0" stroke="#4a3a30" stroke-width="10" opacity=".7"/>`;
    s += `<path d="M-120 -300 C-100 -260 -90 -230 -60 -220 C-40 -250 -30 -280 -20 -310Z" fill="#3a2e28"/>`;
    // poles and ropes
    [[-10, -320], [200, -330], [430, -340], [640, -330]].forEach(([px, py]) => s += `<path d="M${px} 0 L${px + 4} ${py - 20}" stroke="#7a5a3a" stroke-width="12"/><path d="M${px} 0 L${px + 4} ${py - 20}" stroke="#a88a5a" stroke-width="3" opacity=".6"/>`);
    s += `<path d="M-116 -300 L-300 10 M-60 -390 L-260 -10 M790 -320 L960 10" stroke="#8a7050" stroke-width="4" opacity=".8"/><path d="M-306 10 l14 -24 M-266 -10 l12 -22" stroke="#6a5038" stroke-width="7"/>`;
    return s + `</g>`;
  }
  const HOT = { canaan: '#e9cfa0' };
  // donkey placements shared by the plate and its Live layer
  const CAN_DONKEY = { x: 1010, y: 912, s: .5, dir: -1 };
  const donkeyT = d => `translate(${f1(d.x)} ${f1(d.y)}) scale(${f2((d.dir || -1) * -d.s)} ${f2(d.s)})`;
  // the robes of the ten brothers (wool: madder red, ochre, undyed, brown, indigo, olive)
  const ROBES = [
    { c1: '#a8483a', c2: '#4a1a12', pat: 'zig', pc: ['#efe6d0', '#3e5a8a', '#a8483a'] },
    { c1: '#c8964a', c2: '#5a3a1a', pat: 'stripes', pc: ['#7a3b2a', '#c8964a', '#efe6d0'] },
    { c1: '#e6dcc4', c2: '#6a5a44', pat: 'band', pc: ['#8a3a2a', '#3e5a8a'] },
    { c1: '#7a5638', c2: '#2a1a10', pat: 'stripes', pc: ['#c8a060', '#7a5638', '#7a5638'] },
    { c1: '#4e6a96', c2: '#1a2440', pat: 'band', pc: ['#efe6d0', '#a8483a'] },
    { c1: '#8a8450', c2: '#3a3818', pat: 'zig', pc: ['#efe6d0', '#a8483a', '#8a8450'] },
    { c1: '#b86a44', c2: '#4a2414', pat: null },
    { c1: '#d8c8a0', c2: '#6a5a40', pat: 'stripes', pc: ['#8a4a32', '#d8c8a0', '#d8c8a0'] },
    { c1: '#6a4a3a', c2: '#2a1810', pat: 'band', pc: ['#d8b060'] },
    { c1: '#9a4434', c2: '#3a120a', pat: 'stripes', pc: ['#e6d6b6', '#9a4434', '#9a4434'] },
  ];
  const HAIR = ['#3a2418', '#2a1a12', '#4a2e1c', '#2e1e14', '#3e2a1a'];
  const COVERS = [{ c1: '#e6dcc4', c2: '#8a6a4a', band: '#4a2e1c' }, { c1: '#c8b48a', band: '#6a3a22' }, { c1: '#d8ccb0', c2: '#a8483a', band: '#3a2418' }, { c1: '#b8a07a', band: '#3a2a1a' }];
  // a walking brother (far or mid-distance), facing left toward Egypt
  function walker(x, y, sc, i, o = {}) {
    const rb = Object.assign({ hem: -330 }, ROBES[i % 10]);
    const hd = { skin: SKIN.canaan, beard: i % 3 === 2 ? 'short' : 'full', hair: HAIR[i % 5], hairStyle: 'curly', ex: { look: [-.4, 0] } };
    if (i % 2 === 0) hd.cover = COVERS[(i / 2) % 4];
    const staff = o.staff !== false && i % 2 === 1;
    return figure(Object.assign({ x, y, s: sc, dir: -1, robe: rb, stride: o.stride === undefined ? .35 : o.stride, sash: ['#3e5a8a', '#a8483a', '#c8a060', '#5a3a22'][i % 4], head: hd,
      arms: { near: { e: [160, -870], w: [100, -680], hand: staff ? 'fist' : 'rest', ha: staff ? -96 : 96 }, far: { e: [-210, -880], w: [-300, -720], hand: 'rest', ha: 120 } },
      hold: staff ? `<path d="M120 -1380 L80 0" stroke="#6a4a2a" stroke-width="22"/>` : '', front: pouchS({ x: 40, y: -700, s: 1.1, a: 6 }) }, o));
  }
  RW.canaan = (o = {}) => {
    let s = defs2(lin('rw2cSky', [[0, '#f4e6c4'], [.5, '#fbf0d6'], [1, '#f1d7a6']]) + rad('rw2cSun', [[0, '#ffffff'], [.25, '#fff6d8', .95], [.6, '#fde7b0', .45], [1, '#f6d690', 0]]) + lin('rw2cGround', [[0, '#e2c48e'], [.4, '#d8b47a'], [1, '#c99a5e']]) + lin('rw2cRoad', [[0, '#f0dcb0'], [1, '#e2c490']]) + rad('rw2cVig', [[.55, '#000', 0], [1, '#6a3a10', .35]], .5, .5, .75));
    s += `<rect width="1920" height="1080" fill="#f6e8c8"/>`;
    s += `<g filter="url(#rw2wcBig)"><rect width="1920" height="640" fill="url(#rw2cSky)"/><circle cx="420" cy="230" r="420" fill="url(#rw2cSun)"/></g>`;
    // far hills of Canaan, bleached by haze
    s += `<g filter="url(#rw2wcBig)"><path d="M-40 560 C120 520 260 500 420 520 C600 470 760 480 900 510 C1060 470 1240 470 1400 500 C1560 470 1760 480 1960 520 L1960 640 L-40 640Z" fill="#e3c8a0" opacity=".8"/><path d="M-40 600 C200 560 420 570 600 590 C820 556 1060 560 1240 584 C1460 560 1700 566 1960 590 L1960 680 L-40 680Z" fill="#dcb88a" opacity=".85"/></g>`;
    // parched fields
    s += `<g filter="url(#rw2wcBig)"><path d="M-40 620 C400 600 900 610 1960 630 L1960 1100 L-40 1100Z" fill="url(#rw2cGround)"/><path d="M-40 700 C300 680 600 690 900 700 L900 760 C600 740 300 740 -40 760Z" fill="#ead2a0" opacity=".6"/><path d="M1100 660 C1400 650 1700 655 1960 670 L1960 720 C1700 700 1400 700 1100 710Z" fill="#c9a26a" opacity=".5"/></g>`;
    // dry terrace wall on the far slope
    s += `<g filter="url(#rw2wc)"><path d="M980 640 C1200 632 1500 636 1960 650 L1960 664 C1500 652 1200 650 980 656Z" fill="#b89a72"/></g>`;
    // the road south toward Egypt
    s += `<g filter="url(#rw2wcBig)"><path d="M1180 1100 C1080 1000 900 950 740 900 C560 846 440 790 340 730 C280 696 230 674 180 656 L214 652 C270 668 330 690 400 724 C520 784 660 836 840 880 C1040 930 1240 980 1440 1100Z" fill="url(#rw2cRoad)"/><path d="M1240 1100 C1120 1000 960 950 800 906" stroke="#c9a46e" stroke-width="10" fill="none" opacity=".5"/></g>`;
    // cracked earth in the foreground
    s += `<g opacity=".9">${cracks(770, 1080, 7)}</g>`;
    s += `<g filter="url(#rw2wc)">${[[340, 1010, 1.1], [1660, 1030, 1.3], [1100, 1060, .9], [560, 960, .8]].map(([x, y, k], i) => `<path d="M${x} ${y} q${f1(-10 * k)} ${f1(-40 * k)} ${f1(-26 * k)} ${f1(-70 * k)} M${x + 8} ${y} q${f1(4 * k)} ${f1(-46 * k)} ${f1(18 * k)} ${f1(-74 * k)} M${x + 14} ${y} q${f1(14 * k)} ${f1(-30 * k)} ${f1(36 * k)} ${f1(-52 * k)}" stroke="#b08a50" stroke-width="${f1(4 * k)}" fill="none"/>`).join('')}${[[700, 1000, 26], [1240, 960, 18], [180, 900, 22], [1800, 940, 20]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .55}" fill="#b8a080"/><ellipse cx="${x - r * .2}" cy="${y - r * .2}" rx="${r * .6}" ry="${r * .25}" fill="#e8dcc0" opacity=".6"/>`).join('')}</g>`;
    // a withered fig tree frames the left edge
    s += `<g filter="url(#rw2wc)">${deadTree(130, 960, 1.35, 5)}</g>`;
    // ground shadows (sun high on the left: shadows fall right and toward us)
    const shd = (x, y, w) => `<ellipse cx="${f1(x + w * .35)}" cy="${f1(y + w * .04)}" rx="${f1(w * .75)}" ry="${f1(w * .1)}" fill="#6a4420" opacity=".42" filter="url(#rw2b6)"/>`;
    s += [[1475, 955, 200], [1225, 950, 180], [1700, 890, 120], [590, 952, 160], [1010, 912, 300], [420, 772, 60], [470, 778, 60], [520, 784, 60], [340, 770, 120], [270, 708, 38], [300, 711, 38], [330, 714, 38], [215, 712, 80], [196, 684, 26], [222, 686, 26], [160, 688, 50]].map(a => shd(...a)).join('');
    // the brothers strung out along the road toward Egypt, the farthest shimmering in the heat
    s += `<g filter="url(#rw2wc)" opacity=".75">${donkey({ x: 160, y: 688, s: .09, pack: { c1: '#c8b48a', c2: '#8a5a3a' } })}${walker(196, 684, .066, 9)}${walker(222, 686, .068, 8)}</g>`;
    s += `<g filter="url(#rw2wc)" opacity=".86">${donkey({ x: 215, y: 712, s: .145, pack: { c1: '#d0bc92', c2: '#7a4a2a' } })}${walker(270, 708, .108, 7)}${walker(300, 711, .11, 6, { stride: .2 })}${walker(330, 714, .112, 5)}</g>`;
    s += `<g filter="url(#rw2wc)">${donkey({ x: 340, y: 770, s: .225, pack: { c1: '#c8b48a', c2: '#8a5a3a' } })}${walker(420, 772, .17, 4)}${walker(470, 778, .172, 3, { stride: .15 })}${walker(520, 784, .175, 2)}</g>`;
    // withered vines in the left foreground
    s += `<g filter="url(#rw2wc)">`;
    for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) s += deadVine(170 + i * 130 + row * 60, 900 + row * 70, .9 + row * .3, 51 + row * 7 + i);
    s += `</g>`;
    // near: the second brother holds the first donkey by its halter, ready to go (its near ear is in the Live layer)
    s += `<g filter="url(#rw2wc)">${donkey(Object.assign({ earNear: false, pack: { c1: '#d8c49a', c2: '#8a4a2a' }, lead: [-584, -518] }, CAN_DONKEY))}`;
    s += walker(590, 952, .4, 1, { stride: .2, arms: { near: { e: [230, -900], w: [290, -800], hand: 'fist', ha: -10 }, far: { e: [-210, -880], w: [-300, -720], hand: 'rest', ha: 120 } }, hold: '', head: { skin: SKIN.canaan, beard: 'full', hair: HAIR[1], hairStyle: 'curly', ex: { look: [1, 0] } } });
    s += `</g>`;
    // Jacob's tent, Jacob at its edge, Benjamin (who stays home) in the doorway
    s += `<g filter="url(#rw2wc)">${tent(1380, 900, .78)}</g>`;
    s += `<g filter="url(#rw2wc)"><path d="M1756 900 L1762 380" stroke="#7a5a3a" stroke-width="10"/></g>`;
    s += `<g filter="url(#rw2wc)">` + figure({ x: 1700, y: 890, s: .38, dir: -1, robe: { c1: '#b8aa8a', c2: '#5a4a34', pat: 'band', pc: ['#3e5a8a', '#a8483a'] }, sash: '#a8483a', head: { skin: SKIN.canaan, beard: 'short', hair: '#3a2418', hairStyle: 'curly', ex: { look: [-.7, .1], browIn: .5 } }, arms: { near: { e: [190, -900], w: [150, -1060], hand: 'fist', ha: -80 }, far: { e: [-150, -900], w: [-60, -1010], hand: 'rest', ha: -30 } } }) + `</g>`;
    // REUBEN, the eldest, bows his head for the blessing (pouch in hand)
    s += `<g filter="url(#rw2wc)">` + figure({ x: 1225, y: 950, s: .45, dir: 1, robe: { c1: '#7a5638', c2: '#2a1a10', pat: 'stripes', pc: ['#c8a060', '#7a5638', '#7a5638'] }, mantle: { c1: '#a8483a', c2: '#3a120a', edge: '#e6c070' }, sash: '#c8a060',
      head: { skin: SKIN.canaan, beard: 'full', hair: '#2e1e14', hairStyle: 'curly', tilt: -16, cover: { c1: '#e6dcc4', c2: '#8a6a4a', band: '#4a2e1c' }, ex: { lid: .75, look: [0, 1], browIn: .4 } },
      arms: { near: { e: [150, -860], w: [-40, -900], hand: 'rest', ha: 190 }, far: { e: [-150, -860], w: [-70, -930], hand: 'cup', ha: -20 } }, front: pouchS({ x: -60, y: -950, s: 1.3, a: -4 }) }) + `</g>`;
    // JACOB: old, gray-bearded, staff in hand, raising his hand to bless and send his sons
    s += `<g filter="url(#rw2wc)">` + figure({ x: 1475, y: 955, s: .47, dir: -1, robe: { c1: '#e6dcc6', c2: '#6a5a44', pat: 'stripes', pc: ['#8a4a32', '#e6dcc6', '#5a6a8a'] }, mantle: { c1: '#6a4a32', c2: '#000', edge: '#c8a050' }, sash: '#a8442e',
      head: { skin: SKIN.canaanOld, age: 1, beard: 'long', beardCol: '#dcd8d0', beardLo: '#6a6660', hair: '#cfcac0', browCol: '#c4beb2', cover: { c1: '#efe6d4', c2: '#9a7a5a', band: '#5a3a2a' }, ex: { browIn: .55, look: [-.5, .1] } },
      arms: { near: { e: [200, -880], w: [130, -770], hand: 'fist', ha: -90 }, far: { e: [-260, -960], w: [-380, -1110], hand: 'bless', ha: -70 } },
      hold: `<path d="M150 -1560 C146 -1000 130 -500 120 0" stroke="#6a4a2a" stroke-width="28" fill="none"/><path d="M150 -1560 C130 -1590 100 -1580 96 -1550" stroke="#6a4a2a" stroke-width="26" fill="none"/>` }) + `</g>`;
    // harsh light, warm haze, paper
    s += `<rect width="1920" height="1080" fill="#fff4d8" opacity=".12"/><circle cx="420" cy="230" r="520" fill="url(#rw2cSun)" opacity=".35"/>`;
    s += `<rect width="1920" height="1080" fill="url(#rw2cVig)"/>`;
    s += paperOver(.45, .3);
    return s;
  };
  // Live: heat shimmer on the horizon, drifting dust, the near donkey's ear flick
  RW.canaanLive = (t, o = {}) => {
    let s = '';
    for (let i = 0; i < 5; i++) { const y = 640 + i * 14, ph = t * (1.3 + i * .35) + i * 2.1; let d = `M${120 + i * 30} ${y}`; for (let x = 120 + i * 30; x <= 760 - i * 40; x += 40) d += ` Q${x + 20} ${f1(y + Math.sin(ph + x * .03) * 3)} ${x + 40} ${y}`; s += `<path d="${d}" stroke="#fff8e6" stroke-width="${f1(5 - i * .6)}" fill="none" opacity="${f2(.1 + .06 * Math.sin(t * 2.2 + i * 1.7))}"/>`; }
    for (let i = 0; i < 14; i++) { const sp = 14 + hash(i) * 26, x = ((hash(i * 3.1) * 2100 + t * sp) % 2100) - 90, y = 700 + hash(i * 7.7) * 340 + Math.sin(t * .8 + i) * 12, r = 1.6 + hash(i * 1.3) * 3; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff6e0" opacity="${f2(.18 + .14 * Math.sin(t * .9 + i))}"/>`; }
    const ph = (t % 3.4) / 3.4, flick = ph > .78 ? Math.sin((ph - .78) / .22 * Math.PI * 2) * 18 : Math.sin(t * 1.3) * 2;
    s += `<g transform="${donkeyT(CAN_DONKEY)}"><g transform="rotate(${f2(0)} -230 -560)">${donkeyEar(flick)}</g></g>`;
    return s;
  };


  // ───────── GRANARY (watercolor plate): Joseph's storehouse in Egypt ─────────
  // a papyrus column with an open (campaniform) capital, painted bands; x center, y0 floor, y1 top of abacus, w shaft width
  function column(x, y0, y1, w, o = {}) {
    const id = nid('c'), h = y0 - y1, capH = w * 1.5, capW = w * 2.1;
    let s = `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient></defs>`;
    const sx0 = x - w / 2, sx1 = x + w / 2, ct = y1 + w * .3 + capH;
    s += `<path d="M${f1(sx0 - w * .08)} ${y0} L${f1(sx0)} ${f1(ct)} L${f1(sx1)} ${f1(ct)} L${f1(sx1 + w * .08)} ${y0}Z" fill="${o.stone || '#e0c498'}"/>`;
    // painted bands at the base and under the capital
    s += `<path d="M${f1(sx0 - w * .08)} ${y0} L${f1(sx0 - w * .06)} ${f1(y0 - w * .5)} L${f1(sx1 + w * .06)} ${f1(y0 - w * .5)} L${f1(sx1 + w * .08)} ${y0}Z" fill="#c08a5a"/>`;
    [['#3a6aa0', 0], ['#e8dcc0', 1], ['#b84a32', 2], ['#e8dcc0', 3], ['#4a8a6a', 4]].forEach(([c, i]) => s += `<rect x="${f1(sx0)}" y="${f1(ct + i * w * .09)}" width="${f1(w)}" height="${f1(w * .09)}" fill="${c}"/>`);
    // incised scenes on the shaft: simple lotus and reed motifs (no writing)
    for (let k = 0; k < 4; k++) { const yy = ct + w * 1.2 + k * w * .16; s += `<path d="M${f1(sx0)} ${f1(yy)} Q${f1(x)} ${f1(yy + w * .06)} ${f1(sx1)} ${f1(yy)}" stroke="#a87a4a" stroke-width="${f1(w * .025)}" fill="none" opacity=".5"/>`; }
    // capital: open papyrus umbel, petals painted blue and green
    const cy0 = ct, cy1 = y1 + w * .3;
    s += `<path d="M${f1(sx0)} ${f1(cy0)} C${f1(sx0 - w * .1)} ${f1(cy0 - capH * .5)} ${f1(x - capW / 2)} ${f1(cy1 + capH * .25)} ${f1(x - capW / 2)} ${f1(cy1)} L${f1(x + capW / 2)} ${f1(cy1)} C${f1(x + capW / 2)} ${f1(cy1 + capH * .25)} ${f1(sx1 + w * .1)} ${f1(cy0 - capH * .5)} ${f1(sx1)} ${f1(cy0)}Z" fill="${o.cap || '#d8b888'}"/>`;
    for (let i = -3; i <= 3; i++) { const bx = x + i * w * .14, tx = x + i * capW * .155; s += `<path d="M${f1(bx)} ${f1(cy0)} C${f1(bx + (tx - bx) * .3)} ${f1(cy0 - capH * .5)} ${f1(tx)} ${f1(cy1 + capH * .3)} ${f1(tx)} ${f1(cy1)}" stroke="${i % 2 ? '#3a6aa0' : '#4a8a6a'}" stroke-width="${f1(w * .1)}" fill="none" opacity=".85"/>`; }
    s += `<path d="M${f1(x - capW / 2)} ${f1(cy1)} C${f1(x - capW * .25)} ${f1(cy1 + capH * .18)} ${f1(x + capW * .25)} ${f1(cy1 + capH * .18)} ${f1(x + capW / 2)} ${f1(cy1)}" stroke="#b84a32" stroke-width="${f1(w * .07)}" fill="none"/>`;
    s += `<rect x="${f1(x - w * .62)}" y="${f1(y1)}" width="${f1(w * 1.24)}" height="${f1(w * .3)}" fill="${o.stone || '#d8bc90'}"/>`;
    s += `<rect x="${f1(sx0 - capW * .5)}" y="${f1(y1)}" width="${f1(w + capW)}" height="${f1(h)}" fill="url(#${id})" clip-path="url(#${id}k)"/><defs><clipPath id="${id}k"><path d="M${f1(sx0 - w * .08)} ${y0} L${f1(sx0)} ${f1(ct)} C${f1(sx0 - w * .1)} ${f1(cy0 - capH * .5)} ${f1(x - capW / 2)} ${f1(cy1 + capH * .25)} ${f1(x - capW / 2)} ${f1(cy1)} L${f1(x + capW / 2)} ${f1(cy1)} C${f1(x + capW / 2)} ${f1(cy1 + capH * .25)} ${f1(sx1 + w * .1)} ${f1(cy0 - capH * .5)} ${f1(sx1)} ${f1(ct)} L${f1(sx1 + w * .08)} ${y0}Z"/></clipPath></defs>`;
    return s;
  }
  // a heap of grain with speckled texture, lit from the left
  function heap(x0, x1, yb, yt, seed, o = {}) {
    const id = nid('g'), r = rnd(seed), mx = (x0 + x1) / 2 + (o.skew || 0);
    const d = `M${x0} ${yb} C${f1(x0 + (mx - x0) * .45)} ${f1(yb - (yb - yt) * .55)} ${f1(mx - (x1 - x0) * .12)} ${yt} ${f1(mx)} ${yt} C${f1(mx + (x1 - x0) * .12)} ${yt} ${f1(x1 - (x1 - mx) * .45)} ${f1(yb - (yb - yt) * .55)} ${x1} ${yb}Z`;
    let s = `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2=".3"><stop offset="0" stop-color="#f6dc96"/><stop offset=".45" stop-color="#e2b45e"/><stop offset="1" stop-color="#a8743a"/></linearGradient><clipPath id="${id}c"><path d="${d}"/></clipPath></defs>`;
    s += `<path d="${d}" fill="url(#${id})"/>`;
    let sp = ''; const n = Math.round((x1 - x0) * (yb - yt) / 260);
    for (let i = 0; i < n; i++) { const px = x0 + r() * (x1 - x0), py = yt + r() * (yb - yt); sp += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(2.2 + r() * 1.6)}" ry="${f1(1.4 + r())}" fill="${r() > .5 ? '#fff2c0' : '#8a5a28'}" opacity="${f2(.25 + r() * .35)}"/>`; }
    s += `<g clip-path="url(#${id}c)">${sp}<path d="M${f1(mx)} ${yt} C${f1(mx + 40)} ${f1(yt + 60)} ${f1(x1 - 60)} ${f1(yb - 40)} ${x1} ${yb} L${x1 + 100} ${yb} L${x1 + 100} ${yt}Z" fill="#7a4a1a" opacity=".25" filter="url(#rw2b12)"/></g>`;
    return s;
  }
  // a grain sack (standing), mouth open or tied
  function sack(x, y, k, o = {}) {
    const c = o.c || '#cdb48a', d = `M${f1(x - 70 * k)} ${f1(y)} C${f1(x - 92 * k)} ${f1(y - 80 * k)} ${f1(x - 84 * k)} ${f1(y - 170 * k)} ${f1(x - 56 * k)} ${f1(y - 210 * k)} L${f1(x + 56 * k)} ${f1(y - 210 * k)} C${f1(x + 84 * k)} ${f1(y - 170 * k)} ${f1(x + 92 * k)} ${f1(y - 80 * k)} ${f1(x + 70 * k)} ${f1(y)}Z`;
    let s = `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(2.4 * k)}" stroke-opacity=".45"/>`;
    s += `<path d="M${f1(x + 40 * k)} ${f1(y - 200 * k)} C${f1(x + 80 * k)} ${f1(y - 140 * k)} ${f1(x + 70 * k)} ${f1(y - 60 * k)} ${f1(x + 50 * k)} ${f1(y)}" stroke="#000" stroke-width="${f1(26 * k)}" opacity=".16" fill="none"/>`;
    s += `<path d="M${f1(x - 60 * k)} ${f1(y - 120 * k)} C${f1(x - 20 * k)} ${f1(y - 110 * k)} ${f1(x + 20 * k)} ${f1(y - 110 * k)} ${f1(x + 64 * k)} ${f1(y - 124 * k)}" stroke="${o.band || '#8a5a3a'}" stroke-width="${f1(10 * k)}" fill="none" opacity=".7"/>`;
    if (o.open) s += `<ellipse cx="${f1(x)}" cy="${f1(y - 210 * k)}" rx="${f1(58 * k)}" ry="${f1(16 * k)}" fill="#6a4a2a"/><ellipse cx="${f1(x)}" cy="${f1(y - 206 * k)}" rx="${f1(46 * k)}" ry="${f1(10 * k)}" fill="#e2b45e"/>`;
    else s += `<path d="M${f1(x - 56 * k)} ${f1(y - 210 * k)} C${f1(x - 30 * k)} ${f1(y - 236 * k)} ${f1(x + 30 * k)} ${f1(y - 236 * k)} ${f1(x + 56 * k)} ${f1(y - 210 * k)}" fill="${c}" stroke="${INK}" stroke-width="${f1(2 * k)}" stroke-opacity=".4"/><path d="M${f1(x - 10 * k)} ${f1(y - 232 * k)} L${f1(x - 18 * k)} ${f1(y - 262 * k)} M${f1(x + 8 * k)} ${f1(y - 232 * k)} L${f1(x + 16 * k)} ${f1(y - 260 * k)}" stroke="${c}" stroke-width="${f1(12 * k)}"/><path d="M${f1(x - 28 * k)} ${f1(y - 226 * k)} L${f1(x + 28 * k)} ${f1(y - 226 * k)}" stroke="#6a4a2a" stroke-width="${f1(7 * k)}"/>`;
    return s;
  }
  // the seated scribe (cross-legged, papyrus across the knees), local head units, facing LEFT
  function scribe(o) {
    const sk = SKIN.egypt;
    let s = '';
    s += `<ellipse cx="-10" cy="6" rx="360" ry="46" fill="#c8a868"/><path d="M-350 6 L330 6" stroke="#a88848" stroke-width="5" stroke-dasharray="20 14" opacity=".7"/>`;
    // tucked feet
    s += `<path d="M-350 -8 C-370 -40 -350 -64 -312 -58 L-250 -40 C-240 -14 -264 2 -300 2Z" fill="${sk.b}" stroke="${INK}" stroke-width="2" stroke-opacity=".35"/><path d="M230 -14 C250 -44 284 -46 300 -24 L298 0 L240 2Z" fill="${sk.d}"/>`;
    // torso: broad shoulders, upright
    const tor = `M-150 -716 C-178 -690 -184 -620 -170 -560 C-156 -470 -140 -360 -130 -240 L140 -236 C150 -360 166 -470 178 -560 C190 -630 182 -694 150 -716 C80 -744 -80 -746 -150 -716Z`;
    s += `<path d="${tor}" fill="${sk.b}"/><g clip-path="url(#rw2scr)"><path d="M70 -720 C140 -620 150 -420 120 -236 L220 -236 L220 -740Z" fill="${sk.d}" opacity=".6" filter="url(#rw2b12)"/><path d="M-150 -560 C-60 -520 60 -520 170 -560" stroke="${sk.d}" stroke-width="18" opacity=".22" fill="none" filter="url(#rw2b6)"/><ellipse cx="-50" cy="-640" rx="70" ry="40" fill="#fff" opacity=".14" filter="url(#rw2b12)"/><ellipse cx="4" cy="-360" rx="6" ry="9" fill="${sk.d}" opacity=".5"/></g><defs><clipPath id="rw2scr"><path d="${tor}"/></clipPath></defs><path d="${tor}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-opacity=".4"/>`;
    // the kilt stretched taut over the crossed legs
    const lap = `M-150 -270 C-40 -250 60 -250 150 -268 C250 -250 340 -170 350 -90 C356 -40 320 -14 250 -10 C100 -4 -100 -4 -270 -12 C-340 -16 -370 -60 -350 -120 C-326 -200 -230 -258 -150 -270Z`;
    s += `<path d="${lap}" fill="#f0eadc"/><g clip-path="url(#rw2lap)"><path d="M-260 -60 C-140 -150 -40 -200 40 -230 M-200 -20 C-80 -120 20 -170 100 -220 M300 -60 C200 -140 120 -190 60 -240" stroke="#b8ac94" stroke-width="5" fill="none" opacity=".7"/><path d="M180 -250 C260 -200 300 -120 300 -40 L340 -40 L340 -260Z" fill="#8a7a60" opacity=".3" filter="url(#rw2b6)"/></g><defs><clipPath id="rw2lap"><path d="${lap}"/></clipPath></defs><path d="${lap}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-opacity=".4"/>`;
    s += `<path d="M-150 -276 C-40 -254 60 -254 150 -272" stroke="#e6d6b0" stroke-width="16" fill="none"/>`;
    // papyrus spread on the lap; the roll in his far hand
    s += `<path d="M-210 -250 L170 -262 L196 -196 L-196 -178Z" fill="#efe2bc" stroke="#a88a5a" stroke-width="3"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${-170 + i * 4} ${-238 + i * 12} L${140 + i * 6} ${-248 + i * 12}" stroke="#4a3a2a" stroke-width="2.6" stroke-dasharray="${12 + (i * 7) % 9} 9 ${6 + (i * 5) % 7} 12" opacity=".55"/>`; // tally marks, not words
    s += `<path d="M-226 -262 C-246 -250 -246 -180 -224 -170 L-200 -176 C-218 -190 -218 -246 -202 -256Z" fill="#e2d2a6" stroke="#a88a5a" stroke-width="3"/>`;
    s += broadCollar(4, -714, .95, { rows: ['#e2d6bc', '#4a6890', '#e2d6bc', '#a0503c'] });
    // far arm holds the roll
    s += `<ellipse cx="-128" cy="-680" rx="50" ry="58" fill="${sk.d}"/>` + limb([-130, -680], [-210, -470], [-236, -270], 86, 66, 46, sk.d) + hand('rest', sk, { x: -236, y: -270, a: 100, s: .95 });
    s += head({ x: -6, y: -870, s: 1, neck: true, skin: sk, hairStyle: 'wig', hair: '#1a1410', tilt: -14, ex: { look: [-.4, 1], lid: .6 } });
    // near arm: the reed pen on the papyrus
    s += `<ellipse cx="136" cy="-680" rx="52" ry="60" fill="${sk.b}"/>` + limb([140, -680], [200, -470], [70, -320], 88, 68, 46, sk.b, { shade: sk.d });
    s += `<path d="M60 -318 L-40 -236" stroke="#8a7a50" stroke-width="7"/>`;
    s += hand('fist', sk, { x: 70, y: -320, a: 150, s: .95 });
    s += `<g transform="translate(300 -14) rotate(-6)"><rect x="-90" y="-22" width="180" height="26" rx="6" fill="#d8c090" stroke="#8a6a3a" stroke-width="3"/><circle cx="-60" cy="-9" r="8" fill="#1a1410"/><circle cx="-34" cy="-9" r="8" fill="#a8301e"/><path d="M-10 -9 L80 -9" stroke="#8a6a3a" stroke-width="5"/></g>`;
    const sc = o.s || .4;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f2((o.dir || -1) * -sc)} ${f2(sc)})">${s}</g>`;
  }
  // the balance: post, beam and pans; the beam and pans also redrawn by the Live layer (tilt in degrees)
  const GR_SCALE = { x: 1120, y: 905, py: 520, half: 200, drop: 190 };
  function balanceBeam(tilt, withLoads = true) {
    const b = GR_SCALE, a = tilt * Math.PI / 180, cx = b.x, cy = b.py;
    const ex = (sgn) => [cx + sgn * b.half * Math.cos(a), cy + sgn * b.half * Math.sin(a)];
    const L = ex(-1), Rt = ex(1);
    let s = `<path d="M${f1(L[0])} ${f1(L[1])} L${f1(Rt[0])} ${f1(Rt[1])}" stroke="#5a3a22" stroke-width="13"/><path d="M${f1(L[0])} ${f1(L[1] - 3)} L${f1(Rt[0])} ${f1(Rt[1] - 3)}" stroke="#a87a4a" stroke-width="3" opacity=".7"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="11" fill="#c8a040" stroke="#5a3a22" stroke-width="3"/>`;
    s += `<path d="M${cx} ${cy + 6} L${f1(cx + Math.sin(-a) * 0)} ${cy + 56}" stroke="#c8a040" stroke-width="4"/>`; // plummet pointer
    const pan = (p, load) => { const px = p[0], py = p[1] + b.drop; let g = `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(px - 62)} ${f1(py - 4)} M${f1(p[0])} ${f1(p[1])} L${f1(px + 62)} ${f1(py - 4)} M${f1(p[0])} ${f1(p[1])} L${f1(px)} ${f1(py - 6)}" stroke="#6a4a2a" stroke-width="2.6"/>`; g += load || ''; g += `<path d="M${f1(px - 74)} ${f1(py - 4)} C${f1(px - 60)} ${f1(py + 26)} ${f1(px + 60)} ${f1(py + 26)} ${f1(px + 74)} ${f1(py - 4)}Z" fill="#b8843a" stroke="#5a3a22" stroke-width="3"/><path d="M${f1(px - 70)} ${f1(py - 3)} L${f1(px + 70)} ${f1(py - 3)}" stroke="#f6d690" stroke-width="3" opacity=".8"/>`; return g; };
    s += pan(L, withLoads ? `<g transform="translate(${f1(L[0])} ${f1(L[1] + b.drop - 14)})">${GR_SILVER}</g>` : '');
    s += pan(Rt, withLoads ? `<g transform="translate(${f1(Rt[0])} ${f1(Rt[1] + b.drop - 14)})">${GR_WEIGHTS}</g>` : '');
    return s;
  }
  const GR_SILVER = silverBits(0, -4, 7, .95, 21);
  const GR_WEIGHTS = `<path d="M-46 4 C-46 -30 -6 -30 -6 4Z" fill="#7a6a5a" stroke="#3a2a1a" stroke-width="2.5"/><path d="M-36 -10 C-30 -20 -20 -22 -14 -18" stroke="#fff" stroke-width="2" opacity=".4" fill="none"/><path d="M2 4 C2 -18 30 -18 30 4Z" fill="#8a7a66" stroke="#3a2a1a" stroke-width="2.5"/><path d="M34 4 C34 -10 50 -10 50 4Z" fill="#6a5a4a" stroke="#3a2a1a" stroke-width="2.5"/>`;
  RW.granary = (o = {}) => {
    let s = defs2(lin('rw2gWall', [[0, '#b8916a'], [.5, '#d2b086'], [1, '#c09a6c']]) + lin('rw2gFloor', [[0, '#c8a474'], [1, '#9a7448']]) + lin('rw2gBeam', [[0, '#fff4c8', .55], [.7, '#ffe8a8', .18], [1, '#ffe8a8', 0]]) + rad('rw2gVig', [[.5, '#000', 0], [1, '#3a2008', .5]], .5, .45, .78));
    s += `<rect width="1920" height="1080" fill="#c8a478"/>`;
    // back wall with a painted frieze (lotus and reeds, no writing), clerestory grilles high up
    s += `<g filter="url(#rw2wcBig)"><rect width="1920" height="760" fill="url(#rw2gWall)"/>`;
    s += `<rect y="300" width="1920" height="26" fill="#3a6aa0" opacity=".7"/><rect y="326" width="1920" height="10" fill="#e8dcc0" opacity=".7"/><rect y="336" width="1920" height="18" fill="#b84a32" opacity=".6"/>`;
    for (let i = 0; i < 40; i++) { const x = i * 50 + 25; s += i % 2 ? `<path d="M${x} 470 L${x} 420" stroke="#4a8a6a" stroke-width="4" opacity=".4"/><path d="M${x} 424 L${x - 16} 386 L${x - 6} 398 L${x} 376 L${x + 6} 398 L${x + 16} 386Z" fill="#3a6aa0" opacity=".5"/><path d="M${x - 6} 404 L${x} 380 L${x + 6} 404Z" fill="#e8dcc0" opacity=".5"/>` : `<path d="M${x} 470 L${x} 430" stroke="#4a8a6a" stroke-width="4" opacity=".4"/><path d="M${x} 432 C${x - 12} 420 ${x - 8} 400 ${x} 392 C${x + 8} 400 ${x + 12} 420 ${x} 432Z" fill="#4a8a6a" opacity=".5"/>`; }
    s += `<rect y="480" width="1920" height="14" fill="#d8a040" opacity=".5"/></g>`;
    // the clerestory: stone grilles with faience-blue frames; light pours through
    const wins = [[340, 140], [700, 140], [1060, 140], [1420, 140]];
    s += `<g filter="url(#rw2wc)">${wins.map(([x, y]) => `<rect x="${x - 6}" y="${y - 6}" width="172" height="112" fill="#2e5a8a"/><rect x="${x}" y="${y}" width="160" height="100" fill="#fff6d8"/>${[1, 2, 3, 4].map(k => `<rect x="${x + k * 32 - 7}" y="${y}" width="14" height="100" fill="#c8a478"/>`).join('')}<rect x="${x - 6}" y="${y + 100}" width="172" height="10" fill="#3a8a7a"/>`).join('')}</g>`;
    // floor in perspective
    s += `<g filter="url(#rw2wcBig)"><path d="M-40 740 L1960 740 L1960 1100 L-40 1100Z" fill="url(#rw2gFloor)"/>`;
    for (let i = -10; i <= 10; i++) s += `<path d="M${960 + i * 70} 740 L${960 + i * 300} 1100" stroke="#8a6a44" stroke-width="2" opacity=".35"/>`;
    [770, 810, 864, 936, 1030].forEach(y => s += `<path d="M-40 ${y} L1960 ${y}" stroke="#8a6a44" stroke-width="2" opacity=".3"/>`);
    s += `</g>`;
    // back row of columns and the architrave
    s += `<g filter="url(#rw2wc)">${[180, 560, 1360, 1740].map(x => column(x, 760, 60, 74, { stone: '#d6b88c' })).join('')}<rect x="-40" y="20" width="2000" height="56" fill="#c8a478"/><rect x="-40" y="70" width="2000" height="10" fill="#3a6aa0" opacity=".6"/></g>`;
    // rows of filled, tied sacks along the back wall
    s += `<g filter="url(#rw2wc)">${[...Array(12)].map((_, i) => sack(860 + i * 44 + (i % 2) * 10, 770 - (i % 2) * 6, .42 + (i % 3) * .03, { c: ['#cdb48a', '#c2a87c', '#d8c49c'][i % 3] })).join('')}</g>`;
    // the mountains of grain
    s += `<g filter="url(#rw2wc)">${heap(1240, 1900, 800, 470, 9)}${heap(560, 1060, 790, 520, 3)}${heap(-100, 700, 900, 390, 5, { skew: -60 })}</g>`;
    // a worker in the back carries a full sack on his shoulder
    const EG = SKIN.egypt;
    const worker = (x, y, k, arms, o2 = {}) => figure(Object.assign({ x, y, s: k, kilt: true, robe: { c1: '#f0e9dc', c2: '#8a7a60', hem: -360 }, sash: '#e6dcc6', stride: .25, head: { skin: EG, hairStyle: 'short', hair: '#1a1410', ex: { look: [-.3, 0] } }, arms }, o2));
    s += `<g filter="url(#rw2wc)">${worker(1010, 792, .2, { near: { e: [200, -1100], w: [150, -1290], hand: 'fist', ha: -80 }, far: { e: [-170, -880], w: [-240, -720], hand: 'rest', ha: 110 } }, { dir: -1, behind: sack(130, -1150, 1.5, { c: '#e0cca4' }) })}</g>`;
    // light shafts slanting across the hall
    s += `<g style="mix-blend-mode:screen">${wins.map(([x, y]) => `<path d="M${x} ${y + 100} L${x + 160} ${y + 100} L${x + 640} 1080 L${x + 300} 1080Z" fill="url(#rw2gBeam)" filter="url(#rw2b12)"/>`).join('')}</g>`;
    s += `<path d="M340 240 L500 240 L980 1080 L640 1080Z M1060 240 L1220 240 L1700 1080 L1360 1080Z" fill="#fff6d0" opacity=".12" filter="url(#rw2b30)"/>`;
    // pouring: a worker tips his basket into the sack a brother holds open (the stream itself is Live)
    s += `<g filter="url(#rw2wc)">`;
    s += sack(GR_POUR.sx, GR_POUR.sy, .82, { open: true, c: '#d2bc92' });
    s += figure({ x: 590, y: 940, s: .38, dir: -1, robe: Object.assign({ hem: -340 }, ROBES[6]), sash: '#3e5a8a', stride: .1, head: { skin: SKIN.canaan, beard: 'full', hair: HAIR[2], hairStyle: 'curly', cover: COVERS[1], tilt: -10, ex: { look: [-.5, .8] } },
      arms: { near: { e: [170, -860], w: [110, -680], hand: 'rest', ha: 96 }, far: { e: [-200, -880], w: [-300, -600], hand: 'rest', ha: 100 } } });
    s += worker(330, 935, .4, { near: { e: [60, -900], w: [-120, -1010], hand: 'fist', ha: -60 }, far: { e: [-200, -940], w: [-300, -1100], hand: 'fist', ha: -100 } }, { dir: 1, stride: .3,
      front: `<g transform="translate(-260 -1130) rotate(-32) scale(1.15)"><path d="M-170 -50 C-160 50 160 50 170 -50Z" fill="#b8925a" stroke="${INK}" stroke-width="4" stroke-opacity=".5"/><path d="M-170 -50 C-100 -30 100 -30 170 -50" stroke="#e2b45e" stroke-width="18"/>${[...Array(6)].map((_, i) => `<path d="M${-140 + i * 54} -34 C${-130 + i * 54} 6 ${-120 + i * 54} 22 ${-110 + i * 54} 26" stroke="#8a6a3a" stroke-width="5" fill="none"/>`).join('')}</g>` });
    s += `</g>`;
    // the weigher (an official in a long pleated kilt and collar) sets silver on the pan
    s += `<g filter="url(#rw2wc)">${figure({ x: 760, y: 965, s: .43, dir: 1, kilt: true, collar: true, robe: { c1: '#f2ece0', c2: '#8a7a60', hem: -90, pleats: true }, sash: '#d8b050', head: { skin: EG, hairStyle: 'wig', hair: '#1a1410', ex: { look: [-.7, .5] } },
      arms: { near: { e: [150, -880], w: [80, -720], hand: 'rest', ha: 100, band: '#e8b830' }, far: { e: [-230, -900], w: [-330, -680], hand: 'open', ha: -30, band: '#e8b830' } } })}</g>`;
    // a brother waits on the other side of the balance, his pouch open in his hands
    s += `<g filter="url(#rw2wc)">${figure({ x: 1330, y: 930, s: .41, dir: -1, robe: ROBES[0], sash: '#c8a060', head: { skin: SKIN.canaan, beard: 'full', hair: HAIR[0], hairStyle: 'curly', ex: { look: [-.8, .2], browIn: .6 } },
      arms: { near: { e: [120, -860], w: [-60, -820], hand: 'cup', ha: 190, flip: true }, far: { e: [-200, -880], w: [-220, -760], hand: 'cup', ha: 20 } }, front: pouchS({ x: -150, y: -830, s: 1.15, a: -10 }) })}</g>`;
    // the balance post and its plinth (beam and pans are drawn level here; the Live layer redraws them)
    const b = GR_SCALE;
    s += `<g filter="url(#rw2wc)"><path d="M${b.x - 70} ${b.y} L${b.x - 54} ${b.y - 40} L${b.x + 54} ${b.y - 40} L${b.x + 70} ${b.y}Z" fill="#8a6a44"/><path d="M${b.x - 9} ${b.y - 40} L${b.x - 7} ${b.py} L${b.x + 7} ${b.py} L${b.x + 9} ${b.y - 40}Z" fill="#6a4a2e"/><path d="M${b.x - 22} ${b.py + 4} L${b.x} ${b.py - 30} L${b.x + 22} ${b.py + 4}Z" fill="#6a4a2e"/>`;
    s += (o.beam ? balanceBeam(0) : '') + `</g>`; // the beam and pans live in RW.granaryLive (o.beam:true adds a static level beam for use without it)
    // the scribe records each payment
    s += `<g filter="url(#rw2wc)">${scribe({ x: 1500, y: 945, s: .45, dir: -1 })}</g>`;
    // a big column in the foreground frames the right edge
    s += `<g filter="url(#rw2wc)">${column(1860, 1100, -40, 150, { stone: '#c8a47a', cap: '#c09a6c' })}</g>`;
    s += `<rect width="1920" height="1080" fill="url(#rw2gVig)"/><path d="M0 0 H1920 V300 C1400 360 600 360 0 300Z" fill="#5a3a1a" opacity=".18" filter="url(#rw2b30)"/>`;
    s += paperOver(.45, .3);
    return s;
  };
  const GR_POUR = { sx: 470, sy: 925, lx: 500, ly: 505 };
  // Live: the grain stream, dust motes in the light shafts, the balance settling (o.t0: when the silver was set down)
  RW.granaryLive = (t, o = {}) => {
    let s = '';
    // grain stream from the basket lip into the open sack
    const P = GR_POUR, y0 = P.ly, y1 = P.sy - .82 * 210;
    s += `<path d="M${P.lx - 8} ${y0} C${P.lx - 4} ${f1(y0 + 60)} ${P.sx - 8} ${f1(y1 - 60)} ${P.sx - 4} ${f1(y1)} L${P.sx + 6} ${f1(y1)} C${P.sx + 4} ${f1(y1 - 60)} ${P.lx + 10} ${f1(y0 + 60)} ${P.lx + 12} ${y0}Z" fill="#e2b45e" opacity=".85"/>`;
    for (let i = 0; i < 18; i++) { const u = ((t * 1.6 + i / 18) % 1), x = lerp(P.lx + 2, P.sx, u) + Math.sin(i * 7 + t * 9) * 7, y = lerp(y0, y1, u); s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2.6" ry="1.8" fill="${i % 3 ? '#f6dc96' : '#a8743a'}"/>`; }
    s += `<ellipse cx="${P.sx}" cy="${f1(y1 + 2)}" rx="${f1(16 + Math.sin(t * 11) * 3)}" ry="5" fill="#f6dc96" opacity=".7"/>`;
    // dust motes drifting in the shafts of light
    for (let i = 0; i < 22; i++) { const w = i % 4, u = (hash(i * 1.7) + t * (.012 + hash(i) * .01)) % 1, x0 = [340, 700, 1060, 1420][w]; const x = x0 + 80 + u * 480 + Math.sin(t * .7 + i) * 14, y = 260 + u * 760; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.4 + hash(i * 3) * 2.2)}" fill="#fff8e0" opacity="${f2(.35 + .3 * Math.sin(t * 1.3 + i * 2))}"/>`; }
    // the balance: tipped toward the weights until the silver lands at o.t0, then it swings and settles level
    const lt = t - (o.t0 || 0);
    const tilt = lt < 0 ? 7 : -7 * Math.exp(-lt * .9) * Math.cos(lt * 2.6) * (lt < .1 ? 1 : 1) + .25 * Math.sin(t * .9);
    s += balanceBeam(lt < 0 ? 7 : tilt, true);
    return s;
  };


  // ───────── JOSEPH (watercolor plate): the hidden tears ─────────
  // Joseph stands large on the right, half in shadow; his brothers stand small and far in a shaft of light, backs to us.
  // Face center (eye line, between the eyes) in plate coordinates: RW.FOCUS2.josephFace. A 1.6× camera centered there stays inside the plate.
  const JO = { x: 1270, y: 2040, s: 1.2 }; // figure feet (far below the frame) and scale: head 250 px tall, eye line at y = 420
  RW.joseph = (o = {}) => {
    let s = defs2(lin('rw2jWall', [[0, '#3a2a22'], [.6, '#4a3428'], [1, '#2a1e18']], 1, 0) + lin('rw2jShaft', [[0, '#fff2c8', .8], [.6, '#ffe2a0', .3], [1, '#ffd890', 0]]) + rad('rw2jPool', [[0, '#ffe8b0', .9], [.5, '#f6c878', .45], [1, '#c89048', 0]]) + rad('rw2jVig', [[.45, '#000', 0], [1, '#120804', .62]], .45, .45, .8) + lin('rw2jLinen', [[0, '#fff', .92], [1, '#e8e0d0', .8]], 1, 0) + `<filter id="rw2face" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter>`);
    // the dim hall
    s += `<rect width="1920" height="1080" fill="#3a2a20"/>`;
    s += `<g filter="url(#rw2wcBig)"><rect width="1920" height="1080" fill="url(#rw2jWall)"/>`;
    s += `<path d="M0 120 L1100 120 L1100 700 L0 700Z" fill="#6a4a32" opacity=".55"/>`; // far wall, catching the light
    s += `<rect x="0" y="330" width="1100" height="20" fill="#3a5a80" opacity=".45"/><rect x="0" y="350" width="1100" height="8" fill="#d8c8a0" opacity=".35"/><rect x="0" y="358" width="1100" height="14" fill="#9a4a32" opacity=".4"/>`;
    s += `<path d="M-40 700 L1960 700 L1960 1100 L-40 1100Z" fill="#4a3424"/></g>`;
    // the sunlit area beyond: a pool of light on the floor, a high opening
    s += `<g filter="url(#rw2wcBig)"><rect x="300" y="60" width="300" height="130" fill="#fff4d0"/>${[1, 2, 3, 4, 5].map(k => `<rect x="${300 + k * 50 - 8}" y="60" width="16" height="130" fill="#6a4a32"/>`).join('')}</g>`;
    s += `<path d="M300 190 L600 190 L980 760 L240 760Z" fill="url(#rw2jShaft)" filter="url(#rw2b12)" style="mix-blend-mode:screen"/>`;
    s += `<ellipse cx="600" cy="745" rx="420" ry="70" fill="url(#rw2jPool)" filter="url(#rw2b12)"/>`;
    // far columns, silhouetted
    s += `<g filter="url(#rw2wc)">${column(120, 760, 40, 80, { stone: '#7a5a40', cap: '#6a4a34' })}${column(1000, 760, 40, 80, { stone: '#5a4030', cap: '#4e3828' })}</g>`;
    // a steward at his table beyond them, small, facing us, with sacks
    s += `<g filter="url(#rw2wc)" opacity=".85">${sack(250, 700, .36, { c: '#d8c49a' })}${sack(290, 706, .38, { c: '#cdb48a' })}${sack(920, 704, .36, { c: '#d8c49a' })}<rect x="560" y="640" width="150" height="14" fill="#8a6a44"/><path d="M572 654 L572 700 M698 654 L698 700" stroke="#6a4a2e" stroke-width="8"/>${figure({ x: 640, y: 700, s: .12, kilt: true, collar: true, robe: { c1: '#f2ece0', c2: '#8a7a60', hem: -90, pleats: true }, head: { skin: SKIN.egypt, hairStyle: 'wig', hair: '#1a1410' }, arms: { near: { e: [150, -880], w: [60, -720], hand: 'rest', ha: 100 }, far: { e: [-150, -880], w: [-60, -720], hand: 'rest', ha: 80 } } })}</g>`;
    // the ten brothers, small, backs to us, standing in the light
    const bro = [[330, 738, .17, 0], [400, 750, .175, 1], [470, 742, .17, 2], [540, 756, .18, 3], [610, 748, .172, 4], [680, 758, .18, 5], [750, 744, .17, 6], [820, 752, .176, 7], [880, 740, .168, 8], [440, 770, .185, 9]];
    s += bro.map(([x, y]) => `<ellipse cx="${x + 30}" cy="${y + 6}" rx="44" ry="7" fill="#2a1808" opacity=".35" filter="url(#rw2b3)"/>`).join('');
    s += `<g filter="url(#rw2wc)">${bro.map(([x, y, k, i]) => figure({ x, y, s: k, dir: i % 2 ? 1 : -1, back: true, robe: Object.assign({ hem: -330 }, ROBES[i]), sash: ['#3e5a8a', '#a8483a', '#c8a060', '#5a3a22'][i % 4], legs: true, head: i % 3 === 0 ? { cover: COVERS[i % 4] } : { hair: HAIR[i % 5] }, arms: { near: { e: [170, -870], w: [110, -690], hand: 'rest', ha: 96 }, far: { e: [-150, -880], w: [-130, -700], hand: 'rest', ha: 90 } } })).join('')}</g>`;
    s += `<rect x="0" y="0" width="1920" height="1080" fill="#ffe2a0" opacity=".06"/>`;
    // a great column at the right edge, deep in shadow; Joseph stands against it
    s += `<g filter="url(#rw2wc)">${column(1800, 1180, -60, 200, { stone: '#4a3426', cap: '#3e2c22' })}</g><rect x="1560" y="0" width="360" height="1080" fill="#160c06" opacity=".55"/>`;
    s += `<rect x="1100" y="0" width="820" height="1080" fill="#1a0e08" opacity=".35" filter="url(#rw2b30)"/>`;
    // JOSEPH: fine pleated linen, gold collar and chain, his own dark hair under a thin gold band, clean-shaven as at Pharaoh's court
    const sk = SKIN.joseph;
    let j = '';
    const tor = `M-36 -1214 C-84 -1206 -130 -1186 -152 -1146 C-172 -1104 -174 -1030 -166 -950 C-158 -870 -150 -800 -146 -700 L176 -700 C176 -800 186 -880 192 -960 C200 -1060 186 -1136 144 -1174 C104 -1206 40 -1220 -36 -1214Z`;
    j += `<defs><clipPath id="rw2jt"><path d="${tor}"/></clipPath></defs>`;
    // near arm hangs at his side (behind the torso edge)
    j += limb([150, -1120], [220, -880], [230, -640], 92, 72, 54, sk.b, { shade: sk.d });
    j += `<path d="${tor}" fill="${sk.b}"/>`;
    j += `<path d="${tor}" fill="#f6f1e6" opacity=".82"/>`;
    j += `<g clip-path="url(#rw2jt)">${[...Array(26)].map((_, i) => `<path d="M${-176 + i * 14} -1214 C${-180 + i * 15} -1040 ${-184 + i * 16} -900 ${-190 + i * 17} -700" stroke="#a89c86" stroke-width="2.2" opacity=".5" fill="none"/>`).join('')}`;
    j += `<path d="M-160 -1130 C-170 -1000 -160 -860 -150 -700" stroke="#fff2d0" stroke-width="30" opacity=".5" fill="none" filter="url(#rw2b12)"/>`;
    j += `<path d="M0 -1214 C80 -1100 90 -900 60 -700 L260 -700 L260 -1240Z" fill="#160c06" opacity=".8" filter="url(#rw2b30)"/></g>`;
    j += `<path d="${tor}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-opacity=".45"/>`;
    j += `<path d="M-152 -1146 C-172 -1104 -174 -1030 -166 -950 C-158 -870 -150 -800 -146 -700" stroke="#ffe2a8" stroke-width="5" opacity=".7" fill="none" filter="url(#rw2b1)"/>`;
    // neck, collar and chain
    j += `<path d="M-46 -1270 C-48 -1240 -50 -1220 -54 -1196 L64 -1190 C58 -1222 50 -1256 44 -1290Z" fill="${sk.b}"/><path d="M0 -1276 C14 -1240 30 -1214 64 -1190 L50 -1286Z" fill="#1a0e08" opacity=".5" filter="url(#rw2b3)"/>`;
    j += `<g>${broadCollar(8, -1204, 1.08)}<path d="M20 -1200 C120 -1150 150 -1100 140 -1060 L260 -1060 L260 -1220Z" fill="#160c06" opacity=".5" filter="url(#rw2b12)"/></g>`;
    j += `<path d="M-96 -1150 C-80 -980 90 -980 110 -1150" stroke="#d8a428" stroke-width="7" fill="none" stroke-dasharray="10 5"/><circle cx="6" cy="-1010" r="15" fill="#e8b830" stroke="#8a6010" stroke-width="3"/><circle cx="6" cy="-1010" r="7" fill="#2e5a9a"/><circle cx="2" cy="-1014" r="3" fill="#fff" opacity=".7"/>`;
    // the head: tender sorrow, eyes brimming
    j += `<g filter="url(#rw2face)">${head({ x: -10, y: -1336, s: 1, neck: false, skin: sk, hairStyle: 'short', hair: '#22150e', hairHi: '#a07a58', circlet: true, rim: '#ffe2a8', shade: .95, age: .22, ex: { tear: 1, browIn: .75, look: [-.75, .15], lid: .2 } })}</g>`;
    // far arm: his hand over his heart
    j += limb([-120, -1110], [-150, -880], [20, -990], 86, 68, 48, sk.b, { shade: sk.d });
    j += `<path d="M-176 -1150 C-150 -1176 -80 -1170 -66 -1130 L-90 -1010 C-120 -996 -170 -1000 -192 -1020 C-196 -1070 -192 -1120 -176 -1150Z" fill="#f6f1e6" opacity=".9"/><path d="M-170 -1130 L-180 -1020 M-150 -1150 L-160 -1006 M-128 -1156 L-136 -1002 M-104 -1150 L-110 -1006" stroke="#a89c86" stroke-width="2.2" opacity=".55"/><path d="M-192 -1020 C-170 -1000 -120 -996 -90 -1010" stroke="${INK}" stroke-width="2" opacity=".35" fill="none"/>`;
    j += `<g transform="translate(20 -990) rotate(-38)">${hand('flat', sk, {})}<path d="M90 -12 L92 10" stroke="#e8b830" stroke-width="8"/><path d="M90 -12 L91 -2" stroke="#fff2b0" stroke-width="3" opacity=".7"/></g>`;
    s += `<g transform="translate(${JO.x} ${JO.y}) scale(${JO.s})">${j}</g>`;
    s += `<path d="M1270 300 C1340 400 1400 700 1380 1080 L1920 1080 L1920 200Z" fill="#0e0804" opacity=".35" filter="url(#rw2b30)"/>`;
    // the light that reaches him from where his brothers stand
    s += `<path d="M900 200 L1300 260 L1300 900 L900 900Z" fill="#ffd890" opacity=".07" filter="url(#rw2b30)"/>`;
    s += `<rect width="1920" height="1080" fill="url(#rw2jVig)"/>`;
    s += paperOver(.4, .3);
    return s;
  };
  // Live: a single glint travels down the tear; the warm light on his face breathes
  RW.josephLive = (t, o = {}) => {
    const F = RW.FOCUS2.josephFace;
    let s = '';
    const br = .5 + .5 * Math.sin(t * 1.1);
    s += `<ellipse cx="${F[0] - 90}" cy="${F[1] + 30}" rx="300" ry="340" fill="url(#gHalo)" opacity="${f2(.06 + .06 * br)}"/>`;
    // the tear: a drop on the cheek that catches the light and slips slowly
    const T = RW.FOCUS2.josephTear, ph = (t % 6) / 6, slide = Ease.io(clamp((ph - .2) / .7)) * 22;
    const k = .6 + .4 * Math.sin(t * 2.3);
    s += `<path d="M${T[0]} ${f1(T[1] + slide - 9)} C${T[0] - 4} ${f1(T[1] + slide - 2)} ${T[0] - 3.5} ${f1(T[1] + slide + 4)} ${T[0]} ${f1(T[1] + slide + 5)} C${T[0] + 3.5} ${f1(T[1] + slide + 4)} ${T[0] + 4} ${f1(T[1] + slide - 2)} ${T[0]} ${f1(T[1] + slide - 9)}Z" fill="#f4fbff" opacity=".75"/>`;
    s += FX.star(T[0] - 1.5, T[1] + slide - 1, 1.6 + 1.6 * k, .5 + .4 * k, '#ffffff');
    return s;
  };


  // ───────── THE SACK'S MOUTH (watercolor plate): dusk at the lodging place ─────────
  const SM = { lamp: [1236, 700], silver: [1030, 766], pouch: [900, 774] };
  RW.sackMouth = (o = {}) => {
    let s = defs2(lin('rw2sSky', [[0, '#1c2444'], [.45, '#3e3866'], [.75, '#8a4e62'], [1, '#d8865a']]) + rad('rw2sLamp', [[0, '#ffd890', .85], [.35, '#f6a850', .4], [1, '#c86a30', 0]]) + rad('rw2sVig', [[.4, '#000', 0], [1, '#0a0614', .6]], .5, .5, .78) + lin('rw2sSack', [[0, '#d8b880'], [.5, '#b8945e'], [1, '#6a4a2a']], 1, .4));
    // dusk sky, first stars, the lodging place's wall and a palm
    s += `<g filter="url(#rw2wcBig)"><rect width="1920" height="1080" fill="url(#rw2sSky)"/></g>`;
    const r = rnd(77); for (let i = 0; i < 26; i++) { const x = r() * 1920, y = r() * 360; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1 + r() * 1.8)}" fill="#fff8e0" opacity="${f2(.4 + r() * .5)}"/>`; }
    s += `<g filter="url(#rw2wcBig)"><path d="M-40 560 L520 560 L520 520 L760 520 L760 560 L1960 560 L1960 1100 L-40 1100Z" fill="#4a3a52"/><path d="M-40 560 L1960 560" stroke="#6a5a6a" stroke-width="8" opacity=".6"/>${[...Array(30)].map((_, i) => `<path d="M${-40 + i * 70} ${600 + (i % 2) * 34} h60" stroke="#3a2c42" stroke-width="3" opacity=".6"/>`).join('')}<rect x="560" y="430" width="80" height="130" fill="#2a1e30"/><path d="M560 430 Q600 400 640 430" fill="#2a1e30"/></g>`;
    s += `<g filter="url(#rw2wc)"><path d="M1620 560 C1630 420 1610 300 1640 180" stroke="#2a2030" stroke-width="22" fill="none"/>${[...Array(8)].map((_, i) => { const a = -2.9 + i * .5; return `<path d="M1640 180 Q${f1(1640 + Math.cos(a) * 120)} ${f1(180 + Math.sin(a) * 90 - 30)} ${f1(1640 + Math.cos(a) * 220)} ${f1(180 + Math.sin(a) * 140 + 40)}" stroke="#2a2030" stroke-width="16" fill="none"/>`; }).join('')}</g>`;
    // donkeys tethered by the wall, dim in the dusk
    s += `<g filter="url(#rw2wc)">${donkey({ x: 1700, y: 770, s: .42, dir: -1, headDown: .5, col: '#5e5260' })}${donkey({ x: 230, y: 760, s: .38, dir: 1, col: '#5e5260' })}</g>`;
    s += `<rect width="1920" height="1080" fill="#3a3256" opacity=".42"/>`;
    // the lamp's warm pool over everything near
    s += `<ellipse cx="${SM.lamp[0] - 200}" cy="${SM.lamp[1] + 40}" rx="980" ry="640" fill="url(#rw2sLamp)" opacity=".8"/>`;
    // BROTHER on the left leans in, frightened, his hand at his mouth
    s += `<g filter="url(#rw2wc)">${figure({ x: 470, y: 1690, s: .98, dir: 1, robe: ROBES[3], sash: '#c8a060', head: { skin: SKIN.canaan, beard: 'full', beardCol: '#3e2a1c', beardHi: '#b89470', hair: HAIR[3], hairStyle: 'curly', cover: COVERS[0], tilt: -10, ex: { browIn: 1, open: 1.3, look: [.7, .7] } },
      arms: { near: { e: [180, -900], w: [-60, -1080], hand: 'rest', ha: -60 }, far: { e: [-200, -900], w: [-300, -760], hand: 'rest', ha: 120 } } })}</g>`;
    // BROTHER on the right holds the lamp low over the sack and grips his brother's shoulder
    s += `<g filter="url(#rw2wc)">${figure({ x: 1450, y: 1700, s: 1, dir: -1, robe: ROBES[4], sash: '#a8483a', head: { skin: SKIN.canaan, beard: 'short', beardCol: '#4a3020', beardHi: '#c09a70', hair: '#4a3020', hairHi: '#b08a62', hairStyle: 'short', tilt: -12, ex: { browIn: .9, browUp: .4, open: 1.25, look: [-.7, .8] } },
      arms: { near: { e: [160, -870], w: [60, -700], hand: 'rest', ha: 100 }, far: { e: [-150, -820], w: [-230, -1000], hand: 'cup', ha: -30 } } })}</g>`;
    s += `<g filter="url(#rw2wc)"><path d="M${SM.lamp[0] - 46} ${SM.lamp[1] + 8} C${SM.lamp[0] - 40} ${SM.lamp[1] + 30} ${SM.lamp[0] + 30} ${SM.lamp[1] + 30} ${SM.lamp[0] + 40} ${SM.lamp[1] + 6} L${SM.lamp[0] + 16} ${SM.lamp[1] - 2} C${SM.lamp[0]} ${SM.lamp[1] - 6} ${SM.lamp[0] - 30} ${SM.lamp[1] - 4} ${SM.lamp[0] - 46} ${SM.lamp[1] + 8}Z" fill="#b8784a" stroke="${INK}" stroke-width="3" stroke-opacity=".5"/><ellipse cx="${SM.lamp[0] - 8}" cy="${SM.lamp[1] + 4}" rx="26" ry="7" fill="#3a2414"/></g>`;
    // THE BROTHER WHO OPENED HIS SACK: startled, hands flung up
    s += `<g filter="url(#rw2wc)">${figure({ x: 965, y: 1830, s: 1.08, dir: 1, robe: ROBES[1], sash: '#3e5a8a', head: { skin: SKIN.canaan, beard: 'full', beardCol: '#2e1e14', beardHi: '#a8845e', hair: HAIR[1], cover: COVERS[1], tilt: -8, ex: { browUp: 1, browIn: .5, open: 1.7, mouth: .55, look: [.2, .9] } },
      arms: { near: { e: [230, -970], w: [250, -1170], hand: 'bless', ha: -82 }, far: { e: [-150, -860], w: [-90, -720], hand: 'rest', ha: 80 } } })}</g>`;
    // warm lamplight on the faces
    s += `<ellipse cx="1060" cy="520" rx="620" ry="360" fill="#ffb860" opacity=".14" filter="url(#rw2b30)" style="mix-blend-mode:screen"/>`;
    // the open sack in front, its mouth rolled down, full of grain; the pouch of silver sits right in its mouth
    s += `<g filter="url(#rw2wc)">`;
    const sackD = `M640 1100 C620 980 650 860 700 790 L1220 790 C1270 860 1300 980 1280 1100Z`;
    s += `<path d="${sackD}" fill="url(#rw2sSack)" stroke="${INK}" stroke-width="4" stroke-opacity=".5"/>`;
    s += `<g clip-path="url(#rw2sk)">${[...Array(60)].map((_, i) => `<path d="M${600 + i * 12} 780 l60 340" stroke="#6a4a2a" stroke-width="1.2" opacity=".16"/><path d="M${600 + i * 12} 780 l-60 340" stroke="#fff2d0" stroke-width="1" opacity=".1"/>`).join('')}<path d="M760 800 C740 900 730 1000 740 1100 M1150 800 C1180 900 1190 1000 1180 1100" stroke="#5a3a1a" stroke-width="22" opacity=".25" fill="none" filter="url(#rw2b6)"/></g><defs><clipPath id="rw2sk"><path d="${sackD}"/></clipPath></defs>`;
    s += `<path d="M690 800 C660 760 690 730 730 740 C800 716 880 728 960 720 C1040 728 1120 716 1190 740 C1232 730 1262 760 1230 800 C1110 830 810 830 690 800Z" fill="#c8a46a" stroke="${INK}" stroke-width="3" stroke-opacity=".5"/><path d="M700 790 C820 816 1100 816 1220 790" stroke="#8a6a3a" stroke-width="4" fill="none" opacity=".6"/>`;
    s += `<ellipse cx="960" cy="772" rx="232" ry="40" fill="#4a2e14"/><ellipse cx="960" cy="776" rx="214" ry="30" fill="#e2b45e"/>`;
    s += heap(770, 1150, 790, 740, 41);
    // the opened pouch lies tipped in the grain, its mouth to the right, silver lumps spilling out
    { const [px, py] = SM.pouch;
      s += `<ellipse cx="${px + 20}" cy="${py + 14}" rx="120" ry="20" fill="#6a4418" opacity=".45" filter="url(#rw2b6)"/>`;
      const pd = `M${px - 96} ${py - 10} C${px - 112} ${py - 62} ${px - 62} ${py - 92} ${px - 20} ${py - 86} C${px + 10} ${py - 82} ${px + 30} ${py - 64} ${px + 48} ${py - 52} L${px + 70} ${py - 62} L${px + 78} ${py - 8} L${px + 50} ${py - 20} C${px + 30} ${py - 6} ${px - 20} ${py + 14} ${px - 58} ${py + 10} C${px - 80} ${py + 6} ${px - 92} ${py + 2} ${px - 96} ${py - 10}Z`;
      s += `<path d="${pd}" fill="#80502c" stroke="${INK}" stroke-width="3" stroke-opacity=".6"/>`;
      s += `<path d="M${px - 86} ${py - 44} C${px - 72} ${py - 70} ${px - 40} ${py - 80} ${px - 10} ${py - 76}" stroke="#fff" stroke-width="9" opacity=".18" fill="none"/><path d="M${px - 82} ${py - 2} C${px - 40} ${py + 8} ${px} ${py + 2} ${px + 40} ${py - 18}" stroke="#000" stroke-width="12" opacity=".22" fill="none"/>`;
      s += `<path d="M${px - 60} ${py - 70} C${px - 20} ${py - 60} ${px + 20} ${py - 52} ${px + 46} ${py - 46} M${px - 70} ${py - 30} C${px - 20} ${py - 32} ${px + 20} ${py - 34} ${px + 46} ${py - 36} M${px - 50} ${py} C${px - 10} ${py - 8} ${px + 24} ${py - 18} ${px + 46} ${py - 26}" stroke="#4a2a14" stroke-width="2.6" opacity=".4" fill="none"/>`;
      s += `<path d="M${px + 47} ${py - 56} C${px + 52} ${py - 44} ${px + 52} ${py - 30} ${px + 49} ${py - 17}" stroke="#3a2010" stroke-width="7" fill="none"/>`;
      s += `<path d="M${px + 50} ${py - 54} C${px + 70} ${py - 84} ${px + 98} ${py - 86} ${px + 110} ${py - 70} M${px + 50} ${py - 50} C${px + 76} ${py - 60} ${px + 96} ${py - 56} ${px + 100} ${py - 40}" stroke="#6a3e20" stroke-width="6" fill="none"/>`;
      s += `<ellipse cx="${px + 74}" cy="${py - 35}" rx="11" ry="26" fill="#2a1408" stroke="#5a3418" stroke-width="5"/>`;
      s += silverBits(px + 80, py - 30, 2, .75, 9, 0) + silverBits(px + 128, py - 6, 5, .8, 13, .2) + silverBits(px + 186, py + 4, 3, .72, 17, 0); }
    s += `</g>`;
    s += `<path d="M640 1000 C900 1040 1040 1040 1280 1000 L1280 1100 L640 1100Z" fill="#1a1020" opacity=".35" filter="url(#rw2b12)"/>`;
    s += `<rect width="1920" height="1080" fill="url(#rw2sVig)"/>`;
    s += paperOver(.4, .3);
    return s;
  };
  // Live: the lamp flame flickers and its glow breathes; the silver glints
  RW.sackMouthLive = (t, o = {}) => {
    const L = SM.lamp, fl = .82 + .1 * Math.sin(t * 13) + .08 * Math.sin(t * 29 + 1);
    let s = `<ellipse cx="${L[0] - 160}" cy="${L[1] + 80}" rx="${f1(820 * fl)}" ry="${f1(560 * fl)}" fill="url(#gHalo)" opacity="${f2(.1 + .08 * fl)}"/>`;
    const fx = L[0] + 30 + Math.sin(t * 9) * 2, fy = L[1] - 4, h = 34 * fl;
    s += `<ellipse cx="${f1(fx)}" cy="${f1(fy - h * .4)}" rx="${f1(30 * fl)}" ry="${f1(36 * fl)}" fill="url(#gHalo)" opacity=".8"/>`;
    s += `<path d="M${f1(fx)} ${f1(fy)} C${f1(fx - 9)} ${f1(fy - 4)} ${f1(fx - 7)} ${f1(fy - h * .6)} ${f1(fx + Math.sin(t * 7) * 3)} ${f1(fy - h)} C${f1(fx + 7)} ${f1(fy - h * .6)} ${f1(fx + 9)} ${f1(fy - 4)} ${f1(fx)} ${f1(fy)}Z" fill="#ffcf6a"/><path d="M${f1(fx)} ${f1(fy - 2)} C${f1(fx - 4)} ${f1(fy - 6)} ${f1(fx - 3)} ${f1(fy - h * .45)} ${f1(fx)} ${f1(fy - h * .62)} C${f1(fx + 3)} ${f1(fy - h * .45)} ${f1(fx + 4)} ${f1(fy - 6)} ${f1(fx)} ${f1(fy - 2)}Z" fill="#fff6d8"/>`;
    const S0 = SM.silver;
    [[-46, -40, 0], [-4, -10, 1.7], [30, -2, 3.1], [62, 10, 4.4]].forEach(([dx, dy, ph]) => { const k = Math.max(0, Math.sin(t * 2.2 + ph)); if (k > .05) s += FX.star(S0[0] + dx, S0[1] + dy, 3 + 7 * k, .9 * k, '#ffffff'); });
    return s;
  };

  // ───────── JACOB'S DOUBLE SILVER (watercolor plate): back in Canaan, the second journey ─────────
  // Jacob (right, facing left) lays his hand over his son's cupped hands, which hold two pouches: "take double money in your hand".
  const JD = { jacob: { x: 1190, y: 1220, s: .66 }, son: { x: 730, y: 1220, s: .66 }, pouches: [[908, 668], [950, 662]], tail: [1270, 462] };
  RW.jacobDouble = (o = {}) => {
    let s = defs2(lin('rw2jSky', [[0, '#f6dcae'], [.55, '#fbe8c4'], [1, '#f3d29a']]) + rad('rw2jSun', [[0, '#fffaf0'], [.3, '#fff0c8', .9], [.7, '#fbd890', .35], [1, '#f6c878', 0]]) + lin('rw2jGround', [[0, '#e0bc84'], [.5, '#d2a46a'], [1, '#b88450']]) + rad('rw2jVig', [[.55, '#000', 0], [1, '#5a2e0e', .4]], .5, .5, .75));
    s += `<rect width="1920" height="1080" fill="#f6e2bc"/>`;
    s += `<g filter="url(#rw2wcBig)"><rect width="1920" height="680" fill="url(#rw2jSky)"/><circle cx="300" cy="260" r="460" fill="url(#rw2jSun)"/></g>`;
    s += `<g filter="url(#rw2wcBig)"><path d="M-40 590 C160 550 340 540 520 556 C700 520 900 528 1080 552 C1260 520 1500 526 1960 560 L1960 700 L-40 700Z" fill="#e0c098" opacity=".85"/><path d="M-40 640 C240 610 520 616 760 632 C1000 606 1300 610 1960 640 L1960 720 L-40 720Z" fill="#d6ac78" opacity=".85"/></g>`;
    s += `<g filter="url(#rw2wcBig)"><path d="M-40 660 C500 646 1200 650 1960 668 L1960 1100 L-40 1100Z" fill="url(#rw2jGround)"/><path d="M-40 740 C300 720 600 728 900 744 L900 800 C600 786 300 786 -40 806Z" fill="#ead0a0" opacity=".5"/></g>`;
    s += `<g opacity=".8">${cracks(800, 1080, 19)}</g>`;
    s += `<g filter="url(#rw2wc)">${deadTree(70, 900, 1.05, 9)}</g>`;
    // the black tent behind Jacob
    s += `<g filter="url(#rw2wc)">${tent(1330, 1000, 1.12)}</g>`;
    // the other sons wait with the donkeys and their empty sacks
    const shd = (x, y, w) => `<ellipse cx="${f1(x + w * .3)}" cy="${f1(y + w * .03)}" rx="${f1(w * .7)}" ry="${f1(w * .09)}" fill="#6a4420" opacity=".4" filter="url(#rw2b6)"/>`;
    s += [[210, 852, 200], [420, 830, 170], [130, 860, 80], [330, 842, 70], [520, 836, 66], [600, 830, 60]].map(a => shd(...a)).join('');
    s += `<g filter="url(#rw2wc)" opacity=".92">${donkey({ x: 420, y: 830, s: .3, dir: -1, pack: { c1: '#cdb48a', c2: '#7a4a2a' } })}${walker(520, 836, .25, 6, { stride: 0, dir: 1, head: { skin: SKIN.canaan, beard: 'full', hair: HAIR[2], hairStyle: 'curly', ex: { look: [.6, 0] } } })}${walker(600, 830, .24, 7, { stride: 0, dir: 1 })}</g>`;
    s += `<g filter="url(#rw2wc)">${donkey({ x: 230, y: 852, s: .34, dir: -1, headDown: .4, pack: { c1: '#d8c49a', c2: '#8a4a2a' } })}${walker(130, 860, .29, 4, { stride: 0, dir: 1, head: { skin: SKIN.canaan, beard: 'full', hair: HAIR[4], hairStyle: 'curly', cover: COVERS[3], ex: { look: [.7, 0] } } })}${walker(330, 842, .27, 9, { stride: 0, dir: 1 })}</g>`;
    s += `<g filter="url(#rw2wc)">${sack(60, 880, .34, { c: '#cdb48a' })}${sack(640, 846, .26, { c: '#d8c49a' })}</g>`;
    // BENJAMIN, the youngest, goes along this time: he stands just behind his brother
    s += `<g filter="url(#rw2wc)">${shd(470, 1130, 160)}` + figure({ x: 470, y: 1150, s: .54, dir: 1, robe: { c1: '#d8ccb0', c2: '#5a4a34', pat: 'band', pc: ['#3e5a8a', '#a8483a'] }, sash: '#3e5a8a',
      head: { skin: SKIN.canaan, beard: 'short', beardCol: '#3a2418', beardHi: '#b89470', hair: '#3a2418', hairHi: '#a07a58', hairStyle: 'curly', tilt: -4, ex: { look: [.7, .2], browIn: .45 } },
      arms: { near: { e: [170, -880], w: [110, -700], hand: 'rest', ha: 100 }, far: { e: [-170, -880], w: [-230, -720], hand: 'rest', ha: 110 } } }) + `</g>`;
    // the son (Judah, who promised to bring Benjamin home) holds out his cupped hands
    const J = JD.son, JA = JD.jacob;
    s += `<g filter="url(#rw2wc)">` + figure({ x: J.x, y: J.y, s: J.s, dir: 1, robe: { c1: '#9a5a3a', c2: '#3a1a0e', pat: 'stripes', pc: ['#d8b070', '#9a5a3a', '#9a5a3a', '#5a2e1c'] }, mantle: { c1: '#3e5a7a', c2: '#101a2a', edge: '#d8c08a' }, sash: '#d8b070',
      head: { skin: SKIN.canaan, beard: 'full', beardCol: '#3a2418', beardHi: '#c09a70', hair: '#2e1e14', hairHi: '#9a7454', hairStyle: 'curly', cover: { c1: '#e6d8b8', band: '#5a3a22' }, tilt: -5, ex: { look: [.85, .2], browIn: .55 } },
      arms: { near: { e: [70, -846], w: [-230, -828], hand: 'cup', ha: 180, flip: true }, far: { e: [-118, -868], w: [-262, -858], hand: 'cup', ha: 180, flip: true } } }) + `</g>`;
    // two pouches in his palms: the returned silver and the new
    { const [a, b] = JD.pouches;
      s += `<g filter="url(#rw2wc)">${pouchS({ x: a[0], y: a[1], s: .56, a: -8, c: '#8a5a34' })}`;
      // the second pouch sits open: the silver shows at its mouth
      s += `<g transform="translate(${b[0]} ${b[1]}) rotate(8) scale(.56)"><path d="M-50 -60 C-70 -30 -64 0 -40 8 C-10 16 20 16 44 6 C66 -6 66 -40 46 -64 C30 -70 -30 -70 -50 -60Z" fill="#6e4426" stroke="${INK}" stroke-width="3" stroke-opacity=".6"/><path d="M-56 -62 C-60 -84 -20 -94 0 -92 C30 -94 64 -84 56 -62 C30 -54 -30 -54 -56 -62Z" fill="#8a5a34" stroke="${INK}" stroke-width="3" stroke-opacity=".5"/><ellipse cx="0" cy="-70" rx="42" ry="12" fill="#2a1408"/>${silverBits(0, -76, 4, 1.4, 31, .3, .38)}<path d="M30 -50 C40 -24 30 -4 14 4" stroke="#000" stroke-width="10" opacity=".2" fill="none"/></g></g>`; }
    // JACOB: worried but steady, staff in one hand, the other laid over his son's hands
    s += `<g filter="url(#rw2wc)">` + figure({ x: JA.x, y: JA.y, s: JA.s, dir: -1, robe: { c1: '#e6dcc6', c2: '#6a5a44', pat: 'stripes', pc: ['#8a4a32', '#e6dcc6', '#5a6a8a'] }, mantle: { c1: '#6a4a32', c2: '#000', edge: '#c8a050' }, sash: '#a8442e',
      head: { skin: SKIN.canaanOld, age: 1, beard: 'long', beardCol: '#dcd8d0', beardLo: '#6a6660', hair: '#cfcac0', browCol: '#c4beb2', cover: { c1: '#efe6d4', c2: '#9a7a5a', band: '#5a3a2a' }, tilt: -7, ex: { browIn: .85, look: [-.7, .35], lid: .25 } },
      arms: { near: { e: [200, -880], w: [130, -770], hand: 'fist', ha: -90 }, far: { e: [-106, -880], w: [-232, -868], hand: 'flat', ha: 186, flip: true } },
      hold: `<path d="M150 -1560 C146 -1000 130 -500 120 0" stroke="#6a4a2a" stroke-width="28" fill="none"/><path d="M144 -1540 C140 -1000 124 -500 114 0" stroke="#c8a06a" stroke-width="7" fill="none" opacity=".7"/><path d="M150 -1560 C130 -1590 100 -1580 96 -1550" stroke="#6a4a2a" stroke-width="26" fill="none"/>` }) + `</g>`;
    // warm morning light from the left, rim on the faces and hands
    s += `<ellipse cx="960" cy="560" rx="560" ry="320" fill="#ffd890" opacity=".16" filter="url(#rw2b30)" style="mix-blend-mode:screen"/>`;
    s += `<circle cx="300" cy="260" r="560" fill="url(#rw2jSun)" opacity=".3"/>`;
    s += `<rect width="1920" height="1080" fill="url(#rw2jVig)"/>`;
    s += paperOver(.42, .3);
    return s;
  };
  // Live: the end of Jacob's headcloth stirs in the breeze, sunlight breathes, dust drifts, the pouches glint
  RW.jacobDoubleLive = (t, o = {}) => {
    let s = `<circle cx="300" cy="260" r="${f1(520 + 20 * Math.sin(t * .7))}" fill="url(#gHalo)" opacity="${f2(.1 + .04 * Math.sin(t * .9))}"/>`;
    const [tx, ty] = JD.tail, sw = Math.sin(t * 1.7) * 5 + Math.sin(t * 3.1 + 1) * 2;
    s += `<path d="M${tx - 6} ${ty} C${f1(tx - 4 + sw * .4)} ${ty + 24} ${f1(tx + sw)} ${ty + 46} ${f1(tx + 2 + sw * 1.4)} ${ty + 64} L${f1(tx + 12 + sw * 1.4)} ${ty + 62} C${f1(tx + 10 + sw)} ${ty + 44} ${f1(tx + 8 + sw * .4)} ${ty + 22} ${tx + 8} ${ty}Z" fill="#e6dcc8" stroke="#4a2c1c" stroke-width="2" stroke-opacity=".35"/><path d="M${tx + 1} ${ty + 4} C${f1(tx + 2 + sw * .4)} ${ty + 26} ${f1(tx + 4 + sw)} ${ty + 46} ${f1(tx + 7 + sw * 1.4)} ${ty + 62}" stroke="#9a7a5a" stroke-width="3" fill="none" opacity=".7"/>${[0, 1, 2, 3].map(k => `<path d="M${f1(tx + 3 + k * 3 + sw * 1.4)} ${ty + 63} l${f1(sw * .3)} 9" stroke="#c8b898" stroke-width="2"/>`).join('')}`;
    for (let i = 0; i < 16; i++) { const sp = 10 + hash(i + 40) * 18, x = ((hash(i * 2.3 + 5) * 2100 + t * sp) % 2100) - 90, y = 300 + hash(i * 5.1 + 2) * 600 + Math.sin(t * .7 + i) * 14, r = 1.6 + hash(i * 1.9) * 2.6; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff4d8" opacity="${f2(.2 + .14 * Math.sin(t * .8 + i))}"/>`; }
    JD.pouches.forEach(([x, y], i) => { const k = Math.max(0, Math.sin(t * 1.6 + i * 2.4)); if (k > .05) s += FX.star(x - 10 + i * 6, y - 40, 3 + 6 * k, .8 * k, '#ffffff'); });
    return s;
  };

  // ───────── LYDIA (ENGRAVING plate): a moneyer's bench in the market at Sardis, 7th century BC ─────────
  // Deliberately NOT watercolor: the scene is painted in flat tones, then an engraving filter turns tone into sepia line hatching
  // (four hatch directions by darkness) and edges into ink contours. Only this scene shows coins.
  const ENG = '#3a2410', ENGP = '#f1e6cc';
  const ESKIN = { l: '#faf4e8', b: '#ecdfc8', d: '#c9b08e', r: '#e4c8b0', lip: '#c89a84', lip2: '#d8ae96' };
  function engrave(id, content, o = {}) {
    const N = 40, tv = thr => [...Array(N)].map((_, k) => (k / N < thr ? 1 : 0)).join(' ');
    const lum = `<feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>`;
    const thrF = (n, t) => `<filter id="${id}T${n}" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080" color-interpolation-filters="sRGB">${lum}<feComponentTransfer><feFuncR type="discrete" tableValues="${tv(t)}"/><feFuncG type="discrete" tableValues="${tv(t)}"/><feFuncB type="discrete" tableValues="${tv(t)}"/></feComponentTransfer></filter>`;
    const hatch = (n, ang, sp, w) => `<pattern id="${id}H${n}" patternUnits="userSpaceOnUse" width="${sp}" height="${sp}" patternTransform="rotate(${ang})"><path d="M0 ${sp / 2} H${sp}" stroke="${ENG}" stroke-width="${w}"/></pattern>`;
    const T = o.thr || [.74, .57, .42, .28, .13];
    let s = `<defs><g id="${id}C">${content}</g>${T.map((t, i) => thrF(i, t)).join('')}`;
    s += hatch(0, -38, 7, 1.05) + hatch(1, 42, 6.5, 1.1) + hatch(2, 0, 5, 1.15) + hatch(3, 82, 4.2, 1.25);
    s += `<filter id="${id}E" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080" color-interpolation-filters="sRGB">${lum}<feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/><feColorMatrix type="matrix" values="0 0 0 0 .23 0 0 0 0 .14 0 0 0 0 .06 5 0 0 0 -.18"/><feMorphology operator="dilate" radius=".45"/></filter>`;
    s += `<filter id="${id}S" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .5 .1 0 .06 .3 .46 .09 0 .04 .24 .38 .08 0 0 0 0 0 1 0"/></filter>`;
    s += T.map((t, i) => `<mask id="${id}M${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><use href="#${id}C" filter="url(#${id}T${i})"/></mask>`).join('') + `</defs>`;
    s += `<rect width="1920" height="1080" fill="${ENGP}"/>`;
    s += `<use href="#${id}C" filter="url(#${id}S)" opacity="${o.wash === undefined ? .22 : o.wash}" style="mix-blend-mode:multiply"/>`;
    for (let i = 0; i < 4; i++) s += `<rect width="1920" height="1080" fill="url(#${id}H${i})" mask="url(#${id}M${i})"/>`;
    s += `<rect width="1920" height="1080" fill="${ENG}" mask="url(#${id}M4)"/>`;
    s += `<use href="#${id}C" filter="url(#${id}E)"/>`;
    return s;
  }
  // the Lydian lion's head (profile facing right, jaws open, the knob on the brow), ink lines; local ≈ 110 wide
  function lionHead(x, y, k, w = 2.2) {
    const c0 = [-6, -2], P_ = q => `${f1(q[0])} ${f1(q[1])}`, pts = [];
    for (let i = 0; i <= 14; i++) { const th = (-46 - i * 18.5) * Math.PI / 180, r = i % 2 ? 42 : 56; pts.push([c0[0] + Math.cos(th) * r, c0[1] + Math.sin(th) * r]); }
    let md = `M8 -40`; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[i - 1] || [8, -40]; md += ` Q${P_([(p[0] + q[0]) / 2 + (p[1] - q[1]) * .3, (p[1] + q[1]) / 2 - (p[0] - q[0]) * .3])} ${P_(p)}`; }
    md += ` L14 30 C6 14 2 -20 8 -40Z`;
    const lw = f2(w / k), lt = f2(w * .7 / k);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})" stroke="${ENG}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="${md}" fill="#dcc8a0"/>` + pts.filter((_, i) => i % 2 === 0).map(p => `<path d="M${P_([c0[0] + (p[0] - c0[0]) * .55, c0[1] + (p[1] - c0[1]) * .55])} Q${P_([c0[0] + (p[0] - c0[0]) * .8 + 4, c0[1] + (p[1] - c0[1]) * .8])} ${P_([c0[0] + (p[0] - c0[0]) * .92, c0[1] + (p[1] - c0[1]) * .92])}" fill="none" stroke-width="${lt}"/>`).join('') +
      `<path d="M-6 -40 C-10 -52 2 -58 8 -48" fill="#dcc8a0"/>` +
      `<path d="M6 -40 C14 -42 22 -38 28 -34 C36 -30 44 -26 52 -24 C58 -22 60 -14 56 -9 L52 -6 L24 2 L50 9 C50 16 46 21 38 23 C30 25 20 28 12 28 C6 16 2 -16 6 -40Z" fill="#f6efdc"/>` +
      `<path d="M52 -6 L24 2 L50 9 C46 6 40 4 34 3 C40 1 46 -2 52 -6Z" fill="${ENG}"/><path d="M47 -4.5 L45 1.5 L43 -3.5Z M44 7.6 L42 3.4 L40 6.8Z" fill="#f6efdc" stroke-width="${lt}"/>` +
      `<path d="M51 -23 C56 -23 59 -18 57 -14 C54 -15 51 -18 51 -23Z" fill="${ENG}"/><path d="M34 -31 C38 -28 40 -24 40 -20 M40 -28 C44 -26 46 -22 46 -18" fill="none" stroke-width="${lt}"/>` +
      `<path d="M18 -24 C22 -28 28 -28 31 -24 C27 -21 22 -21 18 -24Z" fill="${ENG}"/><path d="M13 -30 C20 -35 30 -34 36 -28" fill="none"/>` +
      `<circle cx="18" cy="-38" r="3.6" fill="none" stroke-width="${lt}"/><path d="M12 6 C16 14 22 18 30 18" fill="none" stroke-width="${lt}"/>` +
      `<path d="M7 -42 q10 5 3 13 q10 5 2 13 q10 5 1 13 q10 5 1 13 q10 5 2 13 q9 4 3 12 L-2 30 L-4 -40Z" fill="#dcc8a0" stroke="none"/><path d="M7 -42 q10 5 3 13 q10 5 2 13 q10 5 1 13 q10 5 1 13 q10 5 2 13 q9 4 3 12" fill="none"/></g>`;
  }
  // a stamped electrum lump (coin): pale, bean-shaped, the lion struck into it
  function electrum(x, y, k, rot = 0, seed = 1) {
    const r = rnd(seed), a = 46 + r() * 8, b = 36 + r() * 6;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(k)})"><path d="M${-a} 0 C${-a} ${-b * .9} ${-a * .3} ${-b} 0 ${-b} C${a * .5} ${-b} ${a} ${-b * .7} ${a} 0 C${a} ${b * .8} ${a * .4} ${b} 0 ${b} C${-a * .6} ${b} ${-a} ${b * .7} ${-a} 0Z" fill="#f6efdc" stroke="${ENG}" stroke-width="${f2(2.4 / k)}"/><path d="M${-a * .8} ${b * .5} C${-a * .4} ${b * .95} ${a * .5} ${b * .9} ${a * .85} ${b * .3}" stroke="${ENG}" stroke-width="${f2(1.2 / k)}" fill="none" opacity=".6"/>${lionHead(2, 6, .62, 1.6)}</g>`;
  }
  const LY = { cx: 760, cy: 1100, s: .56, punch: [964, 580, 672], lump: [964, 676], shoulder: [691, 468] };
  RW.lydia = (o = {}) => {
    const sk = ESKIN;
    let c = `<defs>${DEFS2}${lin('rw2lySky', [[0, '#e8dcc0'], [.6, '#f6eedc'], [1, '#f8f2e4']])}</defs>`;
    c += `<rect width="1920" height="1080" fill="url(#rw2lySky)"/>`;
    // the acropolis crag of Sardis with its walls, far right
    c += `<path d="M1180 600 C1240 520 1300 420 1360 330 L1400 300 L1440 320 L1500 250 L1560 270 L1600 230 L1660 260 L1720 330 C1780 420 1840 520 1960 580 L1960 640 L1180 640Z" fill="#b8a890"/><path d="M1400 300 L1440 320 L1420 420 L1460 500 L1440 600 L1380 640 L1180 640 C1260 560 1340 420 1400 300Z" fill="#8a7a62"/><path d="M1600 230 L1660 260 L1720 330 C1780 420 1840 520 1960 580 L1960 640 L1700 640 C1720 520 1660 400 1620 300Z" fill="#9a8a72"/>`;
    c += `<path d="M1440 316 L1440 286 L1460 286 L1460 296 L1480 296 L1480 276 L1500 276 L1500 252 M1560 266 L1560 240 L1580 240 L1580 252 L1600 252 L1600 230" stroke="#5a4a36" stroke-width="4" fill="none"/><rect x="1520" y="236" width="40" height="30" fill="#7a6a52"/>`;
    // far hills and the plain
    c += `<path d="M-40 600 C200 560 420 570 640 590 C860 560 1040 570 1200 600 L1200 660 L-40 660Z" fill="#cfc2a6"/>`;
    c += `<rect y="640" width="1920" height="440" fill="#ece4d0"/><path d="M-40 760 C600 740 1300 744 1960 770 L1960 1100 L-40 1100Z" fill="#e2d6bc"/>`;
    // market stalls along the street: timber posts, striped awnings, amphorae, bolts of cloth
    const stall = (x, y, w, h, seed) => {
      const r = rnd(seed); let g = '';
      g += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="#a89878"/><rect x="${x + 10}" y="${y - h + 40}" width="${w - 20}" height="${h - 40}" fill="#4a3c2a"/>`;
      g += `<path d="M${x - 30} ${y - h + 4} L${x + w + 30} ${y - h + 4} L${x + w + 50} ${y - h + 64} L${x - 50} ${y - h + 64}Z" fill="#f0e6d0"/>`;
      for (let i = 0; i < 8; i++) { const x0 = x - 30 + i * (w + 60) / 8, x1 = x - 50 + i * (w + 100) / 8; if (i % 2 === 0) g += `<path d="M${f1(x0)} ${y - h + 4} L${f1(x0 + (w + 60) / 8)} ${y - h + 4} L${f1(x1 + (w + 100) / 8)} ${y - h + 64} L${f1(x1)} ${y - h + 64}Z" fill="#8a7458"/>`; }
      g += `<path d="M${x - 50} ${y - h + 64} ${[...Array(9)].map((_, i) => `Q${f1(x - 50 + (i + .5) * (w + 100) / 9)} ${y - h + 84} ${f1(x - 50 + (i + 1) * (w + 100) / 9)} ${y - h + 64}`).join(' ')}" fill="#f0e6d0" stroke="#5a4a36" stroke-width="2"/>`;
      g += `<rect x="${x - 6}" y="${y - h + 60}" width="14" height="${h - 60}" fill="#5a4630"/><rect x="${x + w - 8}" y="${y - h + 60}" width="14" height="${h - 60}" fill="#5a4630"/>`;
      g += `<rect x="${x - 10}" y="${y - 70}" width="${w + 20}" height="18" fill="#7a6648"/><rect x="${x}" y="${y - 52}" width="${w}" height="52" fill="#9a8668"/>`;
      for (let i = 0; i < 4; i++) { const ax = x + 30 + i * (w - 60) / 3, ah = 70 + r() * 16; g += `<path d="M${f1(ax - 8)} ${f1(y - 70 - ah)} L${f1(ax + 8)} ${f1(y - 70 - ah)} L${f1(ax + 10)} ${f1(y - 70 - ah + 12)} C${f1(ax + 30)} ${f1(y - 70 - ah + 30)} ${f1(ax + 26)} ${f1(y - 90)} ${f1(ax + 4)} ${y - 70} L${f1(ax - 4)} ${y - 70} C${f1(ax - 26)} ${f1(y - 90)} ${f1(ax - 30)} ${f1(y - 70 - ah + 30)} ${f1(ax - 10)} ${f1(y - 70 - ah + 12)}Z" fill="${i % 2 ? '#b89c78' : '#d8c8a8'}" stroke="#4a3a28" stroke-width="2"/><path d="M${f1(ax - 8)} ${f1(y - 70 - ah + 14)} C${f1(ax - 22)} ${f1(y - 70 - ah + 20)} ${f1(ax - 18)} ${f1(y - 70 - ah + 34)} ${f1(ax - 12)} ${f1(y - 70 - ah + 34)}" stroke="#4a3a28" stroke-width="3" fill="none"/><path d="M${f1(ax + 10)} ${f1(y - 70 - ah + 44)} C${f1(ax + 22)} ${f1(y - 100)} ${f1(ax + 18)} ${f1(y - 84)} ${f1(ax + 6)} ${y - 74}" stroke="#6a5a44" stroke-width="10" fill="none" opacity=".6"/>`; }
      return g;
    };
    c += stall(1080, 760, 260, 300, 3) + stall(1420, 770, 300, 320, 5) + stall(-60, 750, 260, 290, 7);
    c += [[1300, 860, 90], [1600, 900, 110], [300, 880, 100], [1210, 762, 150], [1570, 772, 160], [80, 752, 150]].map(([x, y, w]) => `<ellipse cx="${x + w * .2}" cy="${y}" rx="${w}" ry="${w * .12}" fill="#a8987a"/>`).join('');
    { const r = rnd(5); for (let i = 0; i < 26; i++) { const x = r() * 1920, y = 780 + r() * 280, w = 6 + r() * 12; c += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(w)}" ry="${f1(w * .45)}" fill="#d8ccb2"/>`; } }
    // townspeople in chiton and himation
    const lyRobe = (c1, c2) => ({ c1, c2, pat: 'band', pc: [c2, c2] });
    c += figure({ x: 1300, y: 860, s: .3, dir: -1, robe: lyRobe('#ece2cc', '#6a5840'), mantle: { c1: '#8a7a60', c2: '#000' },
      head: { skin: sk, hair: '#4a3a2a', hairStyle: 'curly', cover: { c1: '#d8ccb2', band: '#5a4a36' }, ex: { look: [-.5, 0] } },
      arms: { near: { e: [170, -880], w: [130, -1040], hand: 'rest', ha: -70 }, far: { e: [-180, -880], w: [-250, -720], hand: 'rest', ha: 110 } },
      hold: '' });
    c += figure({ x: 1600, y: 900, s: .36, dir: -1, robe: lyRobe('#e8ddc6', '#5a4a36'), mantle: { c1: '#9a8a6c', c2: '#2a2010', edge: '#4a3a28' },
      head: { skin: sk, beard: 'full', beardCol: '#5a4632', hair: '#5a4632', hairStyle: 'curly', ex: { look: [-.8, .3], browUp: .4 } },
      arms: { near: { e: [190, -880], w: [130, -760], hand: 'fist', ha: -90 }, far: { e: [-220, -950], w: [-330, -1000], hand: 'open', ha: 200 } },
      hold: `<path d="M150 -1500 L120 0" stroke="#5a4630" stroke-width="22"/>` });
    c += figure({ x: 300, y: 880, s: .32, dir: 1, robe: lyRobe('#d8ccb0', '#4a3a28'), mantle: { c1: '#a8987a', c2: '#000' },
      head: { skin: sk, beard: 'short', beardCol: '#4a3a2a', hair: '#4a3a2a', hairStyle: 'short', ex: { look: [.6, 0] } },
      arms: { near: { e: [170, -880], w: [110, -700], hand: 'rest', ha: 100 }, far: { e: [-200, -880], w: [-280, -760], hand: 'cup', ha: 160, flip: true } } });
    // the moneyer's bench: a tree-trunk block with a bronze die set in it
    const [px, py0, py1] = LY.punch;
    c += `<ellipse cx="${px}" cy="1010" rx="170" ry="22" fill="#9a8a6c"/>`;
    c += `<path d="M852 700 C846 800 840 900 846 1000 C900 1022 1030 1022 1084 1000 C1090 900 1084 800 1078 700Z" fill="#7a6648"/><path d="M1020 704 C1036 800 1040 900 1050 1006 L1084 1000 C1090 900 1084 800 1078 700Z" fill="#4a3c2a"/><path d="M880 720 C876 820 874 900 880 990 M940 724 C936 830 938 920 942 1010 M990 724 C996 830 996 920 994 1010" stroke="#5a4a32" stroke-width="3" fill="none"/>`;
    c += `<ellipse cx="${px + 1}" cy="700" rx="114" ry="26" fill="#bba888"/><ellipse cx="${px + 1}" cy="700" rx="90" ry="18" fill="none" stroke="#8a7658" stroke-width="2"/><ellipse cx="${px + 1}" cy="700" rx="60" ry="11" fill="none" stroke="#8a7658" stroke-width="2"/>`;
    c += `<path d="M${px - 40} 692 L${px + 40} 692 L${px + 34} 704 L${px - 34} 704Z" fill="#5a4a34"/><ellipse cx="${px}" cy="690" rx="40" ry="8" fill="#7a6648"/>`;
    // the pale electrum lump on the die, and the punch held on it
    c += `<ellipse cx="${LY.lump[0]}" cy="${LY.lump[1] + 8}" rx="24" ry="9" fill="#faf6ea" stroke="#5a4a34" stroke-width="2"/>`;
    c += `<path d="M${px - 6} ${py0 + 8} L${px + 6} ${py0 + 8} L${px + 6} ${py1 - 8} L${px + 10} ${py1} L${px - 10} ${py1} L${px - 6} ${py1 - 8}Z" fill="#4a3c2c"/><path d="M${px - 4} ${py0 + 12} L${px - 3} ${py1 - 10}" stroke="#a89878" stroke-width="2.5"/><path d="M${px - 11} ${py0 + 9} C${px - 12} ${py0 + 2} ${px - 6} ${py0} ${px} ${py0} C${px + 6} ${py0} ${px + 12} ${py0 + 2} ${px + 11} ${py0 + 9}Z" fill="#3a2e20"/>`;
    // tools on the block, a basket of blanks and the cloth of finished pieces
    c += `<path d="M1010 700 L1060 690 L1064 698 L1014 708Z" fill="#4a3c2a"/>`;
    c += `<path d="M560 1030 C560 980 570 950 600 940 L720 940 C750 950 760 980 760 1030Z" fill="#a8946e"/>${[...Array(6)].map((_, i) => `<path d="M${566 + i * 32} 944 L${560 + i * 34} 1030" stroke="#6a5a40" stroke-width="3"/>`).join('')}<ellipse cx="660" cy="942" rx="80" ry="14" fill="#5a4a34"/>${[...Array(7)].map((_, i) => `<ellipse cx="${606 + i * 17}" cy="${938 - (i % 2) * 4}" rx="10" ry="6" fill="#f6efdc" stroke="#5a4a34" stroke-width="1.5"/>`).join('')}`;
    c += `<path d="M1110 880 L1400 880 L1420 906 L1090 906Z" fill="#8a7658"/><path d="M1100 906 L1110 1000 M1410 906 L1400 1000 M1200 906 L1204 990 M1320 906 L1316 990" stroke="#6a5840" stroke-width="12"/>`;
    c += `<path d="M1120 874 C1180 864 1330 862 1396 872 L1410 900 C1330 912 1180 912 1104 902Z" fill="#ddd0b2"/><path d="M1130 896 C1200 904 1320 904 1400 894" stroke="#8a7658" stroke-width="2" fill="none"/>`;
    // THE MONEYER: a bearded Lydian craftsman in a belted chiton, leather apron and soft cap; the punch in one hand (the hammer arm is in the Live layer)
    const fillet = `<path d="M-78 -1404 C-30 -1428 40 -1430 96 -1404" stroke="#7a6648" stroke-width="12" fill="none"/>`;
    c += figure({ x: LY.cx, y: LY.cy, s: LY.s, dir: 1, robe: { c1: '#e6dcc4', c2: '#5a4a36', pat: 'band', pc: ['#7a6648', '#7a6648'], hem: -330 }, sash: '#5a4630',
      head: { skin: sk, beard: 'full', beardCol: '#4a3a2a', beardHi: '#e8dcc0', hair: '#4a3a2a', hairStyle: 'curly', tilt: 6, ex: { look: [.7, .9], browIn: .5, lid: .2 } },
      arms: { far: { e: [-140, -880], w: [-311, -821], hand: 'fist', ha: 180, flip: true, sleeve: '#e6dcc4' } },
      behind: `<path d="M-128 -800 C-40 -790 60 -790 150 -806 L176 -360 C60 -334 -80 -334 -176 -360Z" fill="#b4a07e"/><path d="M-60 -790 L-80 -350 M60 -792 L70 -346" stroke="#8a7658" stroke-width="4"/>`, hold: fillet });
    // finished coins on the cloth: the lion's head plain to see
    let fin = electrum(1168, 872, .8, -8, 3) + electrum(1262, 880, .74, 12, 5) + electrum(1352, 870, .8, -2, 7);
    // a book-plate inset: one finished piece, magnified, so the lion reads clearly
    fin += `<g><circle cx="1080" cy="270" r="130" fill="${ENGP}" stroke="${ENG}" stroke-width="5"/><circle cx="1080" cy="270" r="119" fill="none" stroke="${ENG}" stroke-width="1.6"/>${[...Array(24)].map((_, i) => { const a = i / 24 * 6.283; return `<path d="M${f1(1080 + Math.cos(a) * 122)} ${f1(270 + Math.sin(a) * 122)} L${f1(1080 + Math.cos(a) * 127)} ${f1(270 + Math.sin(a) * 127)}" stroke="${ENG}" stroke-width="1.4"/>`; }).join('')}<ellipse cx="1086" cy="316" rx="84" ry="13" fill="${ENG}" opacity=".18"/>${electrum(1080, 266, 2.0, -6, 3)}</g>`;
    let s = engrave('rw2ly', c, { wash: .26 });
    s += fin;
    // a border rule, like a book plate
    s += `<rect x="18" y="18" width="1884" height="1044" fill="none" stroke="${ENG}" stroke-width="5"/><rect x="30" y="30" width="1860" height="1020" fill="none" stroke="${ENG}" stroke-width="1.5"/>`;
    s += `<rect width="1920" height="1080" filter="url(#paper)" style="mix-blend-mode:multiply" opacity=".22"/>`;
    return `<defs>${WC_DEFS}</defs>` + s;
  };
  // Live: the hammer arm (o.strike 0..1 overrides the built-in 1.3 s cycle) and a tiny spark at impact
  RW.lydiaStrike = t => { const ph = (t % 1.3) / 1.3; return ph < .62 ? 1 - Ease.io(ph / .62) : ph < .74 ? Ease.in((ph - .62) / .12) : 1; };
  RW.lydiaLive = (t, o = {}) => {
    const st = o.strike !== undefined ? o.strike : RW.lydiaStrike(t);
    const S = LY.shoulder, rad = a => a * Math.PI / 180;
    const A = lerp(-10, 55, st), B = lerp(-80, -12, st), C = lerp(-60, -2, st);
    const E = [S[0] + 140 * Math.cos(rad(A)), S[1] + 140 * Math.sin(rad(A))], H = [E[0] + 105 * Math.cos(rad(B)), E[1] + 105 * Math.sin(rad(B))];
    const HL = lerp(100, 90, st), HD = [H[0] + HL * Math.cos(rad(C)), H[1] + HL * Math.sin(rad(C))];
    let s = `<defs><pattern id="rw2lyLH" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(-38)"><path d="M0 3.5 H7" stroke="${ENG}" stroke-width="1.05"/></pattern></defs>`;
    // tapered arm through shoulder, elbow, wrist (as the kit's limb), the far edge hatched
    const nrm = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const n1 = nrm(S, E), n2 = nrm(E, H), nb = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2];
    const off = (p, n, w) => [p[0] + n[0] * w, p[1] + n[1] * w], P_ = q => `${f1(q[0])} ${f1(q[1])}`;
    const a1 = off(S, n1, 24), b1 = off(E, nb, 19), c1 = off(H, n2, 13), a2 = off(S, n1, -24), b2 = off(E, nb, -19), c2 = off(H, n2, -13);
    const armD = `M${P_(a1)} Q${P_(b1)} ${P_(c1)} L${P_(c2)} Q${P_(b2)} ${P_(a2)}Z`;
    const side = st > .5 ? -1 : 1, a3 = off(S, n1, 24 * side * .1), b3 = off(E, nb, 19 * side * .1), c3 = off(H, n2, 13 * side * .1);
    const shadeD = side > 0 ? `M${P_(a1)} Q${P_(b1)} ${P_(c1)} L${P_(c3)} Q${P_(b3)} ${P_(a3)}Z` : `M${P_(a2)} Q${P_(b2)} ${P_(c2)} L${P_(c3)} Q${P_(b3)} ${P_(a3)}Z`;
    s += `<ellipse cx="${S[0]}" cy="${S[1] + 6}" rx="30" ry="32" fill="#efe4cc"/><path d="${armD}" fill="#efe4cc"/><path d="${shadeD}" fill="url(#rw2lyLH)"/><path d="${armD}" fill="none" stroke="${ENG}" stroke-width="2"/>`;
    s += `<path d="M${f1(S[0] - 28)} ${f1(S[1] - 4)} C${f1(S[0] - 22)} ${f1(S[1] - 30)} ${f1(S[0] + 22)} ${f1(S[1] - 32)} ${f1(S[0] + 30)} ${f1(S[1] + 2)}" stroke="${ENG}" stroke-width="2" fill="none"/>`;
    const sl = [lerp(S[0], E[0], .72), lerp(S[1], E[1], .72)];
    s += `<path d="M${P_(off(sl, n1, 23))} L${P_(off(sl, n1, -23))}" stroke="${ENG}" stroke-width="2.2"/>`;
    // hammer: handle from the fist, head across its end
    const hx = Math.cos(rad(C)), hy = Math.sin(rad(C));
    s += `<path d="M${f1(H[0] - hx * 14)} ${f1(H[1] - hy * 14)} L${f1(HD[0])} ${f1(HD[1])}" stroke="${ENG}" stroke-width="11"/><path d="M${f1(H[0] - hx * 14)} ${f1(H[1] - hy * 14)} L${f1(HD[0])} ${f1(HD[1])}" stroke="#c8b490" stroke-width="6"/>`;
    const hn = [-hy, hx];
    s += `<path d="M${f1(HD[0] + hn[0] * 22 - hx * 12)} ${f1(HD[1] + hn[1] * 22 - hy * 12)} L${f1(HD[0] + hn[0] * 22 + hx * 12)} ${f1(HD[1] + hn[1] * 22 + hy * 12)} L${f1(HD[0] - hn[0] * 20 + hx * 10)} ${f1(HD[1] - hn[1] * 20 + hy * 10)} L${f1(HD[0] - hn[0] * 20 - hx * 10)} ${f1(HD[1] - hn[1] * 20 - hy * 10)}Z" fill="#7a6648" stroke="${ENG}" stroke-width="2.4"/><path d="M${f1(HD[0] + hn[0] * 16 - hx * 4)} ${f1(HD[1] + hn[1] * 16 - hy * 4)} L${f1(HD[0] - hn[0] * 14 - hx * 4)} ${f1(HD[1] - hn[1] * 14 - hy * 4)}" stroke="${ENG}" stroke-width="1.2"/>`;
    // fist around the handle
    s += `<g transform="translate(${f1(H[0])} ${f1(H[1])}) rotate(${f2(B)})"><path d="M-8 -16 C6 -22 26 -22 34 -12 C40 -2 38 14 28 18 C14 22 0 20 -8 14Z" fill="#ecdfc8" stroke="${ENG}" stroke-width="2.2"/><path d="M18 -18 C24 -8 24 4 20 12 M28 -14 C32 -4 32 8 28 14" stroke="${ENG}" stroke-width="1.3" fill="none"/></g>`;
    // impact: a tiny spark and a ring of motion lines
    if (st > .97) {
      const [lx, ly] = LY.lump, k = o.strike !== undefined ? 1 : clamp(1 - (((t % 1.3) / 1.3) - .74) / .12);
      if (k > 0) {
        s += `<g stroke="${ENG}" stroke-width="2" opacity="${f2(k)}">${[-60, -30, 0, 30, 60, 160, 200].map(a => { const c0 = Math.cos(rad(a - 90)), s0 = Math.sin(rad(a - 90)); return `<path d="M${f1(lx + c0 * 26)} ${f1(ly + 4 + s0 * 10)} L${f1(lx + c0 * (40 + 10 * k))} ${f1(ly + 4 + s0 * (18 + 6 * k))}"/>`; }).join('')}</g>`;
        s += FX.star(lx + 22, ly - 6, 6 + 8 * k, k, '#fff6d0') + FX.star(LY.punch[0] + 16, LY.punch[1] + 2, 4 + 5 * k, .8 * k, '#fff6d0');
      }
    }
    return s;
  };

  // ───────── ILLUMINATED PAGE (plate): gold-leaf border, ivy vines, a decorated initial, parchment for the memory verse ─────────
  // Safe text rectangle (plate coords): RW.ILLUM.text = {x:520, y:280, w:1120, h:460}; reference line centered at RW.ILLUM.ref = [1080, 806].
  // The initial box (RW.ILLUM.initial) holds an oak sprig by default; pass o.initial:'H' for a lettered initial (then begin the text "ow much…").
  RW.ILLUM = { page: { x: 130, y: 126, w: 1660, h: 828 }, text: { x: 520, y: 280, w: 1120, h: 460 }, ref: [1080, 806], initial: { x: 270, y: 270, w: 200, h: 200 } };
  const IL_GOLD = [[0, '#8a5a10'], [.22, '#e8b840'], [.4, '#fff0b0'], [.55, '#d8a52c'], [.8, '#a8741a'], [1, '#f0c858']];
  const ivyLeaf = (x, y, k, a, fill) => `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(a)}) scale(${f2(k)})" d="M0 0 C-7 -4 -12 -13 -9 -20 C-5 -18 -2 -16 0 -23 C2 -16 5 -18 9 -20 C12 -13 7 -4 0 0Z" fill="${fill}" stroke="#5a3a10" stroke-width="${f2(1.4 / k)}"/>`;
  function ivyVine(x, y, dir, len, seed, o = {}) { // a curling ink stem sprouting gold ivy leaves and berries
    const r = rnd(seed); let d = `M${f1(x)} ${f1(y)}`, s = '', px = x, py = y, a = dir;
    const leaves = [];
    for (let i = 0; i < len; i++) {
      a += (r() - .5) * .9; const L = 34 + r() * 18, nx = px + Math.cos(a) * L, ny = py + Math.sin(a) * L, cx = (px + nx) / 2 + Math.cos(a + 1.57) * (r() - .5) * 26, cy = (py + ny) / 2 + Math.sin(a + 1.57) * (r() - .5) * 26;
      d += ` Q${f1(cx)} ${f1(cy)} ${f1(nx)} ${f1(ny)}`;
      const side = i % 2 ? 1 : -1, la = a + side * 1.1;
      leaves.push([nx + Math.cos(la) * 4, ny + Math.sin(la) * 4, .9 + r() * .4, la * 57.3 + 90, i]);
      if (r() > .55) { const ta = a - side * .9, tx = nx + Math.cos(ta) * 22, ty = ny + Math.sin(ta) * 22; s += `<path d="M${f1(nx)} ${f1(ny)} q${f1(Math.cos(ta) * 14 + Math.cos(ta + 1.57) * 8)} ${f1(Math.sin(ta) * 14 + Math.sin(ta + 1.57) * 8)} ${f1(tx - nx)} ${f1(ty - ny)} q${f1(Math.cos(ta + 2) * 8)} ${f1(Math.sin(ta + 2) * 8)} ${f1(Math.cos(ta + 3) * 6)} ${f1(Math.sin(ta + 3) * 6)}" stroke="#3a2410" stroke-width="1.6" fill="none"/>`; }
      px = nx; py = ny;
    }
    s = `<path d="${d}" stroke="#3a2410" stroke-width="2.4" fill="none"/>` + s;
    leaves.forEach(([lx, ly, k, la, i]) => { s += i % 3 === 2 ? `<circle cx="${f1(lx)}" cy="${f1(ly)}" r="5.5" fill="${i % 2 ? '#3a5590' : '#a84438'}" stroke="#3a1e0e" stroke-width="1.2"/><circle cx="${f1(lx - 1.6)}" cy="${f1(ly - 1.6)}" r="1.6" fill="#fff" opacity=".8"/>` : ivyLeaf(lx, ly, k, la, `url(#rw2ilGold)`); });
    return s;
  }
  function oakSprig(cx, cy, k) { // emblem for the initial box: two oak leaves and an acorn
    const leaf = (a, fl) => `<g transform="rotate(${a}) scale(${fl} 1)"><path d="M0 0 C-10 -14 -22 -18 -18 -30 C-26 -36 -28 -50 -16 -52 C-22 -64 -16 -78 -4 -74 C-4 -88 4 -96 8 -100 C14 -92 18 -86 16 -74 C28 -78 34 -64 26 -52 C38 -50 36 -36 28 -30 C32 -18 20 -12 0 0Z" fill="#4e7a3a" stroke="#1e3a14" stroke-width="2.4"/><path d="M0 0 C2 -30 4 -60 8 -96" stroke="#c8e0a0" stroke-width="2.4" fill="none" opacity=".8"/><path d="M2 -28 L-14 -36 M3 -48 L-10 -60 M5 -66 L18 -72 M3 -40 L20 -48" stroke="#c8e0a0" stroke-width="1.6" opacity=".6"/></g>`;
    return `<g transform="translate(${cx} ${cy}) scale(${k})">${leaf(-38, 1)}${leaf(30, -1)}<path d="M0 0 L0 30" stroke="#5a3a1a" stroke-width="5"/><g transform="translate(0 46)"><path d="M-17 -6 C-18 12 -8 28 0 30 C8 28 18 12 17 -6Z" fill="#b07a3a" stroke="#4a2a10" stroke-width="2.4"/><path d="M-8 2 C-8 14 -4 22 0 24" stroke="#f0d0a0" stroke-width="3" opacity=".7" fill="none"/><path d="M-20 -8 C-20 -20 20 -20 20 -8 C12 -2 -12 -2 -20 -8Z" fill="#7a5a30" stroke="#4a2a10" stroke-width="2.4"/><path d="M-14 -12 l4 4 M-6 -14 l4 4 M2 -14 l4 4 M10 -12 l4 4" stroke="#3a2410" stroke-width="1.4"/><path d="M0 -16 L2 -26" stroke="#4a2a10" stroke-width="3"/></g></g>`;
  }
  RW.illuminated = (o = {}) => {
    const PG = RW.ILLUM.page, IN = RW.ILLUM.initial, X0 = PG.x, Y0 = PG.y, X1 = PG.x + PG.w, Y1 = PG.y + PG.h;
    let s = defs2(lin('rw2ilGold', IL_GOLD, 1, 1) + `<linearGradient id="rw2ilGoldU" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="160" y2="160" spreadMethod="reflect">${IL_GOLD.map(([a, c]) => `<stop offset="${a}" stop-color="${c}"/>`).join('')}</linearGradient>` +
      rad('rw2ilParch', [[0, '#fbf2dc'], [.6, '#f3e3bc'], [1, '#e0c48e']], .5, .5, .72) + rad('rw2ilBg', [[0, '#3a3456'], [1, '#1c1828']], .5, .5, .8) +
      `<pattern id="rw2ilDots" patternUnits="userSpaceOnUse" width="34" height="34"><circle cx="8" cy="8" r="1.8" fill="#d8a52c" opacity=".55"/><circle cx="25" cy="25" r="1.2" fill="#d8a52c" opacity=".4"/></pattern>`);
    // the dark lapis ground behind the page (seen in the Ring Window's edges)
    s += `<rect width="1920" height="1080" fill="url(#rw2ilBg)"/><rect width="1920" height="1080" fill="url(#rw2ilDots)"/>`;
    s += `<rect x="${X0 + 14}" y="${Y0 + 18}" width="${PG.w}" height="${PG.h}" fill="#000" opacity=".45" filter="url(#rw2b12)"/>`;
    // the parchment page, its edges a little darker and worn
    s += `<g filter="url(#rw2wc)"><rect x="${X0}" y="${Y0}" width="${PG.w}" height="${PG.h}" fill="url(#rw2ilParch)"/></g>`;
    s += `<rect x="${X0}" y="${Y0}" width="${PG.w}" height="${PG.h}" filter="url(#blotch)" style="mix-blend-mode:multiply" opacity=".35"/>`;
    // border: outer gold bar, panels of lapis and vermilion with white filigree, inner gold bar
    const band = (ins, w, col) => `<rect x="${X0 + ins}" y="${Y0 + ins}" width="${PG.w - ins * 2}" height="${PG.h - ins * 2}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
    s += band(56, 54, '#3a5590');
    const bx0 = X0 + 56, by0 = Y0 + 56, bx1 = X1 - 56, by1 = Y1 - 56;
    // vermilion panels alternating along the band
    const panels = [];
    for (let x = bx0 + 60; x < bx1 - 100; x += 240) { panels.push([x, by0 - 27, 120, 54], [x, by1 - 27, 120, 54]); }
    for (let y = by0 + 60; y < by1 - 100; y += 240) { panels.push([bx0 - 27, y, 54, 120], [bx1 - 27, y, 54, 120]); }
    s += panels.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#a84438"/>`).join('');
    // white filigree: a running wave along the band, with dots
    const wave = (ax, ay, bx, by, n) => { const dx = (bx - ax) / n, dy = (by - ay) / n, nx = -dy, ny = dx, l = Math.hypot(nx, ny) || 1; let d = `M${f1(ax)} ${f1(ay)}`; for (let i = 0; i < n; i++) { const sg = i % 2 ? 1 : -1; d += ` Q${f1(ax + dx * (i + .5) + nx / l * 12 * sg)} ${f1(ay + dy * (i + .5) + ny / l * 12 * sg)} ${f1(ax + dx * (i + 1))} ${f1(ay + dy * (i + 1))}`; } return d; };
    s += `<path d="${wave(bx0, by0, bx1, by0, 64)} ${wave(bx1, by0, bx1, by1, 32)} ${wave(bx1, by1, bx0, by1, 64)} ${wave(bx0, by1, bx0, by0, 32)}" stroke="#fff8e8" stroke-width="2.2" fill="none" opacity=".85"/>`;
    s += `<g fill="#fff8e8" opacity=".8">${[...Array(64)].map((_, i) => `<circle cx="${f1(bx0 + (i + .5) * (bx1 - bx0) / 64)}" cy="${by0 + (i % 2 ? 14 : -14)}" r="2"/><circle cx="${f1(bx0 + (i + .5) * (bx1 - bx0) / 64)}" cy="${by1 + (i % 2 ? 14 : -14)}" r="2"/>`).join('')}${[...Array(32)].map((_, i) => `<circle cx="${bx0 + (i % 2 ? 14 : -14)}" cy="${f1(by0 + (i + .5) * (by1 - by0) / 32)}" r="2"/><circle cx="${bx1 + (i % 2 ? 14 : -14)}" cy="${f1(by0 + (i + .5) * (by1 - by0) / 32)}" r="2"/>`).join('')}</g>`;
    s += band(22, 18, 'url(#rw2ilGoldU)') + band(22, 18, 'none') + `<rect x="${X0 + 13}" y="${Y0 + 13}" width="${PG.w - 26}" height="${PG.h - 26}" fill="none" stroke="#5a3a10" stroke-width="2"/><rect x="${X0 + 31}" y="${Y0 + 31}" width="${PG.w - 62}" height="${PG.h - 62}" fill="none" stroke="#5a3a10" stroke-width="2"/>`;
    s += band(88, 9, 'url(#rw2ilGoldU)') + `<rect x="${X0 + 83}" y="${Y0 + 83}" width="${PG.w - 166}" height="${PG.h - 166}" fill="none" stroke="#5a3a10" stroke-width="1.6"/><rect x="${X0 + 93}" y="${Y0 + 93}" width="${PG.w - 186}" height="${PG.h - 186}" fill="none" stroke="#5a3a10" stroke-width="1.6"/>`;
    // medallions at the corners and the middles of the sides: raised gold with a quatrefoil
    const medal = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 6}" fill="#5a3a10"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#rw2ilGold)"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="#3a5590" stroke="#5a3a10" stroke-width="2"/>` +
      [0, 90, 180, 270].map(a => `<ellipse cx="${f1(x + Math.cos(a * Math.PI / 180) * r * .3)}" cy="${f1(y + Math.sin(a * Math.PI / 180) * r * .3)}" rx="${f1(r * .26)}" ry="${f1(r * .26)}" fill="#a84438" stroke="#fff8e8" stroke-width="1.6"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${f1(r * .16)}" fill="url(#rw2ilGold)" stroke="#5a3a10" stroke-width="1.4"/><circle cx="${f1(x - r * .35)}" cy="${f1(y - r * .55)}" r="${f1(r * .12)}" fill="#fff" opacity=".7"/>`;
    const MED = [[bx0, by0, 44], [bx1, by0, 44], [bx0, by1, 44], [bx1, by1, 44], [960, by0, 32], [960, by1, 32], [bx0, (by0 + by1) / 2, 32], [bx1, (by0 + by1) / 2, 32]];
    s += MED.map(m => medal(...m)).join('');
    // ivy vines spray from the corners into the margins
    s += `<defs><clipPath id="rw2ilIn"><rect x="${X0 + 94}" y="${Y0 + 94}" width="${PG.w - 188}" height="${PG.h - 188}"/></clipPath></defs><g clip-path="url(#rw2ilIn)">`;
    s += ivyVine(bx0 + 40, by0 + 50, .55, 6, 3) + ivyVine(bx1 - 40, by0 + 50, 2.6, 6, 5) + ivyVine(bx0 + 40, by1 - 50, -.5, 5, 7) + ivyVine(bx1 - 40, by1 - 50, -2.6, 6, 9);
    s += ivyVine(1000, by0 + 44, .45, 4, 11) + ivyVine(920, by0 + 44, 2.94, 4, 13);
    s += `</g>`;
    // the initial: a gold square with a quartered lapis/vermilion field, a white filigree, and the oak sprig (or a letter)
    s += `<rect x="${IN.x - 6}" y="${IN.y - 6}" width="${IN.w + 12}" height="${IN.h + 12}" fill="#5a3a10"/><rect x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h}" fill="url(#rw2ilGold)"/>`;
    s += `<rect x="${IN.x + 16}" y="${IN.y + 16}" width="${IN.w - 32}" height="${IN.h - 32}" fill="#3a5590" stroke="#5a3a10" stroke-width="2"/><path d="M${IN.x + 16} ${IN.y + 16} L${IN.x + IN.w / 2} ${IN.y + 16} L${IN.x + IN.w / 2} ${IN.y + IN.h / 2} L${IN.x + 16} ${IN.y + IN.h / 2}Z M${IN.x + IN.w / 2} ${IN.y + IN.h / 2} L${IN.x + IN.w - 16} ${IN.y + IN.h / 2} L${IN.x + IN.w - 16} ${IN.y + IN.h - 16} L${IN.x + IN.w / 2} ${IN.y + IN.h - 16}Z" fill="#94403a"/>`;
    s += `<g stroke="#fff8e8" stroke-width="1.6" fill="none" opacity=".55">${[...Array(6)].map((_, i) => `<path d="M${IN.x + 24 + i * 28} ${IN.y + 24} q10 14 0 28 q-10 14 0 28 q10 14 0 28 q-10 14 0 28 q10 14 0 28 q-10 14 0 14"/>`).join('')}</g>`;
    if (o.initial) s += `<text x="${IN.x + IN.w / 2}" y="${IN.y + IN.h * .78}" text-anchor="middle" font-family="IM Fell English" font-size="${IN.h * .82}" fill="#fff8e8" stroke="#3a1e0e" stroke-width="10" paint-order="stroke">${esc(o.initial)}</text><text x="${IN.x + IN.w / 2}" y="${IN.y + IN.h * .78}" text-anchor="middle" font-family="IM Fell English" font-size="${IN.h * .82}" fill="url(#rw2ilGold)">${esc(o.initial)}</text>`;
    else s += `<circle cx="${IN.x + IN.w / 2}" cy="${IN.y + IN.h / 2}" r="${IN.w * .36}" fill="#f6ecd2" stroke="#5a3a10" stroke-width="3"/>` + oakSprig(IN.x + IN.w / 2, IN.y + IN.h / 2 + 18, .9);
    // the initial's tail: a gold-and-ink bar of vine running down the margin
    s += `<path d="M${IN.x + IN.w / 2} ${IN.y + IN.h + 6} L${IN.x + IN.w / 2} ${Y1 - 110}" stroke="#5a3a10" stroke-width="12"/><path d="M${IN.x + IN.w / 2} ${IN.y + IN.h + 6} L${IN.x + IN.w / 2} ${Y1 - 110}" stroke="url(#rw2ilGoldU)" stroke-width="8"/>`;
    s += ivyVine(IN.x + IN.w / 2, IN.y + IN.h + 60, 1.2, 3, 21) + ivyVine(IN.x + IN.w / 2, IN.y + IN.h + 150, 1.9, 3, 23) + ivyVine(IN.x + IN.w / 2, IN.y + IN.h + 250, 1.1, 3, 25) + ivyVine(IN.x + IN.w / 2, IN.y + IN.h + 330, 2.2, 2, 27);
    // faint ruling lines for the scribe, inside the text area
    const T = RW.ILLUM.text;
    s += `<g stroke="#c89a6a" stroke-width="1" opacity=".22">${[...Array(7)].map((_, i) => `<path d="M${T.x} ${T.y + 40 + i * 72} H${T.x + T.w}"/>`).join('')}</g>`;
    s += `<rect width="1920" height="1080" filter="url(#paper)" style="mix-blend-mode:multiply" opacity=".25"/>`;
    return s;
  };
  // Live: light slides across the gold leaf (clipped to the gold), and a few points of gold twinkle
  RW.illuminatedLive = (t, o = {}) => {
    const PG = RW.ILLUM.page, IN = RW.ILLUM.initial, X0 = PG.x, Y0 = PG.y, X1 = PG.x + PG.w, Y1 = PG.y + PG.h;
    const fr = (ins, w) => `<path d="M${X0 + ins - w / 2} ${Y0 + ins - w / 2} H${X1 - ins + w / 2} V${Y1 - ins + w / 2} H${X0 + ins - w / 2}Z M${X0 + ins + w / 2} ${Y0 + ins + w / 2} V${Y1 - ins - w / 2} H${X1 - ins - w / 2} V${Y0 + ins + w / 2}Z" fill-rule="evenodd"/>`;
    const bx0 = X0 + 56, by0 = Y0 + 56, bx1 = X1 - 56, by1 = Y1 - 56;
    const meds = [[bx0, by0, 44], [bx1, by0, 44], [bx0, by1, 44], [bx1, by1, 44], [960, by0, 32], [960, by1, 32], [bx0, (by0 + by1) / 2, 32], [bx1, (by0 + by1) / 2, 32]];
    const ph = ((t * .16) % 1.4) - .2, sx = lerp(-400, 2300, ph);
    let s = `<defs><clipPath id="rw2ilClip">${fr(22, 18)}${fr(88, 9)}${meds.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<rect x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h}"/></clipPath>` +
      `<linearGradient id="rw2ilSheen" gradientUnits="userSpaceOnUse" x1="${f1(sx - 160)}" y1="0" x2="${f1(sx + 160)}" y2="200"><stop offset="0" stop-color="#fff6d0" stop-opacity="0"/><stop offset=".5" stop-color="#fffbea" stop-opacity=".85"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></linearGradient></defs>`;
    s += `<rect x="${X0}" y="${Y0}" width="${PG.w}" height="${PG.h}" fill="url(#rw2ilSheen)" clip-path="url(#rw2ilClip)"/>`;
    meds.forEach(([x, y, r], i) => { const k = Math.max(0, Math.sin(t * 1.3 + i * 1.7)); if (k > .2) s += FX.star(x - r * .35, y - r * .5, 4 + 9 * k, .9 * k, '#fffbe8'); });
    [[IN.x + 30, IN.y + 24], [X0 + 400, Y0 + 22], [X1 - 520, Y1 - 22], [X0 + 22, Y0 + 520], [X1 - 22, Y0 + 300]].forEach(([x, y], i) => { const k = Math.max(0, Math.sin(t * 1.1 + i * 2.3 + 1)); if (k > .3) s += FX.star(x, y, 3 + 7 * k, .8 * k, '#fffbe8'); });
    return s;
  };
  // optional: the verse set on the page in the manuscript hand (p = reveal 0..1, hl = word highlight 0..1 as in FX.verse)
  RW.illuminatedText = (o = {}) => {
    const T = RW.ILLUM.text, text = smartQ(o.text || 'How much better is it to get wisdom than gold! and to get understanding rather to be chosen than silver!');
    const size = o.size || 64, lines = wrap(text, o.wrap || Math.floor(T.w / (size * .44))), lh = size * 1.3, p = o.p === undefined ? 1 : o.p;
    const total = text.split(' ').length; let wi = 0, s = '';
    const y0 = T.y + T.h / 2 - (lines.length - 1) * lh / 2 + size * .32;
    lines.forEach((ln, i) => {
      let l = `<text x="${T.x + T.w / 2}" y="${f1(y0 + i * lh)}" text-anchor="middle" font-family="IM Fell English" font-size="${size}">`;
      ln.split(' ').forEach((wd, j, ws) => { const vis = clamp((p * total - wi) * 1.5), lit = o.hl === undefined ? 1 : clamp((o.hl * total - wi) * 1.5); wi++; l += `<tspan fill="${lit > .5 ? '#3a1e0e' : '#a8845a'}" opacity="${f2(vis)}">${esc(wd)}${j < ws.length - 1 ? ' ' : ''}</tspan>`; });
      s += l + `</text>`;
    });
    s += `<text x="${RW.ILLUM.ref[0]}" y="${RW.ILLUM.ref[1]}" text-anchor="middle" font-family="IM Fell English" font-style="italic" font-size="40" fill="#94403a" opacity="${f2(clamp(p * 2 - 1))}">${esc(o.ref || 'Proverbs 16:16')}</text>`;
    return s;
  };

  // focal points in plate coordinates (for cameras and Live layers)
  RW.FOCUS2 = {
    josephFace: [Math.round(JO.x + (-10 - 20) * JO.s), Math.round(JO.y + (-1336 + 30) * JO.s)],
    josephTear: [Math.round(JO.x + (-10 + 1.2) * JO.s), Math.round(JO.y + (-1336 + 43) * JO.s)],
  };
  RW.kit2 = { head, hand, limb, figure, broadCollar, backHead, donkey, donkeyEar, pouchS, silverBits, engrave, lionHead, electrum, SKIN, ESKIN, DEFS2, INK, ENG };
  // plate registry: call RW.definePlates2() from the Ep2 shot list (stage.js loads after this file, so nothing is registered at load time)
  RW.PLATES2 = {
    rw_canaan: () => RW.canaan(), rw_granary: () => RW.granary(), rw_joseph: () => RW.joseph(), rw_sack: () => RW.sackMouth(),
    rw_jacob2: () => RW.jacobDouble(), rw_lydia: () => RW.lydia(), rw_illum: () => RW.illuminated(), rw_illumH: () => RW.illuminated({ initial: 'H' }),
  };
  RW.definePlates2 = (only, k = 2.0) => Object.keys(RW.PLATES2).filter(n => !only || only.includes(n)).forEach(n => definePlate(n, { x: 0, y: 0, w: 1920, h: 1080 }, RW.PLATES2[n], k));

})();
