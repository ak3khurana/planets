# ART STYLE 2: "FOLK-MODERN"
### The look of Little Oak drawn as a printed picture book: flat colour planes, warm paper, quiet patterns

Style 2 is an alternative look for the same episodes. The scripts, timings, shots and APIs stay the same; only the drawings change. Switch it on with `?style=2` (the engine sets `STYLE_V2`). Style 1 stays exactly as it was: pixel-identical output whenever `?style=2` is absent.

The visual sheet for this document is `little-oak/video/build/style/style_sheet.jpg` (palette, pattern library, kit, how-to examples, square plates, Sammy). Style 1 and style 2 side by side: `little-oak/video/build/style/compare.jpg`.

Code: `engine/style.js` (`STYLE` palette, defs, eyes, coins, lunes; `GEO` geometry kit), `engine/v2/sets.js`, `engine/v2/chars.js`, `engine/v2/props.js`, `engine/v2/ringwindow.js`, the texture `engine/gouache.png` (made by `video/tools/make_gouache.py`).

---


## Cast rule (the creator's, non-negotiable)
The characters are only animals, birds, fruits and vegetables, as in Episode 1, and every story plot belongs to them. Biblical people may appear briefly in the Ring Window to make a point (as Adam does in Episode 1), never as the focus of the plot and never as speaking characters; most of the Ring Window is told through places, objects, animals and light, with Scripture on screen and Grandpa Moss telling it. Historical thinkers appear only as books, quills, dates and quotations. See `little-oak/bible/00_SERIES_BIBLE.md`, the Reverence Rule.

## 1. The ten principles

1. **Flat colour planes, no outlines.** Shapes are separated by value and hue, never by a dark line. Ink (`#2e2420`) is only for pupils, tiny details and text.
2. **Two-tone planar shading, light from the upper left.** Each form has a base colour, a shade plane (lower right, about 16-20% darker) and, on rounded or important forms, a lit plane (upper left, about 10-15% lighter). Planes have hard edges.
3. **Warm cream paper underneath everything.** Backgrounds sit on `paper #f4ead4`; the gouache texture multiplies over every frame.
4. **A limited, earthy palette.** One Lit / base / Dk family per hue (section 2). Vermilion and plum are accents for small areas. Nothing neon.
5. **Tone-on-tone pattern inside shapes.** Roof scales, brick hatching, stripes, dot grids, zigzags, hex, window rows. Patterns are the same hue as the shape, a little darker (or creamier), at low opacity. They add richness without adding colours.
6. **Geometric stylisation.** Trees are lollipops and stacked discs; roofs are triangles, cones, domes and onions; flames are spiral curls; figures are built from ellipses, wedges and tapered quills.
7. **A printed gouache surface.** Plates carry a slight edge wobble and mottling (SVG filters), and the frame texture adds paper fibres and grain. Characters stay crisp and filter-free.
8. **Depth by haze, not by blur.** Far things are mixed toward the morning haze `#d9e2d6`, lose contrast and shrink, and get fewer details.
9. **Little Oak motifs.** Oak leaves, acorns (as finials, knots and stamps), mustard seeds, and the Little Oak meander (a key band with an acorn knot).
10. **Cosy and calm.** Stacked hillside towns, soft morning light, rounded forms on characters, warm colours on average. Gentle visual rhythm with no flicker or strobing.

These principles were learned from two folk-modern reference illustrations (a stacked city and a battle scene): their flat planes, patterning, palette logic and printed surface. Their compositions, figures and motifs are **not** copied, and no image from them is embedded anywhere.

---

## 2. Palette

All values live in `STYLE.PAL`. `STYLE.lit(hex,k)` lightens toward cream; `STYLE.dk(hex,k)` darkens toward a warm plum-brown (never toward grey or black); `STYLE.mix(a,b,k)` blends.

