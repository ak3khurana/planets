// v2/ringwindow_b.js: folk-modern art style (style 2): Ring Window scenes: Joseph's sack, Jacob's double money, Lydia, the illuminated page.
// Overrides take effect only when STYLE_V2 is true; see little-oak/bible/ART_STYLE_V2.md section 10.
//
// Replaces (same names, signatures, plate box 0,0,1920,1080 and landmarks as engine/ringwindow2.js):
//   RW.sackMouth / RW.sackMouthLive        lamp nozzle (1266,696), silver at the sack's mouth (1030,766), pouch (900,774)
//   RW.jacobDouble / RW.jacobDoubleLive    pouches in Judah's palms (908,668)/(950,662); Jacob's headcloth end (Live) from (1270,462)
//   RW.lydia / RW.lydiaStrike / RW.lydiaLive   moneyer's shoulder (691,468), punch x 964 (y 580..672), lump (964,676),
//                                          the magnified coin medallion centred (1080,270) r 130 (shot r19 zooms into it)
//   RW.illuminated / RW.illuminatedLive / RW.illuminatedText   RW.ILLUM boxes unchanged (page, text, ref, initial)
//   and their entries in RW.PLATES2 (rw_sack, rw_jacob2, rw_lydia, rw_illum, rw_illumH).
// Bible people are real humans drawn with dignity as folk-modern figures: flat planes, light from the upper left,
// patterned robes, geometric faces. No depiction of God; no new figures beyond those of the style-1 scenes.
// If v2/ringwindow.js (loaded first) exposes a shared Ring Window kit (RW.V2 / RW.v2), its palette and helpers are used.
'use strict';
if (STYLE_V2) (() => {
  const PAL = STYLE.PAL, dk = STYLE.dk, lit = STYLE.lit, mx = STYLE.mix, pat = STYLE.pat, lune = STYLE.lune;
  const { split, poly, rect } = GEO;
  // the shared style-2 Ring Window kit from v2/ringwindow.js (people, donkeys, silver, tent...); a local kit stands in if it is missing
  const FK = RW.FK && RW.FK.figure && RW.FK.head && RW.FK.hand && RW.FK.limb && RW.FK.RP && RW.FK.RP.skin ? RW.FK : null;
  const RP = FK ? FK.RP : null;
  const rnd = seed => { let x = Math.max(1, seed | 0); return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const DARK = '#381e22', LIGHT = '#fcf6ea';   // shade / lit overlays: same result as STYLE.dk / STYLE.lit on any base
  const shadeOv = (d, k = .18, extra = '') => `<path d="${d}" fill="${DARK}" opacity="${f2(k)}"${extra}/>`;
  const litOv = (d, k = .14, extra = '') => `<path d="${d}" fill="${LIGHT}" opacity="${f2(k)}"${extra}/>`;
  const clipG = (d, inner) => { const id = uid('rwbc'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const P2 = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';

  // ═════════════ shared look (taken from the shared kit when it exists, so Joseph's brothers and Jacob match every scene) ═════════════
  const SKIN_L = {
    canaan: { l: '#e4bc94', b: '#c99670', d: '#a7724f', r: '#cf856b', lip: '#8f4e40', mouth: '#5a2a24' },
    canaanOld: { l: '#e6c4a6', b: '#cb9d7c', d: '#a87b5e', r: '#cc8a74', lip: '#8e5446', mouth: '#5a2a24' },
    lydia: { l: '#ecc7a2', b: '#d3a37c', d: '#b07f5c', r: '#d68c74', lip: '#975646', mouth: '#5a2a24' },
  };
  const withR = k => Object.assign({ r: k.c, mouth: '#5a2a24' }, k);   // both kits' key names (c / r for the cheek)
  const SKIN = FK ? { canaan: withR(RP.skin.canaan), canaanOld: withR(RP.skin.old || RP.skin.canaan), lydia: Object.assign({ c: SKIN_L.lydia.r }, SKIN_L.lydia) }
    : Object.assign({}, SKIN_L, { lydia: Object.assign({ c: SKIN_L.lydia.r }, SKIN_L.lydia) });
  // robes of the brothers (wool: madder, ochre, undyed, brown, indigo, olive): the shared kit's RP.robes[0..5] when present
  const ROBE_L = {
    madder: { c1: '#b5553f', c2: '#6e2c22', pat: 'zig', pc: [PAL.paper, PAL.slateLit, '#b5553f'] },
    ochre: { c1: PAL.ochre, c2: '#8a5a24', pat: 'stripes', pc: ['#9a4a32', PAL.ochre, PAL.paper] },
    undyed: { c1: PAL.paper2, c2: '#8c7658', pat: 'band', pc: ['#9a4a32', PAL.slate] },
    brown: { c1: PAL.wood, c2: PAL.barkDk, pat: 'stripes', pc: [PAL.ochreLit, PAL.wood, PAL.wood] },
    indigo: { c1: PAL.slateLit, c2: PAL.slateDk, pat: 'band', pc: [PAL.paper, PAL.verm] },
    olive: { c1: '#958d5a', c2: '#4e4a26', pat: 'zig', pc: [PAL.paper, '#9a4a32', '#958d5a'] },
  };
  const ROBE = FK && RP.robes && RP.robes.length >= 6 ? { madder: RP.robes[0], ochre: RP.robes[1], undyed: RP.robes[2], brown: RP.robes[3], indigo: RP.robes[4], olive: RP.robes[5] } : ROBE_L;
  const HAIR = FK && RP.hair && RP.hair.length >= 5 ? RP.hair : ['#3a2418', '#2a1a12', '#4a2e1c', '#2e1e14', '#3e2a1a'];
  const COVERS = FK && RP.covers && RP.covers.length >= 4 ? RP.covers : [{ c1: PAL.paper, c2: PAL.woodLit, band: PAL.barkDk }, { c1: '#cdb48a', band: PAL.barkDk }, { c1: PAL.paper2, c2: PAL.verm, band: '#3a2418' }, { c1: PAL.woodLit, band: PAL.barkDk }];
  const SASH = FK && RP.sashes && RP.sashes.length >= 3 ? RP.sashes : [PAL.slate, PAL.verm, PAL.ochreLit];
  const GREY = FK && RP.grey ? [RP.grey, RP.greyDk] : ['#e6e0d4', '#c9c1b2'];

  // ═════════════ the folk-modern figure kit (local units = style 1's: head 208 tall, figure ~1460 tall, feet at y 0, facing LEFT) ═════════════
  // ls = the lit side in local x (-1: the figure faces left on screen and the light comes from its front; +1 when mirrored)
  const side = (ls, x) => x * (-ls); // a local x on the shade side for ls=-1 maps to the screen-right side in both cases

  // ───────── head (head-local: eye line y 0, crown -106, chin 104, facing left) ─────────
  const SKULL = 'M10 -106C52 -106 86 -78 88 -34C90 -2 82 24 68 44C54 70 32 94 4 102C-14 107 -30 104 -40 94C-48 86 -53 74 -56 60L-61 30C-63 14 -63 -4 -61 -22C-59 -62 -36 -102 10 -106Z';
  const COVER_BACK = 'M-74 -84C-62 -130 66 -138 102 -72C118 -36 114 30 120 92C124 140 132 176 140 214C102 230 30 234 -20 220C-50 200 -72 160 -82 120C-90 60 -86 -30 -74 -84Z';
  const COVER_FRONT = 'M-68 -60C-62 -106 36 -124 86 -88C108 -64 112 0 108 60C108 110 116 160 124 210C106 222 78 224 62 214C60 170 56 128 54 92C52 50 52 10 46 -24C38 -50 -22 -62 -68 -60Z';
  function beardPath(kind) {
    // the upper edge runs from below the ear along the cheek to the corner of the mouth, so the cheeks stay visible
    const by = kind === 'long' ? 252 : kind === 'short' ? 116 : 150, wx = kind === 'long' ? 10 : 0;
    return `M50 16C56 48 ${f1(54 + wx)} ${f1(by * .5 + 10)} ${f1(42 + wx)} ${f1(by * .7)}C${f1(30 + wx * .5)} ${f1(by * .88)} ${f1(10)} ${f1(by - 2)} -10 ${by}C${f1(-34 - wx)} ${f1(by - 4)} ${f1(-58 - wx)} ${f1(by * .86)} ${f1(-68 - wx)} ${f1(by * .7)}C-74 ${f1(by * .55)} -72 76 -68 60C-62 66 -54 72 -44 72L-30 76L-14 72C-6 70 2 64 8 58C20 50 32 38 40 28C44 22 47 18 50 16Z`;
  }
  function hairPath(curly) {
    if (!curly) return 'M-60 -54C-66 -96 -30 -124 12 -124C62 -124 100 -92 98 -42C98 -10 88 20 74 46L62 42C62 22 58 2 48 -10C44 -36 30 -60 4 -68C-20 -74 -44 -68 -60 -54Z';
    // curly: the cap with a scalloped outline
    const pts = [[-64, -40], [-68, -70], [-56, -96], [-34, -114], [-6, -124], [24, -124], [52, -114], [76, -96], [94, -70], [100, -40], [96, -10], [86, 18], [74, 46]];
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mxp = (x0 + x1) / 2, myp = (y0 + y1) / 2, nx = (y1 - y0), ny = -(x1 - x0), l = Math.hypot(nx, ny) || 1; d += `Q${f1(mxp - nx / l * 9)} ${f1(myp - ny / l * 9)} ${x1} ${y1}`; }
    return d + 'L62 42C62 22 58 2 48 -10C42 -40 22 -58 -10 -62C-30 -64 -50 -56 -64 -40Z';
  }
  // curls (folk beard/hair texture): rows of small arcs, tone-on-tone
  function curls(x0, y0, x1, y1, col, op, seed, sz = 9) {
    const r = rnd(seed); let d = '';
    for (let y = y0, row = 0; y < y1; y += sz * 1.5, row++) for (let x = x0 + (row % 2) * sz * .9; x < x1; x += sz * 1.8) {
      const jx = x + (r() - .5) * sz * .5, jy = y + (r() - .5) * sz * .4;
      d += `M${f1(jx - sz * .55)} ${f1(jy)}A${f1(sz * .55)} ${f1(sz * .5)} 0 1 0 ${f1(jx + sz * .4)} ${f1(jy - sz * .25)}`;
    }
    return `<path d="${d}" stroke="${col}" stroke-width="${f1(sz * .32)}" fill="none" opacity="${f2(op)}" stroke-linecap="round"/>`;
  }
  // o: skin, hair, hairStyle 'short'|'curly'|'none', beard null|'short'|'full'|'long', beardCol, browCol, age 0..1,
  //    cover {c1, c2, band}, tilt, ls, ex {open, browIn, browDown, browUp, mouth, smile, look, lid, tear}, x, y, s
  function headL(o) {
    const sk = o.skin || SKIN.canaan, ls = o.ls || -1, age = o.age || 0;
    const e = Object.assign({ open: 1, browIn: 0, browDown: 0, browUp: 0, mouth: 0, smile: 0, look: [0, 0], lid: 0, tear: 0 }, o.ex || {});
    const hairC = o.hair || '#3a2418', beardC = o.beardCol || hairC, browC = o.browCol || dk(hairC, .1);
    let s = '';
    // headcloth, the back layer (its inside, in shade)
    if (o.cover) s += `<path d="${COVER_BACK}" fill="${dk(o.cover.c1, .22)}"/>`;
    // face: base, the shade plane on the screen-right side, a lit plane on the forehead and cheek of the lit side
    s += `<path d="${SKULL}" fill="${sk.b}"/>`;
    const shadeD = ls < 0 ? 'M34 -120C50 -60 50 10 30 60C20 84 6 100 -8 112L140 112L140 -120Z' : 'M-120 -120H-46C-56 -70 -60 -20 -58 20C-56 60 -48 84 -34 112H-120Z';
    s += clipG(SKULL, `<path d="${shadeD}" fill="${sk.d}"/>` + (ls < 0 ? `<path d="M-70 -110C-40 -112 -6 -100 8 -84C-14 -70 -40 -62 -70 -60Z" fill="${sk.l}"/><path d="M-66 8C-54 2 -40 4 -30 14C-36 28 -50 34 -66 32Z" fill="${sk.l}" opacity=".7"/>` : `<path d="M100 -110C70 -112 36 -100 22 -84C44 -70 70 -62 100 -60Z" fill="${sk.l}"/>`));
    // cheek (rose, flat)
    s += `<ellipse cx="-2" cy="30" rx="18" ry="11" fill="${sk.r}" opacity=".45"/>`;
    // ear (hidden by the headcloth)
    if (!o.cover) s += `<path d="M42 -10C56 -20 68 -4 66 14C64 30 56 42 44 42C47 26 45 6 42 -10Z" fill="${sk.d}"/><path d="M48 -2C56 -6 60 4 58 14C56 22 52 28 48 30C50 18 50 8 48 -2Z" fill="${sk.b}"/>`;
    // age: a few creases (tiny, darker skin)
    if (age > 0) s += `<g stroke="${dk(sk.d, .15)}" stroke-width="2.4" fill="none" opacity="${f2(.75 * age)}" stroke-linecap="round"><path d="M-44 -50C-24 -56 -2 -56 18 -50"/><path d="M-40 -40C-22 -44 -4 -44 14 -40"/><path d="M22 4l9 -3M22 10l10 1"/><path d="M-20 36C-14 46 -10 54 -8 62"/></g>`;
    // beard (under the mouth), lit on the front, shade on the screen-right side, folk curls
    if (o.beard) {
      const bd = beardPath(o.beard);
      s += `<path d="${bd}" fill="${beardC}"/>`;
      s += clipG(bd, `<path d="${ls < 0 ? 'M18 -20C24 40 16 120 -10 260L120 260L120 -20Z' : 'M-90 -20C-70 40 -60 120 -40 260L-120 260L-120 -20Z'}" fill="${dk(beardC, .22)}"/>` + `<path d="${ls < 0 ? 'M-80 40C-60 60 -50 120 -30 240L-90 240Z' : 'M70 0C60 60 40 120 20 240L80 240Z'}" fill="${lit(beardC, .14)}"/>` + curls(-74, 80, 56, o.beard === 'long' ? 250 : 150, lit(beardC, .26), .34, 7 + (o.seed || 0)));
    }
    // nose: a wedge split along its ridge (lit plane on the light side)
    s += `<path d="M-26 -12L-62 40C-56 50 -40 52 -26 48Z" fill="${sk.b}"/>`;
    s += ls < 0 ? `<path d="M-26 -12L-62 40L-44 40Z" fill="${sk.l}"/><path d="M-62 40C-56 50 -40 52 -26 48L-44 40Z" fill="${sk.d}"/>` : `<path d="M-26 -12L-44 40L-26 48Z" fill="${sk.d}"/><path d="M-62 40C-56 50 -40 52 -26 48L-44 40Z" fill="${dk(sk.d, .1)}"/>`;
    s += `<ellipse cx="-40" cy="46" rx="4.5" ry="2.4" fill="${dk(sk.d, .35)}"/>`;
    // eyes: light shape, dark pupil that looks around, a skin lid (worry, age), a fine upper lid line
    const op = clamp(e.open, .2, 1.8), ery = 8.6 * (.62 + .38 * op), lidK = clamp(e.lid * .9 + (op < 1.15 ? .12 : 0) - (e.browUp > .5 ? .08 : 0), 0, 1);
    const eo = (rx, ry, k) => ({ look: e.look, lid: lidK, skin: sk.b, lash: dk(sk.d, .35), pr: rx * (op > 1.25 ? .44 : .56) * k, white: '#f8efe0' });
    s += STYLE.eye(-1, 0, 13, ery, eo(13, ery, 1)) + STYLE.eye(-50, 2, 7.6, ery * .9, eo(7.6, ery, 1));
    const lidLine = (cx, rx, ry, w) => `<path d="M${f1(cx - rx - 1)} ${f1(1 - ry * .35)}Q${f1(cx)} ${f1(-ry - 2.5 + lidK * ry * 1.6)} ${f1(cx + rx + 1.5)} ${f1(-ry * .45)}" stroke="${dk(sk.d, .45)}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    s += lidLine(-1, 13, ery, 2.8) + lidLine(-50, 7.6, ery * .9, 2.2);
    if (e.tear > 0) s += `<path d="M-6 10C-5 22 -3 32 -2 40" stroke="#f4fbff" stroke-width="2.6" opacity="${f2(.7 * e.tear)}" fill="none"/>`;
    // brows: tapered wedges; browIn raises the inner ends (worry), browDown lowers them, browUp lifts both
    const bi = e.browIn * 14 - e.browDown * 12, bu = e.browUp * 8;
    s += STYLE.brow(2, -21 - bu - e.browIn * 2, 32, bi, 7, browC) + STYLE.brow(-50, -19 - bu - e.browIn * 2, 19, 180 - bi * .8, 5, browC);
    // mouth (sits in the beard): a dark shape that opens; lips in a darker skin tone
    const mo = e.mouth, sm = e.smile * 4;
    if (mo > .05) {
      const oh = 4 + mo * 16;
      s += `<path d="M-48 ${f1(64 - sm)}C-40 ${f1(60 - oh * .15)} -20 ${f1(60 - oh * .15)} -10 ${f1(63 - sm)}C-18 ${f1(64 + oh)} -38 ${f1(65 + oh)} -48 ${f1(64 - sm)}Z" fill="${sk.mouth || '#5a2a24'}"/>`;
      s += `<path d="M-42 ${f1(64 + oh * .55)}C-34 ${f1(62 + oh * .3)} -24 ${f1(62 + oh * .3)} -16 ${f1(63.5 + oh * .55)}C-24 ${f1(65 + oh * .95)} -34 ${f1(65 + oh * .95)} -42 ${f1(64 + oh * .55)}Z" fill="${sk.r}" opacity=".8"/>`;
    } else s += `<path d="M-48 ${f1(64.5 - sm)}C-36 ${f1(66 + sm * .3)} -22 ${f1(66 + sm * .3)} -9 ${f1(63.5 - sm)}C-22 69 -36 69 -48 ${f1(64.5 - sm)}Z" fill="${sk.lip}"/>`;
    // moustache over the mouth
    if (o.beard) s += `<path d="M-58 62C-54 50 -42 46 -30 52C-20 46 -6 48 2 60C-8 58 -18 57 -30 60C-40 57 -50 58 -58 66Z" fill="${beardC}"/><path d="M-30 52C-20 46 -6 48 2 60C-8 58 -18 57 -30 60Z" fill="${dk(beardC, .2)}"/>`;
    // hair
    if (o.hairStyle !== 'none' && !o.cover) {
      const hd = hairPath(o.hairStyle === 'curly');
      s += `<path d="${hd}" fill="${hairC}"/>`;
      s += clipG(hd, `<path d="${ls < 0 ? 'M30 -140L140 -140L140 60L40 60Z' : 'M-90 -140L0 -140L-20 60L-90 60Z'}" fill="${dk(hairC, .2)}"/><path d="${ls < 0 ? 'M-80 -140L10 -140L-30 -70L-80 -50Z' : 'M120 -140L40 -140L70 -70L120 -50Z'}" fill="${lit(hairC, .14)}"/>` + (o.hairStyle === 'curly' ? curls(-60, -118, 96, -40, lit(hairC, .28), .45, 3 + (o.seed || 0), 10) : `<path d="M-40 -100C-10 -112 40 -110 70 -92M-50 -84C-16 -98 36 -96 76 -76" stroke="${lit(hairC, .22)}" stroke-width="4" fill="none" opacity=".55"/>`));
    }
    // headcloth, front layer: flat plane, lit top, shade fold, woven stripes, the cord band
    if (o.cover) {
      const cv = o.cover;
      s += `<path d="${COVER_FRONT}" fill="${cv.c1}"/>`;
      let inner = '';
      if (cv.c2) for (let i = 0; i < 5; i++) inner += `<path d="M${-58 + i * 30} -130C${-38 + i * 30} -60 ${32 + i * 16} 40 ${62 + i * 12} 222" stroke="${cv.c2}" stroke-width="${i % 2 ? 5 : 11}" fill="none" opacity=".85"/>`;
      inner += `<path d="${ls < 0 ? 'M44 -40C56 20 58 100 66 230L140 230L140 -40Z' : 'M-90 -130L60 -130C10 -110 -40 -90 -90 -60Z'}" fill="${DARK}" opacity=".2"/>`;
      inner += `<path d="${ls < 0 ? 'M-80 -140L60 -140C20 -110 -30 -92 -80 -70Z' : 'M44 -40C56 20 58 100 66 230L140 230L140 -40Z'}" fill="${LIGHT}" opacity=".18"/>`;
      s += clipG(COVER_FRONT, inner);
      if (cv.band) s += `<path d="M-70 -66C-40 -80 0 -84 42 -72C56 -68 68 -62 76 -56L74 -44C66 -50 54 -56 40 -60C0 -72 -40 -68 -70 -54Z" fill="${cv.band}"/><path d="M-70 -66C-40 -80 0 -84 42 -72C56 -68 68 -62 76 -56L75 -52C60 -60 40 -68 0 -72C-30 -74 -50 -68 -70 -60Z" fill="${lit(cv.band, .3)}"/>`;
    }
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) scale(${f2(o.s || 1)})${o.tilt ? ` rotate(${f2(o.tilt)} 10 110)` : ''}">${s}</g>`;
  }

  // ───────── hands (wrist at 0,0, pointing +x; ~130 long), mitten planes, finger divisions as short wedges ─────────
  function handL(type, sk, o = {}) {
    const B = sk.b, D = sk.d, L = sk.l, cut = c => `fill="${c}"`;
    const fing = (x0, y0, x1, y1, w, c) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2; return `<path d="M${f1(x0 + nx)} ${f1(y0 + ny)}L${f1(x1 + nx)} ${f1(y1 + ny)}A${f1(w / 2)} ${f1(w / 2)} 0 0 0 ${f1(x1 - nx)} ${f1(y1 - ny)}L${f1(x0 - nx)} ${f1(y0 - ny)}Z" ${cut(c)}/>`; };
    let s = '';
    if (type === 'fist') {
      s += `<path d="M-6 -26C20 -34 56 -36 74 -24C86 -14 86 18 74 30C56 40 20 36 -6 26Z" ${cut(B)}/><path d="M-6 8C20 18 52 26 76 22C84 16 86 4 84 -4C70 6 40 8 -6 0Z" ${cut(D)}/>`;
      s += `<path d="M44 -30L52 4L48 4Z M60 -26L66 10L62 10Z" ${cut(D)}/><path d="M6 -24C24 -40 50 -44 58 -34C60 -28 52 -24 44 -24C30 -22 20 -18 10 -14Z" ${cut(L)}/>`;
    } else if (type === 'cup') {
      s += `<path d="M-6 -16C30 -18 70 -16 104 -14C120 -13 128 -6 124 2C110 14 70 24 30 24C10 24 -4 18 -6 12Z" ${cut(B)}/><path d="M-6 6C30 14 80 12 124 0C120 10 100 18 70 22C40 26 10 24 -6 14Z" ${cut(D)}/>`;
      s += `<path d="M44 -16L108 -18L104 -12L44 -10Z" ${cut(D)} opacity=".6"/><path d="M20 -14C36 -28 56 -32 66 -28C70 -24 64 -20 56 -19C44 -16 34 -12 26 -8Z" ${cut(L)}/>`;
    } else if (type === 'bless' || type === 'open') {
      const op = type === 'open';
      s += `<path d="M-4 -26C24 -30 52 -30 64 -24L68 22C50 30 20 30 -4 26Z" ${cut(B)}/>`;
      const F = op ? [[-15, 120, 13], [-3, 130, 13], [9, 124, 12.5], [20, 108, 11]] : [[-20, 118, 14], [-6, 132, 14], [8, 128, 13.5], [21, 112, 12]];
      F.forEach(([y, len, w], i) => { s += fing(58, y, len, y * 1.12 + (op ? 8 : 0), w, i % 2 ? D : B); });
      s += fing(16, op ? -22 : 24, op ? 62 : 56, op ? -44 : 44, 15, L);
      s += `<path d="M-4 8C20 16 46 18 66 12L68 22C50 30 20 30 -4 26Z" ${cut(D)}/>`;
    } else if (type === 'flat') {
      s += `<path d="M-4 -24C30 -30 60 -28 76 -22C100 -20 124 -16 138 -8C146 -2 144 8 134 10C110 14 90 16 70 22C40 30 14 30 -4 24Z" ${cut(B)}/><path d="M-4 10C30 18 80 14 140 2C140 8 136 10 134 10C110 14 90 16 70 22C40 30 14 30 -4 24Z" ${cut(D)}/>`;
      s += `<path d="M80 -14L136 -4L134 0L80 -8Z M78 0L132 6L130 9L78 5Z" ${cut(D)} opacity=".7"/><path d="M18 -22C40 -40 62 -46 76 -42C80 -38 74 -32 64 -30C48 -26 34 -20 24 -14Z" ${cut(L)}/>`;
    } else { // rest: hanging, fingers curled
      s += `<path d="M-4 -22C24 -26 50 -24 66 -16C84 -8 92 8 84 22C70 32 30 30 -4 22Z" ${cut(B)}/><path d="M-4 8C30 16 60 18 88 10C88 16 86 20 84 22C70 32 30 30 -4 22Z" ${cut(D)}/>`;
      s += `<path d="M58 -12L68 18L63 18Z M46 -14L54 20L50 20Z" ${cut(D)}/>` + fing(14, -20, 56, -28, 13, L);
    }
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) rotate(${f2(o.a || 0)}) scale(${f2(o.s || 1)} ${f2((o.s || 1) * (o.flip ? -1 : 1))})">${s}</g>`;
  }
  // a tapered limb through shoulder A, elbow B, wrist C: flat fill, a hard shade plane on the side facing lower right (screen)
  function limbL(A, B, C, wa, wb, wc, fill, o = {}) {
    const nrm = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const n1 = nrm(A, B), n2 = nrm(B, C), nb = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2];
    const Lp = (p, n, w) => [p[0] + n[0] * w / 2, p[1] + n[1] * w / 2], Rp = (p, n, w) => [p[0] - n[0] * w / 2, p[1] - n[1] * w / 2];
    const a1 = Lp(A, n1, wa), b1 = Lp(B, nb, wb), c1 = Lp(C, n2, wc), a2 = Rp(A, n1, wa), b2 = Rp(B, nb, wb), c2 = Rp(C, n2, wc);
    const Q = p => `${f1(p[0])} ${f1(p[1])}`;
    const d = `M${Q(a1)}Q${Q(b1)} ${Q(c1)}L${Q(c2)}Q${Q(b2)} ${Q(a2)}Z`;
    // which edge faces the screen's lower right (m mirrors local x into screen x)
    const m = (o.ls || -1) < 0 ? 1 : -1, shadeL = (nb[0] * m + nb[1]) > 0;
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const am = mid(a1, a2), bm = mid(b1, b2), cm = mid(c1, c2);
    const sd = shadeL ? `M${Q(a1)}Q${Q(b1)} ${Q(c1)}L${Q(mid(cm, c1))}Q${Q(mid(bm, b1))} ${Q(mid(am, a1))}Z` : `M${Q(a2)}Q${Q(b2)} ${Q(c2)}L${Q(mid(cm, c2))}Q${Q(mid(bm, b2))} ${Q(mid(am, a2))}Z`;
    let s = `<path d="${d}" fill="${fill}"/>` + shadeOv(sd, o.k || .2);
    if (o.cuff) { // a woven band just inside the sleeve's end
      const dx = C[0] - B[0], dy = C[1] - B[1], l = Math.hypot(dx, dy) || 1, k = 24 / l, k2 = 10 / l;
      const sh = (p, kk) => [p[0] - dx * kk, p[1] - dy * kk];
      s += `<path d="M${Q(sh(c1, k))}L${Q(sh(c2, k))}L${Q(sh(c2, k2))}L${Q(sh(c1, k2))}Z" fill="${o.cuff === true ? dk(fill, .3) : o.cuff}"/>`;
    }
    return s;
  }

  // ───────── a standing robed figure, 3/4 view (same options and local frame as style 1's RW.kit2.figure) ─────────
  // o: x, y (feet), s, dir (+1 faces right), robe {c1, c2, pat 'stripes'|'zig'|'band', pc, hem, trim}, mantle {c1, c2, edge}, sash,
  //    head {...}, arms {near: {e, w, hand, ha, hs, flip, sleeve}, far: {...}}, stride, hold, behind, front
  const ROBE_TOP = 'M-36 -1212C-70 -1204 -104 -1186 -124 -1150C-140 -1120 -146 -1060 -142 -1000C-140 -930 -132 -840 -124 -770';
  function figureL(o) {
    const sk = (o.head && o.head.skin) || SKIN.canaan, rb = o.robe || { c1: PAL.wood };
    const ls = o.dir === 1 ? 1 : -1;
    const hem = rb.hem === undefined ? -40 : rb.hem, st = o.stride || 0, c1 = rb.c1, c2 = rb.c2 || dk(c1, .4);
    const legs = hem < -200;
    const skirt = `C${f1(-150 - st * 30)} -600 ${f1(-180 - st * 40)} ${f1(Math.max(-400, hem - 300))} ${f1(-200 - st * 46)} ${f1(hem + 6)}C-110 ${f1(hem + 26)} 90 ${f1(hem + 34)} ${f1(222 + st * 30)} ${f1(hem + 16)}C${f1(206 + st * 20)} ${f1(Math.max(-400, hem - 300))} 170 -600 146 -770`;
    const robeD = ROBE_TOP + skirt + 'C156 -850 172 -960 172 -1060C172 -1120 154 -1164 112 -1190C80 -1208 30 -1218 -36 -1212Z';
    let s = '';
    // feet and shins (sandals: a sole strip and two straps)
    const foot = (x, y, a, near) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(a)})"><path d="M28 -34C8 -38 -40 -28 -76 -12C-88 -6 -86 6 -72 8L36 8C44 0 40 -26 28 -34Z" fill="${near ? sk.b : sk.d}"/><path d="M-84 2L42 2L42 12L-80 12Z" fill="${PAL.barkDk}"/><path d="M-36 -24L-20 6L-12 6L-28 -26Z M6 -32L-2 6L6 6L12 -32Z" fill="${PAL.woodDk}"/></g>`;
    const calf = (x0, x1, near) => {
      const y0 = hem + 20, Ln = Math.hypot(x1 - x0, -40 - y0), ang = Math.atan2(-40 - y0, x1 - x0) * 180 / Math.PI - 90;
      const d = `M-34 0C-42 ${f1(Ln * .3)} -30 ${f1(Ln * .72)} -20 ${f1(Ln)}L22 ${f1(Ln)}C30 ${f1(Ln * .74)} 54 ${f1(Ln * .36)} 40 0Z`;
      return `<g transform="translate(${f1(x0)} ${f1(y0)}) rotate(${f2(ang)})"><path d="${d}" fill="${near ? sk.b : sk.d}"/>` + (near ? `<path d="M10 0C22 ${f1(Ln * .36)} 18 ${f1(Ln * .74)} 8 ${f1(Ln)}L22 ${f1(Ln)}C30 ${f1(Ln * .74)} 54 ${f1(Ln * .36)} 40 0Z" fill="${sk.d}"/>` : '') + `</g>`;
    };
    const fx = -86 - st * 120, nx = 50 + st * 100;
    if (legs) s += calf(-70 - st * 40, fx + 10, false) + calf(60 + st * 30, nx - 6, true);
    s += foot(fx, -6, -st * 8, false) + foot(nx, 4, st * 6, true);
    // arms (far one behind the body)
    const arm = (a, near) => {
      if (!a) return '';
      const A = near ? [124, -1128] : [-100, -1120];
      const sl = a.sleeve || c1, bare = !!a.bare;
      const sc1 = near ? lit(sl, .1) : dk(sl, .12);
      let g = `<ellipse cx="${A[0] + (near ? 6 : -4)}" cy="${A[1] + 18}" rx="${bare ? 50 : 62}" ry="${bare ? 58 : 70}" fill="${bare ? sk.b : sc1}"/>`;
      g += bare ? limbL(A, a.e, a.w, 88, 66, 46, sk.b, { ls }) : limbL(A, a.e, a.w, 118, 102, a.wide || 104, sc1, { ls, cuff: a.cuff || true });
      if (a.hand) g += handL(a.hand, sk, { x: a.w[0], y: a.w[1], a: a.ha || 0, s: a.hs || 1, flip: a.flip });
      return g;
    };
    s += arm(o.arms && o.arms.far, false);
    // the robe: base plane, woven motif, folds as tapered quills, the shade plane on the screen-right side, a lit edge
    s += `<path d="${robeD}" fill="${c1}"/>`;
    let inner = '';
    if (rb.pat === 'stripes') { const pc = rb.pc || [c2, PAL.paper]; for (let i = -6; i < 8; i++) { const w = i % 3 === 0 ? 22 : 9, x = i * 56; inner += `<path d="M${x - w / 2} -1260L${x + w / 2} -1260L${f1(x * 1.3 + w * .7)} 60L${f1(x * 1.3 - w * .7)} 60Z" fill="${pc[(i + 12) % pc.length]}"/>`; } }
    if (rb.pat === 'zig') { const pc = rb.pc || [PAL.paper, c2]; for (let j = 0; j < 10; j++) { const y = -1160 + j * 118; let d = `M-260 ${y}`; for (let x = -260; x <= 280; x += 36) d += `L${x + 18} ${y + (Math.round(x / 36) % 2 ? 16 : -16)}`; inner += `<path d="${d}" stroke="${pc[j % pc.length]}" stroke-width="12" fill="none"/><path d="M-260 ${y + 42}H280" stroke="${pc[(j + 1) % pc.length]}" stroke-width="7" opacity=".85"/>`; } }
    if (rb.pat === 'band' || rb.pat === 'stripes' || rb.pat === 'zig') { const pc = rb.pc || [c2]; inner += `<path d="M-300 ${f1(hem - 78)}C-100 ${f1(hem - 58)} 100 ${f1(hem - 48)} 300 ${f1(hem - 68)}L300 ${f1(hem - 38)}C100 ${f1(hem - 18)} -100 ${f1(hem - 28)} -300 ${f1(hem - 48)}Z" fill="${pc[0]}"/>` + (rb.pat === 'band' ? `<path d="M-300 ${f1(hem - 104)}C-100 ${f1(hem - 84)} 100 ${f1(hem - 74)} 300 ${f1(hem - 94)}" stroke="${pc[1] || pc[0]}" stroke-width="9" fill="none"/>` + `<path d="M-300 ${f1(hem - 63)}C-100 ${f1(hem - 43)} 100 ${f1(hem - 33)} 300 ${f1(hem - 53)}" stroke="${lit(pc[0], .5)}" stroke-width="4" fill="none" stroke-dasharray="14 12"/>` : ''); }
    inner += pat('M-300 -1300H300V100H-300Z', rb.tex || 'weave', 'd', rb.pat ? .05 : .08);
    // folds: dark quills converging on the belt, pale quills between
    const fy = hem + 30;
    inner += `<path d="M-46 -760L-30 -760L-112 ${f1(fy)}L-150 ${f1(fy)}Z M84 -760L98 -760L156 ${f1(fy)}L118 ${f1(fy)}Z M10 -740L22 -740L18 ${f1(fy)}L-6 ${f1(fy)}Z M100 -1160L118 -1150L44 -800L32 -800Z" fill="${DARK}" opacity=".16"/>`;
    inner += `<path d="M-84 -740L-74 -740L-160 ${f1(fy)}L-182 ${f1(fy)}Z M46 -740L54 -740L76 ${f1(fy)}L58 ${f1(fy)}Z" fill="${LIGHT}" opacity=".16"/>`;
    inner += ls < 0 ? `<path d="M70 -1230C100 -1100 96 -900 84 -790L130 ${f1(fy)}L400 ${f1(fy)}L400 -1230Z" fill="${DARK}" opacity=".2"/><path d="M-200 -1230L-112 -1230C-128 -1100 -134 -900 -130 -790L-176 ${f1(fy)}L-260 ${f1(fy)}Z" fill="${LIGHT}" opacity=".14"/>`
      : `<path d="M-50 -1230C-80 -1100 -84 -900 -72 -790L-130 ${f1(fy)}L-400 ${f1(fy)}L-400 -1230Z" fill="${DARK}" opacity=".2"/><path d="M220 -1230L130 -1230C150 -1100 156 -900 150 -790L200 ${f1(fy)}L280 ${f1(fy)}Z" fill="${LIGHT}" opacity=".14"/>`;
    s += clipG(robeD, inner);
    if (o.sash) {
      const sa = o.sash;
      s += `<path d="M-128 -800C-40 -778 60 -778 150 -802L148 -738C60 -718 -40 -718 -124 -740Z" fill="${sa}"/><path d="M-128 -800C-40 -778 60 -778 150 -802L149 -786C60 -762 -40 -762 -127 -784Z" fill="${lit(sa, .2)}"/>`;
      let z = 'M-120 -760'; for (let x = -120; x < 146; x += 16) z += `L${x + 8} ${f1(-760 + (x / 16 % 2 ? 7 : -7) + Math.abs(x - 10) * .06)}`;
      s += `<path d="${z}" stroke="${lit(sa, .55)}" stroke-width="3.5" fill="none" opacity=".8"/>`;
      s += `<path d="M90 -744L108 -744L122 -580L104 -578Z" fill="${sa}"/><path d="M112 -744L128 -744L146 -600L130 -598Z" fill="${dk(sa, .2)}"/><path d="M104 -578L122 -580L120 -566L106 -564Z M130 -598L146 -600L146 -588L132 -586Z" fill="${lit(sa, .4)}"/>`;
    }
    if (o.mantle) {
      const m = o.mantle, md = 'M150 -1150C176 -1100 186 -900 194 -700C200 -560 206 -400 210 -280L124 -250C64 -420 4 -640 -116 -900C-90 -1000 -40 -1100 20 -1176C60 -1192 120 -1184 150 -1150Z';
      s += `<path d="${md}" fill="${m.c1}"/>` + clipG(md, `<path d="M70 -1200L230 -1200L230 -200L140 -200C120 -500 100 -800 70 -1200Z" fill="${DARK}" opacity=".2"/><path d="M-120 -900C-60 -1000 0 -1100 40 -1190L60 -1190C30 -1080 -30 -980 -90 -880Z" fill="${LIGHT}" opacity=".16"/><path d="M110 -1100L124 -1100L150 -400L134 -400Z" fill="${DARK}" opacity=".16"/>` + (m.pat ? pat(md, m.pat, 'd', .12) : ''));
      if (m.edge) s += `<path d="M-116 -900C4 -640 64 -420 124 -250L140 -258C80 -430 18 -650 -102 -910Z" fill="${m.edge}"/>`;
    }
    // neck, collar trim, head
    s += `<path d="M-36 -1290C-38 -1250 -40 -1226 -44 -1196L54 -1190C50 -1222 50 -1250 52 -1300Z" fill="${sk.d}"/>`;
    s += `<path d="M-64 -1214C-30 -1186 30 -1182 84 -1206L80 -1192C30 -1168 -30 -1172 -60 -1200Z" fill="${rb.trim || c2}"/>`;
    if (o.behind) s += o.behind;
    s += headL(Object.assign({ x: -10, y: -1350, s: 1, ls }, o.head || {}));
    if (o.hold) s += o.hold;
    s += arm(o.arms && o.arms.near, true);
    if (o.front) s += o.front;
    const sc = o.s || .3;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f2((o.dir || -1) * -sc)} ${f2(sc)})">${s}</g>`;
  }

  // ───────── a donkey, side view (hooves at y 0, facing LEFT, withers ~650 tall, as style 1) ─────────
  function donkeyL(o) {
    const c = o.col || PAL.grey, cl = o.belly || lit(c, .45), cd = dk(c, .22), hd = o.headDown || 0, hoof = dk(c, .55);
    let s = '';
    const legF = (x, dx, col) => `<path d="M${x - 50} -440C${x - 46} -330 ${x - 34 + dx} -260 ${x - 30 + dx} -220L${x - 24 + dx} -44L${x + 14 + dx} -44L${x + 10 + dx} -220C${x + 14 + dx} -270 ${x + 30} -350 ${x + 40} -430Z" fill="${col}"/><path d="M${x - 30 + dx} -46L${x + 18 + dx} -46L${x + 22 + dx} 0L${x - 36 + dx} 0Z" fill="${hoof}"/>`;
    const legH = (x, dx, col) => `<path d="M${x - 70} -560C${x - 60} -440 ${x - 10} -330 ${x + 20 + dx} -250C${x + 26 + dx} -200 ${x + 4 + dx} -120 ${x + 2 + dx} -44L${x + 38 + dx} -44C${x + 40 + dx} -120 ${x + 54 + dx} -200 ${x + 50 + dx} -260C${x + 70} -340 ${x + 84} -450 ${x + 74} -560Z" fill="${col}"/><path d="M${x + dx} -46L${x + 42 + dx} -46L${x + 46 + dx} 0L${x - 6 + dx} 0Z" fill="${hoof}"/>`;
    s += legF(-170, -10, cd) + legH(300, 20, cd);
    s += `<path d="M366 -596C410 -520 414 -420 402 -320L390 -322C398 -420 394 -510 356 -584Z" fill="${cd}"/><path d="M402 -330C386 -296 404 -262 420 -276C426 -300 418 -326 402 -330Z" fill="${hoof}"/>`;
    const body = 'M-280 -470C-306 -560 -250 -650 -150 -656C0 -636 120 -628 240 -646C330 -656 386 -600 384 -520C382 -456 350 -400 296 -380C200 -340 0 -330 -160 -342C-236 -352 -266 -406 -280 -470Z';
    s += `<path d="${body}" fill="${c}"/>` + clipG(body, `<path d="M-320 -420C-100 -380 100 -380 400 -440L400 -300L-320 -300Z" fill="${cl}"/><path d="M-320 -700L400 -700L400 -600C200 -610 0 -620 -320 -600Z" fill="${lit(c, .14)}"/><path d="M-182 -650L-168 -650L-160 -450L-176 -450Z" fill="${cd}"/>`);
    s += `<g transform="rotate(${f2(-hd * 38)} -230 -560)">`;
    s += `<path d="M-150 -650C-230 -700 -330 -790 -392 -826L-444 -640C-390 -566 -320 -500 -280 -462Z" fill="${c}"/><path d="M-150 -656C-230 -710 -330 -796 -388 -834L-396 -810C-330 -770 -230 -690 -160 -636Z" fill="${hoof}"/>`;
    s += `<path d="M-400 -822C-338 -872 -322 -1010 -332 -1070C-352 -1040 -380 -920 -414 -830Z" fill="${cd}"/>`;
    s += `<path d="M-396 -816C-452 -792 -562 -702 -614 -628C-642 -592 -638 -548 -604 -530C-580 -520 -548 -528 -520 -550C-490 -572 -444 -604 -424 -644C-404 -684 -380 -764 -396 -816Z" fill="${c}"/>`;
    s += `<path d="M-588 -628C-618 -612 -640 -586 -634 -560C-628 -534 -598 -524 -570 -534C-556 -546 -560 -590 -588 -628Z" fill="${cl}"/><ellipse cx="-618" cy="-584" rx="7" ry="5" fill="${hoof}" transform="rotate(-40 -618 -584)"/>`;
    s += `<ellipse cx="-478" cy="-742" rx="14" ry="10" fill="${cl}"/><ellipse cx="-480" cy="-742" rx="8" ry="7" fill="${PAL.ink}"/>`;
    s += `<path d="M-420 -800L-406 -796L-404 -1060C-380 -1010 -366 -900 -380 -816Z" fill="${c}"/><path d="M-398 -840L-394 -1020C-384 -980 -380 -900 -386 -840Z" fill="${cl}"/><path d="M-404 -1040L-396 -1072L-388 -1040Z" fill="${hoof}"/>`;
    if (o.lead) s += `<path d="M-596 -622Q${f1((o.lead[0] - 596) / 2 - 150)} ${f1(Math.max(o.lead[1], -600) + 160)} ${f1(o.lead[0])} ${f1(o.lead[1])}" stroke="${PAL.woodDk}" stroke-width="7" fill="none"/>`;
    s += `</g>`;
    s += legF(-130, 10, c) + legH(330, -6, c);
    if (o.pack) s += `<path d="M-130 -640C-40 -680 120 -680 210 -640L224 -470C120 -440 -60 -440 -146 -470Z" fill="${o.pack.c1}"/>` + pat('M-130 -640C-40 -680 120 -680 210 -640L224 -470C120 -440 -60 -440 -146 -470Z', 'weave', 'd', .12) + `<path d="M-138 -570C-40 -550 120 -550 216 -570L217 -546C120 -526 -40 -526 -139 -546Z" fill="${o.pack.c2}"/><path d="M150 -650L224 -470L190 -462L130 -646Z" fill="${DARK}" opacity=".18"/>`;
    const sc = o.s || .4;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f2((o.dir || -1) * -sc)} ${f2(sc)})">${s}</g>`;
  }

  // ───────── silver (weighed lumps and plain rings; never coins in Joseph's day) and pouches ─────────
  const SIL = { b: '#bdb9b6', l: '#ece8e2', d: '#8a8584', dd: '#686264' };
  function silverBitsL(cx, cy, n, sc, seed, ringP = .34, spread = 1) {
    const r = rnd(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - .5) * 56 * sc * Math.sqrt(n) * spread, y = cy + (r() - .5) * 22 * sc * Math.sqrt(n * .6) * spread, k = sc * (.7 + r() * .6);
      if (r() > 1 - ringP) {
        s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(15 * k)}" ry="${f1(7 * k)}" fill="none" stroke="${SIL.d}" stroke-width="${f1(6.5 * k)}"/><path d="M${f1(x - 15 * k)} ${f1(y)}A${f1(15 * k)} ${f1(7 * k)} 0 0 1 ${f1(x + 15 * k)} ${f1(y)}" stroke="${SIL.l}" stroke-width="${f1(3.6 * k)}" fill="none"/>`;
      } else {
        const m = 7, rr0 = (9 + r() * 6) * k, el = .62 + r() * .2, pts = [];
        for (let j = 0; j < m; j++) { const a = j / m * 6.283, rr = rr0 * (.78 + r() * .36); pts.push([x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr * el]); }
        const d = P2(pts);
        s += `<path d="${d}" fill="${SIL.b}"/>` + clipG(d, `<path d="M${f1(x - 40 * k)} ${f1(y - 2 * k)}L${f1(x + 40 * k)} ${f1(y + 6 * k)}L${f1(x + 40 * k)} ${f1(y + 40 * k)}L${f1(x - 40 * k)} ${f1(y + 40 * k)}Z" fill="${SIL.d}"/><path d="M${f1(x - 40 * k)} ${f1(y - 40 * k)}L${f1(x + 10 * k)} ${f1(y - 40 * k)}L${f1(x - 4 * k)} ${f1(y - 3 * k)}L${f1(x - 40 * k)} ${f1(y - 6 * k)}Z" fill="${SIL.l}"/>`);
      }
    }
    return s;
  }
  function pouchSL(o = {}) {
    const c = o.c || PAL.wood, body = 'M-50 -60C-70 -30 -64 0 -40 8C-10 16 20 16 44 6C66 -6 66 -40 46 -64C30 -70 -30 -70 -50 -60Z';
    return `<g transform="translate(${f1(o.x || 0)} ${f1(o.y || 0)}) rotate(${f2(o.a || 0)}) scale(${f2(o.s || 1)})"><path d="${body}" fill="${c}"/>` + clipG(body, `<path d="M10 -80L90 -80L90 30L-10 30C20 0 26 -40 10 -80Z" fill="${dk(c, .22)}"/><path d="M-80 -80L-20 -80C-44 -50 -46 -20 -30 20L-80 20Z" fill="${lit(c, .14)}"/>` + pat(body, 'stripes', 'd', .1)) +
      `<path d="M-34 -66C-24 -88 -14 -100 -26 -114L-14 -118C0 -102 -10 -88 -20 -66Z M34 -66C26 -88 16 -100 28 -114L16 -118C2 -102 12 -88 20 -66Z" fill="${c}"/><path d="M-38 -74C-10 -82 14 -82 40 -74L40 -64C14 -72 -10 -72 -38 -64Z" fill="${PAL.barkDk}"/></g>`;
  }
  // the kit in use: the shared one when it exists (same API and units), else the local one above
  const figure = FK ? FK.figure : figureL, hand = FK ? FK.hand : handL;
  const silverBits = FK && FK.silverBits ? FK.silverBits : silverBitsL;
  const pouchS = FK && FK.pouch ? o => FK.pouch(Object.assign({ c: PAL.wood }, o)) : pouchSL;
  // donkeys: o.col/o.belly tint the local one; o.night tints the shared one toward the dusk (a colour-matrix filter, plate only)
  const NIGHT_F = `<filter id="rwbNightF" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".46 0 0 0 .133 0 .46 0 0 .127 0 0 .46 0 .195 0 0 0 1 0"/></filter>`;
  const donkey = FK && FK.donkey ? o => (o.night ? `<g filter="url(#rwbNightF)">${FK.donkey(o)}</g>` : FK.donkey(o)) : donkeyL;
  // folk star (4 or 8 points) and a ring of dots
  const star4 = (x, y, r, col, op = 1) => `<path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * .26)} ${f1(y - r * .26)}L${f1(x + r)} ${f1(y)}L${f1(x + r * .26)} ${f1(y + r * .26)}L${f1(x)} ${f1(y + r)}L${f1(x - r * .26)} ${f1(y + r * .26)}L${f1(x - r)} ${f1(y)}L${f1(x - r * .26)} ${f1(y - r * .26)}Z" fill="${col}" opacity="${f2(op)}"/>`;

  // ═════════════ THE SACK'S MOUTH: dusk at the lodging place ═════════════
  const SM = { lamp: [1236, 700], silver: [1030, 766], pouch: [900, 774] };
  const NIGHT = '#3f3c5c', nt = (c, k = .55) => mx(c, NIGHT, k);
  RW.sackMouth = (o = {}) => {
    let s = '';
    // the dusk sky in stacked bands (deep slate to plum to a last ember line), first stars, a crescent moon
    const bands = [[0, '#323b55'], [150, '#3a3f5c'], [290, '#463f60'], [400, '#584463'], [480, '#6e4c62'], [530, '#8a5a5c']];
    let sky = `<rect width="1920" height="1080" fill="${bands[0][1]}"/>`;
    bands.slice(1).forEach(([y, c], i) => { let d = `M-20 ${y}`; for (let x = -20; x <= 1960; x += 120) d += `Q${x + 60} ${y + (i % 2 ? 10 : -10)} ${x + 120} ${y}`; sky += `<path d="${d}V1100H-20Z" fill="${c}"/>`; });
    s += STYLE.paint(sky, 'soft');
    const r = rnd(77);
    for (let i = 0; i < 34; i++) { const x = r() * 1920, y = 20 + r() * 400, big = r() > .78; s += big ? star4(x, y, 7 + r() * 5, PAL.honeyLit, .85) : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.6 + r() * 1.8)}" fill="${PAL.milk}" opacity="${f2(.45 + r() * .4)}"/>`; }
    s += `<circle cx="1470" cy="140" r="46" fill="${PAL.honeyLit}"/><circle cx="1492" cy="128" r="42" fill="${bands[0][1]}"/>`;
    for (let i = 0; i < 10; i++) { const a = -2.2 + i * .44; s += `<circle cx="${f1(1470 + Math.cos(a) * 66)}" cy="${f1(140 + Math.sin(a) * 66)}" r="3" fill="${PAL.honeyLit}" opacity=".55"/>`; }
    // far hills and the lodging place: a long wall with an arched gate, a little tower, a palm
    let bg = `<path d="M-40 560C200 520 420 534 620 520C860 506 1100 530 1340 516C1560 504 1760 520 1960 512V700H-40Z" fill="${nt(PAL.sageDk, .62)}"/>`;
    bg += `<path d="M-40 560H1960V1100H-40Z" fill="${nt(PAL.wood, .6)}"/>`;
    const wall = 'M-40 580H520V528H760V580H1960V720H-40Z';
    bg += `<path d="${wall}" fill="${nt(PAL.paper3, .58)}"/>` + pat(wall, 'brick', 'd', .16) + `<path d="M-40 580H520V528H760V580H1960V592H-40Z" fill="${nt(PAL.paper, .5)}"/>`;
    bg += `<path d="M520 528H760V516H520Z" fill="${nt(PAL.paper, .48)}"/>` + GEO.windows(540, 548, 4, 1, 22, 20, 36, 0, { col: nt(PAL.slateDk, .4), kind: 'arch' });
    bg += GEO.arch(600, 720, 96, 150, nt(PAL.barkDk, .45), { inner: false }) + `<path d="M552 720V614A48 48 0 0 1 648 614V720H636V616A36 36 0 0 0 564 616V720Z" fill="${nt(PAL.paper, .45)}"/>`;
    bg += GEO.box(1000, 580, 110, 110, { col: nt(PAL.paper3, .56), side: 26, pat: 'brick', patOp: .14 }) + GEO.roof('dome', 1000, 470, 110, 54, { col: nt(PAL.coralDk, .55), ribs: 4, finial: 'ball', fs: .7 });
    bg += GEO.windows(1022, 500, 2, 1, 22, 28, 22, 0, { col: nt(PAL.honey, .25), kind: 'arch' });
    // the palm: a tapered trunk with chevrons, fronds as split quills
    const trunk = 'M1610 600C1620 460 1612 320 1634 184L1650 186C1636 320 1644 460 1640 600Z';
    bg += `<path d="${trunk}" fill="${nt(PAL.wood, .55)}"/>` + pat(trunk, 'chev', 'd', .25);
    for (let i = 0; i < 9; i++) {
      const a = -3.05 + i * .42, L = 190 + (i % 2) * 40, tx = 1642 + Math.cos(a) * L, ty = 184 + Math.sin(a) * L * .7 + 60 * Math.abs(Math.cos(a));
      const mxp = 1642 + Math.cos(a) * L * .5, myp = 184 + Math.sin(a) * L * .35 - 26;
      const nx = -Math.sin(a) * 16, ny = Math.cos(a) * 16;
      bg += `<path d="M1642 184Q${f1(mxp + nx)} ${f1(myp + ny)} ${f1(tx)} ${f1(ty)}Q${f1(mxp)} ${f1(myp)} 1642 184Z" fill="${nt(PAL.sageDk, .5)}"/><path d="M1642 184Q${f1(mxp - nx)} ${f1(myp - ny)} ${f1(tx)} ${f1(ty)}Q${f1(mxp)} ${f1(myp)} 1642 184Z" fill="${nt(PAL.mossDk, .5)}"/>`;
    }
    bg += `<circle cx="1640" cy="196" r="12" fill="${nt(PAL.wood, .5)}"/><circle cx="1656" cy="202" r="10" fill="${nt(PAL.woodDk, .5)}"/>`;
    // donkeys tethered by the wall, dim in the dusk
    bg += `<defs>${NIGHT_F}</defs>` + donkey({ x: 1700, y: 770, s: .42, dir: -1, headDown: .5, col: nt(PAL.grey, .5), belly: nt(PAL.greyL, .45), night: true }) + donkey({ x: 230, y: 760, s: .38, dir: 1, col: nt(PAL.grey, .5), belly: nt(PAL.greyL, .45), night: true });
    bg += `<path d="M-40 1000C400 960 1500 960 1960 1000V1100H-40Z" fill="${nt(PAL.woodDk, .6)}"/>`;
    s += STYLE.paint(bg, 'paint');
    // the lamp's warm pool: stacked flat rings of light (folk glow), strongest at the sack
    const LX = 1040, LY = 740;
    for (let i = 0; i < 5; i++) s += `<ellipse cx="${LX}" cy="${LY}" rx="${760 - i * 120}" ry="${330 - i * 50}" fill="${PAL.honey}" opacity=".08"/>`;
    // the three brothers (poses as style 1): left, frightened, his hand at his mouth
    let fg = '';
    fg += figure({ x: 470, y: 1690, s: .98, dir: 1, robe: ROBE.brown, sash: SASH[2], head: { skin: SKIN.canaan, beard: 'full', beardCol: FK ? HAIR[3] : '#3e2a1c', hair: HAIR[3], hairStyle: 'curly', cover: COVERS[0], tilt: -10, seed: 1, ex: { browIn: 1, open: 1.3, look: [.7, .7] } },
      arms: { near: { e: [180, -900], w: [-60, -1080], hand: 'rest', ha: -60 }, far: { e: [-200, -900], w: [-300, -760], hand: 'rest', ha: 120 } } });
    // right: holds the lamp low over the sack
    fg += figure({ x: 1450, y: 1700, s: 1, dir: -1, robe: ROBE.indigo, sash: SASH[1], head: { skin: SKIN.canaan, beard: 'short', beardCol: '#4a3020', hair: '#4a3020', hairStyle: 'short', tilt: -12, seed: 2, ex: { browIn: .9, browUp: .4, open: 1.25, look: [-.7, .8] } },
      arms: { near: { e: [160, -870], w: [60, -700], hand: 'rest', ha: 100 }, far: { e: [-150, -820], w: [-230, -1000], hand: 'cup', ha: -30 } } });
    // the clay lamp in his palm: body, lit top, the nozzle the Live flame burns from
    { const [x, y] = SM.lamp;
      fg += `<path d="M${x - 46} ${y + 8}C${x - 40} ${y + 30} ${x + 30} ${y + 30} ${x + 40} ${y + 6}L${x + 16} ${y - 2}C${x} ${y - 6} ${x - 30} ${y - 4} ${x - 46} ${y + 8}Z" fill="${PAL.coralDk}"/><path d="M${x - 46} ${y + 8}C${x - 30} ${y - 4} ${x} ${y - 6} ${x + 16} ${y - 2}L${x + 40} ${y + 6}C${x + 20} ${y + 6} ${x - 20} ${y + 6} ${x - 46} ${y + 8}Z" fill="${PAL.coralLit}"/><ellipse cx="${x - 8}" cy="${y + 4}" rx="24" ry="6" fill="${PAL.barkDk}"/><path d="M${x - 40} ${y + 16}C${x - 20} ${y + 22} ${x + 10} ${y + 22} ${x + 34} ${y + 12}" stroke="${PAL.ochreLit}" stroke-width="3" fill="none" stroke-dasharray="6 7"/>`; }
    // centre: the brother who opened his sack, startled, his hand flung up
    fg += figure({ x: 965, y: 1830, s: 1.08, dir: 1, robe: ROBE.ochre, sash: SASH[0], head: { skin: SKIN.canaan, beard: 'full', beardCol: FK ? HAIR[1] : '#2e1e14', hair: HAIR[1], cover: COVERS[1], tilt: -8, seed: 3, ex: { browUp: 1, browIn: .5, open: 1.7, mouth: .55, look: [.2, .9] } },
      arms: { near: { e: [230, -970], w: [250, -1170], hand: 'bless', ha: -82 }, far: { e: [-150, -860], w: [-90, -720], hand: 'rest', ha: 80 } } });
    s += STYLE.paint(fg, 'soft');
    // the open sack in front: burlap planes and weave, a rolled rim, grain heaped in the mouth, the pouch tipped, silver spilling
    let sk = '';
    const sackD = 'M640 1100C620 980 650 860 700 790L1220 790C1270 860 1300 980 1280 1100Z';
    sk += `<path d="${sackD}" fill="${PAL.woodLit}"/>` + clipG(sackD, `<path d="M1050 780C1120 880 1150 980 1140 1100H1300V780Z" fill="${DARK}" opacity=".22"/><path d="M600 780H780C730 860 712 980 720 1100H600Z" fill="${LIGHT}" opacity=".16"/>` + pat(sackD, 'weave', 'd', .14) + `<path d="M860 800L876 800L872 1100L850 1100Z M1000 800L1016 800L1030 1100L1008 1100Z" fill="${DARK}" opacity=".12"/>`);
    const rim = 'M690 800C660 760 690 730 730 740C800 716 880 728 960 720C1040 728 1120 716 1190 740C1232 730 1262 760 1230 800C1110 830 810 830 690 800Z';
    sk += `<path d="${rim}" fill="${PAL.ochreLit}"/>` + clipG(rim, `<path d="M640 790C800 820 1110 820 1280 790V840H640Z" fill="${DARK}" opacity=".2"/><path d="M1100 700H1280V840H1150Z" fill="${DARK}" opacity=".14"/>` + pat(rim, 'weave', 'd', .12));
    sk += `<ellipse cx="960" cy="772" rx="232" ry="40" fill="${PAL.barkDk}"/>`;
    // grain heap: an ochre mound with a shade lune and seeds
    const heapD = 'M748 778C780 744 860 726 960 724C1060 726 1140 744 1172 778C1100 800 820 800 748 778Z';
    sk += `<path d="${heapD}" fill="${PAL.honey}"/>` + clipG(heapD, `<path d="M980 700C1060 720 1120 750 1180 790H980Z" fill="${DARK}" opacity=".14"/><path d="M760 760C820 736 880 726 940 724L900 760Z" fill="${LIGHT}" opacity=".25"/>` + pat(heapD, 'seeds', 'd', .3));
    // the pouch tipped in the grain, mouth to the right
    { const [px, py] = SM.pouch;
      const pd = `M${px - 96} ${py - 10}C${px - 112} ${py - 62} ${px - 62} ${py - 92} ${px - 20} ${py - 86}C${px + 10} ${py - 82} ${px + 30} ${py - 64} ${px + 48} ${py - 52}L${px + 70} ${py - 62}L${px + 78} ${py - 8}L${px + 50} ${py - 20}C${px + 30} ${py - 6} ${px - 20} ${py + 14} ${px - 58} ${py + 10}C${px - 80} ${py + 6} ${px - 92} ${py + 2} ${px - 96} ${py - 10}Z`;
      sk += `<ellipse cx="${px + 20}" cy="${py + 12}" rx="118" ry="16" fill="${PAL.ochreDk}" opacity=".6"/>`;
      sk += `<path d="${pd}" fill="${PAL.wood}"/>` + clipG(pd, `<path d="M${px - 120} ${py - 30}C${px - 40} ${py - 20} ${px + 20} ${py - 30} ${px + 90} ${py - 50}V${py + 30}H${px - 120}Z" fill="${DARK}" opacity=".24"/><path d="M${px - 110} ${py - 100}H${px}C${px - 40} ${py - 80} ${px - 80} ${py - 60} ${px - 110} ${py - 30}Z" fill="${LIGHT}" opacity=".18"/>` + pat(pd, 'stripes', 'd', .1));
      sk += `<ellipse cx="${px + 74}" cy="${py - 35}" rx="11" ry="26" fill="${PAL.barkDk}"/><path d="M${px + 50} ${py - 54}C${px + 70} ${py - 84} ${px + 98} ${py - 86} ${px + 110} ${py - 70}L${px + 104} ${py - 64}C${px + 94} ${py - 76} ${px + 72} ${py - 76} ${px + 56} ${py - 50}Z" fill="${PAL.woodDk}"/>`;
      sk += silverBits(px + 80, py - 30, 2, .75, 9, 0) + silverBits(px + 128, py - 6, 5, .8, 13, .2) + silverBits(px + 186, py + 4, 3, .72, 17, 0); }
    sk += `<path d="M640 1010C900 1050 1040 1050 1280 1010L1290 1100H630Z" fill="${DARK}" opacity=".18"/>`;
    s += STYLE.paint(sk, 'soft');
    // a warm wash of lamplight over the near faces and the sack (glow gradient only)
    s += `<ellipse cx="1080" cy="620" rx="640" ry="420" fill="url(#stGlow)" opacity=".28"/>`;
    return s;
  };
  // Live: a spiral flame flickers at the nozzle and its glow breathes; the silver glints
  RW.sackMouthLive = (t, o = {}) => {
    const L = SM.lamp, fl = .82 + .1 * Math.sin(t * 13) + .08 * Math.sin(t * 29 + 1);
    let s = `<ellipse cx="${L[0] - 160}" cy="${L[1] + 60}" rx="${f1(760 * fl)}" ry="${f1(520 * fl)}" fill="url(#stGlow)" opacity="${f2(.12 + .08 * fl)}"/>`;
    const fx = L[0] + 30 + Math.sin(t * 9) * 1.5, fy = L[1] - 2;
    s += `<circle cx="${f1(fx)}" cy="${f1(fy - 16)}" r="${f1(46 * fl)}" fill="url(#stGlow)" opacity=".9"/>`;
    s += GEO.flame(fx, fy, .36 + .04 * fl, { t, cols: [PAL.coral, PAL.honey, PAL.goldLit] });
    const S0 = SM.silver;
    [[-46, -40, 0], [-4, -10, 1.7], [30, -2, 3.1], [62, 10, 4.4]].forEach(([dx, dy, ph]) => { const k = Math.max(0, Math.sin(t * 2.2 + ph)); if (k > .05) s += star4(S0[0] + dx, S0[1] + dy, 4 + 9 * k, PAL.milk, .9 * k); });
    return s;
  };


  // ═════════════ JACOB'S DOUBLE SILVER: back in Canaan, the second journey ═════════════
  // Jacob (right, facing left) lays his hand over his son's cupped hands, which hold two pouches: "take double money in your hand".
  const JD = { jacob: { x: 1190, y: 1220, s: .66 }, son: { x: 730, y: 1220, s: .66 }, pouches: [[908, 668], [950, 662]], tail: [1270, 462] };
  // as the shared kit's Canaan scene draws him (RW.canaan), so he is the same man in both scenes
  const JACOB_HEAD = { skin: SKIN.canaanOld, age: 1, beard: 'long', beardCol: GREY[0], hair: GREY[0], browCol: GREY[1], cover: { c1: '#f1e8d6', c2: '#a0805e', band: '#5a3a2a' } };
  // cracked earth: a jittered cell network, larger toward the viewer, in a darker tone of the ground
  function cracksL(y0, y1, seed, col) {
    const r = rnd(seed); let d = ''; const rows = [];
    for (let y = y0; y < y1 + 60;) { const h = 10 + (y - y0) * .12, row = []; for (let x = -60; x < 1990; x += h * (2.2 + r() * .8)) row.push([x + (r() - .5) * h, y + (r() - .5) * h * .5]); rows.push(row); y += h; }
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length - 1; i++) if (r() > .15) d += `M${f1(row[i][0])} ${f1(row[i][1])}L${f1(row[i + 1][0])} ${f1(row[i + 1][1])}`;
      if (j < rows.length - 1) { const nx = rows[j + 1]; for (let i = 0; i < row.length; i++) { if (r() > .5) continue; const q = nx[Math.min(nx.length - 1, Math.round(i * nx.length / row.length))]; d += `M${f1(row[i][0])} ${f1(row[i][1])}L${f1(q[0])} ${f1(q[1])}`; } }
    }
    return `<path d="${d}" stroke="${col}" stroke-width="2.6" fill="none" opacity=".5"/>`;
  }
  // a withered tree: tapered geometric limbs, lit on the left
  function deadTreeL(x, y, k, seed) {
    const r = rnd(seed), T = PAL.bark;
    let s = `<path d="M${f1(x - 40 * k)} ${f1(y)}C${f1(x - 20 * k)} ${f1(y - 160 * k)} ${f1(x - 50 * k)} ${f1(y - 300 * k)} ${f1(x - 10 * k)} ${f1(y - 420 * k)}L${f1(x + 20 * k)} ${f1(y - 410 * k)}C${f1(x)} ${f1(y - 300 * k)} ${f1(x + 30 * k)} ${f1(y - 160 * k)} ${f1(x + 46 * k)} ${f1(y)}Z" fill="${T}"/>`;
    s += `<path d="M${f1(x + 4 * k)} ${f1(y)}C${f1(x - 6 * k)} ${f1(y - 160 * k)} ${f1(x - 16 * k)} ${f1(y - 300 * k)} ${f1(x + 4 * k)} ${f1(y - 414 * k)}L${f1(x + 20 * k)} ${f1(y - 410 * k)}C${f1(x)} ${f1(y - 300 * k)} ${f1(x + 30 * k)} ${f1(y - 160 * k)} ${f1(x + 46 * k)} ${f1(y)}Z" fill="${dk(T, .25)}"/>`;
    const br = (x0, y0, a, l, w, d) => {
      if (d > 3) return '';
      const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l, nx = -Math.sin(a) * w / 2, ny = Math.cos(a) * w / 2;
      let g = `<path d="M${f1(x0 + nx)} ${f1(y0 + ny)}L${f1(x1)} ${f1(y1)}L${f1(x0 - nx)} ${f1(y0 - ny)}Z" fill="${d % 2 ? dk(T, .15) : T}"/>`;
      g += br(x1 - Math.cos(a) * l * .2, y1 - Math.sin(a) * l * .2, a - .45 - r() * .3, l * .68, w * .6, d + 1) + br(x1 - Math.cos(a) * l * .3, y1 - Math.sin(a) * l * .3, a + .35 + r() * .3, l * .62, w * .58, d + 1);
      if (d === 3 && r() > .55) g += GEO.leaf(x1, y1, .22 * k, a * 57 + 90, PAL.ochre);
      return g;
    };
    s += br(x, y - 400 * k, -1.9, 160 * k, 22 * k, 0) + br(x, y - 380 * k, -1.0, 150 * k, 20 * k, 0) + br(x - 10 * k, y - 300 * k, -2.6, 130 * k, 16 * k, 1);
    return s;
  }
  // the black goat-hair tent (right), opening to the left: woven strips, a rug, a water jar, poles and ropes
  function tentL(x, y, k) {
    const C = '#4a3634', Cd = '#382828', Cl = '#5c4440';
    let s = `<g transform="translate(${x} ${y}) scale(${k})">`;
    s += `<path d="M-40 0L-20 -330L700 -350L760 0Z" fill="${Cd}"/><path d="M20 -250C140 -270 260 -270 380 -250L380 -10L20 -10Z" fill="#30221f"/>`;
    s += `<path d="M40 -10C120 -44 260 -44 360 -10Z" fill="${PAL.verm}"/><path d="M80 -18C150 -36 250 -36 320 -18L310 -14C240 -30 160 -30 90 -14Z" fill="${PAL.ochreLit}"/>`;
    s += `<path d="M300 -10C290 -60 300 -100 320 -110C340 -100 350 -60 340 -10Z" fill="${PAL.coral}"/><path d="M320 -110C340 -100 350 -60 340 -10H322Z" fill="${PAL.coralDk}"/><path d="M304 -100H336V-92H304Z" fill="${PAL.woodDk}"/>`;
    const roof = 'M-120 -300C-60 -400 40 -420 120 -400C220 -440 340 -460 440 -430C540 -460 660 -440 760 -390L800 -300C700 -320 600 -330 520 -320C420 -330 300 -330 200 -320C100 -320 0 -320 -120 -300Z';
    s += `<path d="${roof}" fill="${C}"/>` + pat(roof, 'hstripes', 'd', .22) + clipG(roof, `<path d="M-130 -460H300C200 -420 60 -400 -130 -330Z" fill="${Cl}"/>`);
    s += `<path d="M-120 -300C0 -320 100 -320 200 -320C300 -330 420 -330 520 -320C600 -330 700 -320 800 -300L800 -290C700 -310 600 -318 520 -310C420 -320 300 -320 200 -310C100 -310 0 -310 -120 -290Z" fill="${PAL.ochreDk}" opacity=".7"/>`;
    const curt = 'M520 -320C540 -200 530 -100 560 0L780 0L800 -300Z';
    s += `<path d="${curt}" fill="${Cd}"/>` + pat(curt, 'stripes', 'd', .25) + `<path d="M-120 -300C-100 -260 -90 -230 -60 -220C-40 -250 -30 -280 -20 -310Z" fill="${C}"/>`;
    [[-10, -320], [200, -330], [430, -340], [640, -330]].forEach(([px, py]) => s += `<path d="M${px - 6} 0L${px - 2} ${py - 20}L${px + 10} ${py - 20}L${px + 6} 0Z" fill="${PAL.wood}"/><path d="M${px + 2} 0L${px + 4} ${py - 20}L${px + 10} ${py - 20}L${px + 6} 0Z" fill="${PAL.woodDk}"/>`);
    s += `<path d="M-116 -300L-300 10M-60 -390L-260 -10M790 -320L960 10" stroke="${PAL.woodLit}" stroke-width="4"/><path d="M-306 10l14 -24M-266 -10l12 -22" stroke="${PAL.woodDk}" stroke-width="8"/>`;
    return s + `</g>`;
  }
  // a waiting brother (mid-distance)
  function walkerL(x, y, sc, i, o = {}) {
    const R = [ROBE.madder, ROBE.olive, ROBE.undyed, ROBE.brown, ROBE.indigo, ROBE.ochre][i % 6];
    const rb = Object.assign({}, R, { hem: -330 });
    const hd = { skin: SKIN.canaan, beard: i % 3 === 2 ? 'short' : 'full', hair: HAIR[i % 5], hairStyle: 'curly', seed: i, ex: { look: [-.4, 0] } };
    if (i % 2 === 0) hd.cover = COVERS[(i / 2) % 4];
    const staff = o.staff !== false && i % 2 === 1;
    return figure(Object.assign({ x, y, s: sc, dir: -1, robe: rb, stride: .35, sash: [PAL.slate, PAL.verm, PAL.ochreLit, PAL.barkDk][i % 4], head: hd,
      arms: { near: { e: [160, -870], w: [100, -680], hand: staff ? 'fist' : 'rest', ha: staff ? -96 : 96 }, far: { e: [-210, -880], w: [-300, -720], hand: 'rest', ha: 120 } },
      hold: staff ? `<path d="M110 -1380L130 -1380L92 0L72 0Z" fill="${PAL.woodDk}"/>` : '', front: pouchS({ x: 40, y: -700, s: 1.1, a: 6 }) }, o));
  }
  function grainSack(x, y, k, c) {
    const d = 'M-60 0C-70 -60 -60 -120 -30 -150C-20 -170 20 -170 30 -150C60 -120 70 -60 60 0Z';
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${d}" fill="${c}"/>` + clipG(d, `<path d="M10 -180C40 -120 44 -60 30 10H80V-180Z" fill="${DARK}" opacity=".2"/>` + pat(d, 'weave', 'd', .14)) + `<path d="M-30 -150C-10 -140 10 -140 30 -150L26 -138C10 -130 -10 -130 -26 -138Z" fill="${PAL.woodDk}"/></g>`;
  }
  // the shared kit's Canaan pieces when present (the same tent, tree, cracked earth and brothers as RW.canaan)
  const walker = FK && FK.walker ? FK.walker : walkerL, tent = FK && FK.tent ? FK.tent : tentL, deadTree = FK && FK.deadTree ? FK.deadTree : deadTreeL;
  const crackedGround = (y0, y1, seed) => FK && FK.cracks ? `<path d="M-40 ${y0}H1960V1100H-40Z" fill="#c39a63"/>` + FK.cracks(y0, y1, seed, ['#dcba80', '#d4af76', '#e2c48c', '#d8b57b']) : cracksL(y0, y1, seed, '#9c6f45');
  RW.jacobDouble = (o = {}) => {
    let s = '';
    // morning sky in warm bands, the folk sun upper left
    let bg = `<rect width="1920" height="1080" fill="${PAL.skyLow}"/><path d="M-20 0H1940V230C1500 250 900 236 -20 250Z" fill="${mx(PAL.skyLow, PAL.sky, .45)}"/><path d="M-20 0H1940V110C1500 130 900 120 -20 126Z" fill="${mx(PAL.skyLow, PAL.sky, .75)}"/>`;
    s += STYLE.paint(bg, 'soft') + GEO.sun(300, 250, 70, { col: PAL.honeyLit });
    // stacked dry hills (hazed), the plain, cracked earth
    let land = `<path d="M-40 590C160 550 340 540 520 556C700 520 900 528 1080 552C1260 520 1500 526 1960 560V700H-40Z" fill="${mx('#dcc59a', '#e9dcc0', .3)}"/>`;
    land += `<path d="M-40 640C240 610 520 616 760 632C1000 606 1300 610 1960 640V720H-40Z" fill="#d8b884"/>`;
    land += `<path d="M-40 660C500 646 1200 650 1960 668V1100H-40Z" fill="#cfa870"/>`;
    land += `<path d="M-40 740C300 720 600 728 900 744V800C600 786 300 786 -40 806Z" fill="#dcbd88"/>`;
    land += `<path d="M-40 900C600 870 1300 880 1960 910V1100H-40Z" fill="#c69a62"/>`;
    land += crackedGround(800, 1080, 19);
    land += deadTree(70, 900, 1.05, 9);
    land += tent(1330, 1000, 1.12);
    s += STYLE.paint(land, 'paint');
    // the other sons wait with the donkeys and their empty sacks (mid-distance, hazed a little)
    const shd = (x, y, w) => `<ellipse cx="${f1(x + w * .3)}" cy="${f1(y + w * .03)}" rx="${f1(w * .7)}" ry="${f1(w * .08)}" fill="${PAL.woodDk}" opacity=".35"/>`;
    let mid = [[210, 852, 200], [420, 830, 170], [130, 860, 80], [330, 842, 70], [520, 836, 66], [600, 830, 60]].map(a => shd(...a)).join('');
    mid += donkey({ x: 420, y: 830, s: .3, dir: -1, col: mx(PAL.grey, '#e9dcc0', .25), pack: { c1: PAL.paper2, c2: PAL.coralDk } }) + walker(520, 836, .25, 6, { stride: 0, dir: 1, head: { skin: SKIN.canaan, beard: 'full', hair: HAIR[2], hairStyle: 'curly', ex: { look: [.6, 0] } } }) + walker(600, 830, .24, 7, { stride: 0, dir: 1 });
    mid += donkey({ x: 230, y: 852, s: .34, dir: -1, headDown: .4, col: mx(PAL.grey, '#e9dcc0', .15), pack: { c1: PAL.ochreLit, c2: PAL.verm } }) + walker(130, 860, .29, 4, { stride: 0, dir: 1, head: { skin: SKIN.canaan, beard: 'full', hair: HAIR[4], hairStyle: 'curly', cover: COVERS[3], ex: { look: [.7, 0] } } }) + walker(330, 842, .27, 9, { stride: 0, dir: 1 });
    mid += grainSack(60, 880, .34, PAL.paper2) + grainSack(640, 846, .26, PAL.ochreLit);
    s += STYLE.paint(mid, 'soft');
    // BENJAMIN, the youngest, stands just behind his brother; JUDAH holds out his cupped hands; JACOB lays his hand over them
    const J = JD.son, JA = JD.jacob;
    let fg = shd(470, 1130, 160);
    fg += figure({ x: 470, y: 1150, s: .54, dir: 1, robe: { c1: '#cbbb98', c2: '#8c7658', pat: 'band', pc: [PAL.slate, PAL.coralDk] }, sash: PAL.coralDk,
      head: { skin: SKIN.canaan, beard: 'short', beardCol: HAIR[0], hair: HAIR[0], hairStyle: 'curly', tilt: -4, seed: 5, ex: { look: [.7, .2], browIn: .25 } },
      arms: { near: { e: [170, -880], w: [110, -700], hand: 'rest', ha: 100 }, far: { e: [-170, -880], w: [-230, -720], hand: 'rest', ha: 110 } } });
    fg += figure({ x: J.x, y: J.y, s: J.s, dir: 1, robe: { c1: '#a95440', c2: '#5e2a20', pat: 'stripes', pc: [PAL.ochreLit, '#a95440', '#a95440', '#6e3226'] }, mantle: { c1: PAL.slate, edge: PAL.ochreLit, pat: 'dots' }, sash: PAL.ochreLit,
      head: { skin: SKIN.canaan, beard: 'full', beardCol: HAIR[1], hair: HAIR[1], hairStyle: 'curly', cover: { c1: PAL.paper, band: PAL.bark }, tilt: -5, seed: 6, ex: { look: [.85, .2], browIn: .35, smile: .1 } },
      arms: { near: { e: [70, -846], w: [-230, -828], hand: 'cup', ha: 180, flip: true }, far: { e: [-118, -868], w: [-262, -858], hand: 'cup', ha: 180, flip: true } } });
    // two pouches in his palms: the returned silver and the new (the second sits open, silver at its mouth)
    { const [a, b] = JD.pouches;
      fg += pouchS({ x: a[0], y: a[1], s: .56, a: -8, c: FK ? '#c08c5e' : PAL.wood });
      const pb = 'M-50 -60C-70 -30 -64 0 -40 8C-10 16 20 16 44 6C66 -6 66 -40 46 -64C30 -70 -30 -70 -50 -60Z';
      fg += FK && FK.pouch ? FK.pouch({ x: b[0], y: b[1], s: .56, a: 8, c: '#7a4e34', open: true }) : `<g transform="translate(${b[0]} ${b[1]}) rotate(8) scale(.56)"><path d="${pb}" fill="${PAL.woodDk}"/>` + clipG(pb, `<path d="M10 -80H90V30H-10C20 0 26 -40 10 -80Z" fill="${DARK}" opacity=".22"/>`) + `<path d="M-56 -62C-60 -84 -20 -94 0 -92C30 -94 64 -84 56 -62C30 -54 -30 -54 -56 -62Z" fill="${PAL.wood}"/><ellipse cx="0" cy="-70" rx="42" ry="12" fill="${PAL.barkDk}"/>${silverBits(0, -76, 4, 1.4, 31, .3, .38)}</g>`; }
    fg += figure({ x: JA.x, y: JA.y, s: JA.s, dir: -1, robe: { c1: '#e9dfc9', c2: '#8c7658', pat: 'stripes', pc: [PAL.coralDk, '#e9dfc9', PAL.slateLit] }, mantle: { c1: '#7a5034', edge: PAL.ochre, pat: 'weave' }, sash: PAL.coralDk,
      head: Object.assign({ tilt: -7, seed: 7, ex: { browIn: .7, look: [-.7, .35], lid: .25, smile: .1 } }, JACOB_HEAD),
      arms: { near: { e: [200, -880], w: [130, -770], hand: 'fist', ha: -90 }, far: { e: [-106, -880], w: [-232, -868], hand: 'flat', ha: 186, flip: true } },
      hold: `<path d="M140 -1560L162 -1560L132 0L108 0Z" fill="${PAL.woodDk}"/><path d="M140 -1560L150 -1560L120 0L108 0Z" fill="${PAL.wood}"/><path d="M150 -1560C130 -1600 92 -1590 88 -1548L106 -1546C110 -1572 130 -1576 140 -1556Z" fill="${PAL.woodDk}"/>` });
    s += STYLE.paint(fg, 'soft');
    // warm morning light from the left (glow only)
    s += `<circle cx="300" cy="250" r="620" fill="url(#stGlow)" opacity=".3"/>`;
    return s;
  };
  // Live: the end of Jacob's headcloth stirs in the breeze, sunlight breathes, dust drifts, the pouches glint
  RW.jacobDoubleLive = (t, o = {}) => {
    let s = `<circle cx="300" cy="250" r="${f1(420 + 20 * Math.sin(t * .7))}" fill="url(#stGlow)" opacity="${f2(.14 + .05 * Math.sin(t * .9))}"/>`;
    // the end of his striped headcloth, lying over the near shoulder, lifts and settles in the breeze
    const [tx, ty] = FK ? [1286, 456] : JD.tail, sw = Math.sin(t * 1.7) * 5 + Math.sin(t * 3.1 + 1) * 2, C1 = JACOB_HEAD.cover.c1, C2 = JACOB_HEAD.cover.c2;
    const at = (u, side) => [tx + side * (12 - u * 1.5) + sw * u * u * 1.3, ty + u * 72 - Math.abs(sw) * u * .4];
    const ed = side => [0, .35, .7, 1].map(u => at(u, side));
    const L0 = ed(-1), R0 = ed(1), pth = (A, B) => `M${f1(A[0][0])} ${f1(A[0][1])}C${f1(A[1][0])} ${f1(A[1][1])} ${f1(A[2][0])} ${f1(A[2][1])} ${f1(A[3][0])} ${f1(A[3][1])}L${f1(B[3][0])} ${f1(B[3][1])}C${f1(B[2][0])} ${f1(B[2][1])} ${f1(B[1][0])} ${f1(B[1][1])} ${f1(B[0][0])} ${f1(B[0][1])}Z`;
    const mid = [0, .35, .7, 1].map(u => at(u, .1)), st1 = [0, .35, .7, 1].map(u => at(u, -.45)), st2 = [0, .35, .7, 1].map(u => at(u, -.3));
    s += `<path d="${pth(L0, R0)}" fill="${C1}"/><path d="${pth(mid, R0)}" fill="${dk(C1, .16)}"/><path d="${pth(st1, st2)}" fill="${C2}"/>`;
    for (let k = 0; k < 5; k++) { const u = -.8 + k * .4, b = at(1, u); s += `<path d="M${f1(b[0])} ${f1(b[1] - 1)}l${f1(sw * .25)} 9" stroke="${C2}" stroke-width="2.4"/>`; }
    for (let i = 0; i < 16; i++) { const sp = 10 + hash(i + 40) * 18, x = ((hash(i * 2.3 + 5) * 2100 + t * sp) % 2100) - 90, y = 300 + hash(i * 5.1 + 2) * 600 + Math.sin(t * .7 + i) * 14, r = 1.8 + hash(i * 1.9) * 2.6; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${PAL.milk}" opacity="${f2(.25 + .14 * Math.sin(t * .8 + i))}"/>`; }
    JD.pouches.forEach(([x, y], i) => { const k = Math.max(0, Math.sin(t * 1.6 + i * 2.4)); if (k > .05) s += star4(x - 10 + i * 6, y - 40, 4 + 8 * k, PAL.milk, .85 * k); });
    return s;
  };


  // ═════════════ LYDIA: a moneyer's bench in the market at Sardis, 7th century BC (the only scene with coins) ═════════════
  // Style 1 drew this as an engraving to mark "centuries later"; style 2 keeps that change of key with a cooler, airier palette:
  // the gold-bearing Pactolus, the acropolis crag with its stacked town, striped market awnings, electrum (pale gold) coins.
  const EL = { b: '#e6d29a', l: '#f5e8c2', d: '#c4a564', dd: '#9c7c40' };   // electrum: gold and silver
  // the Lydian lion's head (profile facing right, jaws open, the knob on its brow), flat planes; local ~110 wide
  function lionHead(x, y, k, o = {}) {
    const mc = o.mane || EL.d, md = o.ink || EL.dd, hc = o.face || EL.l, hs = o.shade || EL.b;
    // the mane: a solid round of hair behind the head and a crown of flame-shaped locks (alternating tones), like the folk sun
    let s = `<circle cx="-6" cy="-2" r="38" fill="${md}"/>`;
    for (let i = 0; i < 9; i++) {
      const a = (96 + i * 26) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
      const b = [-6 + ca * 26, -2 + sa * 26], tip = [-6 + ca * 62, -2 + sa * 62], w = 12;
      const curl = (i % 2 ? 1 : -1) * 6;
      s += `<path d="M${f1(b[0] + nx * w)} ${f1(b[1] + ny * w)}Q${f1(-6 + ca * 50 + nx * (w + curl))} ${f1(-2 + sa * 50 + ny * (w + curl))} ${f1(tip[0])} ${f1(tip[1])}Q${f1(-6 + ca * 46 - nx * (w - curl))} ${f1(-2 + sa * 46 - ny * (w - curl))} ${f1(b[0] - nx * w)} ${f1(b[1] - ny * w)}Z" fill="${i % 2 ? md : mc}"/>`;
    }
    // the ear (rounded, at the top of the head)
    s += `<path d="M-2 -30C-6 -46 4 -54 14 -50C18 -42 16 -34 10 -28Z" fill="${hs}"/><path d="M2 -33C1 -42 6 -47 11 -45C13 -40 12 -36 8 -31Z" fill="${md}"/>`;
    // the head in profile facing right, jaws open: a light plane and a shade plane under the cheek line
    const headD = 'M-8 -30C4 -38 20 -36 30 -30C38 -26 46 -24 54 -22C60 -20 62 -12 58 -7L54 -4L26 2L52 9C52 16 48 21 40 23C30 26 18 30 8 30C-4 30 -12 22 -14 10C-16 -4 -14 -20 -8 -30Z';
    s += `<path d="${headD}" fill="${hc}"/>` + clipG(headD, `<path d="M-20 8C6 12 30 14 70 6V40H-20Z" fill="${hs}"/><path d="M-20 -10C-8 -12 0 -6 2 6L-20 8Z" fill="${hs}" opacity=".6"/>`);
    // open mouth with two little fangs, the nose, the eye and brow
    s += `<path d="M55 -5L26 2L53 9C48 5 42 3.5 36 2.5C42 1 48 -1.5 55 -5Z" fill="${md}"/><path d="M49 -3.5L46.5 2L44 -2Z M46 7.6L44 3.4L41.6 6.8Z" fill="${hc}"/>`;
    s += `<path d="M52 -24C58 -24 61 -19 59 -14C55 -15 52 -18 52 -24Z" fill="${md}"/>`;
    s += `<path d="M20 -22C25 -27 31 -27 35 -22C30 -19 25 -19 20 -22Z" fill="${md}"/><path d="M15 -30C22 -35 32 -34 38 -28L37 -25.5C31 -31 22 -31.5 16 -27.5Z" fill="${md}"/>`;
    s += `<path d="M14 8C18 15 24 18 32 18L31 21C22 21 16 17 12 10Z" fill="${md}" opacity=".8"/>`;
    // the knob on the brow (the Lydian lion's mark), with its little rays
    s += `<circle cx="22" cy="-38" r="5" fill="${hc}"/><circle cx="22" cy="-38" r="2.2" fill="${md}"/>` + [0, 1, 2, 3, 4].map(i => { const a = (-160 + i * 35) * Math.PI / 180; return `<circle cx="${f1(22 + Math.cos(a) * 9)}" cy="${f1(-38 + Math.sin(a) * 9)}" r="1.7" fill="${md}"/>`; }).join('');
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(k)})">${s}</g>`;
  }
  // a stamped electrum lump (coin): pale gold, bean-shaped, planar, the lion struck into a slightly darker punched field
  function electrum(x, y, k, rot = 0, seed = 1) {
    const r = rnd(seed), a = 46 + r() * 8, b = 36 + r() * 6;
    const d = `M${-a} 0C${-a} ${-b * .9} ${-a * .3} ${-b} 0 ${-b}C${a * .5} ${-b} ${a} ${-b * .7} ${a} 0C${a} ${b * .8} ${a * .4} ${b} 0 ${b}C${-a * .6} ${b} ${-a} ${b * .7} ${-a} 0Z`;
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(k)})"><path d="${d}" fill="${EL.b}"/>` + clipG(d, `<path d="M${-a - 10} ${b * .25}C${-a * .2} ${b * .6} ${a * .5} ${b * .2} ${a + 10} ${-b * .3}V${b + 10}H${-a - 10}Z" fill="${EL.d}" opacity=".7"/><path d="M${-a - 10} ${-b - 10}H${a * .3}C${-a * .1} ${-b * .7} ${-a * .5} ${-b * .3} ${-a - 10} ${-b * .1}Z" fill="${EL.l}"/>`) +
      `<ellipse cx="2" cy="3" rx="${f1(a * .76)}" ry="${f1(b * .78)}" fill="${EL.d}" opacity=".55"/>${lionHead(4, 4, .6)}</g>`;
  }
  const LY = { cx: 760, cy: 1100, s: .56, punch: [964, 580, 672], lump: [964, 676], shoulder: [691, 468] };
  const LY_ROBE = { c1: PAL.paper2, c2: '#8c7658', pat: 'band', pc: [PAL.woodDk, PAL.teal], hem: -330 };
  RW.lydia = (o = {}) => {
    const sk = SKIN.lydia, far = (c, k) => mx(c, '#d9e2d6', k);
    let s = '';
    // sky bands and two folk clouds
    let sky = `<rect width="1920" height="1080" fill="${PAL.skyLow}"/><path d="M-20 0H1940V300C1400 320 700 300 -20 330Z" fill="${mx(PAL.sky, PAL.skyLow, .45)}"/><path d="M-20 0H1940V150C1400 170 700 150 -20 170Z" fill="${PAL.sky}"/>`;
    s += STYLE.paint(sky, 'soft') + GEO.cloud(420, 210, 1.2) + GEO.cloud(1760, 120, .9);
    // the acropolis crag of Sardis (right): rock planes, walls, and a town stacked on its terraces
    let bg = `<path d="M1180 600C1240 520 1300 420 1360 330L1400 300L1440 320L1500 250L1560 270L1600 230L1660 260L1720 330C1780 420 1840 520 1960 580V640H1180Z" fill="${far('#cdb08e', .3)}"/>`;
    bg += `<path d="M1400 300L1440 320L1420 420L1460 500L1440 600L1380 640H1180C1260 560 1340 420 1400 300Z" fill="${far('#dfc8a8', .25)}"/><path d="M1600 230L1660 260L1720 330C1780 420 1840 520 1960 580V640H1700C1720 520 1660 400 1620 300Z" fill="${far('#ad8f74', .32)}"/>`;
    bg += pat('M1180 600C1240 520 1300 420 1360 330L1400 300L1440 320L1500 250L1560 270L1600 230L1660 260L1720 330C1780 420 1840 520 1960 580V640H1180Z', 'dots', 'd', .06);
    const tw = (x, y, w, h, c) => GEO.box(x, y, w, h, { col: far(c, .3), side: 8, pat: 'brick', patOp: .12 }) + GEO.roof('saw', x, y - h, w, 10, { col: far(dk(c, .1), .3), over: 1, teeth: 3 });
    bg += tw(1436, 320, 26, 40, PAL.paper3) + tw(1494, 256, 30, 30, PAL.paper3) + tw(1552, 272, 30, 36, PAL.paper3) + tw(1596, 236, 26, 30, PAL.paper3) + `<path d="M1462 300H1494M1524 252H1552M1582 256H1596" stroke="${far('#b8a080', .3)}" stroke-width="8"/>`;
    const rr = rnd(23), houses = [[1310, 470], [1350, 440], [1395, 470], [1470, 430], [1520, 400], [1575, 420], [1640, 430], [1690, 470], [1740, 500], [1790, 520], [1270, 540], [1330, 560], [1450, 520], [1560, 500], [1660, 530], [1840, 560]];
    houses.forEach(([x, y], i) => { const w = 34 + rr() * 16, h = 22 + rr() * 14, c = [PAL.coralLit, PAL.paper2, PAL.ochreLit, PAL.tealLit, PAL.roseLit][i % 5], rc = [PAL.coral, PAL.teal, PAL.coralDk, PAL.slate, PAL.ochre][(i + 2) % 5], f = .34 + (y < 480 ? .14 : 0);
      bg += GEO.box(x - w / 2, y, w, h, { col: far(c, f), side: 8 }) + GEO.roof(i % 3 ? 'gable' : 'hip', x - w / 2, y - h, w, 14 + rr() * 6, { col: far(rc, f), patOp: .14, depth: 8 }) + GEO.windows(x - w / 2 + 6, y - h + 6, 2, 1, 6, 8, w - 24, 0, { col: far(PAL.slateDk, f), lit: .3, litCol: far(PAL.honeyLit, f), seed: i + 3 }); });
    // far hills, the Pactolus river (gold flecks), the plain
    bg += `<path d="M-40 600C200 560 420 570 640 590C860 560 1040 570 1200 600V660H-40Z" fill="${far(PAL.sage, .35)}"/><path d="M-40 620C300 600 700 604 1200 626V660H-40Z" fill="${far(PAL.sageDk, .3)}"/>`;
    bg += `<rect y="640" width="1920" height="440" fill="#e8dcc0"/>`;
    const river = 'M-40 676C300 664 600 690 900 674C1200 658 1500 676 1960 664V694C1500 706 1200 690 900 706C600 722 300 696 -40 708Z';
    bg += `<path d="${river}" fill="${PAL.tealLit}"/>` + clipG(river, `<path d="M-40 694C400 700 900 716 1960 684V720H-40Z" fill="${PAL.teal}"/>`);
    { const r = rnd(41); for (let i = 0; i < 30; i++) { const x = r() * 1920, y = 680 + r() * 18; bg += `<path d="M${f1(x)} ${f1(y)}h${f1(8 + r() * 12)}" stroke="${PAL.goldLit}" stroke-width="3" opacity=".8"/>`; } }
    bg += `<path d="M-40 760C600 740 1300 744 1960 770V1100H-40Z" fill="#e2d2b2"/>` + pat('M-40 760C600 740 1300 744 1960 770V1100H-40Z', 'dots', 'd', .05);
    // market stalls: timber posts, striped awnings with a scalloped valance, a counter of amphorae
    const stall = (x, y, w, h, seed, ac) => {
      const r = rnd(seed); let g = '';
      g += GEO.box(x, y, w, h, { col: PAL.paper3, side: 0 }) + `<rect x="${x + 10}" y="${y - h + 40}" width="${w - 20}" height="${h - 40}" fill="${PAL.barkDk}"/>`;
      const aw = `M${x - 30} ${y - h + 4}L${x + w + 30} ${y - h + 4}L${x + w + 50} ${y - h + 64}L${x - 50} ${y - h + 64}Z`;
      g += `<path d="${aw}" fill="${PAL.paper}"/>`;
      for (let i = 0; i < 8; i += 2) { const x0 = x - 30 + i * (w + 60) / 8, x1 = x - 50 + i * (w + 100) / 8; g += `<path d="M${f1(x0)} ${y - h + 4}L${f1(x0 + (w + 60) / 8)} ${y - h + 4}L${f1(x1 + (w + 100) / 8)} ${y - h + 64}L${f1(x1)} ${y - h + 64}Z" fill="${ac}"/>`; }
      g += `<path d="M${x + w * .5} ${y - h + 4}L${x + w + 30} ${y - h + 4}L${x + w + 50} ${y - h + 64}L${x + w * .55} ${y - h + 64}Z" fill="${DARK}" opacity=".12"/>`;
      let v = `M${x - 50} ${y - h + 64}`; for (let i = 0; i < 9; i++) v += `Q${f1(x - 50 + (i + .5) * (w + 100) / 9)} ${y - h + 90} ${f1(x - 50 + (i + 1) * (w + 100) / 9)} ${y - h + 64}`;
      g += `<path d="${v}Z" fill="${ac}"/>`;
      g += `<rect x="${x - 6}" y="${y - h + 64}" width="14" height="${h - 64}" fill="${PAL.wood}"/><rect x="${x + w - 8}" y="${y - h + 64}" width="14" height="${h - 64}" fill="${PAL.woodDk}"/>`;
      g += `<rect x="${x - 10}" y="${y - 70}" width="${w + 20}" height="18" fill="${PAL.woodLit}"/><rect x="${x}" y="${y - 52}" width="${w}" height="52" fill="${PAL.wood}"/>` + pat(`M${x} ${y - 52}H${x + w}V${y}H${x}Z`, 'stripes', 'd', .14);
      for (let i = 0; i < 4; i++) { const ax = x + 30 + i * (w - 60) / 3, ah = 70 + r() * 16, c = [PAL.coral, PAL.ochre, PAL.coralDk, PAL.tealLit][i % 4], top = y - 70 - ah;
        const am = `M${f1(ax - 8)} ${f1(top)}L${f1(ax + 8)} ${f1(top)}L${f1(ax + 10)} ${f1(top + 12)}C${f1(ax + 30)} ${f1(top + 30)} ${f1(ax + 26)} ${f1(y - 90)} ${f1(ax + 4)} ${y - 70}L${f1(ax - 4)} ${y - 70}C${f1(ax - 26)} ${f1(y - 90)} ${f1(ax - 30)} ${f1(top + 30)} ${f1(ax - 10)} ${f1(top + 12)}Z`;
        g += `<path d="${am}" fill="${c}"/>` + clipG(am, `<path d="M${f1(ax + 2)} ${f1(top - 4)}H${f1(ax + 40)}V${y - 60}H${f1(ax + 2)}Z" fill="${DARK}" opacity=".2"/><path d="M${f1(ax - 40)} ${f1(top + 30)}H${f1(ax + 40)}V${f1(top + 38)}H${f1(ax - 40)}Z" fill="${PAL.paper}" opacity=".7"/>`); }
      return g;
    };
    bg += stall(1080, 760, 260, 300, 3, PAL.coral) + stall(1420, 770, 300, 320, 5, PAL.teal) + stall(-60, 750, 260, 290, 7, PAL.ochre);
    bg += [[1300, 860, 90], [1600, 900, 110], [300, 880, 100], [1210, 762, 150], [1570, 772, 160], [80, 752, 150]].map(([x, y, w]) => `<ellipse cx="${x + w * .2}" cy="${y}" rx="${w}" ry="${w * .11}" fill="${PAL.paper3}" opacity=".8"/>`).join('');
    s += STYLE.paint(bg, 'paint');
    // townspeople in chiton and himation
    let fg = '';
    fg += figure({ x: 1300, y: 860, s: .3, dir: -1, robe: { c1: PAL.tealLit, c2: PAL.tealDk, pat: 'band', pc: [PAL.paper, PAL.ochre], hem: -40 }, mantle: { c1: PAL.ochreLit, edge: PAL.coralDk },
      head: { skin: sk, hair: '#4a3a2a', hairStyle: 'curly', cover: { c1: PAL.paper, band: PAL.coralDk }, seed: 11, ex: { look: [-.5, 0] } },
      arms: { near: { e: [170, -880], w: [130, -1040], hand: 'rest', ha: -70 }, far: { e: [-180, -880], w: [-250, -720], hand: 'rest', ha: 110 } } });
    fg += figure({ x: 1600, y: 900, s: .36, dir: -1, robe: { c1: PAL.paper2, c2: '#8c7658', pat: 'band', pc: [PAL.coralDk, PAL.coralDk] }, mantle: { c1: PAL.coral, edge: PAL.ochreLit, pat: 'dots' },
      head: { skin: sk, beard: 'full', beardCol: '#5a4632', hair: '#5a4632', hairStyle: 'curly', seed: 12, ex: { look: [-.8, .3], browUp: .4 } },
      arms: { near: { e: [190, -880], w: [130, -760], hand: 'fist', ha: -90 }, far: { e: [-220, -950], w: [-330, -1000], hand: 'open', ha: 200 } },
      hold: `<path d="M140 -1500L162 -1500L132 0L110 0Z" fill="${PAL.woodDk}"/>` });
    fg += figure({ x: 300, y: 880, s: .32, dir: 1, robe: { c1: PAL.ochreLit, c2: PAL.ochreDk, pat: 'band', pc: [PAL.slate, PAL.slate] }, mantle: { c1: PAL.sage, edge: PAL.paper },
      head: { skin: sk, beard: 'short', beardCol: '#4a3a2a', hair: '#4a3a2a', hairStyle: 'short', seed: 13, ex: { look: [.6, 0] } },
      arms: { near: { e: [170, -880], w: [110, -700], hand: 'rest', ha: 100 }, far: { e: [-200, -880], w: [-280, -760], hand: 'cup', ha: 160, flip: true } } });
    // the moneyer's bench: a tree-trunk block with a bronze die set in it
    const [px, py0, py1] = LY.punch;
    fg += `<ellipse cx="${px}" cy="1010" rx="170" ry="22" fill="${PAL.paper3}"/>`;
    const blk = 'M852 700C846 800 840 900 846 1000C900 1022 1030 1022 1084 1000C1090 900 1084 800 1078 700Z';
    fg += `<path d="${blk}" fill="${PAL.wood}"/>` + clipG(blk, `<path d="M1010 690C1030 800 1036 900 1046 1030H1100V690Z" fill="${DARK}" opacity=".24"/><path d="M840 690H900C890 800 886 900 892 1030H840Z" fill="${LIGHT}" opacity=".14"/>` + pat(blk, 'stripes', 'd', .14));
    fg += `<ellipse cx="${px + 1}" cy="700" rx="114" ry="26" fill="${PAL.woodLit}"/><ellipse cx="${px + 1}" cy="700" rx="88" ry="18" fill="none" stroke="${PAL.wood}" stroke-width="3"/><ellipse cx="${px + 1}" cy="700" rx="58" ry="11" fill="none" stroke="${PAL.wood}" stroke-width="3"/>`;
    fg += `<path d="M${px - 40} 692L${px + 40} 692L${px + 34} 706L${px - 34} 706Z" fill="${PAL.ochreDk}"/><ellipse cx="${px}" cy="690" rx="40" ry="8" fill="${PAL.ochre}"/>`;
    // the pale electrum lump on the die
    fg += `<ellipse cx="${LY.lump[0]}" cy="${LY.lump[1] + 8}" rx="24" ry="9" fill="${EL.b}"/><path d="M${LY.lump[0] - 24} ${LY.lump[1] + 8}A24 9 0 0 1 ${LY.lump[0] + 6} ${LY.lump[1] - 1}L${LY.lump[0] - 6} ${LY.lump[1] + 8}Z" fill="${EL.l}"/>`;
    // tools on the block, a basket of blanks, the table with the cloth of finished pieces
    fg += `<path d="M1010 700L1060 690L1064 698L1014 708Z" fill="${PAL.barkDk}"/>`;
    const bk = 'M560 1030C560 980 570 950 600 940L720 940C750 950 760 980 760 1030Z';
    fg += `<path d="${bk}" fill="${PAL.ochreDk}"/>` + clipG(bk, pat(bk, 'weave', 'd', .25) + `<path d="M690 930H780V1040H700Z" fill="${DARK}" opacity=".18"/>`) + `<ellipse cx="660" cy="942" rx="80" ry="14" fill="${PAL.barkDk}"/>` + [...Array(7)].map((_, i) => `<ellipse cx="${606 + i * 17}" cy="${938 - (i % 2) * 4}" rx="10" ry="6" fill="${EL.b}"/><path d="M${596 + i * 17} ${938 - (i % 2) * 4}A10 6 0 0 1 ${614 + i * 17} ${934 - (i % 2) * 4}Z" fill="${EL.l}"/>`).join('');
    fg += `<path d="M1110 880L1400 880L1420 906L1090 906Z" fill="${PAL.woodLit}"/>` + [[1100, 1110], [1410, 1400], [1200, 1204], [1320, 1316]].map(([a, b]) => `<path d="M${a - 6} 906L${a + 6} 906L${b + 6} 1000L${b - 6} 1000Z" fill="${PAL.woodDk}"/>`).join('');
    fg += `<path d="M1120 874C1180 864 1330 862 1396 872L1410 900C1330 912 1180 912 1104 902Z" fill="${PAL.slateLit}"/><path d="M1104 896C1180 906 1330 906 1408 894L1410 900C1330 912 1180 912 1104 902Z" fill="${PAL.slate}"/>`;
    // THE MONEYER: a bearded Lydian craftsman in a belted chiton, leather apron and a fillet; the punch in his far hand (the hammer arm is Live)
    const fillet = `<path d="M-74 -1402C-30 -1426 40 -1428 96 -1402L94 -1388C40 -1414 -30 -1412 -72 -1388Z" fill="${PAL.coralDk}"/>`;
    fg += figure({ x: LY.cx, y: LY.cy, s: LY.s, dir: 1, robe: LY_ROBE, sash: PAL.barkDk,
      head: { skin: sk, beard: 'full', beardCol: '#4a3a2a', hair: '#4a3a2a', hairStyle: 'curly', tilt: 6, seed: 14, ex: { look: [.7, .9], browIn: .12, lid: .2, smile: .35 } },
      arms: { far: { e: [-140, -880], w: [-311, -821], hand: 'fist', ha: 180, flip: true, sleeve: PAL.paper2 } },
      behind: `<path d="M-128 -800C-40 -790 60 -790 150 -806L176 -360C60 -334 -80 -334 -176 -360Z" fill="${PAL.wood}"/><path d="M40 -800L150 -806L176 -360L80 -348Z" fill="${DARK}" opacity=".2"/>` + pat('M-128 -800C-40 -790 60 -790 150 -806L176 -360C60 -334 -80 -334 -176 -360Z', 'stripes', 'd', .1), hold: fillet });
    // the punch held on the lump (bronze, planar)
    fg += `<path d="M${px - 6} ${py0 + 8}L${px + 6} ${py0 + 8}L${px + 6} ${py1 - 8}L${px + 10} ${py1}L${px - 10} ${py1}L${px - 6} ${py1 - 8}Z" fill="${PAL.ochreDk}"/><path d="M${px} ${py0 + 8}L${px + 6} ${py0 + 8}L${px + 6} ${py1 - 8}L${px + 10} ${py1}L${px} ${py1}Z" fill="${dk(PAL.ochreDk, .25)}"/><path d="M${px - 11} ${py0 + 9}C${px - 12} ${py0 + 2} ${px - 6} ${py0} ${px} ${py0}C${px + 6} ${py0} ${px + 12} ${py0 + 2} ${px + 11} ${py0 + 9}Z" fill="${dk(PAL.ochreDk, .3)}"/>`;
    s += STYLE.paint(fg, 'soft');
    // finished coins on the cloth: the lion's head plain to see
    s += electrum(1168, 872, .8, -8, 3) + electrum(1262, 880, .74, 12, 5) + electrum(1352, 870, .8, -2, 7);
    // a medallion inset: one finished piece, magnified, so the lion reads clearly (a ring of dots, as the folk sun)
    { const X = 1080, Y = 270;
      let m = `<circle cx="${X}" cy="${Y}" r="138" fill="${PAL.ochreDk}"/><circle cx="${X}" cy="${Y}" r="130" fill="${PAL.ochre}"/>` + lune(X, Y, 130, 130, 150, 300, PAL.ochreLit) + `<circle cx="${X}" cy="${Y}" r="112" fill="${PAL.milk}"/>`;
      for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; m += `<circle cx="${f1(X + Math.cos(a) * 121)}" cy="${f1(Y + Math.sin(a) * 121)}" r="3" fill="${PAL.milk}" opacity=".85"/>`; }
      m += `<circle cx="${X}" cy="${Y}" r="112" fill="${PAL.paper}"/>` + lune(X, Y, 112, 112, 330, 150, PAL.paper2);
      m += `<ellipse cx="${X + 6}" cy="${Y + 50}" rx="84" ry="12" fill="${PAL.paper3}"/>` + electrum(X, Y - 4, 2.0, -6, 3);
      s += m; }
    return s;
  };
  // Live: the hammer arm (o.strike 0..1 overrides the built-in 1.3 s cycle) and a small spark at impact
  RW.lydiaStrike = t => { const ph = (t % 1.3) / 1.3; return ph < .62 ? 1 - Ease.io(ph / .62) : ph < .74 ? Ease.in((ph - .62) / .12) : 1; };
  RW.lydiaLive = (t, o = {}) => {
    const st = o.strike !== undefined ? o.strike : RW.lydiaStrike(t);
    const S = LY.shoulder, rad = a => a * Math.PI / 180, sk = SKIN.lydia;
    const A = lerp(-10, 55, st), Bq = lerp(-80, -12, st), C = lerp(-60, -2, st);
    const E = [S[0] + 140 * Math.cos(rad(A)), S[1] + 140 * Math.sin(rad(A))], H = [E[0] + 105 * Math.cos(rad(Bq)), E[1] + 105 * Math.sin(rad(Bq))];
    const HL = lerp(100, 90, st), HD = [H[0] + HL * Math.cos(rad(C)), H[1] + HL * Math.sin(rad(C))];
    // bare arm (flat skin, a shade plane on its lower edge) under a short chiton sleeve
    let s = FK ? FK.limb(S, E, H, 46, 36, 26, sk.b, { shade: sk.d }) : limbL(S, E, H, 46, 36, 26, sk.b, { ls: 1, k: .2 });
    // short chiton sleeve: a rounded cap over the shoulder and a straight sleeve to mid upper arm, its lower half in shade
    const sl = [lerp(S[0], E[0], .42), lerp(S[1], E[1], .42)], n = [-Math.sin(rad(A)), Math.cos(rad(A))], q = (p, k) => `${f1(p[0] + n[0] * k)} ${f1(p[1] + n[1] * k)}`;
    const slv = `M${q(S, -31)}L${q(sl, -26)}L${q(sl, 26)}L${q(S, 31)}Z`, slvSh = `M${q(S, 4)}L${q(sl, 2)}L${q(sl, 26)}L${q(S, 31)}Z`;
    s += `<ellipse cx="${S[0]}" cy="${S[1] + 4}" rx="31" ry="31" fill="${PAL.paper2}"/><path d="${slv}" fill="${PAL.paper2}"/><path d="${slvSh}" fill="${dk(PAL.paper2, .12)}"/><path d="M${q(sl, -26)}L${q(sl, 26)}" stroke="${dk(PAL.paper2, .2)}" stroke-width="3"/>`;
    // hammer: wooden handle from the fist, bronze head across its end
    const hx = Math.cos(rad(C)), hy = Math.sin(rad(C)), hn = [-hy, hx];
    const hp = (a, b) => `${f1(a)} ${f1(b)}`;
    s += `<path d="M${hp(H[0] - hx * 14 + hn[0] * 5, H[1] - hy * 14 + hn[1] * 5)}L${hp(HD[0] + hn[0] * 5, HD[1] + hn[1] * 5)}L${hp(HD[0] - hn[0] * 5, HD[1] - hn[1] * 5)}L${hp(H[0] - hx * 14 - hn[0] * 5, H[1] - hy * 14 - hn[1] * 5)}Z" fill="${PAL.woodLit}"/>`;
    const hd = `M${hp(HD[0] + hn[0] * 22 - hx * 12, HD[1] + hn[1] * 22 - hy * 12)}L${hp(HD[0] + hn[0] * 22 + hx * 12, HD[1] + hn[1] * 22 + hy * 12)}L${hp(HD[0] - hn[0] * 20 + hx * 10, HD[1] - hn[1] * 20 + hy * 10)}L${hp(HD[0] - hn[0] * 20 - hx * 10, HD[1] - hn[1] * 20 - hy * 10)}Z`;
    s += `<path d="${hd}" fill="${PAL.ochreDk}"/><path d="M${hp(HD[0] + hn[0] * 22 - hx * 12, HD[1] + hn[1] * 22 - hy * 12)}L${hp(HD[0] + hn[0] * 22 + hx * 12, HD[1] + hn[1] * 22 + hy * 12)}L${hp(HD[0] + hn[0] * 6 + hx * 11, HD[1] + hn[1] * 6 + hy * 11)}L${hp(HD[0] + hn[0] * 6 - hx * 11, HD[1] + hn[1] * 6 - hy * 11)}Z" fill="${PAL.ochre}"/>`;
    // fist around the handle
    s += `<g transform="translate(${f1(H[0])} ${f1(H[1])}) rotate(${f2(Bq)})"><path d="M-8 -16C6 -22 26 -22 34 -12C40 -2 38 14 28 18C14 22 0 20 -8 14Z" fill="${sk.b}"/><path d="M-8 4C10 12 26 12 37 4C36 12 33 16 28 18C14 22 0 20 -8 14Z" fill="${sk.d}"/><path d="M18 -18L22 10L19 10Z M27 -14L30 12L27 12Z" fill="${sk.d}"/><path d="M-2 -16C8 -24 20 -24 24 -18C20 -14 10 -12 2 -10Z" fill="${sk.l}"/></g>`;
    // impact: a small spark and short motion wedges
    if (st > .97) {
      const [lx, ly] = LY.lump, k = o.strike !== undefined ? 1 : clamp(1 - (((t % 1.3) / 1.3) - .74) / .12);
      if (k > 0) {
        s += [-60, -30, 0, 30, 60, 160, 200].map(a => { const c0 = Math.cos(rad(a - 90)), s0 = Math.sin(rad(a - 90)); const p0 = [lx + c0 * 28, ly + 4 + s0 * 11], p1 = [lx + c0 * (44 + 12 * k), ly + 4 + s0 * (19 + 6 * k)]; return `<path d="M${f1(p0[0])} ${f1(p0[1])}L${f1(p1[0])} ${f1(p1[1])}" stroke="${PAL.ochreDk}" stroke-width="4" opacity="${f2(k)}" stroke-linecap="round"/>`; }).join('');
        s += star4(lx + 22, ly - 6, 8 + 10 * k, PAL.goldLit, k) + star4(LY.punch[0] + 16, LY.punch[1] + 2, 5 + 6 * k, PAL.milk, .85 * k);
      }
    }
    return s;
  };


  // ═════════════ ILLUMINATED PAGE: a folk-modern manuscript page for the memory verse ═════════════
  // RW.ILLUM is kept exactly (page, text rectangle, reference point, initial box); only the drawing changes:
  // flat gold frames with lit and shade bevels, the Little Oak meander band, rosette medallions, oak sprigs instead of ivy.
  const IG = { l: PAL.goldLit, b: PAL.gold, d: PAL.goldDk, dd: dk(PAL.goldDk, .25) };
  // a flat gold frame (rectangle ring) with a lit top/left bevel and a shade bottom/right bevel
  function goldFrame(x0, y0, x1, y1, w) {
    const o = `M${x0} ${y0}H${x1}V${y1}H${x0}Z`, i = `M${x0 + w} ${y0 + w}V${y1 - w}H${x1 - w}V${y0 + w}Z`;
    let s = `<path d="${o}${i}" fill="${IG.b}" fill-rule="evenodd"/>`;
    s += `<path d="M${x0} ${y0}H${x1}L${x1 - w * .45} ${y0 + w * .45}H${x0 + w * .45}V${y1 - w * .45}L${x0} ${y1}Z" fill="${IG.l}"/>`;
    s += `<path d="M${x1} ${y1}H${x0}L${x0 + w * .45} ${y1 - w * .45}H${x1 - w * .45}V${y0 + w * .45}L${x1} ${y0}Z" fill="${IG.d}"/>`;
    s += `<path d="M${x0 + w * .45} ${y0 + w * .45}H${x1 - w * .45}V${y1 - w * .45}H${x0 + w * .45}Z" fill="none" stroke="${IG.dd}" stroke-width="1.6" opacity=".6"/>`;
    return s;
  }
  // a rosette medallion: gold disc, teal field, a coral five-petal flower, gold heart
  function rosette(x, y, r) {
    let s = `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${IG.dd}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${IG.b}"/>` + lune(x, y, r, r, 150, 300, IG.l) + lune(x, y, r, r, 330, 120, IG.d);
    s += `<circle cx="${x}" cy="${y}" r="${f1(r * .66)}" fill="${PAL.tealDk}"/>` + GEO.flower(x, y, r * .3, PAL.coral, { center: IG.l });
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; s += `<circle cx="${f1(x + Math.cos(a) * r * .83)}" cy="${f1(y + Math.sin(a) * r * .83)}" r="${f1(r * .06)}" fill="${PAL.milk}" opacity=".85"/>`; }
    return s;
  }
  // an oak sprig vine: a curling stem with two-tone oak leaves, acorns and coral seed dots
  function oakVine(x, y, dir, len, seed) {
    const r = rnd(seed); let d = `M${f1(x)} ${f1(y)}`, s = '', px = x, py = y, a = dir; const leaves = [];
    for (let i = 0; i < len; i++) {
      a += (r() - .5) * .9; const L = 36 + r() * 18, nx = px + Math.cos(a) * L, ny = py + Math.sin(a) * L, cx = (px + nx) / 2 + Math.cos(a + 1.57) * (r() - .5) * 26, cy = (py + ny) / 2 + Math.sin(a + 1.57) * (r() - .5) * 26;
      d += `Q${f1(cx)} ${f1(cy)} ${f1(nx)} ${f1(ny)}`;
      const sd = i % 2 ? 1 : -1, la = a + sd * 1.1;
      leaves.push([nx + Math.cos(la) * 4, ny + Math.sin(la) * 4, .5 + r() * .2, la * 57.3 + 90, i]);
      if (r() > .55) { const ta = a - sd * .9; s += `<path d="M${f1(nx)} ${f1(ny)}q${f1(Math.cos(ta) * 14 + Math.cos(ta + 1.57) * 8)} ${f1(Math.sin(ta) * 14 + Math.sin(ta + 1.57) * 8)} ${f1(Math.cos(ta) * 22)} ${f1(Math.sin(ta) * 22)}q${f1(Math.cos(ta + 2) * 8)} ${f1(Math.sin(ta + 2) * 8)} ${f1(Math.cos(ta + 3) * 6)} ${f1(Math.sin(ta + 3) * 6)}" stroke="${PAL.mossDk}" stroke-width="2" fill="none"/>`; }
      px = nx; py = ny;
    }
    s = `<path d="${d}" stroke="${PAL.mossDk}" stroke-width="3" fill="none"/>` + s;
    leaves.forEach(([lx, ly, k, la, i]) => { s += i % 3 === 2 ? (i % 2 ? GEO.acorn(lx, ly, .2, { col: PAL.ochre, cap: PAL.woodDk }) : `<circle cx="${f1(lx)}" cy="${f1(ly)}" r="5.5" fill="${PAL.coral}"/>` + lune(lx, ly, 5.5, 5.5, 330, 150, PAL.coralDk)) : GEO.leaf(lx, ly, k, la, i % 2 ? PAL.sage : PAL.gold); });
    return s;
  }
  function oakSprig(cx, cy, k) { // emblem for the initial box: two oak leaves and an acorn
    return `<g transform="translate(${cx} ${cy}) scale(${k})">${GEO.leaf(-16, -40, 1.25, -38, PAL.sage)}${GEO.leaf(16, -40, 1.25, 38, PAL.moss)}<path d="M-3 -10H3V24H-3Z" fill="${PAL.woodDk}"/>${GEO.acorn(0, 40, .55, { col: PAL.ochre, cap: PAL.woodDk })}</g>`;
  }
  RW.illuminated = (o = {}) => {
    const PG = RW.ILLUM.page, IN = RW.ILLUM.initial, X0 = PG.x, Y0 = PG.y, X1 = PG.x + PG.w, Y1 = PG.y + PG.h;
    let s = '';
    // the deep slate ground behind the page (seen in the Ring Window's edges), seeded with small gold dots; the page's hard printed shadow
    s += `<rect width="1920" height="1080" fill="${PAL.slateDk}"/>` + pat('M0 0H1920V1080H0Z', 'seeds', 'l', .14);
    s += `<rect x="${X0 + 16}" y="${Y0 + 18}" width="${PG.w}" height="${PG.h}" fill="${dk(PAL.slateDk, .35)}"/>`;
    // the page: warm paper, a slightly darker worn edge
    s += STYLE.paint(`<rect x="${X0}" y="${Y0}" width="${PG.w}" height="${PG.h}" fill="${PAL.paper2}"/><rect x="${X0 + 10}" y="${Y0 + 10}" width="${PG.w - 20}" height="${PG.h - 20}" fill="${PAL.paper}"/><rect x="${X0 + 120}" y="${Y0 + 120}" width="${PG.w - 240}" height="${PG.h - 240}" fill="${PAL.milk}" opacity=".5"/>`, 'soft');
    // outer gold frame, the meander band (teal), an inner gold rule
    s += goldFrame(X0 + 13, Y0 + 13, X1 - 13, Y1 - 13, 18);
    const bx0 = X0 + 56, by0 = Y0 + 56, bx1 = X1 - 56, by1 = Y1 - 56, bw = 54;
    const md = { col: IG.l, bg: PAL.tealDk, edge: IG.b, every: 9, knotBg: PAL.coral, acornCol: IG.l, capCol: PAL.woodDk };
    s += GEO.meander(bx0, by0 - bw / 2, bx1 - bx0, bw, md) + GEO.meander(bx0, by1 - bw / 2, bx1 - bx0, bw, md);
    s += `<g transform="translate(${bx0 + bw / 2} ${by0}) rotate(90)">${GEO.meander(0, 0, by1 - by0, bw, md)}</g><g transform="translate(${bx1 + bw / 2} ${by0}) rotate(90)">${GEO.meander(0, 0, by1 - by0, bw, md)}</g>`;
    s += goldFrame(X0 + 84, Y0 + 84, X1 - 84, Y1 - 84, 9);
    // rosette medallions at the corners and the middles of the sides
    const MED = [[bx0, by0, 44], [bx1, by0, 44], [bx0, by1, 44], [bx1, by1, 44], [960, by0, 32], [960, by1, 32], [bx0, (by0 + by1) / 2, 32], [bx1, (by0 + by1) / 2, 32]];
    s += MED.map(m => rosette(...m)).join('');
    // oak sprigs spray from the corners into the margins
    let v = oakVine(bx0 + 44, by0 + 52, .55, 6, 3) + oakVine(bx1 - 44, by0 + 52, 2.6, 6, 5) + oakVine(bx0 + 44, by1 - 52, -.5, 5, 7) + oakVine(bx1 - 44, by1 - 52, -2.6, 6, 9);
    v += oakVine(1000, by0 + 46, .45, 4, 11) + oakVine(920, by0 + 46, 2.94, 4, 13);
    s += clipG(`M${X0 + 94} ${Y0 + 94}H${X1 - 94}V${Y1 - 94}H${X0 + 94}Z`, v);
    // the initial: a gold square (bevelled), a quartered teal/coral field with cream filigree, and the oak sprig (or a letter)
    s += `<rect x="${IN.x - 6}" y="${IN.y - 6}" width="${IN.w + 12}" height="${IN.h + 12}" fill="${IG.dd}"/>` + goldFrame(IN.x, IN.y, IN.x + IN.w, IN.y + IN.h, 16);
    const q0 = IN.x + 16, q1 = IN.y + 16, qm = IN.x + IN.w / 2, qn = IN.y + IN.h / 2, q2 = IN.x + IN.w - 16, q3 = IN.y + IN.h - 16;
    s += `<rect x="${q0}" y="${q1}" width="${IN.w - 32}" height="${IN.h - 32}" fill="${PAL.tealDk}"/><path d="M${q0} ${q1}H${qm}V${qn}H${q0}Z M${qm} ${qn}H${q2}V${q3}H${qm}Z" fill="${PAL.coralDk}"/>`;
    s += `<g stroke="${PAL.milk}" stroke-width="2" fill="none" opacity=".4">${[...Array(6)].map((_, i) => `<path d="M${q0 + 10 + i * 28} ${q1 + 6}l10 14l-10 14l10 14l-10 14l10 14l-10 14l10 14l-10 14l10 14l-10 14"/>`).join('')}</g>`;
    if (o.initial) {
      const fs = IN.h * .82, tx = IN.x + IN.w / 2, ty = IN.y + IN.h * .78;
      s += `<text x="${tx + 6}" y="${ty + 6}" text-anchor="middle" font-family="IM Fell English" font-size="${fs}" fill="${dk(PAL.slateDk, .3)}" opacity=".75">${esc(o.initial)}</text><text x="${tx}" y="${ty}" text-anchor="middle" font-family="IM Fell English" font-size="${fs}" fill="${IG.b}">${esc(o.initial)}</text>`;
      s += `<clipPath id="rwbIlL"><rect x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h * .45}"/></clipPath><text x="${tx}" y="${ty}" text-anchor="middle" font-family="IM Fell English" font-size="${fs}" fill="${IG.l}" clip-path="url(#rwbIlL)">${esc(o.initial)}</text>`;
    } else s += `<circle cx="${qm}" cy="${qn}" r="${IN.w * .36}" fill="${PAL.milk}"/>` + lune(qm, qn, IN.w * .36, IN.w * .36, 330, 150, PAL.paper2) + oakSprig(qm, qn + 4, .85);
    // the initial's tail: a gold bar running down the margin, sprouting oak sprigs
    const tx = IN.x + IN.w / 2;
    s += `<rect x="${tx - 7}" y="${IN.y + IN.h + 6}" width="14" height="${Y1 - 110 - IN.y - IN.h - 6}" fill="${IG.d}"/><rect x="${tx - 7}" y="${IN.y + IN.h + 6}" width="7" height="${Y1 - 110 - IN.y - IN.h - 6}" fill="${IG.l}"/>`;
    s += oakVine(tx, IN.y + IN.h + 60, 1.2, 3, 21) + oakVine(tx, IN.y + IN.h + 150, 1.9, 3, 23) + oakVine(tx, IN.y + IN.h + 250, 1.1, 3, 25) + oakVine(tx, IN.y + IN.h + 330, 2.2, 2, 27);
    s += `<circle cx="${tx}" cy="${Y1 - 104}" r="12" fill="${IG.b}"/>` + lune(tx, Y1 - 104, 12, 12, 150, 300, IG.l);
    // faint ruling lines for the scribe, inside the text area
    const T = RW.ILLUM.text;
    s += `<g stroke="${PAL.paper3}" stroke-width="1.4" opacity=".45">${[...Array(7)].map((_, i) => `<path d="M${T.x} ${T.y + 40 + i * 72}H${T.x + T.w}"/>`).join('')}</g>`;
    return s;
  };
  // Live: a hard-edged band of light slides across the gold, and a few points of gold twinkle
  RW.illuminatedLive = (t, o = {}) => {
    const PG = RW.ILLUM.page, IN = RW.ILLUM.initial, X0 = PG.x, Y0 = PG.y, X1 = PG.x + PG.w, Y1 = PG.y + PG.h;
    const fr = (ins, w) => `M${X0 + ins} ${Y0 + ins}H${X1 - ins}V${Y1 - ins}H${X0 + ins}Z M${X0 + ins + w} ${Y0 + ins + w}V${Y1 - ins - w}H${X1 - ins - w}V${Y0 + ins + w}Z`;
    const bx0 = X0 + 56, by0 = Y0 + 56, bx1 = X1 - 56, by1 = Y1 - 56;
    const meds = [[bx0, by0, 44], [bx1, by0, 44], [bx0, by1, 44], [bx1, by1, 44], [960, by0, 32], [960, by1, 32], [bx0, (by0 + by1) / 2, 32], [bx1, (by0 + by1) / 2, 32]];
    const ph = ((t * .16) % 1.4) - .2, sx = lerp(-400, 2300, ph), id = uid('rwbSh');
    let s = `<clipPath id="${id}"><path d="${fr(13, 18)} ${fr(84, 9)}" clip-rule="evenodd"/>${meds.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<rect x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h}"/></clipPath>`;
    s += `<g clip-path="url(#${id})"><path d="M${f1(sx - 60)} ${Y0}L${f1(sx + 10)} ${Y0}L${f1(sx - 230)} ${Y1}L${f1(sx - 300)} ${Y1}Z" fill="${PAL.milk}" opacity=".5"/><path d="M${f1(sx + 30)} ${Y0}L${f1(sx + 48)} ${Y0}L${f1(sx - 192)} ${Y1}L${f1(sx - 210)} ${Y1}Z" fill="${PAL.milk}" opacity=".45"/></g>`;
    meds.forEach(([x, y, r], i) => { const k = Math.max(0, Math.sin(t * 1.3 + i * 1.7)); if (k > .2) s += star4(x - r * .35, y - r * .5, 5 + 10 * k, PAL.milk, .9 * k); });
    [[IN.x + 30, IN.y + 24], [X0 + 400, Y0 + 22], [X1 - 520, Y1 - 22], [X0 + 22, Y0 + 520], [X1 - 22, Y0 + 300]].forEach(([x, y], i) => { const k = Math.max(0, Math.sin(t * 1.1 + i * 2.3 + 1)); if (k > .3) s += star4(x, y, 4 + 8 * k, PAL.milk, .85 * k); });
    return s;
  };
  // optional: the verse set on the page in the manuscript hand (same layout as style 1; inks from the style-2 palette)
  RW.illuminatedText = (o = {}) => {
    const T = RW.ILLUM.text, text = smartQ(o.text || 'How much better is it to get wisdom than gold! and to get understanding rather to be chosen than silver!');
    const size = o.size || 64, lines = wrap(text, o.wrap || Math.floor(T.w / (size * .44))), lh = size * 1.3, p = o.p === undefined ? 1 : o.p;
    const total = text.split(' ').length; let wi = 0, s = '';
    const y0 = T.y + T.h / 2 - (lines.length - 1) * lh / 2 + size * .32;
    lines.forEach((ln, i) => {
      let l = `<text x="${T.x + T.w / 2}" y="${f1(y0 + i * lh)}" text-anchor="middle" font-family="IM Fell English" font-size="${size}">`;
      ln.split(' ').forEach((wd, j, ws) => { const vis = clamp((p * total - wi) * 1.5), lt = o.hl === undefined ? 1 : clamp((o.hl * total - wi) * 1.5); wi++; l += `<tspan fill="${lt > .5 ? PAL.ink : '#ab9070'}" opacity="${f2(vis)}">${esc(wd)}${j < ws.length - 1 ? ' ' : ''}</tspan>`; });
      s += l + `</text>`;
    });
    s += `<text x="${RW.ILLUM.ref[0]}" y="${RW.ILLUM.ref[1]}" text-anchor="middle" font-family="IM Fell English" font-style="italic" font-size="40" fill="${PAL.vermDk}" opacity="${f2(clamp(p * 2 - 1))}">${esc(o.ref || 'Proverbs 16:16')}</text>`;
    return s;
  };

  // ═════════════ plate registry: these versions are the ones drawn ═════════════
  if (RW.PLATES2) Object.assign(RW.PLATES2, { rw_sack: () => RW.sackMouth(), rw_jacob2: () => RW.jacobDouble(), rw_lydia: () => RW.lydia(), rw_illum: () => RW.illuminated(), rw_illumH: () => RW.illuminated({ initial: 'H' }) });
})();
