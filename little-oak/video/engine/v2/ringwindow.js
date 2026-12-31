// v2/ringwindow.js: folk-modern art style (style 2) for the Ring Window. Overrides take effect only when STYLE_V2 is true.
// Ep1 (engine/ringwindow.js): RW.bark, RW.barkLive, RW.eden, RW.jerusalem, RW.glassLive, RW.petals.
// Ep2 (engine/ringwindow2.js): RW.canaan(+Live), RW.granary(+Live), RW.joseph(+Live). RW.PLATES2 calls RW.canaan() etc. at draw
// time, so replacing the RW entries is enough. Same plate names, signatures, plate boxes and plate scales as style 1.
//
// CAST RULE: Little Oak's characters are animals, birds, fruits and vegetables. Bible people appear only for brief moments
// that make a point, and only in Episode 1's Ring Window: Adam kneeling to tend a young tree in Eden (r03/r05, under the
// "STEWARD Adam" parchment) and King David with the people's gifts in the Jerusalem window (r08/r10, "David's hands").
// Episode 2's Ring Window has NO people: the story is told through PLACES, OBJECTS, ANIMALS and LIGHT, with the Scripture
// text on screen. Its focal points land on objects:
//   RW.FOCUS2.josephFace [1234,473] → the golden cup on the table in Joseph's hall (the 1.6x push-in target)
//   RW.FOCUS2.josephTear [1259,488] → the glint on the cup's bowl (it sparkles in RW.josephLive)
//   Ep2 r08 name-tag points: [590,455] → the ten grain sacks in the shaft of light; [1345,430] → the seal ring on its cushion
//   Ep2 r05 tag points: 'silver' [905,676] → silver in the left pan; 'weighed on a scale' [1150,516] → the balance beam (unchanged)
// The figure helpers (head, hand, limb, figure, ...) are local to this file for the two Ep1 scenes; RW.FK exports no people.
//
// ═════════════ SHARED RING WINDOW KIT (RW.FK) — style-2 Bible-scene objects and animals (v2/ringwindow_b.js may use it) ═════════════
// Folk-modern rules: flat planes (no outlines), light from the upper left (shade planes on the lower right), tone-on-tone patterns,
// stacked hazed landscapes. No people: animals, birds, objects, places and light only.
//   RW.FK.RP                  palette: RP.linen/linenDk; RP.silver/silverLit/silverDk; RP.lapis/carnelian/faience; RP.grey/greyDk;
//                             RP.covers[] (cloth colours c1/c2/band); RP.sashes[] (cloth bands)
//   RW.FK.donkey(o) / donkeyEar(rot)   folk donkey (hooves y=0, facing left, withers ≈650; o: x,y,s,dir,pack{c1,c2,full},lead,earNear)
//   RW.FK.camel(x,y,k,o)      laden camel facing right (feet y=0, ≈330 tall at k=1; o.dir -1 faces left, o.load false: bare)
//   RW.FK.sheep(x,y,k,o)      a sheep (o.lying, o.dir, o.c wool); RW.FK.bird(x,y,k,o) a small folk songbird (o.dir, o.peck, o.col, o.breast)
//   RW.FK.cat(x,y,k,o)        a sitting cat (Egyptian granary cat)
//   RW.FK.goldenCup(x,y,k)    a footed gold cup, (x,y) = centre of the bowl; RW.FK.sealRing(x,y,k) gold ring with a lapis bezel
//   RW.FK.cushion(x,y,k,c)    a tasselled cushion (top centre x,y); RW.FK.basket(x,y,k,o) woven basket of grain (base centre)
//   RW.FK.wateringCan(x,y,k)  folk watering can (base centre); RW.FK.spade(x,y,k,a) a wooden spade lying at angle a
//   RW.FK.pouch(o)            leather pouch of silver (o.open); RW.FK.silverBits(cx,cy,n,sc,seed) hacksilver lumps and rings (never coins)
//   RW.FK.sack(x,y,k,o)       grain sack (o.open, o.c, o.band); RW.FK.tent(x,y,k) empty black goat-hair tent; RW.FK.staffD(...) a staff
//   RW.FK.cracks(y0,y1,seed)  cracked dry earth; RW.FK.deadVine / deadTree; RW.FK.column(x,y0,y1,w,o) papyrus column;
//   RW.FK.heap(x0,x1,yb,yt,seed) grain heap; RW.FK.shadow(x,y,w) ground shadow; RW.FK.paperOver()/vigDef() plate finish
'use strict';
if (STYLE_V2) (() => {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, pat = STYLE.pat, lune = STYLE.lune;
  const { rect, poly, fill, split } = GEO;
  const rnd = seed => { let x = Math.max(1, Math.floor(seed * 7919) % 2147483647); return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const clip = (d, inner) => { const id = uid('rwa'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const ell = (cx, cy, rx, ry, c, ex = '') => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const circ = (cx, cy, r, c, ex = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${c}"${ex ? ' ' + ex : ''}/>`;
  const wedge = (x0, y0, x1, y1, w0, w1, c) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return fill(poly([[x0 + nx * w0 / 2, y0 + ny * w0 / 2], [x1 + nx * w1 / 2, y1 + ny * w1 / 2], [x1 - nx * w1 / 2, y1 - ny * w1 / 2], [x0 - nx * w0 / 2, y0 - ny * w0 / 2]]), c); };
  const ellD = (cx, cy, rx, ry) => `M${f1(cx - rx)} ${f1(cy)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;

  // ───────── palette ─────────
  const RP = {
    skin: {
      canaan: { l: '#e2b993', b: '#c99671', d: '#a5714f', c: '#d6826a', lip: '#a65c4a' },
      old: { l: '#e8c7a8', b: '#d0a586', d: '#a97d61', c: '#d88e78', lip: '#a76b5a' },
      joseph: { l: '#e7c19b', b: '#cf9b74', d: '#a46c4c', c: '#da8a6e', lip: '#a65848' },
      egypt: { l: '#cf956b', b: '#b2764d', d: '#8a5536', c: '#c26e52', lip: '#8c4a37' },
      adam: { l: '#dfb08a', b: '#c48c66', d: '#9c6646', c: '#d27e64', lip: '#9e5646' },
    },
    hair: ['#3b2820', '#2f231d', '#4a3124', '#35271f', '#45301f'],
    grey: '#e2dbcf', greyDk: '#bdb3a4',
    linen: '#f3ecde', linenDk: '#dcd0ba',
    silver: '#c7cac6', silverLit: '#eff0ea', silverDk: '#8e9493',
    lapis: '#4f6a86', carnelian: '#bf5f48', faience: '#5f9a90',
    // the ten brothers' wool robes: madder, ochre, undyed, brown, indigo, olive, rust, cream, dark brown, red
    robes: [
      { c1: '#b65c46', pat: 'zig', pc: ['#efe3c8', '#4b6270'] },
      { c1: '#d4a456', pat: 'stripes', pc: ['#9a5a3a', '#efe3c8'] },
      { c1: '#e6d9bd', pat: 'band', pc: ['#b65c46', '#4b6270'] },
      { c1: '#9a6a46', pat: 'stripes', pc: ['#d9a64d', '#7a5034'] },
      { c1: '#5c7484', pat: 'band', pc: ['#efe3c8', '#bf5f48'] },
      { c1: '#8e9a6c', pat: 'zig', pc: ['#efe3c8', '#b65c46'] },
      { c1: '#c27450', pat: null },
      { c1: '#e2d2ae', pat: 'stripes', pc: ['#a0603e', '#e2d2ae'] },
      { c1: '#7a5440', pat: 'band', pc: ['#d9a64d'] },
      { c1: '#a85444', pat: 'stripes', pc: ['#ecdcbc', '#a85444'] },
    ],
    covers: [{ c1: '#eadfc6', c2: '#9a7656', band: '#5a3a28' }, { c1: '#d2bc92', band: '#7a4630' }, { c1: '#e2d6ba', c2: '#b65c46', band: '#45301f' }, { c1: '#c2aa82', band: '#45301f' }],
    sashes: ['#4b6270', '#b65c46', '#d9a64d', '#6f4a33'],
  };
  const SKIN = RP.skin;
  const RPK = (({ skin, hair, robes, ...o }) => o)(RP); // the shared kit's palette carries no skin/hair/robe colours

  // ───────── a human head, 3/4 view, facing left ─────────
  const FACE = 'M10 -104C52 -104 88 -76 90 -30C92 6 80 34 62 52C46 76 24 96 2 102C-16 106 -36 104 -46 96C-54 90 -58 80 -58 72C-60 68 -62 64 -60 60C-62 58 -63 56 -61 53L-58 50L-75 45C-79 43 -80 39 -77 35L-62 -2C-64 -8 -66 -14 -64 -22C-66 -52 -54 -84 -32 -96C-20 -102 -6 -104 10 -104Z';
  const HAIR_SHORT = 'M-62 -38C-68 -86 -32 -118 10 -118C62 -118 100 -86 98 -34C98 2 90 28 76 50C70 42 66 30 64 18C62 4 58 -8 50 -12C44 -12 40 -8 38 -2L30 -4C28 -20 22 -34 14 -42C0 -54 -20 -58 -40 -56C-50 -54 -58 -48 -62 -38Z';
  const HAIR_CURLY = 'M-64 -36C-74 -64 -62 -98 -40 -110C-28 -126 2 -130 22 -124C44 -132 74 -118 84 -100C102 -90 108 -60 102 -34C106 -8 94 24 78 48C72 42 66 30 64 16C62 4 58 -8 50 -12C44 -12 40 -8 38 -2L30 -4C28 -20 22 -34 14 -42C0 -54 -20 -60 -38 -58C-50 -56 -60 -46 -64 -36Z';
  const WIG = 'M-66 -54C-64 -110 30 -130 82 -104C106 -86 110 -30 106 20L104 86C82 92 56 92 34 86C38 54 38 24 34 4C30 -24 22 -48 4 -58L-40 -62C-52 -62 -62 -60 -66 -54Z';
  const COVER_BACK = 'M-72 -86C-58 -134 70 -138 106 -70C120 -30 116 40 122 100C126 150 134 186 142 224C102 240 30 242 -22 228C-54 206 -72 162 -82 122C-90 60 -86 -30 -72 -86Z';
  const COVER_FRONT = 'M-70 -60C-64 -108 36 -126 88 -90C110 -64 114 0 110 60C110 110 118 160 126 212C108 226 78 228 60 218C58 174 54 130 52 94C50 52 50 12 44 -22C36 -50 -20 -66 -70 -60Z';
  const EAR = 'M40 -10C54 -20 66 -6 64 12C62 30 54 42 44 42C40 30 42 8 40 -10Z';
  // hair texture: dark hair is lifted to a warm dark brown; curls and strands are tone-on-tone at low contrast (never a mesh)
  const lumOf = c => { const [r, g, b] = STYLE.rgb(c); return .2126 * r + .7152 * g + .0722 * b; };
  const warmHair = c => lumOf(c) < 80 ? mx(c, '#6e4c36', .3) : c;
  const hairTex = c => lumOf(c) < 140 ? lit(c, .16) : dk(c, .12);
  const strands = (d, x0, x1, y0, y1, col, n) => { let p = ''; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n, h = y1 - y0, sw = (i % 2 ? 1 : -1) * 7; p += `M${f1(x)} ${f1(y0 + (i % 3) * 8)}C${f1(x + sw)} ${f1(y0 + h * .3)} ${f1(x - sw)} ${f1(y0 + h * .62)} ${f1(x + sw * .4)} ${f1(y1 - (i % 2) * 14)}`; } return clip(d, `<path d="${p}" stroke="${col}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".55"/>`); };
  const waves = (d, x0, x1, y0, y1, col) => { let p = ''; let row = 0; for (let y = y0 + 14; y < y1; y += 22, row++) for (let x = x0 + (row % 2) * 13; x < x1; x += 30) p += `M${f1(x)} ${f1(y)}q6 -7 12 0q4 5 9 1`; return clip(d, `<path d="${p}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`); };
  function head(o) {
    const sk = o.skin || SKIN.canaan, age = o.age || 0;
    const e = Object.assign({ look: [0, 0], browIn: 0, browUp: 0, lid: 0, mouth: 0, smile: 0, tear: 0 }, o.ex || {});
    const hairC = warmHair(o.hair || RP.hair[0]), beardC = warmHair(o.beardCol || o.hair || RP.hair[0]), browC = o.browCol || (age > .5 ? dk(beardC, .25) : dk(hairC, .1));
    const curly = o.hairStyle === 'curly';
    let s = '';
    if (o.cover) s += fill(COVER_BACK, dk(o.cover.c1, .2));
    if (o.hairStyle === 'wig') s += fill('M-60 -70C-56 -120 68 -132 100 -64C114 -28 112 40 106 86L30 92C40 52 40 22 34 -6C12 -40 -28 -54 -60 -70Z', dk(hairC, .1));
    if (o.neck !== false) s += fill('M-20 70C-22 100 -24 130 -28 164L58 168C54 132 54 96 56 50Z', sk.b) + fill('M18 84C30 110 40 140 44 168L58 168C54 132 54 96 56 50Z', sk.d);
    // face: base, the back plane in shade, the lit forehead plane
    s += fill(FACE, sk.b);
    s += split(FACE, 'M36 -120C60 -60 64 10 40 70C26 90 10 104 -6 112L120 120L120 -120Z', sk.d);
    s += split(FACE, 'M-90 -120L10 -120C-14 -96 -40 -70 -52 -30L-90 -20Z', sk.l);
    // nose: near-side shade plane and a nostril
    s += fill('M-36 -6L-64 38L-58 49L-44 51L-38 45L-30 6Z', mx(sk.b, sk.d, .55));
    s += ell(-50, 46, 4, 2.4, dk(sk.d, .3), 'opacity=".7"');
    // cheek (flat rosy plane) and age lines (short planes, never outlines)
    s += ell(-18, 34, 15, 10, sk.c, `opacity="${f2(.42 + e.tear * .15)}"`);
    if (age > .3) s += `<g opacity="${f2(.45 * age)}" fill="${sk.d}">${fill('M-46 -46C-24 -52 0 -52 20 -46L20 -42C0 -47 -24 -47 -46 -42Z', sk.d)}${fill('M18 4L32 0L32 3L19 7Z', sk.d)}${fill('M18 12L32 13L31 16L18 15Z', sk.d)}</g>`;
    if (!o.cover && o.hairStyle !== 'wig') s += fill(EAR, sk.b) + fill('M46 -2C54 -4 58 8 56 18C54 26 50 32 46 34C48 22 48 10 46 -2Z', sk.d);
    // eyes: light almond, dark iris that looks around, lash wedge, lids
    const eye = (cx, cy, w, h, near) => {
      const lk = e.look, lid = clamp(e.lid), id = uid('rwe');
      const hu = h * (1 - lid * .55), hl = h * .62;
      const ax = cx - w / 2, bx = cx + w / 2;
      const alm = `M${f1(ax)} ${f1(cy + 1)}C${f1(ax + w * .22)} ${f1(cy - hu)} ${f1(ax + w * .72)} ${f1(cy - hu * 1.05)} ${f1(bx)} ${f1(cy - 1)}C${f1(ax + w * .7)} ${f1(cy + hl)} ${f1(ax + w * .3)} ${f1(cy + hl)} ${f1(ax)} ${f1(cy + 1)}Z`;
      const ir = w * (near ? .25 : .27), ix = cx + clamp(lk[0], -1, 1) * w * .2 - 1, iy = cy + clamp(lk[1], -1, 1) * h * .28;
      let g = `<clipPath id="${id}"><path d="${alm}"/></clipPath><path d="${alm}" fill="#f6eee0"/><g clip-path="url(#${id})">`;
      g += circ(ix, iy, ir, '#5a3622') + circ(ix, iy, ir * .55, PAL.ink) + circ(ix - ir * .35, iy - ir * .4, ir * .3, '#fffaf0');
      g += fill(`M${f1(ax - 3)} ${f1(cy - h * 1.4)}H${f1(bx + 3)}V${f1(cy - hu * .35)}Q${f1(cx)} ${f1(cy - hu * .75)} ${f1(ax - 3)} ${f1(cy - hu * .35)}Z`, sk.b, `opacity="${f2(.25 + lid * .5)}"`);
      g += `</g>`;
      // upper lid lash: a tapered dark wedge along the top of the eye
      const lw = near ? 3.6 : 2.6;
      g += `<path d="M${f1(ax - 2)} ${f1(cy + 1.5)}C${f1(ax + w * .22)} ${f1(cy - hu - lw)} ${f1(ax + w * .72)} ${f1(cy - hu * 1.05 - lw)} ${f1(bx + 2)} ${f1(cy - 1)}C${f1(ax + w * .72)} ${f1(cy - hu * 1.05 + lw * .3)} ${f1(ax + w * .22)} ${f1(cy - hu + lw * .3)} ${f1(ax - 2)} ${f1(cy + 1.5)}Z" fill="${dk(hairC, .25)}"/>`;
      if (e.tear > 0) g += `<path d="M${f1(ax + w * .1)} ${f1(cy + hl * .7)}C${f1(ax + w * .4)} ${f1(cy + hl * 1.25)} ${f1(ax + w * .8)} ${f1(cy + hl * 1.1)} ${f1(bx)} ${f1(cy + 1)}C${f1(ax + w * .8)} ${f1(cy + hl * 1.5)} ${f1(ax + w * .4)} ${f1(cy + hl * 1.6)} ${f1(ax + w * .1)} ${f1(cy + hl * .7)}Z" fill="#eef6f4" opacity="${f2(.85 * e.tear)}"/>`;
      return g;
    };
    s += eye(-6, 0, 30, 12, true) + eye(-50, 1, 15, 10, false);
    // brows: tapered wedges (sorrow lifts the inner ends)
    const bi = e.browIn * 7, bu = e.browUp * 7;
    s += wedge(-24, -18 - bi - bu, 13, -17 + bi * .25 - bu, 8, 3, browC) + wedge(-41, -18 - bi - bu, -58, -15 - bu, 6, 2.5, browC);
    // beard (before the mouth, so the lips sit on it)
    if (o.beard) {
      const bl = o.beard === 'long' ? 1 : o.beard === 'full' ? .45 : 0;
      const by = 108 + bl * 118, wx = bl * 16;
      let bd = `M38 -2C46 18 54 40 54 ${f1(62 + bl * 20)}C${f1(54 + wx)} ${f1(by - 60)} ${f1(30 + wx * .5)} ${f1(by - 12)} 0 ${f1(by)}`;
      if (bl > .5) bd += `C-10 ${f1(by - 4)} -14 ${f1(by - 16)} -22 ${f1(by - 14)}C-32 ${f1(by - 10)} -42 ${f1(by - 18)} -46 ${f1(by - 32)}C-56 ${f1(by - 32)} ${f1(-64 - wx)} ${f1(by - 48)} ${f1(-64 - wx)} ${f1(by - 66)}`;
      else bd += `C-24 ${f1(by - 2)} ${f1(-52 - wx)} ${f1(by - 24)} ${f1(-62 - wx)} ${f1(by - 52)}`;
      bd += `C${f1(-66 - wx)} ${f1(by - 80)} -64 74 -60 64C-50 70 -40 70 -34 66C-22 60 -10 46 2 34C16 22 28 10 38 -2Z`;
      s += fill(bd, beardC) + split(bd, `M14 20C30 60 26 ${f1(by - 20)} -2 ${f1(by + 10)}L120 ${f1(by + 10)}L120 0Z`, dk(beardC, .14)) + split(bd, `M-120 40L-20 40C-34 ${f1(60 + bl * 40)} -46 ${f1(by - 40)} -60 ${f1(by)}L-120 ${f1(by)}Z`, lit(beardC, .1));
      s += strands(bd, -60 - wx, 46 + wx * .5, 44, by - 8, hairTex(beardC), bl > .5 ? 6 : 5);
      // moustache over the upper lip
      s += fill('M-64 56C-62 48 -50 46 -40 50C-30 46 -16 46 -6 54C-14 58 -26 55 -34 56C-44 56 -54 58 -60 62C-62 62 -64 60 -64 56Z', beardC);
    }
    // mouth: closed lips; e.mouth opens it; e.smile curves it (-1 sad .. 1 smile)
    const sm = e.smile * 4, mo = e.mouth;
    if (mo > .05) {
      const oh = 3 + mo * 12;
      s += `<path d="M-60 ${f1(61 - sm)}C-52 ${f1(59)} -40 ${f1(59)} -34 ${f1(61 - sm)}C-38 ${f1(62 + oh)} -56 ${f1(62 + oh)} -60 ${f1(61 - sm)}Z" fill="#5a2620"/>`;
      s += fill(`M-58 ${f1(61 - sm)}C-52 59 -40 59 -36 ${f1(61 - sm)}C-42 60.5 -52 60.5 -58 ${f1(61 - sm)}Z`, sk.lip);
    } else {
      s += `<path d="M-61 ${f1(62 - sm)}C-54 ${f1(60 + sm * .3)} -42 ${f1(60 + sm * .3)} -34 ${f1(62 - sm)}C-42 ${f1(63.6 + sm * .2)} -54 ${f1(63.6 + sm * .2)} -61 ${f1(62 - sm)}Z" fill="${dk(sk.lip, .2)}"/>`;
      if (!o.beard) s += fill('M-56 65C-50 70 -42 70 -37 65C-44 66.5 -50 66.5 -56 65Z', sk.lip);
    }
    // hair
    if (o.hairStyle !== 'none' && !o.cover) {
      if (o.hairStyle === 'wig') {
        s += fill(WIG, hairC) + split(WIG, 'M-80 -140L40 -140C10 -110 -20 -80 -40 -56L-80 -50Z', lit(hairC, .14)) + pat(WIG, 'hstripes', 'l', .1);
        s += fill('M-66 -56C-50 -64 -20 -66 4 -58L4 -52C-20 -60 -50 -58 -66 -50Z', dk(hairC, .2));
      } else {
        const hd = curly ? HAIR_CURLY : HAIR_SHORT;
        s += fill(hd, hairC) + split(hd, 'M-80 -140L60 -140C30 -116 0 -96 -30 -60L-80 -40Z', lit(hairC, .12)) + split(hd, 'M60 -120C90 -60 92 0 76 60L140 60L140 -120Z', dk(hairC, .2));
        if (curly) s += waves(hd, -64, 100, -118, 30, hairTex(hairC));
      }
    }
    if (o.circlet) s += `<path d="M-64 -56C-30 -74 20 -80 58 -66C72 -60 84 -50 92 -40" stroke="${PAL.goldDk}" stroke-width="8" fill="none"/><path d="M-63 -59C-30 -77 20 -83 57 -69" stroke="${PAL.goldLit}" stroke-width="3" fill="none"/>`;
    // headcloth, front layer: framing the face, band at the brow, stripes down the fall
    if (o.cover) {
      const cv = o.cover;
      s += fill(COVER_FRONT, cv.c1);
      let inner = `<path d="M40 -40C54 20 56 120 66 230L140 230L140 -40Z" fill="${dk(cv.c1, .16)}"/><path d="M-80 -140L40 -140C0 -110 -30 -90 -60 -64L-80 -60Z" fill="${lit(cv.c1, .14)}"/>`;
      if (cv.c2) for (let i = 0; i < 4; i++) inner += `<path d="M${-40 + i * 34} -140C${-10 + i * 30} -60 ${44 + i * 14} 40 ${70 + i * 12} 240" stroke="${cv.c2}" stroke-width="${i % 2 ? 4 : 9}" fill="none"/>`;
      s += clip(COVER_FRONT, inner);
      if (cv.band) s += `<path d="M-71 -60C-40 -72 0 -77 42 -64C56 -60 66 -54 74 -48" stroke="${cv.band}" stroke-width="10" fill="none"/>`;
    }
    // tear: a glistening drop on the near cheek
    if (e.tear > .5) s += `<path d="M-2 10C-1 20 0 28 1 36" stroke="#f4faf8" stroke-width="2.6" opacity=".6" fill="none"/><path d="M1 34C-3 40 -2.5 46 1.5 47C5.5 46 6 40 1 34Z" fill="#f4faf8" opacity=".9"/>`;
    const k = o.s || 1, m = o.dir === 1 ? -1 : 1;
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) scale(${f2(m * k)} ${f2(k)})${o.tilt ? ` rotate(${f2(o.tilt)} 10 110)` : ''}">${s}</g>`;
  }
  // the back of a head (figures seen from behind)
  function backHead(o) {
    let s;
    if (o.cover) { const d = 'M-92 -50C-92 -132 92 -132 94 -50C98 30 112 120 132 200L-132 200C-112 120 -96 30 -92 -50Z'; s = fill(d, o.cover.c1) + split(d, 'M20 -140L160 -140L160 220L40 220Z', dk(o.cover.c1, .16)) + `<path d="M-64 -96C-20 -76 20 -76 64 -96" stroke="${o.cover.band || PAL.barkDk}" stroke-width="12" fill="none"/>`; }
    else { const d = 'M-76 -40C-82 -112 72 -122 82 -40C88 10 72 70 42 100L-42 100C-72 70 -80 10 -76 -40Z'; const hc = warmHair(o.hair || RP.hair[0]); s = fill(d, hc) + split(d, 'M10 -140L140 -140L140 120L20 120Z', dk(hc, .16)) + split(d, 'M-100 -140L-10 -140L-60 0L-100 20Z', lit(hc, .1)) + waves(d, -80, 86, -100, 90, hairTex(hc)); }
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) scale(${f2(o.s || 1)})">${s}</g>`;
  }

  // ───────── hands: mittens with a shade plane and two finger divisions (wrist at 0,0, pointing +x) ─────────
  function hand(type, sk, o = {}) {
    let s = '';
    const fd = (x0, y0, x1, y1) => fill(`M${x0} ${y0 - 1.8}L${x1} ${y1}L${x0} ${y0 + 1.8}Z`, sk.d);
    const thumbTop = 'M8 -18C20 -32 40 -36 50 -30C52 -24 44 -20 34 -19Z';
    if (type === 'fist') { // gripping something vertical at x≈44
      const d = 'M-4 -24C16 -30 50 -32 66 -24C80 -16 82 16 70 26C54 34 18 32 -4 24Z';
      s += fill(d, sk.b) + split(d, 'M-10 10C20 16 50 18 90 8L90 40L-10 40Z', sk.d);
      s += fd(56, -20, 72, -2) + fd(68, -10, 78, 8);
      s += fill('M4 -22C22 -36 46 -40 56 -32C58 -26 50 -22 42 -22C30 -20 18 -16 8 -12Z', sk.l);
    } else if (type === 'cup') { // palm up, fingers together, a slight cup (side view)
      const d = 'M-4 -14C26 -16 60 -17 90 -15C106 -14 114 -7 110 2C100 14 64 22 30 22C10 22 -4 16 -4 10Z';
      s += fill(d, sk.b) + split(d, 'M-10 6C40 14 80 8 120 -2L120 30L-10 30Z', sk.d);
      s += fd(66, -10, 100, -9) + fill('M18 -14C34 -28 54 -32 64 -28C66 -23 60 -19 52 -18C42 -16 32 -12 24 -8Z', sk.l);
    } else if (type === 'bless' || type === 'open' || type === 'flat') { // fingers together (+x is up the fingers)
      const k = type === 'flat' ? .8 : 1, cu = type === 'open' ? 6 : 0;
      const d = `M0 ${f1(-20 * k)}C22 ${f1(-26 * k)} 50 ${f1(-27 * k)} 70 ${f1(-24 * k)}C90 ${f1(-22 * k + cu)} 110 ${f1(-19 * k + cu)} 117 ${f1(-9 * k + cu)}C121 ${f1(cu)} 119 ${f1(10 * k + cu)} 112 ${f1(14 * k + cu)}C98 ${f1(19 * k + cu)} 80 ${f1(21 * k + cu * .5)} 66 ${f1(22 * k)}C44 ${f1(26 * k)} 18 ${f1(25 * k)} 0 ${f1(20 * k)}Z`;
      s += fill(d, sk.b) + split(d, `M-10 ${f1(7 * k)}C40 ${f1(12 * k)} 80 ${f1(12 * k + cu)} 130 ${f1(4 * k + cu)}L130 40L-10 40Z`, sk.d);
      s += fd(70, -8 * k + cu * .4, 106, -6 * k + cu) + fd(70, 4 * k + cu * .4, 108, 5 * k + cu);
      if (type !== 'flat') s += fill('M16 16C24 34 42 46 56 44C62 42 60 34 52 28C42 22 32 18 24 14Z', sk.l);
    } else { // 'rest': hanging, fingers curled
      const d = 'M-2 -18C18 -24 44 -26 62 -20C80 -14 88 0 84 14C80 26 66 30 52 28C34 26 14 24 -2 18Z';
      s += fill(d, sk.b) + split(d, 'M-10 8C20 14 50 16 92 6L92 40L-10 40Z', sk.d);
      s += fd(58, -8, 80, -2) + fd(56, 4, 78, 8);
      s += fill(thumbTop, sk.l);
    }
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) rotate(${f2(o.a || 0)}) scale(${f2(o.s || 1)} ${f2((o.s || 1) * (o.flip ? -1 : 1))})">${s}</g>`;
  }
  // a tapered limb through shoulder A, elbow B, wrist C; o.shade paints the lower-right half (o.m: -1 when mirrored)
  function limb(A, B, C, wa, wb, wc, col, o = {}) {
    const nrm = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const n1 = nrm(A, B), n2 = nrm(B, C), nb = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2];
    const off = (p, n, w, sg) => [p[0] + sg * n[0] * w / 2, p[1] + sg * n[1] * w / 2];
    const a1 = off(A, n1, wa, 1), b1 = off(B, nb, wb, 1), c1 = off(C, n2, wc, 1), a2 = off(A, n1, wa, -1), b2 = off(B, nb, wb, -1), c2 = off(C, n2, wc, -1);
    const q = (p, c, e) => `M${f1(p[0])} ${f1(p[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(e[0])} ${f1(e[1])}`;
    const d = `${q(a1, b1, c1)}L${f1(c2[0])} ${f1(c2[1])}Q${f1(b2[0])} ${f1(b2[1])} ${f1(a2[0])} ${f1(a2[1])}Z`;
    let s = fill(d, col);
    if (o.shade) {
      const m = o.m || 1, side = (m * nb[0] + nb[1]) > 0 ? 1 : -1; // which edge faces the plate's lower right
      const e1 = side > 0 ? [a1, b1, c1] : [a2, b2, c2];
      const mid = [[A[0] * .55 + e1[0][0] * .45, A[1] * .55 + e1[0][1] * .45], [B[0] * .55 + e1[1][0] * .45, B[1] * .55 + e1[1][1] * .45], [C[0] * .55 + e1[2][0] * .45, C[1] * .55 + e1[2][1] * .45]];
      s += fill(`${q(mid[0], mid[1], mid[2])}L${f1(e1[2][0])} ${f1(e1[2][1])}Q${f1(e1[1][0])} ${f1(e1[1][1])} ${f1(e1[0][0])} ${f1(e1[0][1])}Z`, o.shade);
    }
    if (o.cuff) { const L = Math.hypot(C[0] - B[0], C[1] - B[1]) || 1, u = Math.min(.3, wc * .16 / L), p1 = [c1[0] + (b1[0] - c1[0]) * u, c1[1] + (b1[1] - c1[1]) * u], p2 = [c2[0] + (b2[0] - c2[0]) * u, c2[1] + (b2[1] - c2[1]) * u]; s += fill(poly([c1, p1, p2, c2]), o.cuff); }
    return s;
  }
  // Egyptian broad collar (wesekh): flat rows of gold, lapis, carnelian and faience, a fringe of drops
  function collar(x, y, k, o = {}) {
    const G = PAL.ochre, rows = o.rows || [G, RP.lapis, G, RP.carnelian, G, RP.faience, G];
    let s = '';
    rows.forEach((c, i) => {
      const r = 44 + i * 11, d = `M${f1(-r * 1.25)} ${f1(-8 + i * 1.5)}C${f1(-r)} ${f1(r * .9)} ${f1(r)} ${f1(r * .9)} ${f1(r * 1.25)} ${f1(-8 + i * 1.5)}`;
      s += `<path d="${d}" stroke="${c}" stroke-width="10.5" fill="none"/>`;
      if (c === G) s += `<path d="${d}" stroke="${PAL.goldLit}" stroke-width="3" fill="none" stroke-dasharray="3 7" opacity=".8"/>`;
    });
    const r = 44 + rows.length * 11;
    for (let i = 0; i < 19; i++) { const u = i / 18, a = Math.PI * (.08 + .84 * u), px = -Math.cos(a) * r * 1.2, py = Math.sin(a) * r * .82 - 6; s += fill(`M${f1(px - 4)} ${f1(py)}L${f1(px + 4)} ${f1(py)}L${f1(px)} ${f1(py + 15)}Z`, i % 2 ? PAL.ochreDk : RP.carnelian); }
    s += `<path d="M${f1(r * .3)} 0C${f1(r * .5)} ${f1(r * .6)} ${f1(r * .9)} ${f1(r * .5)} ${f1(r * 1.25)} -6L${f1(r * 1.3)} 30C${f1(r)} ${f1(r * .9)} ${f1(r * .4)} ${f1(r)} ${f1(r * .2)} ${f1(r * .7)}Z" fill="${PAL.ink}" opacity=".12"/>`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${s}</g>`;
  }

  // ───────── a standing robed figure, 3/4 view, facing left (style-1 units) ─────────
  function figure(o) {
    const dir = o.dir || -1, m = dir === 1 ? -1 : 1, SH = m; // SH: +1 → the shade side is local +x
    const sk = (o.head && o.head.skin) || SKIN.canaan, rb = o.robe || { c1: '#b9946a' };
    const hem = rb.hem === undefined ? -40 : rb.hem, st = o.stride || 0, c1 = rb.c1, sc = o.s || .3;
    const kilt = !!o.kilt, legs = hem < -200 || o.legs;
    const shC = dk(c1, .17), litC = lit(c1, .1);
    let s = '';
    const robeD = `M-40 -1214Q-118 -1198 -134 -1140L-130 -800L${f1(-198 - st * 46)} ${f1(hem + 4)}Q10 ${f1(hem + 32)} ${f1(220 + st * 30)} ${f1(hem + 14)}L150 -800L172 -1080Q170 -1180 60 -1216Z`;
    const shadeP = SH > 0 ? `M54 -1230L64 -800L${f1(104 + st * 20)} ${f1(hem + 60)}L420 ${f1(hem + 60)}L420 -1300Z` : `M-50 -1230L-58 -800L${f1(-96 - st * 30)} ${f1(hem + 60)}L-420 ${f1(hem + 60)}L-420 -1300Z`;
    const litP = SH > 0 ? `M-160 -1240L-104 -1200L-98 -800L${f1(-150 - st * 36)} ${f1(hem + 60)}L-420 ${f1(hem + 60)}L-420 -1240Z` : `M170 -1240L132 -1180L120 -800L${f1(168 + st * 22)} ${f1(hem + 60)}L420 ${f1(hem + 60)}L420 -1240Z`;
    // legs and sandalled feet
    const foot = (x, y, a, near) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(a)})">${fill('M30 -30C10 -36 -40 -28 -78 -12C-90 -6 -88 6 -74 8L38 8C46 0 42 -24 30 -30Z', near ? sk.b : sk.d)}${fill('M-84 4L42 4L42 12L-82 12Z', PAL.barkDk)}${fill('M-30 -26L-22 -26L-10 6L-18 6Z', PAL.barkDk)}</g>`;
    const calf = (x0, x1, near) => {
      const y0 = hem + 20, L = Math.hypot(x1 - x0, -40 - y0), ang = Math.atan2(-40 - y0, x1 - x0) * 180 / Math.PI - 90;
      const d = `M-34 0C-40 ${f1(L * .3)} -30 ${f1(L * .72)} -20 ${f1(L)}L22 ${f1(L)}C30 ${f1(L * .74)} 52 ${f1(L * .36)} 40 0Z`;
      return `<g transform="translate(${f1(x0)} ${f1(y0)}) rotate(${f2(ang)})">${fill(d, near ? sk.b : sk.d)}${near ? split(d, SH > 0 ? 'M8 -10L80 -10L80 2000L4 2000Z' : 'M-8 -10L-80 -10L-80 2000L-4 2000Z', sk.d) : ''}</g>`;
    };
    const fx = -86 - st * 120, nx = 50 + st * 100;
    if (legs) s += calf(-70 - st * 40, fx + 10, false) + calf(60 + st * 30, nx - 6, true);
    s += foot(fx, -6, -st * 8, false) + foot(nx, 4, st * 6, true);
    // arms
    const arm = (a, near) => {
      if (!a) return '';
      const A = near ? [124, -1128] : [-100, -1120];
      const bare = a.bare || (kilt && !a.sleeve);
      const col = bare ? (near ? sk.b : sk.d) : (a.sleeve || (near ? c1 : dk(c1, .1)));
      let g = ell(A[0] + (near ? 6 : -4), A[1] + 18, bare ? 50 : 64, bare ? 58 : 72, col);
      g += bare ? limb(A, a.e, a.w, 88, 66, 46, col, { shade: near ? sk.d : dk(sk.d, .1), m }) : limb(A, a.e, a.w, 120, 104, a.wide || 104, col, { shade: dk(col, .17), m, cuff: rb.trim || (rb.pc && rb.pc[0]) || dk(col, .3) });
      if (a.band) g += `<path d="M${f1(a.w[0] - 22)} ${f1(a.w[1] - 30)}L${f1(a.w[0] + 22)} ${f1(a.w[1] + 30)}" stroke="${a.band}" stroke-width="14"/>`;
      if (a.hand) g += hand(a.hand, near ? sk : Object.assign({}, sk, { b: sk.d, l: sk.b, d: dk(sk.d, .15) }), { x: a.w[0], y: a.w[1], a: a.ha || 0, s: a.hs || 1, flip: a.flip });
      return g;
    };
    s += arm(o.arms && o.arms.far, false);
    if (kilt) {
      const torsoD = 'M-30 -1214C-76 -1206 -114 -1188 -132 -1150C-146 -1110 -140 -1040 -128 -980C-118 -920 -112 -860 -110 -790L136 -790C140 -860 150 -940 160 -1000C172 -1060 168 -1130 140 -1170C110 -1200 50 -1218 -30 -1214Z';
      s += fill(torsoD, sk.b) + split(torsoD, shadeP, sk.d) + split(torsoD, 'M-150 -1200L-20 -1210L-60 -1060L-150 -1000Z', sk.l);
      s += fill('M-126 -1000C-60 -972 60 -970 150 -1000L148 -986C60 -958 -60 -960 -124 -986Z', sk.d) + ell(4, -860, 6, 9, sk.d);
      const kiltD = `M-128 -800C-40 -780 60 -780 150 -800C${f1(170 + st * 20)} -620 ${f1(196 + st * 30)} -480 ${f1(206 + st * 30)} ${f1(hem + 10)}C100 ${f1(hem + 30)} -80 ${f1(hem + 24)} ${f1(-180 - st * 40)} ${f1(hem + 4)}C${f1(-160 - st * 30)} -500 -140 -640 -128 -800Z`;
      const kc = c1 === '#b9946a' ? RP.linen : c1;
      s += fill(kiltD, kc) + split(kiltD, shadeP, dk(kc, .13));
      if (rb.pleats) s += pat(kiltD, 'stripes', 'd', .08);
      s += fill(`M60 -784L-6 ${f1(hem + 28)}L124 ${f1(hem + 26)}Z`, lit(kc, .3)) + split(kiltD, `M60 -784L-6 ${f1(hem + 28)}L20 ${f1(hem + 28)}Z`, dk(kc, .08));
      s += `<path d="M-130 -806C-40 -784 60 -784 152 -806" stroke="${o.sash || RP.linenDk}" stroke-width="20" fill="none"/>`;
    } else {
      s += fill(robeD, c1);
      let inner = '';
      const pc = rb.pc || [dk(c1, .3), lit(c1, .3)];
      if (rb.pat === 'stripes') for (let i = -6; i < 8; i++) { const w = i % 3 === 0 ? 22 : 9, x0 = i * 54; inner += fill(poly([[x0 - w / 2, -1260], [x0 + w / 2, -1260], [x0 * 1.36 + w * .7, 60], [x0 * 1.36 - w * .7, 60]]), pc[(i + 12) % pc.length], 'opacity=".85"'); }
      if (rb.pat === 'zig') for (let j = 0; j < 10; j++) { const y = -1150 + j * 118; let d = `M-280 ${y}`; for (let x = -280; x <= 300; x += 36) d += `L${x + 18} ${y + (Math.round(x / 36) % 2 ? 16 : -16)}`; inner += `<path d="${d}" stroke="${pc[j % pc.length]}" stroke-width="11" fill="none" opacity=".85"/>` + fill(rect(-300, y + 34, 620, 7), pc[(j + 1) % pc.length], 'opacity=".6"'); }
      if (rb.pat === 'band') { const y = hem - 110; inner += fill(rect(-320, y, 640, 34), pc[0]) + fill(rect(-320, y + 44, 640, 10), pc[1] || pc[0]); for (let x = -300; x < 320; x += 40) inner += fill(`M${x} ${y + 17}l12 -11l12 11l-12 11Z`, lit(c1, .35)); }
      if (rb.pleats) inner += pat(robeD, 'stripes', 'd', .07);
      inner += fill(shadeP, shC, 'opacity=".9"') + fill(litP, litC, 'opacity=".9"');
      inner += pat(robeD, 'weave', 'd', .06);
      inner += fill(rect(-320, hem - 26, 640, 60), dk(c1, .26), 'opacity=".55"');
      s += clip(robeD, inner);
      // neckline
      s += `<path d="M-62 -1208C-30 -1184 30 -1180 84 -1206" stroke="${rb.trim || dk(c1, .28)}" stroke-width="12" fill="none"/>`;
      if (o.sash) s += fill('M-130 -802C-40 -780 60 -780 150 -804L148 -740C60 -720 -40 -720 -126 -742Z', o.sash) + fill('M-130 -802C-40 -780 60 -780 150 -804L150 -786C60 -764 -40 -764 -129 -786Z', lit(o.sash, .18)) + fill(SH > 0 ? 'M92 -746L112 -748L122 -580L100 -578Z M118 -748L138 -750L150 -610L130 -606Z' : 'M-92 -742L-112 -744L-118 -580L-98 -578Z', dk(o.sash, .1));
    }
    if (o.mantle) {
      const mt = o.mantle, md = 'M150 -1150C176 -1100 186 -900 194 -700C200 -560 206 -400 210 -280L124 -250C64 -420 4 -640 -116 -900C-90 -1000 -40 -1100 20 -1176C60 -1192 120 -1184 150 -1150Z';
      s += fill(md, mt.c1) + split(md, SH > 0 ? 'M90 -1200L240 -1200L240 -200L130 -200C140 -500 120 -900 90 -1200Z' : 'M-140 -1000L60 -1180L20 -900L-40 -700Z', dk(mt.c1, .18)) + pat(md, 'weave', 'd', .07);
      if (mt.edge) s += `<path d="M-116 -900C4 -640 64 -420 124 -250" stroke="${mt.edge}" stroke-width="14" fill="none"/>`;
    }
    // neck, collar, head
    if (!o.back) s += fill('M-36 -1290C-38 -1250 -40 -1226 -44 -1196L54 -1190C50 -1222 50 -1250 52 -1300Z', sk.b) + fill('M10 -1290C14 -1250 22 -1220 54 -1190L52 -1300Z', sk.d);
    if (o.collar) s += collar(10, -1196, 1);
    if (o.behind) s += o.behind;
    if (o.back) s += backHead(Object.assign({ x: -4, y: -1350, s: 1 }, o.head || {}));
    else s += head(Object.assign({ x: -10, y: -1350, s: 1, neck: false }, o.head || {}, { dir: -1 }));
    if (o.hold) s += o.hold;
    s += arm(o.arms && o.arms.near, true);
    if (o.front) s += o.front;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f2(m * sc)} ${f2(sc)})">${s}</g>`;
  }
  // a walking brother (far or mid-distance), facing left toward Egypt (as style 1's walker)
  function walker(x, y, sc, i, o = {}) {
    const rb = Object.assign({ hem: -330 }, RP.robes[i % 10]);
    const hd = { skin: SKIN.canaan, beard: i % 3 === 2 ? 'short' : 'full', hair: RP.hair[i % 5], hairStyle: 'curly', ex: { look: [-.4, 0] } };
    if (i % 2 === 0) hd.cover = RP.covers[(i / 2) % 4];
    const staff = o.staff !== false && i % 2 === 1;
    return figure(Object.assign({ x, y, s: sc, dir: -1, robe: rb, stride: o.stride === undefined ? .35 : o.stride, sash: RP.sashes[i % 4], head: hd,
      arms: { near: { e: [160, -870], w: [100, -680], hand: staff ? 'fist' : 'rest', ha: staff ? -96 : 96 }, far: { e: [-210, -880], w: [-300, -720], hand: 'rest', ha: 120 } },
      hold: staff ? staffD(120, -1380, 80, 0) : '', front: pouch({ x: 40, y: -700, s: 1.1, a: 6 }) }, o));
  }
  const staffD = (x0, y0, x1, y1, crook) => wedge(x0, y0, x1, y1, 24, 26, PAL.wood) + wedge(x0 - 6, y0 + 10, x1 - 6, y1, 7, 7, PAL.woodLit) + (crook ? `<path d="M${x0} ${y0}C${x0 - 20} ${y0 - 34} ${x0 - 54} ${y0 - 24} ${x0 - 56} ${y0 + 8}" stroke="${PAL.wood}" stroke-width="24" fill="none"/>` : '');
  // ───────── animals and objects (no people) ─────────
  function camel(x, y, k, o = {}) { // facing right, feet at y=0
    const C = o.c || '#c9a06a', D = dk(C, .18), L = lit(C, .16);
    let g = '';
    const leg = (x0, x1, c) => wedge(x0, -150, x0 + 2, -70, 20, 13, c) + circ(x0 + 2, -70, 9, c) + wedge(x0 + 2, -70, x1, 0, 13, 10, c) + ell(x1 + 3, -3, 13, 6, dk(c, .25));
    g += leg(-80, -86, D) + leg(70, 78, D);
    g += `<path d="M-118 -190C-140 -180 -146 -150 -140 -120" stroke="${D}" stroke-width="7" fill="none" stroke-linecap="round"/>` + ell(-140, -114, 6, 10, dk(C, .3));
    const body = 'M-122 -180C-130 -220 -100 -250 -60 -252C-40 -300 20 -306 50 -262C90 -262 124 -236 126 -196C128 -164 104 -142 80 -140L-90 -140C-112 -140 -122 -156 -122 -180Z';
    g += fill(body, C) + split(body, rect(-140, -176, 280, 40), D) + split(body, 'M-140 -320L10 -320L-40 -250L-140 -230Z', L);
    const neck = 'M96 -214C146 -224 160 -262 164 -306L198 -304C200 -250 172 -186 112 -162Z';
    g += fill(neck, C) + split(neck, 'M180 -320L240 -320L200 -160L130 -160Z', D);
    const hd = 'M156 -306C158 -330 216 -338 244 -318C258 -306 252 -288 236 -286L190 -282C172 -284 156 -290 156 -306Z';
    g += fill(hd, C) + split(hd, rect(150, -300, 120, 30), D) + fill('M168 -322L160 -342L176 -330Z', D) + circ(204, -312, 3.4, PAL.ink) + fill('M236 -300L248 -300L246 -294Z', dk(C, .35));
    if (o.load !== false) {
      const bl = 'M-96 -236C-60 -300 40 -300 80 -236L92 -160L-104 -160Z';
      g += fill(bl, PAL.coralDk) + clip(bl, [0, 1, 2, 3].map(i => fill(rect(-120, -250 + i * 28, 240, 10), i % 2 ? PAL.ochre : PAL.slate)).join(''));
      const chest = (cx, c) => { const d = `M${cx - 52} -214L${cx + 52} -214L${cx + 48} -134L${cx - 48} -134Z`; return fill(d, c) + split(d, rect(cx + 14, -220, 60, 100), dk(c, .2)) + fill(rect(cx - 52, -214, 104, 12), PAL.gold) + fill(rect(cx - 8, -188, 16, 18), PAL.goldDk) + fill(rect(cx - 52, -150, 104, 8), PAL.goldDk); };
      g += chest(-40, PAL.woodDk) + chest(54, PAL.wood);
    }
    g += leg(-56, -50, C) + leg(98, 108, C);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2((o.dir === -1 ? -1 : 1) * k)} ${f2(k)})">${g}</g>`;
  }
  function sheep(x, y, k, o = {}) { // facing left; o.lying
    const W = o.c || '#f2eadb', WD = dk(W, .12), F = '#5e4a3e';
    let g = '';
    if (!o.lying) g += wedge(-14, -18, -14, 4, 7, 5, dk(F, .1)) + wedge(22, -18, 22, 4, 7, 5, dk(F, .1));
    const by = o.lying ? 8 : 0, wool = [[-20, -30 + by, 20], [-2, -36 + by, 21], [16, -33 + by, 20], [30, -28 + by, 17], [6, -22 + by, 18]];
    const wd = wool.map(([cx, cy, rr]) => ellD(cx, cy, rr, rr * .9)).join('');
    g += fill(wd, W) + split(wd, rect(-50, -24 + by, 100, 40), WD) + split(wd, rect(-50, -70, 40, 30), lit(W, .3));
    if (!o.lying) g += wedge(-8, -18, -6, 4, 7, 5, F) + wedge(30, -18, 32, 4, 7, 5, F);
    else g += ell(-24, 8, 10, 4, F) + ell(28, 9, 10, 4, F);
    const hx = o.lying ? -32 : -30, hy = o.lying ? -30 : -44;
    g += fill(`M${hx} ${hy}C${hx - 14} ${hy - 4} ${hx - 24} ${hy + 4} ${hx - 22} ${hy + 14}C${hx - 20} ${hy + 22} ${hx - 10} ${hy + 24} ${hx - 2} ${hy + 18}Z`, F) + fill(`M${hx - 4} ${hy - 2}L${hx + 6} ${hy - 6}L${hx + 4} ${hy + 4}Z`, F) + circ(hx - 12, hy + 8, 2, W);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2((o.dir === 1 ? -1 : 1) * k)} ${f2(k)})">${g}</g>`;
  }
  function bird(x, y, k, o = {}) { // a small songbird facing left (o.dir 1: right); o.peck tips it forward; o.fly spreads the wings
    const C = o.col || PAL.pip, Br = o.breast || PAL.pipCream;
    let g = '';
    if (o.fly) { g += fill('M-4 -14C-20 -44 -44 -50 -60 -46C-40 -36 -24 -22 -12 -8Z', dk(C, .1)) + fill('M2 -12C14 -40 36 -48 52 -44C36 -34 20 -20 8 -6Z', C); }
    const body = 'M-26 -14C-26 -30 -10 -38 6 -34C22 -30 30 -16 26 -4C22 6 0 8 -14 4C-22 0 -26 -6 -26 -14Z';
    g += fill(body, C) + split(body, rect(-30, -12, 70, 30), Br) + fill('M20 -22L44 -30L42 -22L24 -12Z', dk(C, .18));
    g += circ(-24, -26, 11, C) + fill('M-34 -28L-44 -25L-34 -22Z', PAL.beak) + circ(-26, -28, 2.2, PAL.ink) + circ(-26.6, -28.6, .7, PAL.milk);
    if (!o.fly) g += wedge(-6, 4, -8, 14, 2.4, 2, PAL.leg) + wedge(4, 4, 4, 14, 2.4, 2, PAL.leg);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2((o.dir === 1 ? -1 : 1) * k)} ${f2(k)})${o.peck ? ' rotate(-28 0 10)' : ''}">${g}</g>`;
  }
  function cat(x, y, k, o = {}) { // sitting, facing left, tail curled round the paws
    const C = o.c || '#c49a64', D = dk(C, .2), L = lit(C, .16);
    let g = `<path d="M30 -6C70 -4 76 -40 56 -52" stroke="${D}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    const body = 'M-30 0C-40 -40 -30 -90 -10 -110C10 -120 30 -100 36 -70C42 -40 40 -14 30 0Z';
    g += fill(body, C) + split(body, rect(8, -130, 60, 140), D) + pat(body, 'stripes', 'd', .1) + ell(-14, -2, 12, 6, L) + ell(10, -1, 12, 6, C);
    g += circ(-14, -128, 26, C) + lune(-14, -128, 26, 26, 300, 110, D) + fill('M-36 -140L-34 -168L-18 -150Z', C) + fill('M-6 -150L6 -170L10 -142Z', D) + fill('M-32 -146L-31 -160L-24 -150Z', PAL.rose);
    g += `<path d="M-30 -130q4 -4 8 0M-14 -130q4 -4 8 0" stroke="${PAL.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` + fill('M-24 -120L-18 -120L-21 -116Z', PAL.rose);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2((o.dir === 1 ? -1 : 1) * k)} ${f2(k)})">${g}</g>`;
  }
  function goldenCup(x, y, k = 1) { // (x,y) is the centre of the bowl; the foot stands at y + 67k
    const G = PAL.gold, GD = PAL.goldDk, GL = PAL.goldLit;
    const bowl = 'M-46 -32C-46 6 -26 28 0 30C26 28 46 6 46 -32Z', stem = 'M-7 29L7 29L9 50L-9 50Z', foot = 'M-36 67C-34 56 -18 50 0 50C18 50 34 56 36 67Z';
    let g = fill(foot, G) + split(foot, rect(4, 40, 40, 30), GD) + fill(stem, G) + split(stem, rect(1, 20, 10, 40), GD) + ell(0, 50, 12, 4, GD);
    g += fill(bowl, G) + split(bowl, 'M12 -40C20 -10 16 14 4 36L60 36L60 -40Z', GD) + split(bowl, 'M-60 -40L-24 -40C-34 -16 -32 6 -22 24L-60 24Z', GL);
    g += fill('M-44 -16C-20 -10 20 -10 44 -16L42 -6C20 0 -20 0 -42 -6Z', GD) + [-30, -15, 0, 15, 30].map((px, i) => circ(px, -11, 3.2, i % 2 ? RP.carnelian : RP.lapis)).join('');
    g += ell(0, -32, 46, 9, GL) + ell(0, -31, 38, 6, GD);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${g}</g>`;
  }
  const sealRing = (x, y, k = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${ell(0, 4, 22, 9, 'none', `stroke="${PAL.goldDk}" stroke-width="7"`)}<path d="M-20 2A22 9 0 0 1 20 2" stroke="${PAL.goldLit}" stroke-width="3" fill="none"/>${ell(0, -6, 14, 9, PAL.gold)}${ell(0, -7, 10, 6.4, RP.lapis)}${ell(-3, -9, 3.4, 2, '#9fb7cc')}</g>`;
  function cushion(x, y, k = 1, c = RP.carnelian) { // (x,y) = top centre
    const d = 'M-70 0C-74 -18 -50 -24 0 -24C50 -24 74 -18 70 0C74 16 50 22 0 22C-50 22 -74 16 -70 0Z';
    let g = fill(d, c) + split(d, 'M-90 4C-40 10 40 10 90 4L90 40L-90 40Z', dk(c, .2)) + split(d, 'M-90 -40L-10 -40C-40 -26 -60 -16 -70 -6Z', lit(c, .18)) + fill('M-66 -2C-30 4 30 4 66 -2L66 4C30 10 -30 10 -66 4Z', PAL.ochre);
    [-70, 70].forEach(tx => g += circ(tx, 0, 5, PAL.ochre) + wedge(tx, 2, tx + (tx < 0 ? -4 : 4), 22, 6, 2, PAL.ochreDk));
    return `<g transform="translate(${f1(x)} ${f1(y + 22 * k)}) scale(${f2(k)})">${g}</g>`;
  }
  function basket(x, y, k = 1, o = {}) { // base centre (x,y)
    const d = 'M-60 -70C-62 -30 -48 -4 -34 0L34 0C48 -4 62 -30 60 -70Z';
    let g = '';
    if (o.full !== false) g += fill('M-58 -70C-50 -104 50 -104 58 -70Z', PAL.honey) + fill('M-58 -70C-50 -104 0 -106 0 -100L0 -70Z', PAL.honeyLit) + pat('M-58 -70C-50 -104 50 -104 58 -70Z', 'seeds', 'd', .25);
    g += fill(d, PAL.woodLit) + split(d, rect(14, -80, 60, 90), PAL.wood) + pat(d, 'weave', 'd', .22) + fill('M-62 -74C-20 -64 20 -64 62 -74L62 -62C20 -52 -20 -52 -62 -62Z', PAL.wood);
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${g}</g>`;
  }
  function wateringCan(x, y, k = 1) { // base centre, spout to the left
    const C = PAL.teal, D = PAL.tealDk, L = PAL.tealLit;
    const body = 'M-34 0L-30 -64L34 -64L38 0Z';
    let g = wedge(-30, -40, -92, -92, 12, 8, D) + fill('M-104 -106L-86 -84L-98 -78L-112 -98Z', C) + ell(-104, -96, 7, 13, L, 'transform="rotate(40 -104 -96)"');
    g += `<path d="M30 -60C64 -66 70 -20 36 -14" stroke="${D}" stroke-width="9" fill="none"/>`;
    g += fill(body, C) + split(body, rect(6, -70, 40, 80), D) + split(body, rect(-40, -70, 18, 80), L) + fill(rect(-32, -40, 68, 7), PAL.ochre) + ell(0, -64, 32, 7, D) + ell(0, -65, 24, 4, dk(D, .3));
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${g}</g>`;
  }
  function spade(x, y, k = 1, a = 0) { // lying on the ground, blade to the left (x,y = blade tip)
    let g = fill('M0 -14C-2 -24 6 -30 30 -30L60 -28L60 0L30 2C6 2 -2 -4 0 -14Z', PAL.grey) + fill('M0 -14C-2 -24 6 -30 30 -30L60 -28L60 -14Z', PAL.greyL) + fill(rect(58, -22, 14, 16), PAL.greyD);
    g += fill(rect(70, -18, 150, 10), PAL.wood) + fill(rect(70, -18, 150, 4), PAL.woodLit) + fill(rect(216, -30, 10, 34), PAL.woodDk) + fill(rect(206, -30, 30, 8), PAL.wood);
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(a)}) scale(${f2(k)})">${g}</g>`;
  }

  // ───────── the donkey (hooves at y=0, facing left, withers ≈ 650 tall) ─────────
  const DK = { c: '#a19384', l: '#c3b7a6', d: '#7c6f63', cream: '#ece3d2', hoof: '#4a3a33' };
  function donkey(o) {
    const hd = o.headDown || 0;
    let s = '';
    const legF = (x, dx, col) => fill(`M${x - 46} -440C${x - 42} -330 ${x - 30 + dx} -260 ${x - 28 + dx} -220C${x - 26 + dx} -150 ${x - 22 + dx} -80 ${x - 22 + dx} -44L${x + 14 + dx} -44C${x + 14 + dx} -80 ${x + 12 + dx} -150 ${x + 10 + dx} -220C${x + 14 + dx} -270 ${x + 30} -350 ${x + 40} -430Z`, col) + fill(`M${x - 28 + dx} -46L${x + 18 + dx} -46L${x + 22 + dx} 0L${x - 34 + dx} 0Z`, DK.hoof) + fill(`M${x - 24 + dx} -104L${x + 13 + dx} -104L${x + 14 + dx} -46L${x - 24 + dx} -46Z`, DK.cream, 'opacity=".55"');
    const legH = (x, dx, col) => fill(`M${x - 70} -560C${x - 60} -440 ${x - 10} -330 ${x + 20 + dx} -250C${x + 26 + dx} -200 ${x + 4 + dx} -120 ${x + 2 + dx} -44L${x + 38 + dx} -44C${x + 40 + dx} -120 ${x + 54 + dx} -200 ${x + 50 + dx} -260C${x + 70} -340 ${x + 84} -450 ${x + 74} -560Z`, col) + fill(`M${x + dx} -46L${x + 42 + dx} -46L${x + 46 + dx} 0L${x - 6 + dx} 0Z`, DK.hoof);
    s += legF(-170, -10, DK.d) + legH(300, 20, DK.d);
    // tail
    s += `<path d="M372 -590C410 -520 414 -420 404 -330" stroke="${DK.d}" stroke-width="16" fill="none"/>` + fill('M404 -340C384 -300 400 -256 420 -268C430 -296 422 -330 404 -340Z', DK.hoof);
    // barrel
    const bar = 'M-280 -470C-306 -560 -250 -650 -150 -656C0 -636 120 -628 240 -646C330 -656 386 -600 384 -520C382 -456 350 -400 296 -380C200 -340 0 -330 -160 -342C-236 -352 -266 -406 -280 -470Z';
    s += fill(bar, DK.c) + split(bar, 'M-320 -700L380 -700L380 -610C200 -630 0 -628 -200 -640L-320 -560Z', DK.l) + split(bar, 'M-300 -440C-120 -380 120 -380 420 -450L420 -300L-300 -300Z', DK.cream) + split(bar, 'M240 -700L440 -700L440 -300L250 -300C330 -400 320 -560 240 -700Z', DK.d);
    s += `<path d="M-172 -640C-162 -580 -156 -520 -166 -460" stroke="${DK.d}" stroke-width="12" fill="none"/>`; // the shoulder cross
    // neck and head
    s += `<g transform="rotate(${f2(-hd * 38)} -230 -560)">`;
    const neck = 'M-150 -650C-230 -700 -330 -790 -392 -826L-444 -640C-390 -566 -320 -500 -280 -462Z';
    s += fill(neck, DK.c) + split(neck, 'M-440 -640L-380 -560L-300 -470L-260 -440L-500 -440Z', DK.d);
    s += `<path d="M-150 -656C-230 -710 -330 -796 -388 -834" stroke="${DK.hoof}" stroke-width="24" fill="none"/>`;
    for (let i = 0; i < 7; i++) { const u = i / 7, x = -160 - u * 225, y = -662 - u * 166; s += fill(`M${f1(x)} ${f1(y - 6)}L${f1(x - 16)} ${f1(y - 22)}L${f1(x - 30)} ${f1(y - 14)}Z`, DK.hoof); }
    s += fill('M-400 -822C-338 -872 -322 -1010 -332 -1070C-352 -1040 -380 -920 -414 -830Z', DK.d); // far ear
    const hdD = 'M-396 -816C-452 -792 -562 -702 -614 -628C-642 -592 -638 -548 -604 -530C-580 -520 -548 -528 -520 -550C-490 -572 -444 -604 -424 -644C-404 -684 -380 -764 -396 -816Z';
    s += fill(hdD, DK.c) + split(hdD, 'M-430 -700L-380 -700L-380 -560L-520 -520L-470 -620Z', DK.d) + split(hdD, 'M-420 -820L-560 -720L-600 -640L-640 -660L-480 -820Z', DK.l);
    s += fill('M-588 -628C-618 -612 -640 -586 -634 -560C-628 -534 -598 -524 -570 -534C-556 -546 -560 -590 -588 -628Z', DK.cream) + ell(-616, -584, 8, 6, DK.hoof, 'transform="rotate(-40 -616 -584)"');
    s += ell(-478, -742, 17, 13, DK.cream) + ell(-480, -742, 9.5, 8.5, PAL.ink) + circ(-484, -746, 3.2, '#fffaf0');
    s += `<path d="M-436 -790L-560 -650M-470 -650L-556 -646M-560 -650L-600 -622" stroke="${PAL.woodDk}" stroke-width="8" fill="none"/>`;
    if (o.earNear !== false) s += donkeyEar(0);
    if (o.lead) s += `<path d="M-596 -622Q${f1((o.lead[0] - 596) / 2 - 150)} ${f1(Math.max(o.lead[1], -600) + 160)} ${f1(o.lead[0])} ${f1(o.lead[1])}" stroke="${PAL.woodDk}" stroke-width="7" fill="none"/>`;
    s += `</g>`;
    s += legF(-130, 10, DK.c) + legH(330, -6, DK.c);
    if (o.pack) {
      const pk = 'M-130 -640C-40 -680 120 -680 210 -640L224 -470C120 -440 -60 -440 -146 -470Z';
      s += fill(pk, o.pack.c1) + split(pk, 'M120 -700L260 -700L260 -440L130 -440Z', dk(o.pack.c1, .16)) + fill('M-138 -574C-40 -554 120 -554 216 -574L218 -546C120 -526 -40 -526 -140 -546Z', o.pack.c2) + pat(pk, 'zigzag', 'd', .14);
      if (o.pack.full) s += fill('M-160 -640C-220 -620 -236 -470 -180 -410L-108 -420C-130 -500 -124 -590 -104 -640Z', dk(o.pack.c2, .1)) + fill('M244 -640C300 -620 316 -470 260 -410L188 -420C210 -500 204 -590 184 -640Z', o.pack.c2);
    }
    const sc = o.s || .4;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f2((o.dir || -1) * -sc)} ${f2(sc)})">${s}</g>`;
  }
  function donkeyEar(rot) { const d = 'M-410 -820C-430 -900 -420 -1010 -396 -1074C-366 -1020 -360 -900 -380 -816Z'; return `<g transform="rotate(${f2(rot)} -396 -826)">${fill(d, DK.c)}${fill('M-402 -846C-408 -920 -402 -990 -394 -1030C-384 -990 -382 -920 -388 -846Z', DK.cream)}${fill('M-404 -1040C-400 -1060 -398 -1068 -396 -1074C-388 -1064 -386 -1052 -386 -1040Z', DK.hoof)}</g>`; }

  // ───────── props ─────────
  function pouch(o = {}) {
    const c = o.c || PAL.woodDk, d = 'M-50 -60C-70 -30 -64 0 -40 8C-10 16 20 16 44 6C66 -6 66 -40 46 -64C30 -70 -30 -70 -50 -60Z';
    let s = fill(d, c) + split(d, 'M14 -80L90 -80L90 30L4 30C30 0 30 -40 14 -80Z', dk(c, .2)) + split(d, 'M-80 -80L-10 -80C-40 -60 -50 -30 -46 0L-80 0Z', lit(c, .14));
    if (o.open) s += fill('M-56 -62C-60 -84 -20 -94 0 -92C30 -94 64 -84 56 -62C30 -54 -30 -54 -56 -62Z', lit(c, .1)) + ell(0, -70, 42, 12, dk(c, .55)) + silverBits(0, -76, 4, 1.4, 31, .3, .38);
    else s += fill('M-30 -66C-24 -86 -16 -100 -26 -114L-14 -118C-4 -104 -12 -88 -18 -66Z M30 -66C24 -88 16 -100 26 -114L14 -118C6 -104 12 -88 18 -66Z', c) + fill('M-38 -74C-10 -82 14 -82 40 -74L40 -64C14 -72 -10 -72 -38 -64Z', dk(c, .4));
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) rotate(${f2(o.a || 0)}) scale(${f2(o.s || 1)})">${s}</g>`;
  }
  function silverBits(cx, cy, n, sc, seed, ringP = .34, spread = 1) {
    const r = rnd(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - .5) * 56 * sc * Math.sqrt(n) * spread, y = cy + (r() - .5) * 22 * sc * Math.sqrt(n * .6) * spread, k = sc * (.7 + r() * .6);
      if (r() > 1 - ringP) s += ell(x, y, 15 * k, 7 * k, 'none', `stroke="${RP.silverDk}" stroke-width="${f1(6.5 * k)}"`) + `<path d="M${f1(x - 13 * k)} ${f1(y - 2 * k)}A${f1(15 * k)} ${f1(7 * k)} 0 0 1 ${f1(x + 13 * k)} ${f1(y - 2 * k)}" stroke="${RP.silverLit}" stroke-width="${f1(3.4 * k)}" fill="none"/>`;
      else {
        const m = 7, rr0 = (9 + r() * 6) * k, el = .6 + r() * .25, pts = [];
        for (let j = 0; j < m; j++) { const a = j / m * 6.283 + r() * .3, rr = rr0 * (.8 + r() * .35); pts.push([x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr * el]); }
        const d = poly(pts);
        s += fill(d, RP.silver) + split(d, `M${f1(x - 30 * k)} ${f1(y + 1 * k)}L${f1(x + 30 * k)} ${f1(y - 3 * k)}L${f1(x + 30 * k)} ${f1(y + 20 * k)}L${f1(x - 30 * k)} ${f1(y + 20 * k)}Z`, RP.silverDk) + fill(poly([[x - 9 * k, y - 3 * k], [x - 1 * k, y - 7 * k], [x + 5 * k, y - 4 * k], [x - 3 * k, y - 1 * k]]), RP.silverLit);
      }
    }
    return s;
  }
  function sack(x, y, k, o = {}) {
    const c = o.c || '#d6bf92', d = `M${f1(x - 70 * k)} ${f1(y)}C${f1(x - 92 * k)} ${f1(y - 80 * k)} ${f1(x - 84 * k)} ${f1(y - 170 * k)} ${f1(x - 56 * k)} ${f1(y - 210 * k)}L${f1(x + 56 * k)} ${f1(y - 210 * k)}C${f1(x + 84 * k)} ${f1(y - 170 * k)} ${f1(x + 92 * k)} ${f1(y - 80 * k)} ${f1(x + 70 * k)} ${f1(y)}Z`;
    let s = fill(d, c) + split(d, rect(x + 22 * k, y - 260 * k, 120 * k, 270 * k), dk(c, .16)) + split(d, rect(x - 100 * k, y - 260 * k, 50 * k, 270 * k), lit(c, .14));
    if (k > .6) s += pat(d, 'weave', 'd', .07);
    s += fill(rect(x - 76 * k, y - 132 * k, 152 * k, 12 * k), o.band || PAL.woodDk, 'opacity=".75"');
    if (o.open) s += ell(x, y - 210 * k, 58 * k, 16 * k, dk(c, .45)) + ell(x, y - 206 * k, 46 * k, 10 * k, PAL.honey);
    else s += fill(`M${f1(x - 56 * k)} ${f1(y - 210 * k)}C${f1(x - 30 * k)} ${f1(y - 236 * k)} ${f1(x + 30 * k)} ${f1(y - 236 * k)} ${f1(x + 56 * k)} ${f1(y - 210 * k)}Z`, lit(c, .06)) + wedge(x - 10 * k, y - 230 * k, x - 20 * k, y - 264 * k, 12 * k, 6 * k, c) + wedge(x + 8 * k, y - 230 * k, x + 18 * k, y - 262 * k, 12 * k, 6 * k, dk(c, .1)) + fill(rect(x - 28 * k, y - 230 * k, 56 * k, 8 * k), PAL.woodDk);
    return s;
  }
  const shadow = (x, y, w, op = .22) => ell(x + w * .3, y + w * .03, w * .72, w * .09, '#5a3a26', `opacity="${op}"`);
  // cracked dry earth: a jittered grid of irregular tiles (crazing), larger toward the viewer; the ground shows in the gaps
  function cracks(y0, y1, seed, cols = ['#d9b47a', '#cfa66c', '#e2c189']) {
    const r = rnd(seed), rows = [];
    let y = y0;
    while (y < y1 + 80) { const h = 12 + (y - y0) * .16, row = [], w = h * 2.6; for (let x = -80 - r() * w; x < 2040; x += w * (.75 + r() * .5)) row.push([x, y + (r() - .5) * h * .5]); rows.push({ row, h }); y += h; }
    let s = '';
    for (let j = 0; j < rows.length - 1; j++) {
      const A = rows[j].row, Bn = rows[j + 1].row, g = Math.max(1.1, rows[j].h * .09);
      let k = 0;
      for (let i = 0; i < A.length - 1; i++) {
        const a = A[i], b = A[i + 1];
        while (k < Bn.length - 2 && Bn[k + 1][0] < (a[0] + b[0]) / 2 - rows[j].h) k++;
        const c = Bn[Math.min(Bn.length - 1, k + 1)], d = Bn[k];
        const pts = [a, b, c, d], cx = (a[0] + b[0] + c[0] + d[0]) / 4, cy = (a[1] + b[1] + c[1] + d[1]) / 4;
        const sh = pts.map(q => { const dx = q[0] - cx, dy = q[1] - cy, l = Math.hypot(dx, dy) || 1; return [q[0] - dx / l * g, q[1] - dy / l * g]; });
        s += fill(poly(sh), cols[Math.floor(r() * cols.length)]);
      }
    }
    return s;
  }
  function deadVine(x, y, k, seed) {
    const r = rnd(seed);
    let s = wedge(x + 14 * k, y, x + 10 * k, y - 120 * k, 6 * k, 5 * k, PAL.woodLit);
    s += `<path d="M${f1(x)} ${f1(y)}C${f1(x - 8 * k)} ${f1(y - 30 * k)} ${f1(x + 10 * k)} ${f1(y - 50 * k)} ${f1(x + 2 * k)} ${f1(y - 80 * k)}" stroke="${PAL.bark}" stroke-width="${f1(9 * k)}" fill="none"/>`;
    for (let i = 0; i < 4; i++) {
      const a = -1.6 + (r() - .5) * 2.2, l = (40 + r() * 50) * k, ex = x + 2 * k + Math.cos(a) * l, ey = y - 80 * k + Math.sin(a) * l * .7;
      s += `<path d="M${f1(x + 2 * k)} ${f1(y - 80 * k)}Q${f1(x + Math.cos(a) * l * .5 + 10 * k)} ${f1(y - 80 * k + Math.sin(a) * l * .2)} ${f1(ex)} ${f1(ey)}" stroke="${PAL.bark}" stroke-width="${f1(3.4 * k)}" fill="none"/>`;
      if (r() > .4) s += GEO.leaf(ex, ey, .32 * k, (r() - .5) * 140, r() > .5 ? PAL.ochre : PAL.ochreDk);
    }
    return s;
  }
  function deadTree(x, y, k, seed) {
    const r = rnd(seed), T = PAL.bark;
    const tD = `M${f1(x - 40 * k)} ${f1(y)}C${f1(x - 20 * k)} ${f1(y - 160 * k)} ${f1(x - 50 * k)} ${f1(y - 300 * k)} ${f1(x - 10 * k)} ${f1(y - 420 * k)}L${f1(x + 20 * k)} ${f1(y - 410 * k)}C${f1(x)} ${f1(y - 300 * k)} ${f1(x + 30 * k)} ${f1(y - 160 * k)} ${f1(x + 46 * k)} ${f1(y)}Z`;
    let s = fill(tD, T) + split(tD, rect(x + 2 * k, y - 430 * k, 80 * k, 440 * k), dk(T, .2)) + pat(tD, 'stripes', 'd', .12);
    const br = (x0, y0, a, l, w, d) => { if (d > 3) return ''; const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; let g = wedge(x0, y0, x1, y1, w, w * .6, d % 2 ? T : dk(T, .1)); g += br(x1, y1, a - .4 - r() * .3, l * .7, w * .62, d + 1) + br(x1, y1, a + .3 + r() * .3, l * .66, w * .6, d + 1); if (d === 3 && r() > .45) g += GEO.leaf(x1, y1, .3 * k, (r() - .5) * 120, PAL.ochreDk); return g; };
    s += br(x, y - 400 * k, -1.9, 150 * k, 20 * k, 0) + br(x, y - 380 * k, -1.0, 140 * k, 18 * k, 0) + br(x - 10 * k, y - 300 * k, -2.6, 120 * k, 14 * k, 1);
    return s;
  }
  // a black goat-hair tent (opening facing left): woven dark strips, poles, ropes, a rug and a water jar inside
  function tent(x, y, k) {
    const B = '#4a3a33', Bd = '#3a2c27', Bl = '#5e4a40';
    let s = `<g transform="translate(${x} ${y}) scale(${k})">`;
    s += fill('M-40 0L-20 -330L700 -350L760 0Z', '#33251f');
    s += fill('M20 -250C140 -270 260 -270 380 -250L380 -10L20 -10Z', '#45352d');
    s += fill('M40 -10C120 -40 260 -40 360 -10Z', PAL.coralDk) + `<path d="M60 -20C140 -40 240 -40 330 -20" stroke="${PAL.ochre}" stroke-width="5" fill="none" stroke-dasharray="14 10"/>`;
    const jar = 'M300 -10C290 -60 300 -100 320 -110C340 -100 350 -60 340 -10Z';
    s += fill(jar, PAL.coralLit) + split(jar, 'M322 -120L360 -120L360 0L326 0Z', PAL.coral) + fill('M306 -106L334 -106L334 -100L306 -100Z', PAL.woodDk);
    const roofD = 'M-120 -300C-60 -400 40 -420 120 -400C220 -440 340 -460 440 -430C540 -460 660 -440 760 -390L800 -300C700 -320 600 -330 520 -320C420 -330 300 -330 200 -320C100 -320 0 -320 -120 -300Z';
    s += fill(roofD, B) + pat(roofD, 'hstripes', 'd', .3) + split(roofD, 'M-140 -350C100 -380 500 -400 820 -340L820 -280L-140 -280Z', Bd) + split(roofD, 'M-140 -480L300 -480L120 -390L-60 -370L-140 -330Z', Bl);
    s += `<path d="M-120 -300C0 -320 100 -320 200 -320C300 -330 420 -330 520 -320C600 -330 700 -320 800 -300" stroke="${PAL.wood}" stroke-width="6" fill="none"/>`;
    s += fill('M520 -320C540 -200 530 -100 560 0L780 0L800 -300Z', Bd) + pat('M520 -320C540 -200 530 -100 560 0L780 0L800 -300Z', 'stripes', 'l', .08);
    s += fill('M-120 -300C-100 -260 -90 -230 -60 -220C-40 -250 -30 -280 -20 -310Z', B);
    [[-10, -320], [200, -330], [430, -340], [640, -330]].forEach(([px, py]) => s += wedge(px, 0, px + 4, py - 20, 13, 11, PAL.wood) + wedge(px - 3, 0, px + 1, py - 20, 4, 4, PAL.woodLit));
    s += `<path d="M-116 -300L-300 10M-60 -390L-260 -10M790 -320L960 10" stroke="${PAL.woodLit}" stroke-width="4"/>` + fill('M-310 10L-296 -14L-290 -12L-302 12Z M-270 -10L-258 -32L-252 -30L-262 -8Z', PAL.woodDk);
    return s + `</g>`;
  }
  // a papyrus column: banded shaft, open umbel capital, abacus (x centre, y0 floor, y1 top, w shaft width)
  function column(x, y0, y1, w, o = {}) {
    const stone = o.stone || '#e0c498', capC = o.cap || '#d8b888', h = y0 - y1, capH = w * 1.5, capW = w * 2.1;
    const sx0 = x - w / 2, sx1 = x + w / 2, ct = y1 + w * .3 + capH, cy1 = y1 + w * .3;
    const shaft = poly([[sx0 - w * .08, y0], [sx0, ct], [sx1, ct], [sx1 + w * .08, y0]]);
    const bands = o.bands || [RP.lapis, PAL.paper2, RP.carnelian, PAL.paper2, RP.faience];
    let s = fill(shaft, stone) + split(shaft, rect(x + w * .12, ct, w, h), dk(stone, o.shadeK || .16)) + split(shaft, rect(sx0 - w * .2, ct, w * .28, h), lit(stone, .1));
    s += fill(poly([[sx0 - w * .08, y0], [sx0 - w * .06, y0 - w * .5], [sx1 + w * .06, y0 - w * .5], [sx1 + w * .08, y0]]), o.base || dk(stone, .12));
    bands.forEach((c, i) => s += fill(rect(sx0, ct + i * w * .09, w, w * .09), c));
    for (let k = 0; k < 4; k++) s += fill(rect(sx0, ct + w * 1.2 + k * w * .16, w, w * .025), dk(stone, .2), 'opacity=".5"');
    const capD = `M${f1(sx0)} ${f1(ct)}C${f1(sx0 - w * .1)} ${f1(ct - capH * .5)} ${f1(x - capW / 2)} ${f1(cy1 + capH * .25)} ${f1(x - capW / 2)} ${f1(cy1)}L${f1(x + capW / 2)} ${f1(cy1)}C${f1(x + capW / 2)} ${f1(cy1 + capH * .25)} ${f1(sx1 + w * .1)} ${f1(ct - capH * .5)} ${f1(sx1)} ${f1(ct)}Z`;
    s += fill(capD, capC);
    let ribs = '';
    for (let i = -3; i <= 3; i++) { const bx = x + i * w * .14, tx = x + i * capW * .155; ribs += `<path d="M${f1(bx)} ${f1(ct)}C${f1(bx + (tx - bx) * .3)} ${f1(ct - capH * .5)} ${f1(tx)} ${f1(cy1 + capH * .3)} ${f1(tx)} ${f1(cy1)}" stroke="${i % 2 ? (o.rib1 || RP.lapis) : (o.rib2 || RP.faience)}" stroke-width="${f1(w * .1)}" fill="none"/>`; }
    s += clip(capD, ribs + fill(rect(x + w * .3, cy1 - 4, capW, capH + 8), dk(capC, .18), 'opacity=".7"'));
    s += fill(`M${f1(x - capW / 2)} ${f1(cy1)}C${f1(x - capW * .25)} ${f1(cy1 + capH * .16)} ${f1(x + capW * .25)} ${f1(cy1 + capH * .16)} ${f1(x + capW / 2)} ${f1(cy1)}L${f1(x + capW / 2)} ${f1(cy1 - w * .06)}L${f1(x - capW / 2)} ${f1(cy1 - w * .06)}Z`, RP.carnelian);
    s += fill(rect(x - w * .62, y1, w * 1.24, w * .3), o.abacus || stone);
    return s;
  }
  // a heap of grain: two-tone planes, seed pattern, a few loose grains at the foot
  function heap(x0, x1, yb, yt, seed, o = {}) {
    const mxx = (x0 + x1) / 2 + (o.skew || 0), r = rnd(seed);
    const d = `M${x0} ${yb}C${f1(x0 + (mxx - x0) * .45)} ${f1(yb - (yb - yt) * .55)} ${f1(mxx - (x1 - x0) * .12)} ${yt} ${f1(mxx)} ${yt}C${f1(mxx + (x1 - x0) * .12)} ${yt} ${f1(x1 - (x1 - mxx) * .45)} ${f1(yb - (yb - yt) * .55)} ${x1} ${yb}Z`;
    const c = o.col || PAL.honey;
    let s = fill(d, c) + split(d, `M${f1(mxx)} ${yt - 10}C${f1(mxx + 30)} ${f1(yt + (yb - yt) * .4)} ${f1(mxx + 10)} ${f1(yb - 20)} ${f1(mxx - 30)} ${yb + 10}L${x1 + 50} ${yb + 10}L${x1 + 50} ${yt - 10}Z`, dk(c, .14)) + split(d, `M${x0 - 20} ${yb}L${f1(mxx - 6)} ${yt - 10}L${f1(mxx - 40)} ${f1(yt + (yb - yt) * .4)}L${f1(x0 + (mxx - x0) * .4)} ${yb}Z`, lit(c, .16));
    s += pat(d, 'seeds', 'd', .16);
    for (let i = 0; i < 10; i++) s += ell(x0 + 20 + r() * (x1 - x0 - 40), yb + 4 + r() * 10, 4, 2.4, i % 2 ? PAL.ochreDk : PAL.honeyLit);
    return s;
  }
  const paperOver = (k = 1) => `<rect width="1920" height="1080" fill="url(#rwaVig)" opacity="${f2(k)}"/>`;
  const vigDef = (col = '#5a3a26', a = .32) => `<radialGradient id="rwaVig" cx=".5" cy=".5" r=".72"><stop offset=".62" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity="${a}"/></radialGradient>`;

  RW.FK = { RP: RPK, staffD, donkey, donkeyEar, DK, camel, sheep, bird, cat, goldenCup, sealRing, cushion, basket, wateringCan, spade, pouch, silverBits, sack, shadow, cracks, deadVine, deadTree, tent, column, heap, paperOver, vigDef, clip, ell, circ, wedge, ellD, rnd };

  // ═════════════ (scenes follow) ═════════════
  // ═════════════ EP1 · JERUSALEM (plate 0,0,1920,1080 at k2.0) ═════════════
  // The great arched window becomes a cut-paper mosaic: slate and teal sky panes with cream gaps (no black leads),
  // honey glory rays from a light at the top (abstract light only), David's city walls and gate, the people bringing
  // gold, silver, wood and stones, and King David (old, grey-bearded, crowned) with his arms raised in prayer.
  const ARCH = 'M200 1080V420C200 120 560 -20 960 -20C1360 -20 1720 120 1720 420V1080Z';
  const shrink = (pts, g) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.map(([x, y]) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; return [x - dx / l * g, y - dy / l * g]; }); };
  function archPts() { // points along the arch from bottom-left round to bottom-right, with outward normals
    const P = [], cub = (a, b, c, d, t) => a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3;
    for (let y = 1080; y > 420; y -= 60) P.push([200, y, -1, 0]);
    for (let i = 0; i <= 14; i++) { const t = i / 14, x = cub(200, 200, 560, 960, t), y = cub(420, 120, -20, -20, t), dx = cub(200, 200, 560, 960, t + .001) - x, dy = cub(420, 120, -20, -20, t + .001) - y, l = Math.hypot(dx, dy); P.push([x, y, dy / l, -dx / l]); }
    for (let i = 1; i <= 14; i++) { const t = i / 14, x = cub(960, 1360, 1720, 1720, t), y = cub(-20, -20, 120, 420, t), dx = cub(960, 1360, 1720, 1720, t + .001) - x, dy = cub(-20, -20, 120, 420, t + .001) - y, l = Math.hypot(dx, dy); P.push([x, y, dy / l, -dx / l]); }
    for (let y = 480; y <= 1080; y += 60) P.push([1720, y, 1, 0]);
    return P;
  }
  // a gift bearer: folk figure facing David, holding the gift up in cupped hands (style-1 positions/scales)
  function giftHeld(kind) {
    if (kind === 'gold') { const d = 'M-60 -40L60 -40L44 0L-44 0Z'; return fill(d, PAL.gold) + split(d, rect(10, -50, 70, 60), PAL.goldDk) + fill(rect(-50, -40, 100, 10), PAL.goldLit) + fill('M-36 -80L36 -80L28 -40L-28 -40Z', PAL.gold) + fill('M-36 -80L36 -80L34 -70L-34 -70Z', PAL.goldLit); }
    if (kind === 'silver') { const d = 'M-70 -50C-66 0 66 0 70 -50Z'; return fill(d, RP.silver) + split(d, rect(10, -60, 80, 70), RP.silverDk) + ell(0, -50, 70, 14, RP.silverLit) + ell(0, -50, 56, 9, RP.silver); }
    if (kind === 'wood') { const d = 'M-150 -20L150 -60L156 -24L-144 16Z'; return fill(d, PAL.wood) + split(d, 'M-160 0L160 -40L160 40L-160 40Z', PAL.woodDk) + ell(-147, -2, 10, 18, PAL.woodLit) + `<path d="M-100 -12L100 -40" stroke="${PAL.woodDk}" stroke-width="3" opacity=".5"/>`; }
    const d = 'M0 -80L44 -40L0 0L-44 -40Z'; return fill(d, RP.faience) + fill('M0 -80L-44 -40L0 -40Z', lit(RP.faience, .3)) + fill('M0 -40L44 -40L0 0Z', dk(RP.faience, .2));
  }
  function bearer(x, y, k, dir, i, gift) {
    const rb = [{ c1: '#7d9466', pat: 'zig', pc: ['#efe3c8', '#4b6270'] }, { c1: '#b65c46', pat: 'band', pc: ['#efe3c8', '#d9a64d'] }, { c1: '#d4a456', pat: 'stripes', pc: ['#9a5a3a', '#efe3c8'] }, { c1: '#5f908e', pat: 'band', pc: ['#efe3c8', '#bf5f48'] }, { c1: '#e2d2ae', pat: 'stripes', pc: ['#a0603e', '#e2d2ae'] }, { c1: '#5c7484', pat: 'zig', pc: ['#efe3c8', '#d9a64d'] }][i];
    const hd = { skin: i % 2 ? SKIN.canaan : SKIN.joseph, hair: RP.hair[i % 5], hairStyle: 'curly', beard: i === 2 || i === 4 ? null : (i % 2 ? 'full' : 'short'), ex: { look: [-.6, -.35], smile: .35 }, tilt: 4 };
    if (i === 1 || i === 3) hd.cover = RP.covers[i === 1 ? 0 : 2];
    return figure({ x, y, s: k * .152, dir, robe: Object.assign({ hem: -40 }, rb), sash: RP.sashes[i % 4], head: hd,
      arms: { near: { e: [70, -900], w: [-110, -968], hand: 'cup', ha: 186, flip: true }, far: { e: [-150, -910], w: [-250, -990], hand: 'cup', ha: 184, flip: true } },
      front: `<g transform="translate(-180 -984)">${giftHeld(gift)}</g>` });
  }
  function davidCrown() { const d = 'M-70 -70L-80 -150L-44 -108L-14 -168L16 -110L52 -160L84 -66C40 -84 -20 -86 -70 -70Z'; return fill(d, PAL.gold) + split(d, 'M14 -200L120 -200L120 -40L14 -60Z', PAL.goldDk) + fill('M-70 -70C-20 -86 40 -84 84 -66L82 -54C40 -72 -20 -74 -72 -58Z', PAL.goldLit) + circ(-14, -168, 9, RP.carnelian) + circ(2, -84, 8, RP.lapis); }
  RW.jerusalem = () => {
    let s = '';
    // the warm stone wall around the window
    const wall = fill(rect(0, 0, 1920, 1080), '#4a3530') + pat(rect(0, 0, 1920, 1080), 'brick', 'd', .22);
    s += STYLE.paint(wall, 'bloom');
    // inside the arch: cream backing shows through every gap
    let g = fill(ARCH, '#efe2c4');
    const r = rnd(19), cols = ['#4b6270', '#587080', '#6b8290', '#5f908e', '#4f6a7c', '#7d9fa4', '#55787c'];
    const gx = 10, gy = 6, pts = [];
    for (let j = 0; j <= gy; j++) for (let i = 0; i <= gx; i++) pts.push([200 + i * 1520 / gx + (i % gx ? (r() - .5) * 100 : 0), -20 + j * 660 / gy + (j % gy ? (r() - .5) * 64 : 0)]);
    const pane = (tri, c) => { g += fill(poly(shrink(tri, 4.5)), c); };
    for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
      const a = pts[j * (gx + 1) + i], b = pts[j * (gx + 1) + i + 1], c = pts[(j + 1) * (gx + 1) + i + 1], d = pts[(j + 1) * (gx + 1) + i];
      const c1 = cols[Math.floor(r() * cols.length)], c2 = cols[Math.floor(r() * cols.length)];
      if (r() > .5) { pane([a, b, c], c1); pane([a, c, d], c2); } else { pane([a, b, d], c1); pane([b, c, d], c2); }
    }
    // a few small stars of cream glass in the sky
    [[340, 200], [520, 110], [1400, 120], [1580, 230], [700, 60], [1240, 70]].forEach(([x, y], i) => { g += fill(`M${x} ${y - 16}L${x + 5} ${y - 5}L${x + 16} ${y}L${x + 5} ${y + 5}L${x} ${y + 16}L${x - 5} ${y + 5}L${x - 16} ${y}L${x - 5} ${y - 5}Z`, i % 2 ? '#f6e6bf' : '#efd79a'); });
    // glory rays and the light at the top (abstract light: no figure)
    for (let i = 0; i < 9; i++) { const a0 = Math.PI / 2 + (i - 4) * .17, R0 = 100, R1 = 780; const tri = [[960 + Math.cos(a0 - .02) * R0, 40 + Math.sin(a0 - .02) * R0], [960 + Math.cos(a0 - .066) * R1, 40 + Math.sin(a0 - .066) * R1], [960 + Math.cos(a0 + .066) * R1, 40 + Math.sin(a0 + .066) * R1], [960 + Math.cos(a0 + .02) * R0, 40 + Math.sin(a0 + .02) * R0]]; const c = i % 2 ? PAL.honey : PAL.honeyLit; g += fill(poly(shrink(tri, 4)), c) + fill(poly(shrink([tri[0], tri[1], [(tri[1][0] + tri[2][0]) / 2, (tri[1][1] + tri[2][1]) / 2], [(tri[0][0] + tri[3][0]) / 2, (tri[0][1] + tri[3][1]) / 2]], 4)), lit(c, .25)); }
    g += circ(960, 40, 96, PAL.honey) + circ(960, 40, 78, PAL.honeyLit) + circ(960, 40, 56, '#fbe9bd') + circ(960, 40, 32, '#fff7e2');
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g += circ(960 + Math.cos(a) * 87, 40 + Math.sin(a) * 87, 4, '#fff3d0'); }
    // the city: houses behind the wall, the wall with its crenellations, towers, the gate, a pennant
    const stone = '#d9b67e', stoneD = dk(stone, .18), stoneL = lit(stone, .2);
    [[260, 500, 90, 56], [400, 492, 80, 70], [600, 512, 110, 50], [740, 500, 70, 62], [1180, 504, 90, 58], [1300, 494, 100, 66], [1450, 508, 80, 52], [1580, 498, 90, 64]].forEach(([x, y, w, h], i) => { const c = i % 2 ? '#e3c695' : '#cfa874'; g += fill(rect(x, y - h, w, h + 80), c) + fill(rect(x + w * .68, y - h, w * .32, h + 80), dk(c, .14)) + fill(rect(x - 4, y - h - 8, w + 8, 10), lit(c, .2)) + fill(rect(x + w * .2, y - h * .62, w * .14, h * .24), '#6a4a3a') + fill(rect(x + w * .46, y - h * .62, w * .14, h * .24), '#6a4a3a'); });
    const wallD = 'M200 640V560H1720V640Z';
    g += fill(wallD, stone) + pat(wallD, 'brick', 'd', .16) + fill(rect(200, 626, 1520, 14), stoneD);
    for (let x = 206; x < 1716; x += 46) g += fill(rect(x, 540, 26, 22), stone) + fill(rect(x + 18, 540, 8, 22), stoneD);
    const tower = (x0, x1, top) => { const w = x1 - x0; let t = fill(rect(x0, top, w, 640 - top), stone) + fill(rect(x0 + w * .7, top, w * .3, 640 - top), stoneD) + fill(rect(x0, top, w * .16, 640 - top), stoneL) + pat(rect(x0, top, w, 640 - top), 'brick', 'd', .14); for (let k = 0; k < 3; k++) { const cx = x0 + 4 + k * ((w - 22) / 2); t += fill(rect(cx, top - 22, 18, 22), stone) + fill(rect(cx + 12, top - 22, 6, 22), stoneD); } t += fill(`M${x0 + w / 2 - 9} ${top + 86}V${top + 58}Q${x0 + w / 2} ${top + 44} ${x0 + w / 2 + 9} ${top + 58}V${top + 86}Z`, '#4a3428'); return t; };
    g += tower(300, 360, 470) + tower(1560, 1620, 470) + tower(700, 760, 500) + tower(1160, 1220, 500);
    g += fill(rect(900, 452, 120, 188), stone) + fill(rect(984, 452, 36, 188), stoneD) + pat(rect(900, 452, 120, 188), 'brick', 'd', .14);
    g += fill('M928 640V560Q960 520 992 560V640Z', '#4a3428') + fill('M960 640V528Q976 534 992 560V640Z', '#5e4232');
    g += tower(826, 900, 404) + tower(1020, 1094, 404);
    g += fill(rect(1055, 330, 5, 54), PAL.woodDk) + fill('M1060 332L1100 344L1060 358Z', PAL.verm) + fill('M1060 345L1100 344L1060 358Z', PAL.vermDk);
    // ground: the court of the assembly
    const gr1 = 'M200 1080V640H1720V1080Z', gr2 = 'M200 820C600 770 1300 770 1720 820V1080H200Z';
    g += fill(gr1, '#b58f5e') + pat(gr1, 'hstripes', 'd', .06) + fill(gr2, '#c6a170') + pat(gr2, 'grid', 'd', .08);
    g += fill('M200 640H1720V660C1300 680 600 680 200 660Z', '#9d7a50');
    // the people bringing their gifts (left group faces right, right group faces left)
    g += bearer(470, 930, 1, 1, 1, 'silver') + bearer(340, 960, 1.15, 1, 0, 'gold') + bearer(590, 980, 1.2, 1, 2, 'wood');
    g += bearer(1450, 930, 1, -1, 4, 'gold') + bearer(1580, 960, 1.15, -1, 3, 'stone') + bearer(1330, 980, 1.2, -1, 5, 'silver');
    // KING DAVID: old, grey-bearded, crowned, arms raised in prayer
    const stole = fill('M-40 -1200L30 -1204L44 -40L-30 -40Z', PAL.ochre) + fill('M-40 -1200L-6 -1202L-4 -40L-30 -40Z', PAL.ochreLit) + pat('M-40 -1200L30 -1204L44 -40L-30 -40Z', 'chev', 'd', .16) + [-1000, -760, -520, -280].map(y => fill(rect(-34, y, 74, 12), RP.carnelian)).join('');
    const dvHead = { skin: SKIN.old, hair: RP.grey, beardCol: RP.grey, hairStyle: 'short', beard: 'long', age: .9, tilt: 10, ex: { look: [-.3, -.9], smile: .4, lid: .15 } };
    g += figure({ x: 960, y: 1004, s: .345, dir: -1, robe: { c1: '#a14f40', pat: 'band', pc: [PAL.ochre, PAL.ochreLit], hem: -40, trim: PAL.ochre }, sash: PAL.plum, head: dvHead,
      arms: { near: { e: [250, -1390], w: [300, -1640], hand: 'open', ha: -82 }, far: { e: [-220, -1380], w: [-280, -1630], hand: 'open', ha: -100 } },
      behind: stole, hold: `<g transform="translate(-10 -1350) rotate(10 10 110)">${davidCrown()}</g>` });
    // the gathered offering: gold bars and cups, silver, cedar beams, precious stones
    const bars = (x, y, c, cl, cd, n, seed) => { const rr = rnd(seed); let b = ''; for (let i = 0; i < n; i++) { const row = i < 5 ? 0 : i < 8 ? 1 : 2, px = x + (i - [2, 6, 8.5][row]) * 40 + rr() * 6, py = y - row * 22; const d = `M${f1(px - 22)} ${f1(py)}L${f1(px - 16)} ${f1(py - 20)}L${f1(px + 16)} ${f1(py - 20)}L${f1(px + 22)} ${f1(py)}Z`; b += fill(d, c) + fill(`M${f1(px + 6)} ${f1(py - 20)}L${f1(px + 16)} ${f1(py - 20)}L${f1(px + 22)} ${f1(py)}L${f1(px + 10)} ${f1(py)}Z`, cd) + fill(rect(px - 14, py - 20, 22, 5), cl); } return b; };
    g += bars(700, 1046, PAL.gold, PAL.goldLit, PAL.goldDk, 9, 3) + bars(1220, 1046, RP.silver, RP.silverLit, RP.silverDk, 9, 5);
    g += `<g transform="translate(560 1020) rotate(-6)">${[0, 1, 2].map(k => { const y = -k * 30, x = k * 10; return fill(rect(x - 90, y - 26, 180, 28), k % 2 ? PAL.woodLit : PAL.wood) + fill(rect(x - 90, y - 8, 180, 10), PAL.woodDk) + ell(x - 90, y - 12, 9, 14, PAL.woodLit); }).join('')}</g>`;
    [[1420, 1040, RP.carnelian], [1460, 1052, RP.faience], [1500, 1036, RP.lapis], [1440, 1010, PAL.ochre], [1480, 1016, PAL.plumLit]].forEach(([x, y, c]) => { g += fill(`M${x - 22} ${y}L${x} ${y - 24}L${x + 22} ${y}L${x} ${y + 24}Z`, c) + fill(`M${x - 22} ${y}L${x} ${y - 24}L${x} ${y}Z`, lit(c, .3)) + fill(`M${x} ${y}L${x + 22} ${y}L${x} ${y + 24}Z`, dk(c, .2)); });
    s += clip(ARCH, STYLE.paint(g, 'paint'));
    // the stone frame: voussoirs round the arch, plain jambs below
    const AP = archPts(); let fr = '';
    for (let i = 0; i < AP.length - 1; i++) {
      const [x0, y0, nx0, ny0] = AP[i], [x1, y1, nx1, ny1] = AP[i + 1], W0 = 46;
      const q = [[x0 - nx0 * 6, y0 - ny0 * 6], [x1 - nx1 * 6, y1 - ny1 * 6], [x1 + nx1 * W0, y1 + ny1 * W0], [x0 + nx0 * W0, y0 + ny0 * W0]];
      const c = i % 2 ? '#c9a77a' : '#b8946a'; fr += fill(poly(shrink(q, 2)), c);
      const qi = [q[0], q[1], [x1 + nx1 * 12, y1 + ny1 * 12], [x0 + nx0 * 12, y0 + ny0 * 12]]; fr += fill(poly(qi), (nx0 + ny0 > 0) ? dk(c, .18) : lit(c, .14));
    }
    s += fr;
    return s;
  };
  // light streaming through the glass (live): a flat warm wash and slow beams (no blend modes)
  RW.glassLive = (t, k = 1) => {
    let s = fill(rect(0, 0, 1920, 1080), '#fff1cf', `opacity="${f2((.05 + .03 * Math.sin(t * 1.3)) * k)}"`);
    for (let i = 0; i < 6; i++) { const x = 500 + i * 180 + Math.sin(t * .4 + i) * 30; s += fill(`M${f1(x)} 0L${f1(x + 90)} 0L${f1(x + 260)} 1080L${f1(x + 120)} 1080Z`, '#fff4d2', `opacity="${f2((.05 + .035 * Math.sin(t * .8 + i * 1.9)) * k)}"`); }
    return s;
  };
  // the window closing like a flower in reverse: two-tone petals (split along the midrib) sweep in (same geometry as style 1)
  RW.petals = (p, cx = 960, cy = 540) => {
    if (p <= 0) return '';
    let s = '';
    const op = f2(clamp(p * 3)), e = Ease.io(p);
    for (let i = 0; i < 10; i++) {
      const rot = i * 36 + lerp(35, 0, e), len = lerp(400, 1400, e);
      const top = `M0 0C${f1(len * .35)} ${f1(-len * .38)} ${f1(len * .9)} ${f1(-len * .25)} ${f1(len)} 0Z`, bot = `M0 0C${f1(len * .35)} ${f1(len * .38)} ${f1(len * .9)} ${f1(len * .25)} ${f1(len)} 0Z`;
      const [cl, cd] = i % 2 ? [PAL.goldLit, PAL.gold] : [PAL.honeyLit, PAL.honey];
      s += `<g transform="translate(${cx} ${cy}) rotate(${f2(rot)})" opacity="${op}">${fill(top, cl)}${fill(bot, cd)}${fill(`M${f1(len * .04)} 0L${f1(len * .5)} ${f1(-len * .012)}L${f1(len * .9)} 0L${f1(len * .5)} ${f1(len * .012)}Z`, '#fff3d0', 'opacity=".7"')}</g>`;
    }
    return s;
  };

  // ═════════════ EP1 · EDEN (plate 0,0,1920,1080 at k2.0) ═════════════
  // A stacked folk landscape: teal-to-cream sky, folk sun rising behind hazed peaks (1240,380), hill bands with tree rows,
  // the river leaving Eden from a spring (990,652) in four heads, fruit trees, peaceable animals, Adam kneeling to plant.
  const EH = '#eee0c4', eh = (c, k) => mx(c, EH, k);
  const crSpline = (P, n = 8) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push(p1.map((_, k) => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); } } out.push(P[P.length - 1]); return out; };
  // a band along a centre line; P = [[x, y, width], ...]; returns {d, top, bot} (top/bot edges as point lists)
  function ribbon(P) {
    const S = crSpline(P), top = [], bot = [];
    S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = p[2] / 2, sg = ny < 0 ? -1 : 1; top.push([p[0] - nx * w * sg, p[1] - ny * w * sg]); bot.push([p[0] + nx * w * sg, p[1] + ny * w * sg]); });
    const pl = a => a.map(([x, y], i) => (i ? 'L' : 'M') + f1(x) + ' ' + f1(y)).join('');
    return { d: pl(top) + bot.slice().reverse().map(([x, y]) => 'L' + f1(x) + ' ' + f1(y)).join('') + 'Z', top, bot, S };
  }
  const waveTop = (y0, amp, ph, f = 1, x0 = -40, x1 = 1960) => { let d = `M${x0} 1100L${x0} ${f1(y0)}`; for (let x = x0; x <= x1; x += 40) d += `L${x} ${f1(y0 + Math.sin(x / 260 * f + ph) * amp + Math.sin(x / 97 * f + ph * 2) * amp * .25)}`; return d + `L${x1} 1100Z`; };
  function fruitTree(x, y, k, seed) {
    const r = rnd(seed), C = '#7f9e6a';
    const td = poly([[-17, 0], [-15, -150], [7, -150], [17, 0]]); let g = fill(td, PAL.wood) + split(td, rect(0, -160, 30, 170), PAL.woodDk);
    g += wedge(-6, -110, -60, -190, 12, 7, PAL.wood) + wedge(0, -120, 54, -200, 12, 7, PAL.woodDk);
    const bl = []; for (let i = 0; i < 6; i++) bl.push([(r() - .5) * 150, -205 + (r() - .5) * 90, 56 + r() * 34]);
    bl.push([0, -260, 70]);
    const cd = bl.map(([cx, cy, rr]) => ellD(cx, cy, rr, rr)).join('');
    g += fill(cd, C) + split(cd, 'M20 -380L240 -380L240 -100L-60 -100Z', dk(C, .17)) + split(cd, 'M-240 -380L-10 -380L-140 -230L-240 -200Z', lit(C, .12)) + pat(cd, 'leaves', 'd', .1);
    const fc = [PAL.coral, PAL.ochre, PAL.coralDk];
    for (let i = 0; i < 11; i++) { const [cx, cy, rr] = bl[i % bl.length], a = r() * 6.28, d = Math.sqrt(r()) * rr * .72, fx = cx + Math.cos(a) * d, fy = cy + Math.sin(a) * d; g += circ(fx, fy, 9, fc[i % 3]) + lune(fx, fy, 9, 9, 330, 150, dk(fc[i % 3], .2)) + circ(fx - 3, fy - 3, 2.4, PAL.milk, 'opacity=".7"'); }
    return `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
  }
  function deer(x, y, k) { // standing on the far bank, facing right, head lowered to drink
    const C = '#c48f5e', D = dk(C, .2), L = lit(C, .16), cream = '#f1e2c6';
    let g = '';
    const leg = (x0, c) => wedge(x0, -40, x0 + 2, 0, 11, 6, c) + fill(rect(x0 - 3, -6, 8, 6), PAL.barkDk);
    g += leg(-44, D) + leg(30, D);
    const body = 'M-66 -48C-70 -76 -40 -88 0 -86C30 -86 52 -80 58 -66C62 -54 52 -40 36 -38L-40 -36C-58 -36 -66 -40 -66 -48Z';
    g += fill(body, C) + split(body, rect(-80, -60, 160, 30), D) + split(body, rect(-80, -100, 70, 22), L) + fill('M-46 -40C-20 -48 14 -48 36 -40L36 -37L-44 -36Z', cream);
    g += [[-30, -70], [-12, -76], [6, -72], [-22, -58], [0, -60], [18, -64]].map(([sx, sy]) => circ(sx, sy, 3.6, cream, 'opacity=".85"')).join('');
    g += leg(-30, C) + leg(44, C);
    g += fill('M-66 -64C-78 -70 -82 -60 -74 -54Z', cream);
    // neck down to the water, head
    const nk = 'M40 -80C58 -74 72 -56 82 -30L96 -24C92 -46 76 -76 52 -88Z';
    g += fill(nk, C) + split(nk, 'M60 -100L120 -100L120 0L84 0Z', D);
    g += fill('M80 -36C88 -44 104 -40 108 -26C112 -14 106 -6 98 -8C90 -10 80 -22 80 -36Z', C) + fill('M98 -10C104 -10 110 -14 108 -22L104 -12Z', PAL.barkDk);
    g += fill('M80 -38L70 -50L78 -52L86 -42Z', D) + circ(94, -28, 2.6, PAL.ink);
    g += `<path d="M82 -40C78 -56 70 -64 62 -70M74 -54L64 -54M78 -60C80 -66 84 -70 88 -72" stroke="${PAL.woodDk}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    return `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
  }
  function lion(x, y, k) { // lying peacefully, eyes closed, mane like a folk sun (style-1 placement: body 1390..1600)
    const C = '#dcae66', D = dk(C, .18), L = lit(C, .18), M = '#b9733a', M2 = '#cf8d48';
    let g = '';
    const body = 'M-112 0C-122 -48 -70 -70 10 -66C70 -62 100 -36 96 0Z';
    g += fill(body, C) + split(body, rect(-130, -24, 240, 30), D) + split(body, 'M-130 -80L20 -80L-20 -50L-130 -40Z', L);
    g += `<path d="M-104 -20C-134 -36 -126 -78 -92 -76" stroke="${D}" stroke-width="9" fill="none" stroke-linecap="round"/>` + ell(-86, -78, 12, 9, M);
    g += fill('M-70 0C-62 -18 -38 -20 -24 -8L-20 0Z', D) + ell(-36, 2, 26, 9, L) + ell(38, 2, 26, 9, L) + ell(112, 2, 24, 9, L);
    // mane: scalloped petals in two tones round the face
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, px = 96 + Math.cos(a) * 44, py = -62 + Math.sin(a) * 42; g += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="20" ry="13" transform="rotate(${f1(a * 57.3)} ${f1(px)} ${f1(py)})" fill="${i % 2 ? M : M2}"/>`; }
    g += circ(96, -62, 42, M2) + lune(96, -62, 42, 42, 300, 120, M);
    g += circ(72, -94, 10, C) + circ(120, -94, 10, C) + circ(72, -94, 5, D) + circ(120, -94, 5, D);
    g += ell(96, -58, 30, 28, '#f0c987') + lune(96, -58, 30, 28, 320, 130, '#dfb071');
    g += `<path d="M80 -64q6 5 12 0M100 -64q6 5 12 0" stroke="${PAL.inkSoft}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    g += fill('M90 -51H102L96 -44Z', '#8a5a3a') + `<path d="M96 -44q-6 6 -11 3M96 -44q6 6 11 3" stroke="#8a5a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    g += STYLE.blush(78, -48, 3, { op: .5 }) + STYLE.blush(114, -48, 3, { op: .5 });
    return `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
  }
  function lamb(x, y, k) { // standing, facing left
    let g = wedge(-14, -18, -14, 4, 7, 5, '#4d3d33') + wedge(22, -18, 22, 4, 7, 5, '#4d3d33');
    const wool = [[-20, -30, 20], [-2, -36, 21], [16, -33, 20], [30, -28, 17], [6, -22, 18]];
    const wd = wool.map(([cx, cy, rr]) => ellD(cx, cy, rr, rr * .9)).join('');
    g += fill(wd, '#f6efe0') + split(wd, rect(-50, -24, 100, 30), '#e2d8c4') + pat(wd, 'scales', 'd', .1);
    g += wedge(-8, -18, -6, 4, 7, 5, '#5e4a3e') + wedge(30, -18, 32, 4, 7, 5, '#5e4a3e');
    g += fill('M-30 -44C-44 -48 -54 -40 -52 -30C-50 -22 -40 -20 -32 -26Z', '#5e4a3e') + fill('M-34 -46L-24 -50L-26 -40Z', '#5e4a3e') + circ(-42, -36, 2, '#f6efe0');
    return `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
  }
  const rabbit = (x, y, k) => { const C = '#b19d86'; let g = ell(0, -13, 19, 13, C) + lune(0, -13, 19, 13, 330, 140, dk(C, .18)) + circ(15, -25, 9, C) + wedge(12, -30, 8, -50, 6, 4, C) + wedge(18, -30, 22, -48, 6, 4, dk(C, .12)) + circ(18, -26, 1.8, PAL.ink) + circ(-18, -12, 5, PAL.milk); return `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`; };
  // ADAM — kneeling, tending a young tree; modest knee-length tunic; facing left (style-1 placement 1040..1360 × 588..870)
  function adam() {
    const sk = SKIN.adam, T = '#c99c64', TD = dk(T, .18), TL = lit(T, .14);
    let g = '';
    // fresh soil and the sapling
    const soil = 'M1036 866C1050 830 1170 822 1246 852C1230 874 1080 880 1036 866Z';
    g += fill(soil, '#7a5536') + split(soil, 'M1030 800L1260 800L1060 870Z', '#94704c') + [[1070, 858], [1110, 850], [1200, 860], [1160, 846]].map(([px, py]) => ell(px, py, 7, 4, '#5e3f28')).join('');
    g += wedge(1122, 850, 1124, 650, 9, 5, PAL.woodDk);
    g += GEO.leaf(1104, 712, .9, -58, PAL.sage) + GEO.leaf(1146, 694, .85, 54, PAL.sageDk) + GEO.leaf(1112, 672, .7, -30, PAL.sage) + GEO.leaf(1132, 652, .7, 22, PAL.sage) + GEO.leaf(1124, 640, .55, 0, PAL.sageLit);
    // far (back) leg: knee down, shin along the ground, toes to the right
    g += wedge(1316, 774, 1296, 840, 46, 34, sk.d) + circ(1294, 842, 15, sk.d) + wedge(1292, 846, 1358, 849, 28, 18, sk.d);
    g += fill('M1352 836C1360 832 1372 836 1376 852L1350 855Z', dk(sk.d, .12)) + wedge(1292, 852, 1356, 853, 6, 4, dk(sk.d, .16));
    // tunic: body and the skirt laid over the forward thigh
    const tun = 'M1226 652C1252 640 1286 642 1304 656C1324 690 1334 740 1338 790C1310 806 1270 806 1246 798C1232 790 1214 784 1204 772C1206 756 1222 748 1240 746C1236 720 1226 690 1226 652Z';
    g += fill(tun, T) + split(tun, 'M1290 630L1360 630L1360 820L1300 820C1306 760 1300 700 1290 630Z', TD) + split(tun, 'M1200 630L1250 630C1236 660 1232 700 1236 744L1200 760Z', TL) + pat(tun, 'weave', 'd', .05);
    g += `<path d="M1206 776C1224 790 1246 800 1270 804C1300 808 1322 802 1338 792" stroke="${PAL.coralDk}" stroke-width="6" fill="none"/><path d="M1206 776C1224 790 1246 800 1270 804C1300 808 1322 802 1338 792" stroke="${PAL.milk}" stroke-width="2" fill="none" stroke-dasharray="4 8" opacity=".8"/>`;
    g += `<path d="M1240 740C1270 748 1306 746 1330 736" stroke="${PAL.woodDk}" stroke-width="7" fill="none"/>` + wedge(1300, 744, 1296, 774, 5, 4, PAL.woodDk);
    // forward leg: knee up at 1200,762, shin down, foot pointing left
    g += limb([1222, 770], [1200, 764], [1206, 846], 30, 32, 22, sk.b, { shade: sk.d });
    g += fill('M1222 840C1222 852 1214 856 1176 856C1168 856 1166 848 1176 844C1190 840 1208 836 1222 840Z', sk.b) + fill('M1176 852H1222V857H1176Z', sk.d);
    // far arm: holding the sapling stem
    g += limb([1236, 672], [1196, 706], [1140, 712], 26, 22, 18, sk.d, {});
    g += hand('fist', Object.assign({}, sk, { b: sk.d, l: sk.b, d: dk(sk.d, .15) }), { x: 1144, y: 712, a: 182, s: .26, flip: true });
    // neck and head
    g += fill('M1244 640L1240 660L1268 662L1266 640Z', sk.b) + fill('M1258 640L1266 640L1268 662L1258 660Z', sk.d);
    g += head({ x: 1262, y: 616, s: .3, skin: sk, hair: '#3b2820', hairStyle: 'curly', beard: 'short', tilt: -12, ex: { look: [-.7, .6], lid: .3, smile: .45 } });
    // shoulder cap and near arm patting the soil
    g += ell(1266, 670, 18, 16, T) + lune(1266, 670, 18, 16, 300, 120, TD);
    g += limb([1262, 676], [1226, 762], [1172, 822], 26, 22, 18, sk.b, { shade: sk.d });
    g += hand('flat', sk, { x: 1174, y: 820, a: 140, s: .3 });
    return g;
  }
  RW.eden = () => {
    let s = `<defs><linearGradient id="rwaEdSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd8d6"/><stop offset=".42" stop-color="#e2e6d6"/><stop offset=".62" stop-color="#f5e4c4"/><stop offset=".75" stop-color="#f7e2bd"/></linearGradient></defs>`;
    // sky, sun, clouds
    let sky = fill(rect(0, 0, 1920, 760), 'url(#rwaEdSky)');
    sky += GEO.sun(1240, 380, 62, { col: PAL.honeyLit });
    sky += GEO.cloud(380, 190, 1.2) + GEO.cloud(1640, 140, .9) + GEO.cloud(860, 110, .7, { op: .8 });
    s += STYLE.paint(sky, 'soft');
    // mountains: two hazed ranges, lit left faces, shade right faces, snow caps
    let mt = '';
    const range = (pk, base, col, f, snow) => {
      const c = eh(col, f); let d = `M-40 ${base}`; pk.forEach(([x, y]) => d += `L${x} ${y}`); d += `L1960 ${base}Z`;
      let g = fill(d, c);
      for (let i = 1; i < pk.length - 1; i++) { const [x, y] = pk[i], [nx, ny] = pk[i + 1]; if (ny > y) g += fill(poly([[x, y], [nx, ny], [nx, base], [x + (nx - x) * .25, base]]), eh(dk(col, .12), f)); }
      if (snow) for (let i = 1; i < pk.length - 1; i++) { const [x, y] = pk[i]; if (y > snow) continue; const [px, py] = pk[i - 1], [nx, ny] = pk[i + 1], u = 46 / (Math.abs(py - y) + 1), v = 46 / (Math.abs(ny - y) + 1); g += fill(poly([[x, y], [x + (nx - x) * v, y + (ny - y) * v], [x + (nx - x) * v * .5, y + 50], [x, y + 36], [x + (px - x) * u * .5, y + 52], [x + (px - x) * u, y + (py - y) * u]]), eh(PAL.milk, .1)); }
      return g;
    };
    mt += range([[-40, 560], [180, 360], [330, 470], [520, 300], [720, 480], [900, 380], [1100, 520], [1320, 340], [1520, 470], [1700, 360], [1960, 520]], 700, '#7f99ad', .5, 370);
    mt += range([[-40, 600], [120, 520], [300, 580], [440, 500], [640, 590], [820, 530], [980, 600], [1160, 560], [1360, 600], [1560, 520], [1760, 580], [1960, 540]], 700, PAL.teal, .5, 0);
    s += STYLE.paint(mt, 'soft');
    // hill bands, the plain, the meadow
    let land = '';
    const h1 = waveTop(600, 14, .4);
    land += fill(h1, eh(PAL.sage, .42));
    const rr = rnd(5); for (let i = 0; i < 26; i++) { const x = -20 + i * 78 + rr() * 30; if (x > 940 && x < 1060) continue; const y = 600 + Math.sin(x / 260 + .4) * 14 + Math.sin(x / 97 + .8) * 3.5 + 6; land += GEO.tree(x, y, .26 + rr() * .1, { kind: rr() < .5 ? 'lolly' : 'pair', col: eh(rr() < .5 ? PAL.sageDk : PAL.moss, .42), trunk: eh(PAL.barkDk, .45), seed: i + 2 }); }
    const h2 = waveTop(636, 10, 2.1, 1.3);
    land += fill(h2, eh(PAL.sageDk, .3)) + pat(h2, 'seeds', 'l', .18);
    const pl = waveTop(662, 5, 1, .7);
    land += fill(pl, '#b4c290') + pat(pl, 'dots', 'l', .16);
    const md = waveTop(800, 16, 3.3, .8);
    land += fill(md, '#a3b884') + pat(md, 'leaves', 'd', .06);
    // the river: a spring in Eden, parting into four heads
    const W1 = '#8db7b1', WL = '#b6d3c9', WD = '#6f9d98';
    const heads = [
      [[985, 652, 14], [820, 674, 22], [560, 692, 28], [240, 710, 36], [-60, 726, 42]],
      [[982, 660, 26], [900, 718, 50], [770, 774, 76], [600, 818, 104], [380, 864, 136], [120, 916, 170], [-80, 956, 196]],
      [[1000, 652, 12], [1200, 660, 16], [1480, 664, 20], [1980, 670, 26]],
      [[998, 662, 24], [1100, 696, 36], [1260, 718, 48], [1440, 740, 60], [1640, 764, 76], [1980, 800, 100]],
    ];
    let wat = '';
    heads.forEach((P, i) => {
      const rb = ribbon(P);
      wat += fill(rb.d, W1);
      // the far bank's lit edge and the near bank's shade lip
      const tl = rb.top.map(([x, y], j) => [x, y + P[0][2] * .05 + (rb.S[j][2]) * .18]);
      wat += fill(rb.top.map(([x, y], j) => (j ? 'L' : 'M') + f1(x) + ' ' + f1(y)).join('') + tl.slice().reverse().map(([x, y]) => 'L' + f1(x) + ' ' + f1(y)).join('') + 'Z', WL);
      const bl = rb.bot.map(([x, y], j) => [x, y - rb.S[j][2] * .14]);
      wat += fill(bl.map(([x, y], j) => (j ? 'L' : 'M') + f1(x) + ' ' + f1(y)).join('') + rb.bot.slice().reverse().map(([x, y]) => 'L' + f1(x) + ' ' + f1(y)).join('') + 'Z', WD);
      // wavelets
      for (let j = 4; j < rb.S.length - 2; j += 5) { const [x, y, w] = rb.S[j]; if (w < 30) continue; const L = w * .5; wat += fill(`M${f1(x - L)} ${f1(y)}Q${f1(x)} ${f1(y - w * .1)} ${f1(x + L)} ${f1(y)}Q${f1(x)} ${f1(y - w * .03)} ${f1(x - L)} ${f1(y)}Z`, PAL.milk, 'opacity=".75"'); }
    });
    wat += ell(990, 655, 66, 18, WL) + ell(986, 652, 40, 9, PAL.milk, 'opacity=".8"');
    land += wat;
    // near banks: grass tufts along the water
    const rt = rnd(9); for (let i = 0; i < 30; i++) { const x = rt() * 1920, y = 690 + rt() * 300; land += GEO.tuft(x, y, .7 + rt() * .5, { col: rt() < .5 ? PAL.sageDk : PAL.moss, seed: i + 1 }); }
    // fruit trees
    land += fruitTree(720, 700, .7, 11) + fruitTree(470, 722, .9, 5) + fruitTree(240, 764, 1.2, 3) + fruitTree(1620, 744, 1.1, 7) + fruitTree(1820, 796, 1.3, 9);
    // foreground band
    const fg = waveTop(1000, 10, 5.1, 1.2);
    land += fill(fg, '#87a06e') + pat(fg, 'leaves', 'd', .08);
    s += STYLE.paint(land, 'paint');
    // the animals and Adam
    let fig = '';
    fig += shadowE(600, 770, 90) + deer(560, 770, .9);
    fig += shadowE(1500, 872, 150) + lion(1500, 870, 1);
    fig += shadowE(1404, 902, 60) + lamb(1404, 900, 1.05);
    fig += rabbit(380, 968, 1) + rabbit(432, 982, .9);
    fig += ell(1240, 862, 140, 14, '#4e5a36', 'opacity=".22"') + adam();
    s += STYLE.paint(fig, 'soft');
    // foreground flowers and tufts
    const rf = rnd(77); let fl = '';
    const fcs = [PAL.roseLit, PAL.milk, PAL.ochreLit, PAL.plumLit, PAL.rose];
    for (let i = 0; i < 34; i++) { const x = rf() * 1920, y = 1000 + rf() * 80; fl += GEO.tuft(x, y + 14, .9 + rf() * .5, { col: rf() < .5 ? PAL.moss : PAL.sageDk, seed: i + 3 }); if (i % 2 === 0) fl += wedge(x + 6, y + 10, x + 4 + (rf() - .5) * 14, y - 34, 4, 2.5, PAL.mossDk) + GEO.flower(x + 4, y - 38, 7 + rf() * 4, fcs[i % 5], { center: PAL.ochre }); }
    s += fl;
    s += `${vigDef('#6a5030', .24)}` + paperOver(1);
    return s;
  };
  const shadowE = (x, y, w) => ell(x, y, w * .7, w * .08, '#4e5a36', 'opacity=".2"');

  // ═════════════ EP1 · THE BARK AND THE KNOTHOLE (plate box -200,-200,2320,1480; knothole 1040,520) ═════════════
  // Long flat bark plates (lit left face, shade sliver right) flow around the knot; growth-ring bands make a raised
  // lip; a warm dark hole; moss cushions, lichen rosettes and a small oak sprig. Ripples are rings of honey dots.
  const KN = { x: 1040, y: 520 };
  const barkWarp = (x, y) => { const u = x - KN.x, v = (y - KN.y) / 640; return KN.x + u + 560 * Math.tanh(u / 230) * Math.exp(-v * v * 1.5) * Math.exp(-(u / 1100) * (u / 1100)); };
  const wobEll = (cx, cy, rx, ry, seed, amp = .018) => { let d = ''; for (let i = 0; i <= 56; i++) { const a = i / 56 * Math.PI * 2, w = 1 + amp * Math.sin(a * 3 + seed) + amp * .6 * Math.sin(a * 7 + seed * 2.3); d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * rx * w) + ' ' + f1(cy + Math.sin(a) * ry * w); } return d + 'Z'; };
  const blobD = (pts) => pts.map(([x, y, r]) => ellD(x, y, r, r * .82)).join('');
  function mossPatch(x, y, k, seed) {
    const r = rnd(seed); const lo = [], hi = [];
    for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.6, d = 60 * k; lo.push([x + Math.sin(a) * d * 1.5 + (r() - .5) * 20 * k, y + (r() - .3) * 18 * k, (26 + r() * 22) * k]); }
    lo.forEach(([px, py, pr]) => hi.push([px - pr * .22, py - pr * .3, pr * .62]));
    const dLo = blobD(lo), dHi = blobD(hi);
    let s = fill(dLo, PAL.mossDk) + fill(dHi, PAL.moss) + pat(dHi, 'dots', 'l', .22);
    for (let i = 0; i < 5; i++) { const px = x + (r() - .5) * 150 * k, py = y - (30 + r() * 30) * k; s += wedge(px, py + 18 * k, px + (r() - .5) * 8 * k, py - 8 * k, 3.4 * k, 1.6 * k, PAL.sageDk) + circ(px, py - 10 * k, 4 * k, PAL.ochreLit); }
    return s;
  }
  const lichen = (x, y, k, seed) => { const r = rnd(seed); let s = ''; for (let i = 0; i < 3; i++) { const px = x + (r() - .5) * 50 * k, py = y + (r() - .5) * 40 * k, pr = (14 + r() * 12) * k; let d = ''; for (let j = 0; j <= 24; j++) { const a = j / 24 * Math.PI * 2, w = pr * (1 + .16 * Math.sin(a * 6 + i)); d += (j ? 'L' : 'M') + f1(px + Math.cos(a) * w) + ' ' + f1(py + Math.sin(a) * w * .8); } d += 'Z'; s += fill(d, '#9da283') + split(d, rect(px, py - pr, pr * 2, pr * 2), '#868b6e') + circ(px - pr * .15, py - pr * .1, pr * .38, '#c0c19f'); } return s; };
  RW.bark = () => {
    let s = `<defs><linearGradient id="rwaBarkL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dcae" stop-opacity=".16"/><stop offset=".45" stop-color="#f6dcae" stop-opacity="0"/><stop offset="1" stop-color="#2a170f" stop-opacity=".22"/></linearGradient></defs>`;
    s += fill(rect(-200, -200, 2320, 1480), '#3e2a1f');
    // bark plates: vertical strips split into lozenges, warped around the knot
    const r = rnd(41), cols = ['#6f4a33', '#78513a', '#674431', '#7f573c', '#6b4734'];
    const X = []; for (let x = -320; x < 2260; x += 64 + r() * 30) X.push(x);
    let plates = '', lits = '', shades = '', litAll = '';
    for (let i = 0; i < X.length - 1; i++) {
      const xl = X[i] + 4.5, xr = X[i + 1] - 4.5;
      let y = -260 - r() * 160;
      while (y < 1320) {
        const L = 170 + r() * 300, ya = y, yb = y + L; y = yb + 8 + r() * 12;
        const xc = (xl + xr) / 2 + (r() - .5) * 10, hw0 = (xr - xl) / 2, ph = r() * 6, amp = 4 + r() * 6;
        // skip plates hidden under the ring bands
        const my = (ya + yb) / 2, ex = (barkWarp(xc, my) - KN.x) / 430, ey = (my - KN.y) / 500; if (ex * ex + ey * ey < .8) continue;
        const N = Math.max(4, Math.round(L / 34)), Lp = [], Rp = [], Mp = [], Sp = [];
        for (let j = 0; j <= N; j++) {
          const u = j / N, yy = ya + u * L, h = hw0 * (.42 + .58 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.04 - .02))), .3)), wob = amp * Math.sin(yy / 160 + ph);
          Lp.push([barkWarp(xc - h + wob, yy), yy]); Rp.push([barkWarp(xc + h + wob, yy), yy]); Mp.push([barkWarp(xc - h * .22 + wob, yy), yy]); Sp.push([barkWarp(xc + h * .62 + wob, yy), yy]);
        }
        const pp = a => a.map(([px, py], j) => (j ? 'L' : 'M') + f1(px) + ' ' + f1(py)).join('');
        const rv = a => a.slice().reverse().map(([px, py]) => 'L' + f1(px) + ' ' + f1(py)).join('');
        const c = cols[Math.floor(r() * cols.length)];
        plates += fill(pp(Lp) + rv(Rp) + 'Z', c);
        const ld = pp(Lp) + rv(Mp) + 'Z'; lits += fill(ld, lit(c, .13)); litAll += ld;
        shades += fill(pp(Sp) + rv(Rp) + 'Z', dk(c, .2));
      }
    }
    s += plates + lits + shades + pat(litAll, 'seeds', 'l', .14);
    // a few horizontal checks across the plates (oak bark)
    for (let i = 0; i < 46; i++) { const x = -200 + r() * 2320, y = -200 + r() * 1480, ex = (x - KN.x) / 480, ey = (y - KN.y) / 560; if (ex * ex + ey * ey < 1) continue; const w = 18 + r() * 26; s += fill(`M${f1(x - w)} ${f1(y)}Q${f1(x)} ${f1(y - 5)} ${f1(x + w)} ${f1(y + 1)}L${f1(x + w)} ${f1(y + 5)}Q${f1(x)} ${f1(y + 2)} ${f1(x - w)} ${f1(y + 4)}Z`, '#3e2a1f', 'opacity=".7"'); }
    // growth-ring bands around the knot (outer → inner), each a flat plane lit upper-left, shaded lower-right
    const RB = [[470, '#5a3c2a'], [438, '#71503a'], [406, '#634330'], [376, '#80593d'], [348, '#6a4832'], [320, '#8c6645'], [296, '#76513a'], [272, '#9c7650'], [252, '#83603f'], [234, '#a98257']];
    const SHD = `M${KN.x + 700} ${KN.y - 700}L${KN.x - 700} ${KN.y + 700}L${KN.x + 900} ${KN.y + 900}Z`, LIT = `M${KN.x - 900} ${KN.y - 900}L${KN.x + 380} ${KN.y - 900}L${KN.x - 900} ${KN.y + 380}Z`;
    RB.forEach(([rx, c], i) => { const d = wobEll(KN.x, KN.y + 8, rx, rx * 1.16, i * 1.7, i < 2 ? .03 : .015); s += fill(d, c) + split(d, SHD, dk(c, .2)) + split(d, LIT, lit(c, .12)); if (i % 3 === 1) s += pat(d, 'stripes', 'd', .05); });
    // the lip: a lit crescent on the upper-left rim, a shade crescent lower-right
    s += lune(KN.x, KN.y, 222, 268, 160, 290, '#c49a68') + lune(KN.x, KN.y, 222, 268, 350, 110, '#6a4630');
    // the hole: warm dark, its lower-right inner wall catching a little light
    s += ell(KN.x, KN.y, 200, 245, '#2a1a12') + lune(KN.x, KN.y, 200, 245, 330, 140, '#3f281b') + lune(KN.x + 30, KN.y + 40, 150, 190, 350, 110, '#4a3020', 'opacity=".7"');
    // moss, lichen, a little oak sprig
    s += mossPatch(150, 1110, 1.2, 3) + mossPatch(1740, 1040, 1, 7) + mossPatch(760, 1090, .8, 11) + mossPatch(1330, -40, .7, 5);
    s += lichen(260, 360, 1, 2) + lichen(1700, 560, 1.2, 4) + lichen(1520, 900, .8, 6) + lichen(380, 60, .9, 8) + lichen(-60, 760, 1, 9);
    s += `<path d="M1626 330C1640 290 1668 262 1704 250" stroke="${PAL.woodDk}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    s += GEO.leaf(1700, 246, 1.5, 62, PAL.sage) + GEO.leaf(1660, 266, 1.25, -18, PAL.sageDk) + GEO.leaf(1716, 232, 1.1, 120, PAL.sage) + GEO.acorn(1690, 290, .42);
    s += fill(rect(-200, -200, 2320, 1480), 'url(#rwaBarkL)');
    return STYLE.paint(s, 'bloom');
  };
  // ripples (rings of honey dots) from the touch at 560,700; the knothole filling with honey light
  RW.barkLive = (t, ripT0, glow) => {
    let s = '';
    if (ripT0 !== null) for (let k = 0; k < 7; k++) {
      const a = t - ripT0 - k * .35; if (a < 0 || a > 3) continue;
      const rr = 40 + a * 360, f = 1 - a / 3, dot = 6 + 10 * f, gap = Math.max(10, rr * .14);
      s += `<ellipse cx="560" cy="700" rx="${f1(rr)}" ry="${f1(rr * .82)}" fill="none" stroke="${PAL.honeyLit}" stroke-width="${f1(18 * f)}" opacity="${f2(.22 * f)}"/>`;
      s += `<ellipse cx="560" cy="700" rx="${f1(rr)}" ry="${f1(rr * .82)}" fill="none" stroke="#fff3cf" stroke-width="${f1(dot)}" stroke-linecap="round" stroke-dasharray="0 ${f1(gap)}" opacity="${f2(.85 * f)}"/>`;
    }
    if (glow > 0) {
      s += ell(KN.x, KN.y, 400 + glow * 150, 460 + glow * 150, 'url(#stGlow)', `opacity="${f2(glow * .7)}"`);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * .1, w = i % 2 ? .035 : .06; s += fill(`M${KN.x} ${KN.y}L${f1(KN.x + Math.cos(a - w) * 1400)} ${f1(KN.y + Math.sin(a - w) * 1400)}L${f1(KN.x + Math.cos(a + w) * 1400)} ${f1(KN.y + Math.sin(a + w) * 1400)}Z`, '#fff3cf', `opacity="${f2(glow * (i % 2 ? .05 : .08))}"`); }
      const gr = 200 + glow * 30, gy = 245 + glow * 30;
      s += `<g opacity="${f2(glow * .92)}">${ell(KN.x, KN.y, gr, gy, PAL.honey)}${ell(KN.x - 8, KN.y - 10, gr * .8, gy * .8, PAL.honeyLit)}${ell(KN.x - 14, KN.y - 18, gr * .56, gy * .56, '#fbe7b4')}${ell(KN.x - 18, KN.y - 24, gr * .3, gy * .3, '#fff6dc')}</g>`;
    }
    return s;
  };

  // ═════════════ EPISODE 2: JOSEPH'S HALL (plate rw_joseph): the golden cup, the seal ring, the silver going back ═════════════
  // No people (cast rule). A warm dim Egyptian hall: ten grain sacks stand in the shaft of light (one for each brother, grain
  // spilling, sparrows pecking), and on the right a table with the governor's golden cup and his seal ring on a cushion.
  // Focal points: RW.FOCUS2.josephFace [1234,473] = the centre of the cup's bowl; RW.FOCUS2.josephTear [1259,488] = its glint.
  // r08 tags: [590,455] above the ten sacks in the light; [1345,430] above the seal ring.
  RW.joseph = (o = {}) => {
    const WALL = '#4e3a31', FAR = '#7e5d44';
    let s = `<defs>${vigDef('#1e120c', .5)}</defs>`;
    // the dim hall: warm dark planes, a far wall catching the light, a high grilled opening
    let hall = fill(rect(-40, -40, 2000, 1160), WALL) + pat(rect(-40, -40, 2000, 760), 'brick', 'd', .1);
    hall += fill(rect(-40, 120, 1140, 580), FAR) + pat(rect(-40, 120, 1140, 580), 'brick', 'd', .1);
    hall += fill(rect(-40, 330, 1140, 20), mx(RP.lapis, FAR, .35)) + fill(rect(-40, 350, 1140, 8), mx(PAL.paper, FAR, .4)) + fill(rect(-40, 358, 1140, 14), mx(RP.carnelian, FAR, .35));
    for (let i = 0; i < 22; i++) { const x = i * 50 + 25; hall += fill(`M${x} 432C${x - 12} 420 ${x - 8} 400 ${x} 392C${x + 8} 400 ${x + 12} 420 ${x} 432Z`, mx(RP.faience, FAR, .45)) + wedge(x, 470, x, 432, 4, 4, mx(RP.faience, FAR, .45)); }
    hall += fill(rect(1100, 120, 20, 580), dk(FAR, .3));
    hall += fill(rect(-40, 700, 2000, 400), '#55402f') + fill(rect(-40, 700, 2000, 10), '#3d2c22');
    for (let i = -10; i <= 10; i++) hall += `<path d="M${600 + i * 70} 710L${600 + i * 260} 1100" stroke="#45332a" stroke-width="2.4" opacity=".6"/>`;
    hall += fill(rect(292, 52, 316, 146), dk(FAR, .3)) + fill(rect(300, 60, 300, 130), '#fff0cc');
    for (let k = 1; k <= 5; k++) hall += fill(rect(300 + k * 50 - 8, 60, 16, 130), FAR);
    s += STYLE.paint(hall, 'bloom');
    // the shaft of light and its pool on the floor: flat translucent planes
    s += fill('M300 190L600 190L980 760L240 760Z', '#ffe9b8', 'opacity=".2"') + fill('M360 190L540 190L860 760L360 760Z', '#fff2d0', 'opacity=".14"');
    s += ell(600, 745, 420, 70, '#e8c58c', 'opacity=".42"') + ell(600, 745, 290, 44, '#f4dba8', 'opacity=".4"');
    let fig = column(120, 760, 40, 80, { stone: '#7e5e44', cap: '#70523c', bands: [mx(RP.lapis, FAR, .3), FAR, mx(RP.carnelian, FAR, .3), FAR, mx(RP.faience, FAR, .3)] }) + column(1000, 760, 40, 80, { stone: '#634a38', cap: '#584232', bands: [mx(RP.lapis, WALL, .4), WALL, mx(RP.carnelian, WALL, .4), WALL, mx(RP.faience, WALL, .4)] });
    fig += sack(250, 700, .36, { c: '#cdb68c' }) + sack(290, 706, .38, { c: '#c2a982' }) + sack(920, 704, .36, { c: '#cdb68c' });
    // the ten sacks in the light, one tipped over with its grain spilling across the floor; two sparrows peck
    const SK = [[340, 744, .4], [420, 756, .42], [500, 748, .4], [580, 762, .44], [660, 752, .41], [740, 764, .44], [820, 750, .4], [380, 790, .46], [540, 800, .48], [700, 796, .47]];
    fig += SK.map(([x, y, k]) => ell(x + 20, y + 4, 44 * k / .4, 7, '#3a2618', 'opacity=".3"')).join('');
    fig += SK.map(([x, y, k], i) => sack(x, y, k, { c: ['#d6bf92', '#cbb084', '#e0cca2'][i % 3], open: i === 3 || i === 8, band: i % 2 ? PAL.woodDk : RP.carnelian })).join('');
    fig += `<g transform="translate(860 812) rotate(-78)">${sack(0, 0, .44, { c: '#d9c398', open: true })}</g>`;
    fig += fill('M846 786C900 790 980 806 1020 830C960 838 880 832 840 816Z', PAL.honey) + fill('M846 786C900 790 960 800 990 816C930 818 870 812 846 800Z', PAL.honeyLit) + pat('M846 786C900 790 980 806 1020 830C960 838 880 832 840 816Z', 'seeds', 'd', .3);
    fig += silverBits(902, 806, 3, .7, 41);
    fig += bird(960, 832, .75, { peck: true }) + bird(1010, 842, .7, { dir: 1 });
    s += STYLE.paint(fig, 'soft');
    s += fill(rect(0, 0, 1920, 1080), '#ffe2a0', 'opacity=".05"');
    // a great column at the right edge, deep in shadow
    s += STYLE.paint(column(1800, 1180, -60, 200, { stone: '#4e382b', cap: '#433024', shadeK: .25, bands: ['#3e4652', '#4e382b', '#5e3a30', '#4e382b', '#3e4e4a'] }), 'bloom');
    s += fill(rect(1560, 0, 360, 1080), '#24160f', 'opacity=".4"') + fill('M1100 0H1920V1080H1100C1180 700 1160 300 1100 0Z', '#24160f', 'opacity=".18"');
    // the governor's table: a linen cloth with a woven border, the golden cup (focal point), the seal ring on its cushion
    let tb = '';
    tb += ell(1240, 760, 300, 22, '#1e120c', 'opacity=".35"');
    [[1040, 1], [1420, -1]].forEach(([x]) => tb += wedge(x, 548, x + (x < 1240 ? -6 : 6), 752, 22, 16, PAL.woodDk) + fill(rect(x - 12, 600, 24, 10), PAL.gold) + ell(x + (x < 1240 ? -6 : 6), 752, 20, 7, PAL.goldDk));
    const top = 'M1000 540L1480 540L1470 560L1010 560Z';
    tb += fill(top, PAL.wood) + fill(rect(1000, 540, 480, 6), PAL.woodLit);
    const cloth = 'M1030 558L1450 558L1440 690C1300 700 1180 700 1040 690Z';
    tb += fill(cloth, RP.linen) + split(cloth, 'M1330 550L1460 550L1450 700L1320 700Z', RP.linenDk) + pat(cloth, 'stripes', 'd', .06);
    tb += fill('M1038 652C1180 662 1300 662 1442 652L1441 676C1300 686 1180 686 1039 676Z', RP.lapis) + fill('M1038 660C1180 670 1300 670 1442 660L1442 666C1300 676 1180 676 1038 666Z', PAL.ochre);
    for (let i = 0; i < 14; i++) { const x = 1050 + i * 28; tb += fill(`M${x} 690L${x + 10} 690L${x + 5} 704Z`, i % 2 ? PAL.ochre : RP.carnelian); }
    // a small open sack of grain and a basket on the table's left; grain spills over the edge
    tb += basket(1080, 540, .55) + ell(1150, 538, 30, 5, PAL.honey) + fill('M1136 540C1140 560 1146 590 1150 620L1156 620C1154 590 1150 560 1146 540Z', PAL.honey, 'opacity=".9"');
    tb += ell(1153, 754, 26, 6, PAL.honey) + ell(1150, 752, 14, 3, PAL.honeyLit);
    tb += goldenCup(1234, 473, 1);
    tb += cushion(1350, 520, .8, RP.carnelian) + sealRing(1350, 514, 1.3);
    s += STYLE.paint(tb, 'soft');
    s += fill('M900 200L1300 260L1300 900L900 900Z', '#ffd890', 'opacity=".05"');
    s += paperOver();
    return s;
  };
  // Live: warm light breathes on the cup; a glint travels across its bowl (josephTear) and sparkles; motes in the shaft
  RW.josephLive = (t, o = {}) => {
    const F = RW.FOCUS2.josephFace, T = RW.FOCUS2.josephTear;
    const br = .5 + .5 * Math.sin(t * 1.1);
    let s = ell(F[0], F[1] + 10, 230, 200, 'url(#stGlow)', `opacity="${f2(.32 + .14 * br)}"`);
    const k = .5 + .5 * Math.sin(t * 2.3), r = 5 + 6 * k, cx = T[0], cy = T[1];
    s += fill(`M${f1(cx)} ${f1(cy - r)}L${f1(cx + r * .22)} ${f1(cy - r * .22)}L${f1(cx + r)} ${f1(cy)}L${f1(cx + r * .22)} ${f1(cy + r * .22)}L${f1(cx)} ${f1(cy + r)}L${f1(cx - r * .22)} ${f1(cy + r * .22)}L${f1(cx - r)} ${f1(cy)}L${f1(cx - r * .22)} ${f1(cy - r * .22)}Z`, '#fffdf4', `opacity="${f2(.55 + .4 * k)}"`);
    const ph = (t % 5) / 5, gx = F[0] - 40 + ph * 80; if (ph < .6) s += fill(`M${f1(gx - 3)} ${F[1] - 28}L${f1(gx + 5)} ${F[1] - 28}L${f1(gx + 1)} ${F[1] + 22}L${f1(gx - 6)} ${F[1] + 20}Z`, '#fff6d6', `opacity="${f2(.45 * Math.sin(ph / .6 * Math.PI))}"`);
    for (let i = 0; i < 12; i++) { const u = (hash(i * 1.9) + t * (.01 + hash(i) * .01)) % 1, x = 330 + u * 520 + Math.sin(t * .6 + i) * 12, y = 200 + u * 540; s += circ(x, y, 1.4 + hash(i * 3) * 2, '#fff8e0', `opacity="${f2(.3 + .25 * Math.sin(t * 1.2 + i * 2))}"`); }
    return s;
  };

  // ═════════════ EPISODE 2: THE GRANARY (plate rw_granary): the storehouse in Egypt, no people (heaps, sacks, baskets, the balance) ═════════════
  // the balance (post at 1120, beam pivot 1120,520, half-beam 200, pans 190 below) is where the shots point their tags:
  // 'silver' at the left pan (905,676 while tipped), 'weighed on a scale' at the beam (1150,516). The beam and pans are Live.
  const GR_SCALE = { x: 1120, y: 905, py: 520, half: 200, drop: 190 };
  const GR_POUR = { sx: 470, sy: 925, lx: 500, ly: 505 };
  const GR_SILVER = silverBits(0, -4, 7, .95, 21);
  const GR_WEIGHTS = (() => { const w = (x, r, c) => { const d = `M${x - r} 4C${x - r} ${-r * 1.6} ${x + r} ${-r * 1.6} ${x + r} 4Z`; return fill(d, c) + split(d, rect(x + r * .1, -r * 2, r, r * 3), dk(c, .2)) + fill(rect(x - r * .3, -r * 1.3, r * .6, r * .2), lit(c, .3)); }; return w(-26, 20, PAL.greyD) + w(16, 14, PAL.grey) + w(42, 8, PAL.greyD); })();
  function balanceBeam(tilt, withLoads = true) {
    const b = GR_SCALE, a = tilt * Math.PI / 180, cx = b.x, cy = b.py;
    const ex = sg => [cx + sg * b.half * Math.cos(a), cy + sg * b.half * Math.sin(a)];
    const L = ex(-1), Rt = ex(1);
    let s = wedge(L[0], L[1], Rt[0], Rt[1], 13, 13, PAL.woodDk) + wedge(L[0], L[1] - 4, Rt[0], Rt[1] - 4, 4, 4, PAL.woodLit);
    s += fill(poly([[L[0] - 8, L[1] - 9], [L[0] + 2, L[1] - 9], [L[0] + 2, L[1] + 9], [L[0] - 8, L[1] + 9]]), PAL.ochre) + fill(poly([[Rt[0] - 2, Rt[1] - 9], [Rt[0] + 8, Rt[1] - 9], [Rt[0] + 8, Rt[1] + 9], [Rt[0] - 2, Rt[1] + 9]]), PAL.ochre);
    s += circ(cx, cy, 12, PAL.ochre) + lune(cx, cy, 12, 12, 315, 105, PAL.ochreDk) + circ(cx - 3, cy - 3, 4, PAL.goldLit);
    s += wedge(cx, cy + 8, cx, cy + 56, 5, 3, PAL.ochreDk);
    const pan = (p, load) => { const px = p[0], py = p[1] + b.drop; let g = `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(px - 62)} ${f1(py - 4)}M${f1(p[0])} ${f1(p[1])}L${f1(px + 62)} ${f1(py - 4)}M${f1(p[0])} ${f1(p[1])}L${f1(px)} ${f1(py - 6)}" stroke="${PAL.woodDk}" stroke-width="2.6"/>`; g += load || ''; const d = `M${f1(px - 74)} ${f1(py - 4)}C${f1(px - 60)} ${f1(py + 26)} ${f1(px + 60)} ${f1(py + 26)} ${f1(px + 74)} ${f1(py - 4)}Z`; g += fill(d, PAL.ochre) + split(d, rect(px + 10, py - 10, 80, 40), PAL.ochreDk) + fill(rect(px - 72, py - 6, 144, 5), PAL.goldLit); return g; };
    s += pan(L, withLoads ? `<g transform="translate(${f1(L[0])} ${f1(L[1] + b.drop - 14)})">${GR_SILVER}</g>` : '');
    s += pan(Rt, withLoads ? `<g transform="translate(${f1(Rt[0])} ${f1(Rt[1] + b.drop - 14)})">${GR_WEIGHTS}</g>` : '');
    return s;
  }
  RW.granary = (o = {}) => {
    const WALL = '#d6b98c', WALLD = '#c7a678';
    let s = `<defs>${vigDef('#5a3418', .38)}</defs>`;
    // back wall: limestone planes, a painted frieze of lotus and reeds (no writing), clerestory grilles
    let back = fill(rect(-40, -40, 2000, 800), WALL) + pat(rect(-40, -40, 2000, 800), 'brick', 'd', .07);
    back += fill(rect(-40, 300, 2000, 26), RP.lapis) + fill(rect(-40, 326, 2000, 10), PAL.paper) + fill(rect(-40, 336, 2000, 18), RP.carnelian);
    for (let i = 0; i < 40; i++) { const x = i * 50 + 25; back += i % 2 ? wedge(x, 470, x, 420, 4, 4, RP.faience) + fill(`M${x} 424L${x - 16} 386L${x - 6} 398L${x} 376L${x + 6} 398L${x + 16} 386Z`, RP.lapis) + fill(`M${x - 6} 404L${x} 380L${x + 6} 404Z`, PAL.paper) : wedge(x, 470, x, 430, 4, 4, RP.faience) + fill(`M${x} 432C${x - 12} 420 ${x - 8} 400 ${x} 392C${x + 8} 400 ${x + 12} 420 ${x} 432Z`, RP.faience) + fill(`M${x} 432C${x - 4} 420 ${x - 3} 404 ${x} 396L${x} 432Z`, lit(RP.faience, .2)); }
    back += fill(rect(-40, 480, 2000, 14), PAL.ochre) + fill(rect(-40, 494, 2000, 266), WALLD) + pat(rect(-40, 494, 2000, 266), 'hstripes', 'd', .05);
    const wins = [[340, 140], [700, 140], [1060, 140], [1420, 140]];
    wins.forEach(([x, y]) => { back += fill(rect(x - 8, y - 8, 176, 116), RP.lapis) + fill(rect(x, y, 160, 100), '#fff4d6'); for (let k = 1; k <= 4; k++) back += fill(rect(x + k * 32 - 7, y, 14, 100), WALLD); back += fill(rect(x - 8, y + 100, 176, 10), RP.faience); });
    // floor: flagstone rows in perspective
    const floorD = 'M-40 740L1960 740L1960 1100L-40 1100Z';
    back += fill(floorD, '#c39c6c');
    [740, 770, 810, 864, 936, 1030].forEach((y, i, a) => { if (i < a.length - 1 && i % 2) back += fill(rect(-40, y, 2000, a[i + 1] - y), '#cba679'); });
    for (let i = -10; i <= 10; i++) back += `<path d="M${960 + i * 70} 740L${960 + i * 300} 1100" stroke="#a98458" stroke-width="2.4" opacity=".5"/>`;
    back += fill(rect(-40, 740, 2000, 8), '#a98458', 'opacity=".6"');
    // the back row of columns and the architrave
    back += [180, 560, 1360, 1740].map(x => column(x, 760, 60, 74, { stone: '#d9bd91' })).join('');
    back += fill(rect(-40, 20, 2000, 56), '#c9a678') + fill(rect(-40, 70, 2000, 10), RP.lapis) + fill(rect(-40, 20, 2000, 8), lit('#c9a678', .2));
    const silo = 'M250 760L250 430C250 300 330 250 400 250C470 250 550 300 550 430L550 760Z';
    back += fill(silo, '#c99f6c') + split(silo, rect(450, 240, 120, 530), '#b0865a') + split(silo, rect(240, 240, 50, 530), '#d9b582') + pat(silo, 'brick', 'd', .14);
    back += fill('M368 300L432 300L432 340L368 340Z', '#5e4030') + fill(rect(360, 296, 80, 8), '#a97c52');
    back += wedge(470, 486, 512, 503, 26, 20, PAL.woodDk) + wedge(470, 480, 512, 497, 8, 6, PAL.wood) + fill('M440 470L478 470L478 500L440 500Z', '#5e4030');
    s += STYLE.paint(back, 'paint');
    // rows of tied sacks along the back wall, the mountains of grain
    let mid = [...Array(12)].map((_, i) => sack(860 + i * 44 + (i % 2) * 10, 770 - (i % 2) * 6, .42 + (i % 3) * .03, { c: ['#d6bf92', '#cbb084', '#e0cca2'][i % 3] })).join('');
    mid += heap(1240, 1900, 800, 470, 9) + heap(560, 1060, 790, 520, 3) + heap(-100, 700, 900, 390, 5, { skew: -60 });
    s += STYLE.paint(mid, 'paint');
    // a domed mud-brick silo on the left; grain runs from its wooden chute into the open sack below (the stream is Live)
    let fig = '';
    // light pours through the grilles: flat translucent planes (no blur)
    let light = wins.map(([x, y]) => fill(`M${x} ${y + 100}L${x + 160} ${y + 100}L${x + 640} 1080L${x + 300} 1080Z`, '#fff3d2', 'opacity=".16"') + fill(`M${x + 40} ${y + 100}L${x + 120} ${y + 100}L${x + 540} 1080L${x + 380} 1080Z`, '#fff6de', 'opacity=".12"')).join('');
    fig += sack(GR_POUR.sx, GR_POUR.sy, .82, { open: true, c: '#dac49a' });
    fig += shadow(1120, 905, 120) + shadow(1500, 945, 200) + shadow(800, 955, 160);
    // baskets of grain and a scoop; the brothers' pouch and the weights on a low table by the balance
    fig += basket(640, 960, .9) + basket(720, 990, .75) + basket(1310, 950, .95) + basket(1400, 975, .8, { full: false });
    fig += `<g transform="translate(560 960) rotate(-12)">${fill('M0 -10L60 -14L66 6L4 10Z', PAL.woodLit)}${fill(rect(64, -6, 90, 8), PAL.wood)}</g>`;
    const tbl = 'M820 900L960 900L956 912L824 912Z';
    fig += fill(tbl, PAL.wood) + fill(rect(820, 900, 140, 4), PAL.woodLit) + wedge(832, 912, 830, 960, 8, 7, PAL.woodDk) + wedge(948, 912, 950, 960, 8, 7, PAL.woodDk);
    fig += pouch({ x: 860, y: 900, s: .7, open: true }) + `<g transform="translate(926 900) scale(.9)">${GR_WEIGHTS}</g>` + silverBits(900, 905, 3, .5, 7);
    // the granary cat keeps watch by the scroll and ink palette; sparrows peck at spilled grain
    fig += fill('M1380 960C1460 940 1600 940 1680 958C1620 972 1450 976 1380 960Z', '#c9a86a') + pat('M1380 960C1460 940 1600 940 1680 958C1620 972 1450 976 1380 960Z', 'weave', 'd', .14);
    fig += `<g transform="translate(1560 952) rotate(-4)">${fill(rect(-70, -14, 140, 16), '#efe2bc')}${ell(-70, -6, 8, 9, '#e2d2a6')}${ell(70, -6, 8, 9, '#e2d2a6')}</g>` + `<g transform="translate(1640 950) rotate(-6)">${fill(rect(-40, -10, 80, 14), PAL.woodLit)}${circ(-22, -3, 5, PAL.ink)}${circ(-6, -3, 5, PAL.coralDk)}</g>`;
    fig += cat(1480, 952, .9);
    fig += ell(560, 990, 60, 8, PAL.honey) + ell(600, 1000, 30, 5, PAL.honeyLit) + bird(540, 992, .7, { peck: true }) + bird(610, 1004, .66, { dir: 1 });
    // the balance post and plinth (beam and pans are Live)
    const b = GR_SCALE, plinth = `M${b.x - 70} ${b.y}L${b.x - 54} ${b.y - 40}L${b.x + 54} ${b.y - 40}L${b.x + 70} ${b.y}Z`, post = `M${b.x - 9} ${b.y - 40}L${b.x - 7} ${b.py}L${b.x + 7} ${b.py}L${b.x + 9} ${b.y - 40}Z`;
    fig += fill(plinth, PAL.wood) + split(plinth, rect(b.x + 10, b.y - 50, 80, 60), PAL.woodDk) + fill(post, PAL.woodDk) + fill(`M${b.x - 9} ${b.y - 40}L${b.x - 7} ${b.py}L${b.x - 2} ${b.py}L${b.x - 3} ${b.y - 40}Z`, PAL.wood) + fill(`M${b.x - 22} ${b.py + 4}L${b.x} ${b.py - 30}L${b.x + 22} ${b.py + 4}Z`, PAL.woodDk);
    if (o.beam) fig += balanceBeam(0);
    s += STYLE.paint(fig, 'soft') + light;
    // a great column in the foreground frames the right edge
    s += STYLE.paint(column(1860, 1100, -40, 150, { stone: '#c8a47a', cap: '#c09a6c', shadeK: .2 }), 'paint');
    s += fill('M0 0H1920V250C1400 300 600 300 0 250Z', '#6a4424', 'opacity=".1"');
    s += paperOver();
    return s;
  };
  // Live: the grain stream, dust motes in the light, the balance settling (o.t0: when the silver was set down)
  RW.granaryLive = (t, o = {}) => {
    let s = '';
    const P = GR_POUR, y0 = P.ly, y1 = P.sy - .82 * 210;
    s += fill(`M${P.lx - 8} ${y0}C${P.lx - 4} ${f1(y0 + 60)} ${P.sx - 8} ${f1(y1 - 60)} ${P.sx - 4} ${f1(y1)}L${P.sx + 6} ${f1(y1)}C${P.sx + 4} ${f1(y1 - 60)} ${P.lx + 10} ${f1(y0 + 60)} ${P.lx + 12} ${y0}Z`, PAL.honey);
    s += fill(`M${P.lx - 4} ${y0}C${P.lx} ${f1(y0 + 60)} ${P.sx - 4} ${f1(y1 - 60)} ${P.sx - 1} ${f1(y1)}L${P.sx + 1} ${f1(y1)}C${P.sx} ${f1(y1 - 60)} ${P.lx + 2} ${f1(y0 + 60)} ${P.lx + 3} ${y0}Z`, PAL.honeyLit);
    for (let i = 0; i < 18; i++) { const u = ((t * 1.6 + i / 18) % 1), x = lerp(P.lx + 2, P.sx, u) + Math.sin(i * 7 + t * 9) * 7, y = lerp(y0, y1, u); s += ell(x, y, 2.6, 1.8, i % 3 ? PAL.honeyLit : PAL.ochreDk); }
    s += ell(P.sx, y1 + 2, 16 + Math.sin(t * 11) * 3, 5, PAL.honeyLit);
    for (let i = 0; i < 22; i++) { const w = i % 4, u = (hash(i * 1.7) + t * (.012 + hash(i) * .01)) % 1, x0 = [340, 700, 1060, 1420][w]; const x = x0 + 80 + u * 480 + Math.sin(t * .7 + i) * 14, y = 260 + u * 760; s += circ(x, y, 1.4 + hash(i * 3) * 2.2, '#fff8e0', `opacity="${f2(.35 + .3 * Math.sin(t * 1.3 + i * 2))}"`); }
    const lt = t - (o.t0 || 0);
    const tilt = lt < 0 ? 7 : -7 * Math.exp(-lt * .9) * Math.cos(lt * 2.6) + .25 * Math.sin(t * .9);
    s += balanceBeam(tilt, true);
    return s;
  };

  // ═════════════ EPISODE 2: CANAAN (plate rw_canaan): famine, no people (cast rule) ═════════════
  // cracked, famine-dry land; the family's empty tent with the old father's staff leaning by it; laden donkeys ready for the road
  // and a far string of donkeys already on the way south to Egypt; empty grain sacks and a pouch of silver; thin sheep; a crow.
  const HAZE_C = '#efe1c3', farC = (c, k) => mx(c, HAZE_C, k);
  const CAN_DONKEY = { x: 1010, y: 912, s: .5, dir: -1 };
  const flatHouse = (x, y, w, h, col, f) => { const c = farC(col, f); return GEO.box(x - w / 2, y, w, h, { col: c, side: w * .3, rise: w * .12, top: farC(lit(col, .2), f), sideCol: farC(dk(col, .18), f) }) + fill(rect(x - w * .2, y - h * .62, w * .14, h * .22), farC(PAL.slateDk, f)) + fill(rect(x + w * .1, y - h * .62, w * .14, h * .22), farC(PAL.slateDk, f)); };
  RW.canaan = (o = {}) => {
    let s = `<defs><linearGradient id="rwaCSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2d6b9"/><stop offset=".5" stop-color="#f1e3c3"/><stop offset="1" stop-color="#f7e5bd"/></linearGradient>${vigDef('#7a4a26', .3)}</defs>`;
    // sky: dusty heat, gouache washes, the folk sun high on the left
    let sky = `<rect width="1920" height="720" fill="url(#rwaCSky)"/>`;
    const rw = rnd(17);
    for (let i = 0; i < 8; i++) { const y = 20 + i * 70 + rw() * 30; sky += fill(rect(-40, y, 2000, 22 + rw() * 26), i % 2 ? '#fff6e2' : '#d9c7a4', `opacity="${f2(.06 + rw() * .06)}"`); }
    sky += GEO.sun(420, 230, 62, { col: PAL.honeyLit });
    sky += GEO.cloud(1180, 210, .9, { col: '#f8efdc', shade: '#eadcc0' }) + GEO.cloud(1680, 140, .6, { col: '#f8efdc', shade: '#eadcc0' });
    s += STYLE.paint(sky, 'soft');
    // far hills of Canaan in stacked, hazed bands; a hill village and a few olive trees on the crest
    let land = '';
    const h1 = 'M-40 560C120 520 260 500 420 520C600 470 760 480 900 510C1060 470 1240 470 1400 500C1560 470 1760 480 1960 520L1960 720L-40 720Z';
    land += fill(h1, farC(PAL.ochreLit, .55)) + pat(h1, 'dots', 'd', .05);
    const rv = rnd(5);
    [[1250, 488, 30, 24, PAL.paper2], [1290, 480, 36, 30, PAL.greyL], [1336, 486, 30, 22, PAL.paper3], [1372, 478, 26, 30, PAL.paper2], [1410, 488, 34, 24, PAL.roseLit], [1316, 506, 40, 24, PAL.paper2], [1380, 508, 34, 22, PAL.greyL], [1450, 500, 30, 26, PAL.paper3]].forEach(([x, y, w, h, c]) => land += flatHouse(x, y, w, h, c, .55));
    for (let i = 0; i < 9; i++) { const x = 60 + i * 210 + rv() * 60; if (x > 1200 && x < 1480) continue; land += GEO.tree(x, 512 + rv() * 20 - Math.sin(x / 300) * 12, .26 + rv() * .1, { kind: rv() < .6 ? 'lolly' : 'pair', col: farC(PAL.sageDk, .55), trunk: farC(PAL.barkDk, .55), seed: i + 2 }); }
    const h2 = 'M-40 600C200 560 420 570 600 590C820 556 1060 560 1240 584C1460 560 1700 566 1960 590L1960 720L-40 720Z';
    land += fill(h2, farC(PAL.ochre, .45)) + pat(h2, 'hstripes', 'd', .06);
    // parched fields
    const fld = 'M-40 620C400 600 900 610 1960 630L1960 1100L-40 1100Z';
    land += fill(fld, '#dfc088') + pat(fld, 'seeds', 'd', .08);
    land += fill('M-40 700C300 680 600 690 900 700L900 760C600 740 300 740 -40 760Z', '#e9d2a2', 'opacity=".7"') + fill('M1100 660C1400 650 1700 655 1960 670L1960 720C1700 700 1400 700 1100 710Z', '#ccA36c', 'opacity=".6"');
    // dry terrace wall on the far slope
    const tw = 'M980 640C1200 632 1500 636 1960 650L1960 666C1500 652 1200 650 980 657Z';
    land += fill(tw, '#b99b74') + pat(tw, 'brick', 'd', .16);
    // the road south toward Egypt
    const road = 'M1180 1100C1080 1000 900 950 740 900C560 846 440 790 340 730C280 696 230 674 180 656L214 652C270 668 330 690 400 724C520 784 660 836 840 880C1040 930 1240 980 1440 1100Z';
    land += fill(road, '#efdcb0') + split(road, 'M1300 1100C1150 1000 980 950 820 910C640 860 500 800 380 730L420 700C560 790 700 840 880 880C1060 920 1250 980 1460 1100Z', '#e4cc98');
    // cracked earth in the foreground (tiles in near-ground tones; the ground shows through the cracks)
    land += fill(rect(-40, 772, 2000, 330), '#c39a63') + cracks(772, 1080, 7, ['#dcba80', '#d4af76', '#e2c48c', '#d8b57b']);
    land += fill('M1180 1100C1080 1000 900 950 740 900C660 876 600 856 560 840L700 840C760 860 820 874 860 884C1060 934 1250 990 1440 1100Z', '#e9d4a6', 'opacity=".85"');
    // dry tufts and stones
    [[340, 1010, 1.1], [1660, 1030, 1.3], [1100, 1060, .9], [560, 960, .8], [880, 1000, .7], [1830, 980, .9]].forEach(([x, y, k], i) => land += GEO.tuft(x, y, k * 1.3, { col: i % 2 ? PAL.ochreDk : '#b8925a', seed: i + 3 }));
    [[700, 1000, 26], [1240, 960, 18], [180, 900, 22], [1800, 940, 20]].forEach(([x, y, r]) => land += ell(x, y, r, r * .55, PAL.greyL) + lune(x, y, r, r * .55, 330, 150, PAL.grey) + lune(x, y, r * .9, r * .5, 170, 260, lit(PAL.greyL, .3)));
    s += STYLE.paint(land, 'paint');
    // a withered fig tree frames the left edge
    s += STYLE.paint(deadTree(130, 960, 1.35, 5), 'paint');
    // ground shadows (sun high on the left: shadows fall right)
    s += [[1010, 912, 300], [340, 770, 120], [460, 778, 120], [215, 712, 80], [290, 716, 80], [160, 688, 50], [205, 690, 50], [1220, 962, 120], [1560, 962, 110], [1640, 972, 100], [1480, 1002, 90]].map(a => shadow(...a)).join('');
    // a string of laden donkeys already on the road toward Egypt, hazed with distance (tied nose to tail)
    let fig = `<g opacity=".72">${donkey({ x: 160, y: 688, s: .09, pack: { c1: '#cdb48a', c2: PAL.coralDk } })}${donkey({ x: 205, y: 690, s: .092, pack: { c1: '#d6c09a', c2: PAL.woodDk } })}</g>`;
    fig += `<g opacity=".86">${donkey({ x: 215, y: 712, s: .145, pack: { c1: '#d6c09a', c2: PAL.woodDk } })}${donkey({ x: 290, y: 716, s: .15, pack: { c1: '#cdb48a', c2: PAL.slate } })}</g>`;
    fig += donkey({ x: 340, y: 770, s: .225, pack: { c1: '#cdb48a', c2: PAL.coralDk } }) + donkey({ x: 460, y: 778, s: .23, pack: { c1: '#dcc79e', c2: PAL.slate } });
    for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) fig += deadVine(170 + i * 130 + row * 60, 900 + row * 70, .9 + row * .3, 51 + row * 7 + i);
    // near: the first donkey, packed and tied to a post, ready to go (its near ear is in the Live layer)
    fig += wedge(760, 940, 764, 800, 16, 12, PAL.wood) + wedge(756, 940, 760, 800, 5, 4, PAL.woodLit) + shadow(760, 940, 40);
    fig += donkey(Object.assign({ earNear: false, pack: { c1: '#dcc79e', c2: PAL.coralDk, full: true }, lead: [-500, -230] }, CAN_DONKEY));
    // the empty tent; the old father's staff leans on its pole; a water jar and folded empty sacks; a pouch of silver
    fig += tent(1380, 900, .78) + wedge(1756, 900, 1762, 380, 12, 9, PAL.wood);
    fig += staffD(1730, 470, 1700, 900, true);
    fig += [[1190, 960, .34, '#d6bf92'], [1250, 966, .3, '#cbb084'], [1220, 935, .28, '#e0cca2']].map(([x, y, k, c]) => sack(x, y, k, { c, band: PAL.coralDk })).join('');
    fig += pouch({ x: 1290, y: 968, s: .55, a: -6 });
    fig += sheep(1540, 958, 1.3, { lying: true, c: '#e8dcc6' }) + sheep(1640, 970, 1.2, { lying: true, dir: 1, c: '#e2d4bc' }) + sheep(1480, 1000, 1.25, { c: '#ece2cf' });
    // a crow on the withered fig tree watches the empty land
    fig += bird(232, 610, 1, { dir: 1, col: '#3c3434', breast: '#5a504c' });
    s += STYLE.paint(fig, 'soft');
    s += paperOver();
    return s;
  };
  // Live: heat shimmer on the horizon, drifting dust, the near donkey's ear flick
  RW.canaanLive = (t, o = {}) => {
    let s = '';
    for (let i = 0; i < 5; i++) { const y = 640 + i * 14, ph = t * (1.3 + i * .35) + i * 2.1; let d = `M${120 + i * 30} ${y}`; for (let x = 120 + i * 30; x <= 760 - i * 40; x += 40) d += `Q${x + 20} ${f1(y + Math.sin(ph + x * .03) * 3)} ${x + 40} ${y}`; s += `<path d="${d}" stroke="#fff8e6" stroke-width="${f1(5 - i * .6)}" fill="none" opacity="${f2(.12 + .06 * Math.sin(t * 2.2 + i * 1.7))}"/>`; }
    for (let i = 0; i < 14; i++) { const sp = 14 + hash(i) * 26, x = ((hash(i * 3.1) * 2100 + t * sp) % 2100) - 90, y = 700 + hash(i * 7.7) * 340 + Math.sin(t * .8 + i) * 12, r = 1.8 + hash(i * 1.3) * 3; s += circ(x, y, r, '#fff6e0', `opacity="${f2(.22 + .14 * Math.sin(t * .9 + i))}"`); }
    const ph = (t % 3.4) / 3.4, flick = ph > .78 ? Math.sin((ph - .78) / .22 * Math.PI * 2) * 18 : Math.sin(t * 1.3) * 2;
    const d = CAN_DONKEY;
    s += `<g transform="translate(${f1(d.x)} ${f1(d.y)}) scale(${f2((d.dir || -1) * -d.s)} ${f2(d.s)})">${donkeyEar(flick)}</g>`;
    return s;
  };

})();