| Family | Lit | Base | Dk | Role |
|---|---|---|---|---|
| Paper | `milk #fcf6ea` | `paper #f4ead4` | `paper2 #eadcc0`, `paper3 #dccaa6` | the ground of every frame, walls, signs |
| Sky | `skyLow #f5e6c8` (horizon glow) | `sky #d3e2da` | `skyTop #bcd5d2`, `mist #aec3c1` | sky, far hills, haze |
| Coral | `#eb9677` | `#de7a5c` | `#bf5f48` | roofs, warmth, Trading Post gable |
| Vermilion (accent) | `#e0705a` | `#d3553f` | `#ab3f30` | small accents only: scarf, flags, sign lettering (about 3% of a frame at most) |
| Teal | `#80aaa5` | `#5f908e` | `#467171` | towers, cool roofs, the cool partner of coral |
| Slate | `#6b8290` | `#4b6270` | `#344856` | roofs, window panes, depth, lamp iron |
| Ochre | `ochreLit #ebc77c`, `honeyLit #f2d38d` | `ochre #d9a64d`, `honey #e6b75c` | `#b8863a` | gold, sun, the Honeycomb Bank, warm lit windows |
| Sage | `#b8c7a2` | `#9caf89` | `#7b9070`, `moss #6e8860`, `mossDk #56704d` | trees, grass, the Old Oak |
| Plum (accent) | `#a8667f` | `#8b4c69` | `#693953` | velvet, doors, Felix's cart, music notes |
| Rose | `#efb9a8` | `#dc958a` | (use `dk`) | walls, blush, petals |
| Wood | `#c99a6a` | `#ab7a4f` | `#87583a`, `bark #6f4a33`, `barkDk #553826` | timber, wheels, trunks |
| Greys (warm) | `#c4b8a8` | `#9d9083` | `#6f6359` | stone, dust |
| Ink | `inkSoft #4a3a33` | `ink #2e2420` | | pupils, tiny marks, text; never outlines |
| Gold | `#f6d67e` | `#e9b949` | `#c18c2a` | coins |
| Sammy | `pipLit #b97b4b`, `pipCream #f3e3c3` | `pip #a2663f`, `beak #eca94a` | `pipDk #82502f`, `pipCap #7a4429` | the sparrow; `pipCrown #9ba7a6` crown stripe |

**Colour pairs that work:** coral + teal, ochre + slate, sage + plum (accent), rose + slate. Keep one warm and one cool family dominant per building group; let the paper and sage carry the calm.

**Measured budgets** (Ep1 square frames, style 2, with the frame grade and texture): Hasler-Süsstrunk colourfulness M 49-55 (mean 52.4; standard 35-60, limit 70), mean HSV saturation 0.31 (limit 0.55), neon pixels 0.001% (limit 1%), warmth R-B +48 (warm). Style 1 on the same frames: M 61.8, saturation 0.35, warmth +31. Measure with `tools/visualqa.py` (`measure()`), or the `--report` mode on a rendered video.

---

## 3. Pattern library

`STYLE.pat(d, kind, ink, op)` fills path `d` with a tone-on-tone pattern. `ink` is `'d'` (warm dark `#3a2117`) or `'l'` (cream `#fff8ea`). Default opacity is .2 for dark ink and .4 for light ink. Patterns are `userSpaceOnUse`, so they scale with the group they are drawn in (a building drawn at scale .5 gets a pattern half the size, which is what we want for distance).

| Kind | Use it for |
|---|---|
| `brick` | brick walls, chimneys, the clock tower (dark ink .12-.18) |
| `scales` | roof tiles (the default for gables), tree crowns at .07, Sammy's back at .1 |
| `stripes` | timber boards, doors, trunks, awnings |
| `hstripes` | clapboard, layered stone, shutters |
| `dots` | plaster, flower beds, small fabric prints |
| `zigzag` | scarf stitching, cart trim, borders |
| `hex` | the Honeycomb Bank facade, honey jars |
| `lattice` | the acorn cap, cart panels, window grilles |
| `arches` | arcades and window rows seen from far away |
| `seeds` | the velvet back of the cart, fields, sacks of grain |
| `leaves` | hedges, bushes, wallpaper; never on trees in the distance (it reads as tiny trees) |
| `weave` | baskets, rugs, cloth |
| `chev` | conifer trees, roof ribs |
| `grid` | tiled walls, glass, market crates |

Rules: one pattern per surface; at most three pattern kinds in one building; dark ink between .1 and .3, light ink between .3 and .45; no pattern on faces; patterns on characters only on large planes (back, wing coverts, clothing).

---

## 4. Surface: paper, gouache and print

* **Frame texture.** In style 2 `index.html` swaps the `#grain` overlay to `STYLE.grain` = `engine/gouache.png` (1920x1080, tileable). It holds band-limited mottling, pigment bloom rims, fine grain, short paper fibres and specks on a warm cream base, blended with `multiply` at the engine's grain opacity. Regenerate it with `python3 video/tools/make_gouache.py` (deterministic seed).
* **Plate filters** (`STYLE.paint(inner, kind)`, plates only):
  `'paint'` gouache edge wobble plus mottling, the default for buildings and props in plates;
  `'bloom'` stronger mottling for large dark planes;
  `'soft'` mottling without edge wobble, used around lettering and on big sky or ground planes;
  `'tree'` fuzzy edge plus speckle for crowns.
* **Characters never use filters.** Their richness comes from planes, lunes and patterns, which cost almost nothing per frame.

---

## 5. Light and shading

* Light comes from the **upper left**, always. Shade planes face lower right.
* **Boxes** (`GEO.box`): front face in the base colour, side face (default on the right) at `dk(col,.2)`, optional top face.
* **Rounded forms** use lunes: `STYLE.lune(cx, cy, rx, ry, a1, a2, fill)` paints the part of an ellipse cut off by the chord from angle `a1` to `a2` (degrees, y down: 0 right, 90 down, 180 left, 270 up, clockwise). Recipe: base disc, then a shade lune from about 315 to 105 in `dk(col,.16-.2)`, then a lit lune from about 165 to 275 in `lit(col,.1-.16)`, then an optional pattern.
* **Splits** (`GEO.split(d, clipD, col)`) paint a plane clipped to a shape. Use them for lit and shade halves of crowns, roofs, leaves and feathers.
* **Cast shadows** are soft ellipses with the `stShadow` gradient under characters and props. A thin, darker contact band runs along the foot of buildings.
* **Glow** (coins, sun, lamps) uses the `stGlow` radial gradient, never a bright saturated halo.

---

## 6. How to build things

### A building (see "How to build it" on the sheet)
1. **Front face**: `GEO.box(x, y, w, h, {col})`, base line at y. Walls in paper, rose, ochreLit, sageLit, tealLit or coralLit.
2. **Side plane**: `side: 20-46` (darker automatically). Keep the side on the right for a left light.
3. **Roof and finial**: `GEO.roof(kind, x, y - h, w, rh, {col, finial, depth})`. Kinds: gable, hip, cone, dome, onion, step, saw, flat, slope, mansard. `depth` adds the receding roof plane over the side face. Finials: acorn (our signature), ball, spire, leaf.
4. **Windows, doors, bands**: `GEO.windows(x, y, cols, rows, w, h, gx, gy, {kind, lit, seed, sill, mullion})` with slate panes and about a third lit in honey; `GEO.arch(x, y, w, h, col, {door:true, frame})` for doors; `band` and `plinth` for a cornice and a base course.
5. **Pattern and surface**: one wall pattern at .12-.18, roof scales, then wrap the plate group in `STYLE.paint(..., 'paint')`.

Towns are stacked in **tiers** up a hill: each higher tier is smaller, hazed further toward `#d9e2d6` and has fewer details. Leave gaps for meadows and landmark trees.

### A tree
Lollipop kinds (`GEO.tree(x, y, s, {kind})`): `lolly` (one disc), `pair`, `cluster`, `cone` (conifer with chevrons). Each crown is a disc with a shade lune and a lit lune, a few cream speckles, a thin dark trunk with branches that run into the crowns. The **Old Oak** (`kind:'oak'`) is one broad crown of overlapping discs split once into lit (left) and shade (right) planes, `scales` at .07, a stout trunk with root flares, optional acorns.

### A figure (Sammy is the model)
* **Silhouette first.** Sammy reads as a round body (ellipse), a big round head set forward, a long tail fan behind and a short triangular beak; it must read in solid black at thumbnail size.
* **Planes.** Body ellipse with a shade lune (25 to 165) and a lit lune (188 to 282); cream breast ellipse with its own shade lune and four teardrop flecks; head disc with a shade lune, a cream cheek patch, the cap split into lit and shade, a grey crown stripe.
* **Wings** are two planes: long tapered flight feathers (lower, darker) and coverts (upper, lit along the top) with a buff scalloped wing bar. **Tail**: three angular feathers, each split lengthwise, a dark tip band, pale shaft lines, a buff tip.
* **Clothing and props** follow the same rules: the scarf band has a lit strip, a shade strip and a cream zigzag stitch; the scarf tail is split lengthwise and ends in tassels; coins use `STYLE.coin` (planar gold, oak-leaf stamp, optional glow).
* **Legs** are tapered polygons, no strokes.
* **Size and anchors**: identical to the style 1 rig (feet origin, `s`, `f`, holding points). Keep the bounding box within 5% of style 1 in every pose; Sammy is now within 2%.

### Faces
* `STYLE.eye(cx, cy, rx, ry, o)`: a light eye shape (no outline) with a dark pupil that **looks around** (`look:[dx,dy]`), a lid plane in the skin colour for worry, sleepiness or a blink, curved strokes for closed or happy eyes, a sparkle option, and glyph pupils (`glyph:'swing'`) for the swing-trance gag.
* `STYLE.brow(cx, cy, w, ang, th, col)`: a tapered wedge, filled. Brows carry most of the emotion; use the same angles as style 1.
* `STYLE.blush(x, y, r)`: three coral dots in a small triangle (folk blush), plus a soft wash only for strong embarrassment.
* **Mouths/beaks open with talk.** The beak opens as two triangles (upper lit, lower darker) driven by `talk`; a gasp opens it wider.

### Hands and paws
Mitten shapes: a rounded rectangle or ellipse with a shade lune on the lower right, finger divisions as two short darker wedges (never outlines). Paws: a capsule with three small toe ovals in a lighter tone. Wing tips act as Sammy's hands: they hold coins and items at the style 1 holding points.

---

## 7. Little Oak motifs

* **Acorn** (`GEO.acorn`): two-tone nut, lattice-patterned cap, curled stem. Used as roof finials, meander knots, the Old Oak's fruit.
* **Oak leaf** (`GEO.leaf`): lobed outline split along the midrib (lit left, shade right).
* **Mustard seed** (`GEO.seedDot`): a small lit dot with a shade crescent; the "seed that becomes a tree" idea.
* **The Little Oak meander** (`GEO.meander`): a key band with an acorn knot every few keys. It runs as the kerb of the square, as the bank's frieze and as a border on signs.
* **Folk sun, clouds, bunting, flowers, tufts, spiral flames**: see the sheet.

---

## 8. Avoid

* Black or dark outlines around shapes; strokes as the main way to draw a form.
* Gradients on characters (except the soft shadow and the glow gradients). Smooth airbrushed shading of any kind.
* Neon, fully saturated primaries, rainbow sets of more than five hues in one object, bright white backgrounds.
* Patterns that read as objects at small size (leaf pattern on distant trees, brick on the ground that reads as a wall), patterns on faces.
* Too many tiny details in the distance; equal contrast near and far.
* Thin pale "UI pill" shapes (clouds must be scalloped with a flat base and a shade band).
* Cold greys and blue-blacks for shadows: shade toward warm plum-brown with `STYLE.dk`.
* Filters, blur or masks on characters.
* Copying the reference images' compositions, figures or motifs; embedding any image in the drawings.

---

## 9. Performance rules

* Plates are rasterised once at boot; put filters, many patterns and the hill town there.
* A frame must build in well under 100 ms. Measured over all of Ep1 in style 2 (843 frames, one per second): median 0.2 ms, p95 1.5 ms, max 14.4 ms (style 1: 0.1 / 0.9 / 13.7 ms). Boot with all Ep1 plates: 9.2 s (style 1: 7.1 s). Error sweep of Ep1 every 0.5 s: 0 errors, 0 slow frames.
* Characters: lunes, splits and a single pattern overlay are fine; no `<filter>`, no `feTurbulence`, no per-frame random noise.
* Ids in `style.js` defs start with `st`; clip-path ids come from `uid()`, which every frame resets.

---

## 10. API compatibility rule (porting anything to style 2)

1. Style 2 code runs only inside `if (STYLE_V2) { ... }` and **replaces** an existing entry (`SETS.x`, `CH.x`, a global prop function such as `cart`) with the **same signature, anchors, plate box, plate scale and size**. Never add required parameters; keep every option the shots use (for Sammy: all poses, moods, `talk`, `blink`, `look`, `tilt`, `f`, `s`, coin options and the `chars2.js` opt-ins such as `deflate`, `sing`, `present`, `sleepy`, `scarfAskew`, `wind`).
2. Never change shared files (core.js switch, stage.js, sets.js, chars.js, episode shot files) to make style 2 work.
3. Check style 1 after every change: hash defs, plate SVGs and frames with and without the v2 files (request interception) and require zero differences.
4. Check the port in style 2: an error sweep (`EP=ep001 STYLE=2 node tools/stills.cjs --sweep 0 600 0.5`), stills at the shots that use the item, the bounding box against style 1, and the colour budget.

## 11. Status (end of the first art-direction round)

* **Style 2 now:** the Ep1 town square (back, mid, front, live bunting), Sammy (full rig), Felix's cart and the sparkle swing.
* **Still style 1 in style 2 frames:** Felix, Grandpa, Hazel, Benny, the magpies, Ep1's local hay bale, the title and panorama cards, all other sets and props. Port them with the rules above, starting with Felix (he shares most shots with the cart).
* **Known notes:** shot c09 zooms the back plate 1.8x, and at plate scale 1.0 it softens; raising the style-2 back plate scale (without touching ep001 files) would sharpen it at the cost of boot time.
