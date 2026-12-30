// chars2.js: character rigs + props added for Episode 2 (loaded after chars.js).
/* ════════════════════════════════════════════════════════════════════════════
   API REFERENCE
   Every rig: CH.name(o) returns an SVG string. Origin = between the feet, facing +x.
   Common options: x, y, s (scale), f (-1 mirrors), t (seconds, drives idle motion),
   talk 0..1 (mouth), blink 0..1, look [dx,dy] (-1..1), mood, pose, tilt (deg).
   Heights are px at s=1 (feet to top). Hand/item positions are rig-local px at
   s=1 and f=1 (x forward, y up negative); multiply by s, and negate x when f=-1.
   Gradients live in CH.defs2() (stage.js injects them next to CH.defs()).

   CH.barnaby: beaver builder, "Measure twice, cut once!". ~290 tall (Felix 282).
     pose idle | gnaw | point | shrug | wave
     gnaw: chews a log held at chin height (log centre ~(50,-146), ~165 long),
       chattering teeth and wood chips; animate t. Default mood is determined.
     mood happy | sorry | determined | surprised | joy (shrug defaults to sorry)
     holding: SVG drawn at the near paw: idle (66,-94), point (122,-200),
       shrug (106,-182), wave (~96,-256). Paws: idle far (-62,-88), near (66,-90).
     tailSlap 0..1 (tail thumps with t), headDy, lid, closed.
   CH.ada: ant forewoman, "Many hands, one plan!". ~158 tall incl. antennae.
     Yellow hard hat, clipboard, orange vest, six limbs, three segments.
     pose idle | direct | clip | proud.
       direct: front arm points at ~(65,-113); the far arm waves.
       clip: writes on the clipboard at ~(26,-72).
       proud: eyes closed, head tilted, clipboard tucked.
     mood happy | proud | joy | any BROW key (sorry, stern, surprised...).
   CH.antWorker: ~78 tall (~89 with a crate). A walk cycle in place; move x yourself.
     carry 'nail' | 'string' | 'crate' | 'crumb' | none. The load sits at ~(6,-76),
       arms up and elbows out.
     hat (bool): mini hard hat. walk:false stands still. phase offsets the cycle
       (stagger a line of ants with phase).
   CH.goose: Sheriff Gideon Goose, "HONK if it smells like a scam!".
     Heights: ~311 to the head, ~348 with the hat; neck:1 gives ~426.
     hat (default true; false hides it). neck 0..1.5 (extends the neck).
     Tin star on the breast at (55,-110).
     pose idle | honk | peel | scratch | pay
       honk: head thrown up, beak open, wings raised, sound arcs.
       peel: head lowered (head ~(104,-238)); the near wingtip peels o.bill.
         bill: SVG (e.g. foxBuck(0,0,.42,0)) drawn flat across the beak.
         peel 0..1: 0 lies on the beak, 1 is peeled off and dangling.
       scratch: backScratcher behind the upper neck, gripped by the wing at
         ~(104,-164), bliss eyes. hearts:false removes the heart.
       pay: the wing offers coins at ~(136,-175). coins = count (default 2),
         coinGlow 0..1.
     mood stern (default) | alarm | bliss | squint | happy | joy. headRot (deg).
   CH.bea: honeybee teller, "Every drop counts!". ~113 tall, hovering
     (the bob is built in). Fluttering translucent wings (~10 Hz with t),
     green teller visor, pink bow.
     pose hover | give | wave.
       give: both hands forward at ~(32..42,-55); the jar sits at ~(37,-36).
       wave: near hand ~(55,-68).
     jar (bool): holds a honeyJar (bottom at ~(10,-24) in hover, ~(3,-24) in wave).
     mood happy | joy | BROW keys.
   CH.ladybug: ~83 tall (straw hat + daisy).
     drop 0..1: 0 holds the basket at ~(25,-21).
       ~.4: the basket has hit the floor at ~(42,-7).
       .35..1: seeds spill to x 54..112 on the floor.
       From ~.1 up: mouth O in awe, hands clasped under the chin, sparkles.
   CH.mouse: ~98 tall.
     pose idle | sigh. sigh leans dreamily on an OATS sack (sack at ~(48,0)),
       eyes closed, ~133 tall with the floating hearts.
     hearts (bool or 0..1; default on in sigh).
   CH.snail: ~68 tall, sleepy eyes on stalks.
     sleep 0..1 lid (default .62). blanket: SVG laid over the shell at
       ~(-8,-27), e.g. foxBuck(0,0,.62,0). zzz (bool): floating z's.
   CH.cowrie: money cowrie. Glossy speckled porcelain egg, toothed slit
     underneath, twinkles. ~120 wide x 80 tall (scale up for the reveal).
     peek 0..1: a tiny pink snail slides out of the front end, eyes on stalks.
     wink 0..1 (>.55 winks the front eye).

   PROPS (global functions, return SVG strings)
     backScratcher(x, y, s=1, rot=0): origin at the grip end; the stick runs up
       (-y) to a carved claw-hand at (0,-150)*s; ~163 long.
     honeyJar(x, y, s=1, o): origin at the bottom centre, ~52 wide x 66 tall
       (cloth lid to ~-66).
       o.fill 0..1 (default .85), o.drip (default true), o.label ('HONEY'),
       o.rot, o.glow 0..1.
     foxBuck(x, y, s=1, rot=0, o): centred, 150x66, Felix medallion, "100 FOX BUCKS".
       o.op opacity, o.curl 0..1 (paper bow).

   chars.js OPT-INS (all default OFF; Ep1 output is byte-identical)
     CH.benny:
       flour 0..1: dusty smudges. At 1 he is ghost-white (outlines kept), with
         flour sifting down and a puff at the feet.
       bowtie 'maple': maple-leaf bow tie at (8,-147).
       carry 'scratchers': six backScratchers cradled like lumber in idle/walk;
         claws reach ~(90..110,-120..-150).
       pose 'trophy': both arms up; o.holding is drawn centred at (6,-322).
         Hands (-46,-306) and (58,-308). ~368 tall with a jar.
       pose 'count': sits on the floor, legs out to x~100. Polishes a coin at
         (38,-116) with a cloth, eyes sparkling. row N = coins on the floor.
       pose 'flop': lies face-first, head toward +x, ~344 long x ~125 high (incl. cap brim).
         sack (bool): ACORN FLOUR sack under the head at (150,0).
         puff 0..1: flour cloud at the head.
       mood 'flop': eyes shut.
     CH.sammy:
       pose 'deflate' with deflate 0..1: 0 is normal; 1 is a flat pancake
         ~225 wide x 60 tall.
       pose 'sing': chest up, eyes happily closed, round O beak that still
         opens with talk. notes (bool) adds music notes. eyesOpen keeps the
         eyes open.
       pose 'present': chest puffed; o.item is held forward on both wings at
         (80, -58 - lift*34). lift 0..1, default .3.
       mood 'sleepy': half lids. scarfAskew (bool): scarf twisted, with a knot.
     CH.turnip: pose 'dab'. Dabs the right eye with the apron corner (hand
       ~(22,-112)); eyes happily closed, a tear, a wobbly smile.
     CH.felix:
       pose 'crank': near hand circles around (88,-128), r 22. crankA overrides
         the angle (radians; default t*5). crankArm:false hides the drawn lever.
       pose 'chase': leaning run cycle (~13 rad/s), tail streaming, both hands
         grabbing forward at ~(85..125,-140..-185) inside the 14 deg lean
         (use o.holdSign for paper).
     CH.hazel: stopwatch (bool). In clip/tap it replaces the pencil, raised at
       (60,-128). Other poses draw it at the near paw. watchA (deg) fixes the
       sweep hand (default t*360).
   ════════════════════════════════════════════════════════════════════════════ */
'use strict';

// gradients for the Episode 2 cast (injected by stage.js next to CH.defs())
CH.defs2 = () => `
<radialGradient id="gBvr" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#bf8a57"/><stop offset=".65" stop-color="#96613a"/><stop offset="1" stop-color="#734628"/></radialGradient>
<radialGradient id="gBvrHead" cx=".42" cy=".32" r=".8"><stop offset="0" stop-color="#c08b58"/><stop offset="1" stop-color="#83512e"/></radialGradient>
<linearGradient id="gBvrTail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#76604e"/><stop offset="1" stop-color="#4a382c"/></linearGradient>
<linearGradient id="gTooth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbd5a"/><stop offset="1" stop-color="#e8790f"/></linearGradient>
<linearGradient id="gTin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#cfd5dc"/><stop offset="1" stop-color="#848e99"/></linearGradient>
<radialGradient id="gGoose" cx=".45" cy=".3" r=".85"><stop offset="0" stop-color="#b19a7f"/><stop offset=".7" stop-color="#8a735c"/><stop offset="1" stop-color="#665343"/></radialGradient>
<linearGradient id="gGooseNeck" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#26262b"/><stop offset=".6" stop-color="#4a4a54"/><stop offset="1" stop-color="#222227"/></linearGradient>
<radialGradient id="gGooseHead" cx=".55" cy=".3" r=".8"><stop offset="0" stop-color="#55555f"/><stop offset="1" stop-color="#232328"/></radialGradient>
<radialGradient id="gBee" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#ffe680"/><stop offset=".6" stop-color="#f7bd2a"/><stop offset="1" stop-color="#d98e0f"/></radialGradient>
<linearGradient id="gWingB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#bfe3ff" stop-opacity=".45"/></linearGradient>
<radialGradient id="gAnt" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#dc7c52"/><stop offset=".62" stop-color="#ac4a2d"/><stop offset="1" stop-color="#74301f"/></radialGradient>
<linearGradient id="gHardHat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe46b"/><stop offset="1" stop-color="#f2b014"/></linearGradient>
<radialGradient id="gLady" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#ff7d62"/><stop offset=".65" stop-color="#e2392b"/><stop offset="1" stop-color="#aa231b"/></radialGradient>
<radialGradient id="gMouse" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#d4a982"/><stop offset="1" stop-color="#9d6f4b"/></radialGradient>
<radialGradient id="gSnail" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f7c873"/><stop offset=".7" stop-color="#da8c3c"/><stop offset="1" stop-color="#a95f22"/></radialGradient>
<linearGradient id="gSnailBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd59b"/><stop offset="1" stop-color="#9fa86a"/></linearGradient>
<linearGradient id="gCowrie" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cc6c"/><stop offset=".35" stop-color="#f9e4a6"/><stop offset=".62" stop-color="#fdf3d6"/><stop offset="1" stop-color="#fffaf0"/></linearGradient><radialGradient id="gCowrieGloss" cx=".34" cy=".26" r=".6"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".35" stop-color="#ffffff" stop-opacity=".45"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<linearGradient id="gCowrieBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3dc"/><stop offset="1" stop-color="#e3cf9f"/></linearGradient>
<linearGradient id="gHoney" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd04f"/><stop offset=".6" stop-color="#f39e14"/><stop offset="1" stop-color="#c96c07"/></linearGradient>
<linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset=".3" stop-color="#ffffff" stop-opacity=".08"/><stop offset=".8" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".3"/></linearGradient>
<linearGradient id="gBuck" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f3d2"/><stop offset="1" stop-color="#b6d295"/></linearGradient>
<linearGradient id="gStick" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4f952e"/><stop offset=".45" stop-color="#97d35e"/><stop offset="1" stop-color="#4a8a2b"/></linearGradient>
<linearGradient id="gWood2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6b77a"/><stop offset="1" stop-color="#b98349"/></linearGradient>
<linearGradient id="gSack" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9ab73"/><stop offset=".5" stop-color="#e2cb98"/><stop offset="1" stop-color="#b8975e"/></linearGradient>
`;

// ───────── shared props (globals: other episode code calls these) ─────────

// Back scratcher: origin at the grip end; the stick points up (-y) at rot 0; claw-hand at about (0,-150)·s.
function backScratcher(x, y, s = 1, rot = 0) {
  let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})">`;
  g += `<path d="M-4.6 2 Q-5.4 -70 -4 -134 L4 -134 Q5.4 -70 4.6 2 Q0 5 -4.6 2Z" fill="url(#gStick)" stroke="${OUT}" stroke-width="2.6"/>`;
  g += `<path d="M-1.6 -30 Q-2.2 -80 -1.2 -126" stroke="#d2f5a4" stroke-width="1.6" fill="none" opacity=".75"/>`;
  g += [-56, -96].map(y => `<path d="M-5 ${y} Q0 ${y + 3} 5 ${y}" stroke="#3c7426" stroke-width="2" fill="none"/>`).join('');
  // grip wrap
  g += `<rect x="-6.5" y="-24" width="13" height="22" rx="4" fill="#2f6db5" stroke="${OUT}" stroke-width="2.2"/><path d="M-6 -18 l12 -4 M-6 -11 l12 -4" stroke="#6aa0e0" stroke-width="2"/>`;
  // carved wooden claw-hand: palm with four fingers curling forward (+x)
  g += `<g transform="translate(0 -136)">`;
  g += `<path d="M-6 6 C-11 -2 -10 -12 -4 -16 C2 -19 10 -17 12 -10 C13 -3 9 4 4 7 Z" fill="url(#gWood2)" stroke="${OUT}" stroke-width="2.4"/>`;
  const fing = [[-5, -14, -3], [-1, -17, 0], [4, -17, 3], [9, -13, 6]];
  for (const [fx, fy, k] of fing) {
    const d = `M${fx} ${fy} c${f1(1 + k * .1)} -7 ${f1(8 + k * .2)} -9 ${f1(11 - k * .3)} -2`;
    g += `<path d="${d}" stroke="${OUT}" stroke-width="6.4" fill="none"/><path d="${d}" stroke="#dcab6f" stroke-width="3.6" fill="none"/>`;
  }
  g += `<path d="M-9 -2 q-6 -3 -6 -9" stroke="${OUT}" stroke-width="6" fill="none"/><path d="M-9 -2 q-6 -3 -6 -9" stroke="#dcab6f" stroke-width="3.2" fill="none"/>`;
  g += `<path d="M-2 -6 q4 2 8 -1 M-3 0 q4 2 7 0" stroke="#9a6a36" stroke-width="1.3" fill="none"/>`;
  g += `</g></g>`;
  return g;
}

// Honey jar: origin at the bottom centre; about 50 wide x 64 tall at s=1 (glass 52 tall + cloth lid).
// o: {fill 0..1 (default .85), drip (default true), label (default 'HONEY'), rot, glow 0..1}
function honeyJar(x, y, s = 1, o = {}) {
  const fill = o.fill === undefined ? .85 : clamp(o.fill);
  const id = uid('hj');
  let g = `<g transform="translate(${f1(x)} ${f1(y)})${o.rot ? ` rotate(${f2(o.rot)})` : ''} scale(${f2(s)})">`;
  if (o.glow) g += `<circle cx="0" cy="-30" r="${f1(70 * o.glow)}" fill="url(#gGlow)"/>`;
  const body = 'M-19 0 Q-25 0 -25 -7 L-26 -38 Q-26 -46 -18 -47 L-15 -48 L-15 -52 L15 -52 L15 -48 L18 -47 Q26 -46 26 -38 L25 -7 Q25 0 19 0 Z';
  g += `<clipPath id="${id}"><path d="${body}"/></clipPath>`;
  g += `<path d="${body}" fill="#fff8e6" fill-opacity=".45"/>`;
  const top = lerp(-1, -50, fill);
  g += `<g clip-path="url(#${id})"><rect x="-30" y="${f1(top)}" width="60" height="60" fill="url(#gHoney)"/><ellipse cx="0" cy="${f1(top)}" rx="27" ry="3.5" fill="#ffe28e"/>`;
  g += `<ellipse cx="6" cy="-14" rx="12" ry="9" fill="#ffd970" opacity=".55"/></g>`;
  g += `<path d="${body}" fill="url(#gGlass)" stroke="${OUT}" stroke-width="2.8"/>`;
  g += `<path d="M-19 -9 Q-21 -26 -19 -40" stroke="#fff" stroke-width="4" opacity=".8" fill="none"/><path d="M19 -12 Q20 -20 19 -28" stroke="#fff" stroke-width="2.5" opacity=".55" fill="none"/>`;
  // label with a little hexagon
  const lab = o.label === undefined ? 'HONEY' : o.label;
  if (lab) {
    g += `<rect x="-16" y="-32" width="32" height="18" rx="3.5" fill="#fbf1d6" stroke="#9a7440" stroke-width="1.6"/>`;
    g += `<text x="0" y="-19.6" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="8.6" fill="#8a4a0a">${esc(lab)}</text>`;
  }
  // cloth lid (red gingham) tied with string
  const lid = 'M-21 -50 Q-23 -63 0 -64 Q23 -63 21 -50 L25 -43 Q21 -40 18 -44 Q14 -39 9 -43 Q4 -39 0 -43 Q-4 -39 -9 -43 Q-14 -39 -18 -44 Q-21 -40 -25 -43Z';
  const lc = uid('hl');
  g += `<clipPath id="${lc}"><path d="${lid}"/></clipPath><path d="${lid}" fill="#e8493a"/>`;
  g += `<g clip-path="url(#${lc})" opacity=".55">` + [-20, -12, -4, 4, 12, 20].map(v => `<rect x="${v - 2}" y="-66" width="4" height="30" fill="#fff"/>`).join('') + [-62, -55, -48].map(v => `<rect x="-30" y="${v}" width="60" height="3.5" fill="#fff"/>`).join('') + `</g>`;
  g += `<path d="${lid}" fill="none" stroke="${OUT}" stroke-width="2.6"/>`;
  g += `<path d="M-21 -49 Q0 -46 21 -49" stroke="#c9a06b" stroke-width="2.6" fill="none"/><path d="M12 -48 q-7 -6 -2 -8 q4 2 2 8 q7 -4 9 0 q-3 4 -9 0 l-2 7 M12 -48 l3 7" stroke="#b58a52" stroke-width="2" fill="none"/>`;
  if (o.drip !== false) g += `<path d="M-9 -46 Q-7 -40 -8 -34 Q-8 -29 -5 -29 Q-2 -29 -3 -34 Q-4 -40 -2 -45Z" fill="url(#gHoney)" stroke="#b86a0a" stroke-width="1.3"/><circle cx="-6" cy="-32" r="1.2" fill="#fff3c0"/>`;
  g += `</g>`;
  return g;
}

// mini Felix portrait (front view), about 40 px, centred at 0,0
function foxPortrait() {
  let g = '';
  g += `<path d="M-17 -10 L-15 -29 L-4 -19Z M17 -10 L15 -29 L4 -19Z" fill="#e07a33" stroke="${OUT}" stroke-width="1.8"/><path d="M-15 -29 L-13 -21 L-9 -24Z M15 -29 L13 -21 L9 -24Z" fill="#2a1a12"/>`;
  g += `<path d="M-19 -6 C-19 -19 -9 -22 0 -22 C9 -22 19 -19 19 -6 C19 6 9 16 0 19 C-9 16 -19 6 -19 -6Z" fill="#e8843a" stroke="${OUT}" stroke-width="1.8"/>`;
  g += `<path d="M-17 1 Q-8 3 0 5 Q8 3 17 1 Q12 13 0 19 Q-12 13 -17 1Z" fill="#fbf3e6"/>`;
  g += `<path d="M-11 -8 q4 -3 8 0 M3 -8 q4 -3 8 0" stroke="${OUT}" stroke-width="2" fill="none"/><circle cx="-7" cy="-6" r="2.2" fill="#2a1a12"/><circle cx="7" cy="-6" r="2.2" fill="#2a1a12"/>`;
  g += `<path d="M-12 -12 l7 2 M12 -12 l-7 2" stroke="${OUT}" stroke-width="1.8"/>`;
  g += `<ellipse cx="0" cy="4" rx="3.4" ry="2.4" fill="#1a110c"/>`;
  g += `<path d="M-10 8 Q0 17 10 8 Q0 12 -10 8Z" fill="#5a1f1a" stroke="${OUT}" stroke-width="1.5"/><path d="M-8 8.6 Q0 12 8 8.6" stroke="#fff" stroke-width="1.8" fill="none"/><rect x="1.5" y="8.4" width="3" height="3.2" rx=".6" fill="#f5c62a"/>`;
  g += `<g transform="translate(0 -21) rotate(-6)"><ellipse cx="0" cy="0" rx="17" ry="3.4" fill="#e6c068" stroke="${OUT}" stroke-width="1.5"/><path d="M-10 -1 L-9 -9 L10 -9 L11 -1Z" fill="#edc970" stroke="${OUT}" stroke-width="1.5"/><rect x="-10" y="-5" width="21" height="3" fill="#c43b3b"/></g>`;
  return g;
}

// Fox Buck: paper bill with Felix's grinning face, about 150 x 66 at s=1, centred at (x,y).
// o: {op (opacity), curl 0..1 (bends the paper a little, for fluttering)}
function foxBuck(x, y, s = 1, rot = 0, o = {}) {
  const c = (o.curl || 0) * 8;
  let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})"${o.op !== undefined ? ` opacity="${f2(o.op)}"` : ''}>`;
  g += `<path d="M-75 -33 Q0 ${f1(-33 + c)} 75 -33 Q77 0 75 33 Q0 ${f1(33 + c)} -75 33 Q-73 0 -75 -33Z" fill="url(#gBuck)" stroke="#3d6a32" stroke-width="2.6"/>`;
  g += `<rect x="-68" y="-26" width="136" height="52" rx="5" fill="none" stroke="#5f8f4a" stroke-width="1.6" stroke-dasharray="4 2.6"/>`;
  g += `<path d="M-6 -20 Q30 -28 64 -18 M-6 20 Q30 28 64 18" stroke="#8fb874" stroke-width="1.2" fill="none"/>`;
  for (const [cx, cy] of [[-58, -15], [58, -15], [-58, 20], [58, 20]]) g += `<text x="${cx}" y="${cy}" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="10" fill="#3d6a32">100</text>`;
  g += `<ellipse cx="-27" cy="0" rx="24" ry="23" fill="#f8f4de" stroke="#3d6a32" stroke-width="2"/><ellipse cx="-27" cy="0" rx="20" ry="19" fill="none" stroke="#8fb874" stroke-width="1"/>`;
  g += `<g transform="translate(-27 3) scale(.82)">${foxPortrait()}</g>`;
  g += `<text x="29" y="3" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="26" fill="#2f5a2a">100</text>`;
  g += `<text x="29" y="17" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="10.5" letter-spacing=".6" fill="#2f5a2a">FOX BUCKS</text>`;
  g += `</g>`;
  return g;
}

(function () {
  // ───────── private helpers ─────────
  // a soft limb: outline stroke + colour stroke along one quadratic curve
  function limb(x1, y1, x2, y2, col, w, bx = 0, by = 14) {
    const d = `M${f1(x1)} ${f1(y1)} Q${f1((x1 + x2) / 2 + bx)} ${f1((y1 + y2) / 2 + by)} ${f1(x2)} ${f1(y2)}`;
    return `<path d="${d}" stroke="${OUT}" stroke-width="${f1(w + 6)}" fill="none"/><path d="${d}" stroke="${col}" stroke-width="${f1(w)}" fill="none"/>`;
  }
  // a thin jointed limb through a knee/elbow point
  function jlimb(pts, col, w, ow = 3) {
    const d = 'M' + pts.map(p => `${f1(p[0])} ${f1(p[1])}`).join(' L');
    return `<path d="${d}" stroke="${OUT}" stroke-width="${f1(w + ow * 2)}" fill="none"/><path d="${d}" stroke="${col}" stroke-width="${f1(w)}" fill="none"/>`;
  }
  // knee point for a two-segment limb from a to b, bending to side k (+1/-1) by amount h
  function knee(a, b, h) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [mx - dy / l * h, my + dx / l * h];
  }
  const ball = (x, y, r, col, sw = 2.5) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}" stroke="${OUT}" stroke-width="${sw}"/>`;
  // eyelashes on the outer top of an eye
  const lashes = (cx, cy, rx, ry, dir = 1, n = 3) => { let g = ''; for (let i = 0; i < n; i++) { const a = (-70 + i * 22) * Math.PI / 180; const x = cx + dir * Math.cos(a) * rx * .95, y = cy + Math.sin(a) * ry * .95; g += `<path d="M${f1(x)} ${f1(y)} l${f1(dir * Math.cos(a) * 6)} ${f1(Math.sin(a) * 6 - 1)}" stroke="${OUT}" stroke-width="2.4"/>`; } return g; };
  const heart = (x, y, r, col = '#ff6f9f', op = 1) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f2(r / 10)})" d="M0 8 C-12 0 -12 -9 -5 -9 C-2 -9 0 -6 0 -4 C0 -6 2 -9 5 -9 C12 -9 12 0 0 8Z" fill="${col}" stroke="${OUT}" stroke-width="2" opacity="${f2(op)}"/>`;
  const star4 = (x, y, r, col = '#fff', op = 1) => `<path transform="translate(${f1(x)} ${f1(y)})" d="M0 ${f1(-r)} Q${f1(r * .16)} ${f1(-r * .16)} ${f1(r)} 0 Q${f1(r * .16)} ${f1(r * .16)} 0 ${f1(r)} Q${f1(-r * .16)} ${f1(r * .16)} ${f1(-r)} 0 Q${f1(-r * .16)} ${f1(-r * .16)} 0 ${f1(-r)}Z" fill="${col}" opacity="${f2(op)}"/>`;
  const bpair = (lx, ly, rx, ry, w, a, th, col) => brow(lx, ly, w, a[0], th, col) + brow(rx, ry, w * 1.1, a[1], th, col);
  // brow angle pairs [left, right]: negative left / positive right lifts the inner ends (worried)
  const BROW = { happy: [0, 0], sorry: [-16, 16], worried: [-16, 16], determined: [16, -16], stern: [14, -14], surprised: [-6, 6], joy: [0, 0], proud: [-4, 4], bliss: [-8, 8], alarm: [-10, 10], squint: [12, 4], sleepy: [4, -4], awe: [-10, 10] };

  // ───────── BARNABY BEAVER ─────────
  function bvFoot(x, col) {
    return `<path d="M${x - 22} -1 Q${x - 26} -13 ${x - 12} -15 L${x + 12} -13 Q${x + 30} -11 ${x + 30} -3 Q${x + 27} 2 ${x + 22} 0 Q${x + 18} 3 ${x + 13} 0 Q${x + 8} 3 ${x + 3} 0 Q${x - 10} 2 ${x - 22} -1Z" fill="${col}" stroke="${OUT}" stroke-width="3"/>`;
  }
  function bvPencil(x, y, rot) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})"><rect x="-27" y="-4.5" width="44" height="9" rx="1.5" fill="#d9452b" stroke="${OUT}" stroke-width="2.2"/><path d="M-25 -1 H15" stroke="#f07a5a" stroke-width="2"/><path d="M17 -4.5 L29 -1.5 L29 1.5 L17 4.5Z" fill="#eed3a2" stroke="${OUT}" stroke-width="2"/><path d="M26 -2 L31 -.8 L31 .8 L26 2Z" fill="#3a3a3a"/></g>`;
  }
  function bvLog(cx, cy, nx) {
    const L = 82, r = 20;
    let g = `<path d="M${f1(cx - L)} ${f1(cy - r)} H${f1(cx + L)} V${f1(cy + r)} H${f1(cx - L)} Q${f1(cx - L - 9)} ${f1(cy)} ${f1(cx - L)} ${f1(cy - r)}Z" fill="#8f5c33" stroke="${OUT}" stroke-width="3"/>`;
    g += [-9, 1, 10].map((dy, i) => `<path d="M${f1(cx - L + 2)} ${f1(cy + dy)} Q${f1(cx)} ${f1(cy + dy + (i - 1) * 2.5)} ${f1(cx + L - 4)} ${f1(cy + dy)}" stroke="#6b4022" stroke-width="2" fill="none" opacity=".75"/>`).join('');
    g += `<path d="M${f1(cx - L + 6)} ${f1(cy - r + 5)} H${f1(cx + L - 8)}" stroke="#b07a48" stroke-width="3" opacity=".7"/>`;
    g += `<ellipse cx="${f1(cx - 30)}" cy="${f1(cy + 4)}" rx="5" ry="3.5" fill="#6b4022"/>`;
    g += `<path d="M${f1(nx - 14)} ${f1(cy - r + 1)} Q${f1(nx)} ${f1(cy + 2)} ${f1(nx + 14)} ${f1(cy - r + 1)}Z" fill="#f1d6a3" stroke="${OUT}" stroke-width="2"/>`;
    g += `<ellipse cx="${f1(cx + L)}" cy="${f1(cy)}" rx="9" ry="${r}" fill="#f1d6a3" stroke="${OUT}" stroke-width="3"/><ellipse cx="${f1(cx + L)}" cy="${f1(cy)}" rx="5" ry="11" fill="none" stroke="#c99a5c" stroke-width="1.6"/><ellipse cx="${f1(cx + L)}" cy="${f1(cy)}" rx="1.8" ry="4" fill="#c99a5c"/>`;
    return g;
  }
  CH.barnaby = function (o) {
    const t = o.t || 0, pose = o.pose || 'idle', talk = clamp(o.talk || 0);
    const mood = o.mood || (pose === 'gnaw' ? 'determined' : pose === 'shrug' ? 'sorry' : 'happy');
    const gnaw = pose === 'gnaw';
    const breathe = Math.sin(t * 2.1) * 1.8;
    const FUR = '#8e5a35', PAW = '#4f3120', TAN = '#ebcd9f';
    let s = shadow(-18, 2, 104, 14, .5);
    // flat crosshatched paddle tail
    const tw = Math.sin(t * 1.3) * 2.5 - (o.tailSlap ? Math.abs(Math.sin(t * 9)) * 14 * o.tailSlap : 0);
    const tid = uid('bvt');
    s += `<g transform="translate(-48 -20) rotate(${f2(-8 + tw)})">`;
    s += `<path d="M10 -13 Q-12 -16 -34 -11 L-34 11 Q-12 15 10 12Z" fill="#6b4a33" stroke="${OUT}" stroke-width="3"/>`;
    s += `<clipPath id="${tid}"><ellipse cx="-88" cy="0" rx="62" ry="27"/></clipPath>`;
    s += `<ellipse cx="-88" cy="0" rx="62" ry="27" fill="url(#gBvrTail)"/>`;
    s += `<g clip-path="url(#${tid})" stroke="#2c211a" stroke-width="2" opacity=".5">`;
    for (let k = -160; k <= -14; k += 12) s += `<path d="M${k} -30 l28 60 M${k + 28} -30 l-28 60"/>`;
    s += `</g><path d="M-136 -9 Q-100 -25 -52 -17" stroke="#a48b77" stroke-width="3.5" fill="none" opacity=".7"/>`;
    s += `<ellipse cx="-88" cy="0" rx="62" ry="27" fill="none" stroke="${OUT}" stroke-width="3.5"/></g>`;
    s += bvFoot(-26, '#3f2718') + bvFoot(20, PAW);
    s += `<g transform="translate(0 ${f2(breathe * .5)})">`;
    const logX = 50, logY = -146;
    const H = {
      idle: [[-62, -88], [66, -90]],
      point: [[-50, -84], [122, -196]],
      shrug: [[-100, -176], [106, -178]],
      wave: [[-62, -88], [96 + Math.sin(t * 9) * 12, -252]],
      gnaw: [[logX - 70, -145], [logX + 66, -145]],
    }[pose] || [[-62, -88], [66, -90]];
    const shF = [-42, -144], shN = [40, -144];
    const paw = (h, near) => ball(h[0], h[1], 12.5, near ? '#5a3822' : '#4a2e1c', 3) + `<path d="M${f1(h[0] - 5)} ${f1(h[1] - 9)} v5 M${f1(h[0] + 1)} ${f1(h[1] - 11)} v5 M${f1(h[0] + 7)} ${f1(h[1] - 9)} v5" stroke="#2a1a10" stroke-width="1.8" opacity=".7"/>`;
    const arm = (sh, h, bx, near) => limb(sh[0], sh[1], h[0], h[1], near ? FUR : '#7d4c2b', 17, bx, 16) + paw(h, near);
    if (!gnaw) s += arm(shF, H[0], -8, false);
    // body
    s += `<path d="M-62 -36 C-77 -98 -54 -170 0 -172 C54 -170 75 -98 64 -36 C58 -6 -56 -6 -62 -36Z" fill="url(#gBvr)" stroke="${OUT}" stroke-width="3.5"/>`;
    s += `<path d="M-2 -150 C30 -150 46 -112 44 -76 C42 -42 26 -22 6 -22 C-18 -22 -30 -46 -30 -82 C-30 -118 -26 -150 -2 -150Z" fill="${TAN}"/>`;
    s += `<path d="M-52 -120 l-6 -4 M-56 -100 l-7 -3 M50 -126 l6 -4 M-8 -138 q4 4 8 0 M6 -120 q4 4 8 0" stroke="#6b4022" stroke-width="2.4" fill="none" opacity=".6"/>`;
    // leather tool belt
    s += `<path d="M-67 -80 Q2 -60 69 -80 L67 -61 Q2 -41 -65 -61Z" fill="#7a4a26" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M-61 -74 Q2 -55 63 -74 M-59 -66 Q2 -47 61 -66" stroke="#c99a5c" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>`;
    s += `<rect x="-8" y="-73" width="22" height="20" rx="3" fill="#d9b048" stroke="${OUT}" stroke-width="2.5"/><rect x="-2" y="-67" width="10" height="8" rx="1.5" fill="#7a4a26"/>`;
    // tape measure (yellow case + tongue)
    s += `<g transform="translate(-36 -60) rotate(-8)"><rect x="-13" y="-12" width="26" height="25" rx="7" fill="#f2c23a" stroke="${OUT}" stroke-width="2.6"/><circle cx="0" cy="0" r="6" fill="#3a3a3a" stroke="${OUT}" stroke-width="1.5"/><circle cx="-2" cy="-2" r="1.6" fill="#fff" opacity=".6"/><path d="M-13 9 h-6 v5 h7" fill="#f6e27a" stroke="${OUT}" stroke-width="1.8"/><path d="M-9 -9 q6 -3 12 0" stroke="#fff3b0" stroke-width="2" fill="none"/></g>`;
    // hammer hanging from a belt loop
    s += `<g transform="translate(48 -70) rotate(10)"><rect x="-4.5" y="0" width="9" height="52" rx="3.5" fill="#c8955a" stroke="${OUT}" stroke-width="2.4"/><path d="M-1.5 6 V46" stroke="#e8bf86" stroke-width="2"/><path d="M-14 -9 H10 Q16 -9 17 -4 L17 3 H-14 Z" fill="#9aa3ad" stroke="${OUT}" stroke-width="2.4"/><path d="M-14 -9 Q-22 -10 -24 -16 M-14 3 Q-22 3 -26 -4" stroke="${OUT}" stroke-width="2.4" fill="#9aa3ad"/><path d="M-12 -6 H12" stroke="#e1e6ea" stroke-width="2"/></g>`;
    s += `<rect x="40" y="-76" width="14" height="13" rx="2" fill="#6a3e1f" stroke="${OUT}" stroke-width="2"/>`;
    if (gnaw) s += arm(shF, H[0], -6, false);
    // head
    const hx = 10, hy = -214 + (gnaw ? 12 : 0) + (o.headDy || 0) + breathe * .3;
    s += `<g transform="rotate(${f2(o.tilt || 0)} ${hx} ${hy + 44})">`;
    s += `<circle cx="${hx - 38}" cy="${hy - 40}" r="13" fill="#7e4d2b" stroke="${OUT}" stroke-width="3"/><circle cx="${hx - 38}" cy="${hy - 40}" r="6.5" fill="#4a2e1c"/>`;
    s += bvPencil(hx + 24, hy - 61, -18);
    s += `<path d="M${hx - 56} ${hy + 4} C${hx - 60} ${hy - 40} ${hx - 22} ${hy - 58} ${hx + 8} ${hy - 56} C${hx + 44} ${hy - 54} ${hx + 64} ${hy - 28} ${hx + 62} ${hy + 6} C${hx + 60} ${hy + 40} ${hx + 32} ${hy + 54} ${hx + 2} ${hy + 52} C${hx - 30} ${hy + 50} ${hx - 54} ${hy + 34} ${hx - 56} ${hy + 4}Z" fill="url(#gBvrHead)" stroke="${OUT}" stroke-width="3.5"/>`;
    s += `<path d="M${hx - 53} ${hy + 14} q-10 4 -10 12 q5 -2 8 -3 q-4 7 -1 12 q5 -5 9 -10Z" fill="#87532f" stroke="${OUT}" stroke-width="2.5"/>`;
    s += `<path d="M${hx - 8} ${hy - 54} Q${hx - 8} ${hy - 70} ${hx + 3} ${hy - 66} Q${hx + 8} ${hy - 78} ${hx + 17} ${hy - 64} Q${hx + 10} ${hy - 56} ${hx + 2} ${hy - 55}Z" fill="#94603a" stroke="${OUT}" stroke-width="2.5"/>`;
    s += `<ellipse cx="${hx + 36}" cy="${hy + 20}" rx="31" ry="22" fill="${TAN}"/>`;
    s += `<ellipse cx="${hx + 4}" cy="${hy + 16}" rx="10" ry="6" fill="#f08a7a" opacity=".5"/>`;
    // eyes
    const eo = { look: o.look || (gnaw ? [.5, .7] : [0, 0]), blink: o.blink || 0, skin: '#a06c42' };
    if (mood === 'joy') eo.closed = 'happy';
    const wide = mood === 'surprised' ? 1.15 : 1;
    if (mood === 'determined') eo.lid = .28;
    s += eye(hx - 2, hy - 16, 10.5 * wide, 13 * wide, { ...eo, pr: 6.8 * wide }) + eye(hx + 25, hy - 17, 11.5 * wide, 14 * wide, { ...eo, pr: 7.6 * wide });
    const bl = mood === 'surprised' ? -5 : 0;
    s += bpair(hx - 2, hy - 36 + bl, hx + 26, hy - 38 + bl, 16, BROW[mood] || [0, 0], 5, '#4a2e1c');
    // nose, mouth, big orange teeth
    s += `<path d="M${hx + 27} ${hy + 6} Q${hx + 40} ${hy - 3} ${hx + 54} ${hy + 6} Q${hx + 53} ${hy + 15} ${hx + 40} ${hy + 17} Q${hx + 28} ${hy + 15} ${hx + 27} ${hy + 6}Z" fill="#2e1c12" stroke="${OUT}" stroke-width="2"/><ellipse cx="${hx + 35}" cy="${hy + 6}" rx="5" ry="2.4" fill="#fff" opacity=".5"/>`;
    const jaw = gnaw ? .3 + .34 * Math.abs(Math.sin(t * 29)) : talk;
    const tdx = gnaw ? Math.sin(t * 47) * 1.2 : 0;
    if (jaw > .06) {
      s += `<path d="M${hx + 23} ${hy + 25} Q${hx + 40} ${hy + 21} ${hx + 57} ${hy + 25} Q${hx + 55} ${f1(hy + 34 + jaw * 16)} ${hx + 40} ${f1(hy + 36 + jaw * 18)} Q${hx + 25} ${f1(hy + 34 + jaw * 16)} ${hx + 23} ${hy + 25}Z" fill="#5a1f1a" stroke="${OUT}" stroke-width="2.5"/>`;
      if (jaw > .3) s += `<ellipse cx="${hx + 44}" cy="${f1(hy + 31 + jaw * 15)}" rx="8" ry="3.5" fill="#e0606a"/>`;
    }
    s += `<path d="M${hx + 40} ${hy + 17} V${hy + 23} M${hx + 21} ${hy + 21} Q${hx + 31} ${hy + 30} ${hx + 40} ${hy + 23} Q${hx + 49} ${hy + 30} ${hx + 59} ${hy + 21}" stroke="${OUT}" stroke-width="3" fill="none"/>`;
    const teeth = `<g transform="translate(${f2(tdx)} 0)"><rect x="${hx + 31}" y="${hy + 25}" width="9" height="20" rx="2.6" fill="url(#gTooth)" stroke="${OUT}" stroke-width="2.3"/><rect x="${hx + 40}" y="${hy + 25}" width="9" height="20" rx="2.6" fill="url(#gTooth)" stroke="${OUT}" stroke-width="2.3"/><path d="M${hx + 34} ${hy + 29} v9 M${hx + 43} ${hy + 29} v9" stroke="#fff2c4" stroke-width="2" opacity=".8"/></g>`;
    s += teeth;
    s += `<path d="M${hx + 60} ${hy + 14} l20 -6 M${hx + 61} ${hy + 20} l21 1 M${hx + 14} ${hy + 16} l-14 -3 M${hx + 14} ${hy + 22} l-14 2" stroke="${OUT}" stroke-width="1.8" opacity=".75"/>`;
    // near ear on the head contour; the carpenter's pencil (drawn behind the head) pokes out behind it
    s += `<circle cx="${hx + 40}" cy="${hy - 49}" r="13" fill="#8a5632" stroke="${OUT}" stroke-width="3"/><circle cx="${hx + 40}" cy="${hy - 49}" r="6.5" fill="#4a2e1c"/>`;
    s += `</g>`;
    if (gnaw) {
      // the log sits in front of his chin; his teeth sink into the notch
      const lY = hy + 55 + Math.sin(t * 31) * 1.3;
      s += bvLog(logX, lY, hx + 40 + tdx) + teeth;
      s += paw([logX - 70, lY + 2], false);
      s += arm(shN, [logX + 66, lY + 2], 8, true);
      const tx = hx + 40, ty = lY - 18;
      for (let i = 0; i < 12; i++) {
        const p = ((t * 1.9 + i / 12) % 1 + 1) % 1, T = p * .8;
        const fw = i % 3 !== 0, vx = fw ? 90 + hash(i * 3.3 + 1) * 230 : -70 - hash(i * 3.3 + 1) * 150, vy = -70 - hash(i * 5.1 + 2) * 150;
        const x = tx + (fw ? 16 : -24) + vx * T, y = ty - 4 + vy * T + 560 * T * T;
        const op = p < .7 ? 1 : (1 - p) / .3, k = .9 + hash(i * 9.7) * .7;
        s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(p * 700 * (hash(i) > .5 ? 1 : -1))}) scale(${f2(k)})" opacity="${f2(op)}"><path d="M-7 -2.5 L5 -5 L8 2 L-4 4Z" fill="#f4dcae" stroke="#8f5c33" stroke-width="1.5"/><path d="M-4 0 L5 -2" stroke="#c99a5c" stroke-width="1.2"/></g>`;
      }
      s += `<path d="M${tx + 30} ${f1(ty - 2)} l10 -5 M${tx + 34} ${f1(ty + 8)} l11 0 M${tx - 34} ${f1(ty + 2)} l-9 -4" stroke="${OUT}" stroke-width="2.4" opacity=".55"/>`;
    } else {
      s += arm(shN, H[1], pose === 'idle' ? 8 : 0, true);
      if (pose === 'point') { const a = Math.atan2(H[1][1] - shN[1], H[1][0] - shN[0]); s += `<path d="M${f1(H[1][0])} ${f1(H[1][1])} l${f1(Math.cos(a) * 17)} ${f1(Math.sin(a) * 17)}" stroke="${OUT}" stroke-width="10"/><path d="M${f1(H[1][0])} ${f1(H[1][1])} l${f1(Math.cos(a) * 16)} ${f1(Math.sin(a) * 16)}" stroke="#5a3822" stroke-width="5"/>` + ball(H[1][0], H[1][1], 12.5, '#5a3822', 3); }
    }
    if (o.holding) s += `<g transform="translate(${f1(H[1][0])} ${f1(H[1][1] - 4)})">${o.holding}</g>`;
    s += `</g>`;
    return place(o, s);
  };

  // ───────── ADA ANTWELL (ant forewoman) + worker ants ─────────
  function hardHat(x, y, s, rot) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})"><path d="M-14 0 Q-15 -17 0 -18 Q15 -17 14 0Z" fill="url(#gHardHat)" stroke="${OUT}" stroke-width="2.6"/><path d="M-2 -18 Q-1 -9 -2 0 M3 -18 Q4 -9 3 0" stroke="#d99a0c" stroke-width="2" fill="none"/><path d="M-20 0 Q0 -5 21 0 Q21 4 18 4 Q0 1 -17 4 Q-20 4 -20 0Z" fill="#f5c318" stroke="${OUT}" stroke-width="2.4"/><path d="M-9 -12 Q-4 -16 2 -15" stroke="#fff7c0" stroke-width="2.4" fill="none"/></g>`;
  }
  function clipboard(x, y, s, rot, t = 0) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)}) scale(${f2(s)})"><rect x="-17" y="-22" width="34" height="44" rx="3" fill="#a8743f" stroke="${OUT}" stroke-width="2.5"/><rect x="-13" y="-15" width="26" height="33" fill="#fffaf0"/>` +
      [-9, -3, 3, 9].map((y, i) => `<path d="M-9 ${y} h${i === 2 ? 11 : 18}" stroke="${i === 0 ? '#e0602a' : '#9a8f80'}" stroke-width="2"/>`).join('') +
      `<path d="M-9 14 l3 3 l6 -7" stroke="#3a9a4a" stroke-width="2.2" fill="none"/><rect x="-7" y="-25" width="14" height="7" rx="2" fill="#c9ccd1" stroke="${OUT}" stroke-width="2"/></g>`;
  }
  CH.ada = function (o) {
    const t = o.t || 0, pose = o.pose || 'idle', talk = clamp(o.talk || 0);
    const mood = o.mood || (pose === 'proud' ? 'proud' : 'happy');
    const breathe = Math.sin(t * 2.8) * 1.2;
    const LIMB = '#7a3220', LIMBF = '#5e2518';
    let s = shadow(-10, 2, 52, 8, .45);
    // back pair: legs
    const hipF = [-6, -60], hipN = [2, -60];
    const legs = (h, ft, col) => jlimb([h, knee(h, ft, 6), ft], col, 5.5, 2.6) + `<ellipse cx="${f1(ft[0] + 4)}" cy="${f1(ft[1] - 3)}" rx="8" ry="4.5" fill="#3a1610" stroke="${OUT}" stroke-width="2.2"/>`;
    s += legs(hipF, [-14, 0], LIMBF);
    s += `<g transform="translate(0 ${f2(breathe)})">`;
    // arm targets [far, near] for the middle pair and the front pair
    const wav = Math.sin(t * 8);
    const P = {
      idle: { mid: [[-14, -64], [16, -64]], midE: [[-26, -74], [30, -72]], front: [[-4, -92], [34, -64]] },
      direct: { mid: [[-14, -64], [-30, -72]], midE: [[-26, -74], [-22, -82]], front: [[34 + wav * 9, -158], [74, -128]] },
      clip: { mid: [[22, -76], [36, -76]], midE: [[2, -66], [20, -62]], front: [[20, -104], [40, -96 - Math.abs(Math.sin(t * 7)) * 4]] },
      proud: { mid: [[-14, -64], [16, -64]], midE: [[-26, -74], [30, -72]], front: [[18, -84], [2, -86]] },
    }[pose] || null;
    const A = P || { mid: [[-14, -64], [16, -64]], midE: [[-26, -74], [30, -72]], front: [[-4, -92], [34, -64]] };
    const shM = [[-3, -76], [3, -76]], shFr = [[3, -91], [9, -91]];
    const hand = (p, col) => ball(p[0], p[1], 4.6, col, 2.2);
    // far limbs (behind the body)
    s += jlimb([shM[0], A.midE[0], A.mid[0]], LIMBF, 5, 2.6) + hand(A.mid[0], LIMBF);
    s += jlimb([shFr[0], knee(shFr[0], A.front[0], pose === 'direct' ? -10 : 8), A.front[0]], LIMBF, 5, 2.6) + hand(A.front[0], LIMBF);
    if (pose === 'direct') s += clipboard(-36, -66, .8, -18);
    // gaster + petiole
    s += `<g transform="rotate(30 -36 -54)"><ellipse cx="-36" cy="-54" rx="27" ry="21" fill="url(#gAnt)" stroke="${OUT}" stroke-width="3.2"/><path d="M-47 -72 Q-53 -54 -47 -36 M-32 -74 Q-38 -54 -32 -33" stroke="#7a3220" stroke-width="2.4" fill="none" opacity=".6"/><path d="M-52 -64 Q-43 -72 -28 -70" stroke="#f3b08a" stroke-width="3" fill="none" opacity=".7"/></g>`;
    s += `<ellipse cx="-12" cy="-63" rx="7" ry="6" fill="#7a3324" stroke="${OUT}" stroke-width="2.6"/>`;
    // near leg
    s += legs(hipN, [14, 0], LIMB);
    // thorax + safety vest
    const vid = uid('av');
    const thor = 'M-12 -66 C-16 -84 -12 -100 2 -102 C16 -100 18 -84 13 -66 C9 -56 -8 -56 -12 -66Z';
    s += `<path d="${thor}" fill="url(#gAnt)" stroke="${OUT}" stroke-width="3"/>`;
    s += `<clipPath id="${vid}"><path d="${thor}"/></clipPath><g clip-path="url(#${vid})"><path d="M-20 -90 L-4 -100 L0 -80 L6 -100 L22 -90 L22 -50 L-20 -50Z" fill="#ff8a1f"/><path d="M-20 -74 H22" stroke="#fff3a0" stroke-width="4"/></g>`;
    s += `<path d="${thor}" fill="none" stroke="${OUT}" stroke-width="3"/>`;
    // whistle on a lanyard
    s += `<path d="M-4 -98 Q2 -84 8 -98" stroke="#2f6db5" stroke-width="1.8" fill="none"/><rect x="0" y="-90" width="9" height="5" rx="2" fill="#c9ccd1" stroke="${OUT}" stroke-width="1.5"/>`;
    // head
    const hx = 14, hy = -122 + (o.headDy || 0);
    const tilt = (o.tilt || 0) + (pose === 'proud' ? -9 : 0);
    s += `<g transform="rotate(${f2(tilt)} 6 -100)">`;
    s += `<path d="M2 -104 L8 -100" stroke="${OUT}" stroke-width="7"/>`;
    // antennae (elbowed, moving)
    const aw = Math.sin(t * 2.4) * 6 + (pose === 'direct' ? Math.sin(t * 8) * 3 : 0);
    const ant = (bx, by, ex, ey, tx, ty) => jlimb([[bx, by], [ex, ey], [tx, ty]], LIMB, 3.2, 2.2) + ball(tx, ty, 4, '#8c3c29', 2);
    s += ant(hx - 8, hy - 18, hx - 16 + aw * .3, hy - 40, hx - 4 + aw, hy - 54);
    s += ant(hx + 8, hy - 20, hx + 10 + aw * .3, hy - 44, hx + 26 + aw, hy - 54);
    s += `<ellipse cx="${hx}" cy="${hy}" rx="26" ry="23" fill="url(#gAnt)" stroke="${OUT}" stroke-width="3.2"/>`;
    s += `<ellipse cx="${hx + 8}" cy="${hy + 8}" rx="17" ry="11" fill="#eea27a" opacity=".55"/><path d="M${hx - 16} ${hy - 12} Q${hx - 6} ${hy - 22} ${hx + 8} ${hy - 21}" stroke="#ffc9a8" stroke-width="3" fill="none" opacity=".6"/>`;
    // eyes with lashes
    const eo = { look: o.look || (pose === 'clip' ? [.4, .8] : [0, 0]), blink: o.blink || 0, skin: '#b4502f' };
    if (mood === 'proud' || mood === 'joy') eo.closed = 'happy';
    s += eye(hx - 7, hy - 3, 8.5, 10.5, { ...eo, pr: 5.6 }) + eye(hx + 14, hy - 4, 9.5, 11.5, { ...eo, pr: 6.3 });
    if (!eo.closed) s += lashes(hx + 14, hy - 4, 9.5, 11.5, 1, 3) + lashes(hx - 7, hy - 3, 8.5, 10.5, -1, 2);
    s += bpair(hx - 7, hy - 19, hx + 15, hy - 21, 11, BROW[mood] || [0, 0], 3, OUT);
    s += `<ellipse cx="${hx + 22}" cy="${hy + 8}" rx="5" ry="3" fill="#ff8a8a" opacity=".55"/><ellipse cx="${hx - 12}" cy="${hy + 8}" rx="4" ry="2.6" fill="#ff8a8a" opacity=".45"/>`;
    // mandibles + mouth
    const mo = talk * .8 + (mood === 'proud' ? .3 : 0);
    if (mo > .08) { s += `<path d="M${hx + 3} ${hy + 10} Q${hx + 12} ${hy + 12} ${hx + 20} ${hy + 9} Q${hx + 18} ${f1(hy + 14 + mo * 8)} ${hx + 11} ${f1(hy + 15 + mo * 8)} Q${hx + 5} ${f1(hy + 14 + mo * 6)} ${hx + 3} ${hy + 10}Z" fill="#5a1f1a" stroke="${OUT}" stroke-width="2.2"/>`; if (mo > .35) s += `<ellipse cx="${hx + 12}" cy="${f1(hy + 12 + mo * 7)}" rx="4" ry="2" fill="#e0606a"/>`; }
    else s += `<path d="M${hx + 3} ${hy + 10} Q${hx + 12} ${hy + 17} ${hx + 20} ${hy + 8}" stroke="${OUT}" stroke-width="2.6" fill="none"/>`;
    s += `<path d="M${hx + 22} ${hy + 6} l4 3 M${hx + 1} ${hy + 7} l-4 3" stroke="${OUT}" stroke-width="2" opacity=".6"/>`;
    s += hardHat(hx + 1, hy - 19, 1, -8);
    s += `</g>`;
    // near limbs
    if (pose === 'clip') s += clipboard(30, -82, .95, -10);
    s += jlimb([shM[1], A.midE[1], A.mid[1]], LIMB, 5, 2.6) + hand(A.mid[1], LIMB);
    if (pose === 'idle') s += clipboard(40, -50, .8, 8);
    if (pose === 'proud') s += clipboard(-22, -80, .78, -30);
    s += jlimb([shFr[1], knee(shFr[1], A.front[1], pose === 'direct' ? -8 : 10), A.front[1]], LIMB, 5, 2.6) + hand(A.front[1], LIMB);
    if (pose === 'direct') { const a = Math.atan2(A.front[1][1] - shFr[1][1], A.front[1][0] - shFr[1][0]); s += `<path d="M${f1(A.front[1][0])} ${f1(A.front[1][1])} l${f1(Math.cos(a) * 8)} ${f1(Math.sin(a) * 8)}" stroke="${OUT}" stroke-width="6"/><path d="M${f1(A.front[1][0])} ${f1(A.front[1][1])} l${f1(Math.cos(a) * 8)} ${f1(Math.sin(a) * 8)}" stroke="${LIMB}" stroke-width="2.6"/>` + hand(A.front[1], LIMB); }
    if (pose === 'clip') s += `<path d="M${f1(A.front[1][0])} ${f1(A.front[1][1])} l-6 18" stroke="#f2c23a" stroke-width="4.5"/><path d="M${f1(A.front[1][0] - 6)} ${f1(A.front[1][1] + 18)} l-1.5 4" stroke="#3a3a3a" stroke-width="3"/>` + hand(A.front[1], LIMB);
    s += `</g>`;
    return place({ ...o, s: (o.s || 1) * .88 }, s);
  };

  CH.antWorker = function (o) {
    const t = o.t || 0, ph = (o.walk === false ? 0 : t * 9) + (o.phase || 0);
    const carry = o.carry || null;
    const bob = o.walk === false ? 0 : -Math.abs(Math.sin(ph)) * 2.4;
    const LIMB = '#5e2518';
    let s = shadow(-4, 1, 22, 4, .4);
    const leg = (hx, hy, p, col) => {
      const fx = hx + Math.sin(p) * 9, fy = -Math.max(0, Math.cos(p)) * 5;
      const k = knee([hx, hy], [fx, fy], -4);
      return jlimb([[hx, hy], k, [fx, fy]], col, 3, 1.8);
    };
    s += leg(-5, -22 + bob, ph + Math.PI, LIMB) + leg(-1, -24 + bob, ph, LIMB);
    s += `<g transform="translate(0 ${f2(bob)})">`;
    // far front arm
    const up = carry === 'crate' || carry === 'crumb' || carry === 'string';
    const swing = Math.sin(ph) * 6;
    const hF = up ? [-8, -68] : carry === 'nail' ? [8, -42] : [-8 - swing, -26];
    s += jlimb([[0, -36], knee([0, -36], hF, up ? -9 : 4), hF], LIMB, 2.8, 1.8) + ball(hF[0], hF[1], 2.8, LIMB, 1.6);
    s += `<ellipse cx="-14" cy="-24" rx="12" ry="9" transform="rotate(30 -14 -24)" fill="url(#gAnt)" stroke="${OUT}" stroke-width="2.4"/>`;
    s += `<ellipse cx="-5" cy="-29" rx="3.6" ry="3.2" fill="#7a3324" stroke="${OUT}" stroke-width="1.8"/>`;
    s += leg(1, -24, ph + Math.PI * .5, '#7a3220') + leg(4, -24, ph + Math.PI * 1.5, '#7a3220');
    s += `<ellipse cx="1" cy="-33" rx="6.5" ry="9" fill="url(#gAnt)" stroke="${OUT}" stroke-width="2.4"/>`;
    // head
    const aw = Math.sin(ph * .5) * 4;
    s += jlimb([[3, -58], [0, -68], [6 + aw, -75]], LIMB, 2, 1.5) + jlimb([[10, -58], [11, -69], [18 + aw, -74]], LIMB, 2, 1.5) + ball(6 + aw, -75, 2.6, '#ac4a2d', 1.5) + ball(18 + aw, -74, 2.6, '#ac4a2d', 1.5);
    s += `<circle cx="6" cy="-48" r="12.5" fill="url(#gAnt)" stroke="${OUT}" stroke-width="2.4"/>`;
    s += eye(5, -50, 4, 5, { look: o.look || [.6, 0], blink: o.blink || 0, skin: '#b4502f', pr: 2.8, sw: 1.7 }) + eye(13, -50, 4.4, 5.4, { look: o.look || [.6, 0], blink: o.blink || 0, skin: '#b4502f', pr: 3, sw: 1.7 });
    s += `<path d="M8 -42 q4 2.5 8 -1.5" stroke="${OUT}" stroke-width="1.8" fill="none"/><ellipse cx="15" cy="-44" rx="2.4" ry="1.5" fill="#ff8a8a" opacity=".6"/>`;
    if (o.hat) s += hardHat(5, -58, .58, -6);
    // carried thing
    if (carry === 'crate') s += `<g transform="translate(6 -76) rotate(${f2(Math.sin(ph) * 2)})"><rect x="-15" y="-13" width="30" height="20" rx="2" fill="#d6a463" stroke="${OUT}" stroke-width="2.2"/><path d="M-15 -6 H15 M-15 1 H15 M-15 -13 L15 7" stroke="#9a6a36" stroke-width="1.6"/></g>`;
    if (carry === 'crumb') s += `<path transform="translate(6 -74) rotate(${f2(Math.sin(ph) * 3)})" d="M-14 0 Q-16 -10 -6 -12 Q2 -18 10 -11 Q17 -8 14 0 Q10 6 0 5 Q-10 7 -14 0Z" fill="#e8b45a" stroke="${OUT}" stroke-width="2"/>`;
    if (carry === 'string') s += `<g transform="translate(6 -76)"><circle r="10" fill="#e8605a" stroke="${OUT}" stroke-width="2"/><path d="M-8 -4 Q0 -10 8 -3 M-9 2 Q0 -4 9 4 M-5 7 Q2 1 7 7" stroke="#b83a34" stroke-width="1.5" fill="none"/><path d="M8 6 q8 8 2 16 q-4 6 2 10" stroke="#e8605a" stroke-width="1.8" fill="none"/></g>`;
    if (carry === 'nail') s += `<g transform="translate(4 -42) rotate(-14)"><rect x="-24" y="-2.2" width="44" height="4.4" fill="#b8c0c8" stroke="${OUT}" stroke-width="1.6"/><path d="M20 -2.2 L28 0 L20 2.2Z" fill="#b8c0c8" stroke="${OUT}" stroke-width="1.4"/><rect x="-27" y="-6" width="4" height="12" rx="1.2" fill="#9aa3ad" stroke="${OUT}" stroke-width="1.5"/><path d="M-20 -1 H16" stroke="#eef1f4" stroke-width="1.2"/></g>`;
    // near front arm
    const hN = up ? [20, -68] : carry === 'nail' ? [14, -40] : [8 + swing, -26];
    s += jlimb([[4, -36], knee([4, -36], hN, up ? 9 : -4), hN], '#7a3220', 2.8, 1.8) + ball(hN[0], hN[1], 2.8, '#7a3220', 1.6);
    s += `</g>`;
    return place(o, s);
  };

  // ───────── SHERIFF GIDEON GOOSE (Canada goose) ─────────
  function neckShape(x0, y0, cx, cy, x1, y1, w0, w1) {
    const L = [], Rr = [], C = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
      const dx = 2 * (1 - u) * (cx - x0) + 2 * u * (x1 - cx), dy = 2 * (1 - u) * (cy - y0) + 2 * u * (y1 - cy), l = Math.hypot(dx, dy) || 1;
      const w = lerp(w0, w1, u) / 2;
      L.push([x - dy / l * w, y + dx / l * w]); Rr.push([x + dy / l * w, y - dx / l * w]); C.push([x, y]);
    }
    return { L, R: Rr, C };
  }
  function tinStar(x, y, r, t) {
    let pts = '';
    for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6, rr = i % 2 ? r * .52 : r; pts += `${i ? 'L' : 'M'}${f1(x + Math.cos(a) * rr)} ${f1(y + Math.sin(a) * rr)} `; }
    let g = `<path d="${pts}Z" fill="url(#gTin)" stroke="${OUT}" stroke-width="2.4"/>`;
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; g += `<circle cx="${f1(x + Math.cos(a) * r)}" cy="${f1(y + Math.sin(a) * r)}" r="${f1(r * .17)}" fill="#e4e8ec" stroke="${OUT}" stroke-width="1.6"/>`; }
    g += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .32)}" fill="#dfe4e9" stroke="#8a949e" stroke-width="1.4"/>`;
    g += `<path d="M${f1(x - r * .5)} ${f1(y - r * .2)} L${f1(x - r * .1)} ${f1(y - r * .62)}" stroke="#fff" stroke-width="2" opacity=".9"/>`;
    const gl = .5 + .5 * Math.sin(t * 2.2);
    g += star4(x + r * .45, y - r * .55, r * .55 * gl + 1, '#fff', .9 * gl);
    return g;
  }
  function gooseWing(near) {
    const c = near ? '#6e5948' : '#5a4838';
    return `<path d="M-8 -14 C20 -27 62 -25 92 -13 C100 -10 106 -7 113 -3 L104 0 L115 5 L101 7 L109 13 L95 12 L99 18 L85 15 C58 20 22 20 -8 14Z" fill="${c}" stroke="${OUT}" stroke-width="3"/>` +
      `<path d="M6 -6 Q14 2 22 -6 Q30 2 38 -6 Q46 2 54 -6 Q62 2 70 -5" stroke="#c4b096" stroke-width="2.6" fill="none"/><path d="M14 6 Q30 10 50 8 M60 8 L86 10" stroke="#3f3226" stroke-width="2" fill="none" opacity=".7"/>`;
  }
  function gooseHat(x, y, rot) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})"><path d="M-48 2 Q-50 -6 -40 -7 Q0 -13 40 -7 Q52 -6 50 2 Q46 9 30 4 Q0 0 -30 4 Q-46 9 -48 2Z" fill="#b8844a" stroke="${OUT}" stroke-width="3"/>` +
      `<path d="M-24 -5 C-27 -26 -20 -38 -10 -36 Q0 -30 10 -36 C20 -38 27 -26 24 -5 Q0 -9 -24 -5Z" fill="#c99556" stroke="${OUT}" stroke-width="3"/><path d="M-24 -12 Q0 -17 24 -12 L24 -6 Q0 -10 -24 -6Z" fill="#5a3420" stroke="${OUT}" stroke-width="2"/><path d="M0 -31 Q-2 -22 0 -15" stroke="#9a6a36" stroke-width="2" fill="none"/><path d="M-18 -26 Q-14 -33 -8 -32" stroke="#e8c48a" stroke-width="2.5" fill="none"/></g>`;
  }
  CH.goose = function (o) {
    const t = o.t || 0, pose = o.pose || 'idle', talk = clamp(o.talk || 0);
    const mood = o.mood || (pose === 'scratch' ? 'bliss' : pose === 'honk' ? 'alarm' : pose === 'peel' ? 'squint' : 'stern');
    const honk = pose === 'honk', scratch = pose === 'scratch', peel = pose === 'peel';
    const pk = clamp(o.peel === undefined ? 0 : o.peel);
    const breathe = Math.sin(t * 1.9) * 1.6;
    const nk = clamp(o.neck || 0, 0, 1.5) + (honk ? .25 : 0) + (scratch ? .12 : 0);
    let s = shadow(-10, 2, 90, 12, .5);
    // legs + webbed feet
    s += `<path d="M-20 -66 L-22 -6 M12 -66 L14 -6" stroke="${OUT}" stroke-width="10"/><path d="M-20 -66 L-22 -6 M12 -66 L14 -6" stroke="#2b2b30" stroke-width="5.5"/>`;
    const foot = x => `<path d="M${x - 8} -3 Q${x - 10} -10 ${x - 2} -10 L${x + 8} -9 L${x + 25} -4 Q${x + 27} 1 ${x + 21} 1 Q${x + 17} -2 ${x + 13} 1 Q${x + 9} -2 ${x + 5} 1 L${x - 6} 1 Q${x - 9} 0 ${x - 8} -3Z" fill="#2b2b30" stroke="${OUT}" stroke-width="2.5"/>`;
    s += foot(-24) + foot(12);
    s += `<g transform="translate(0 ${f2(breathe * .5)})">`;
    const shN = [28, -132];
    const wingAt = (sh, T, near) => { const V = [T[0] - sh[0], T[1] - sh[1]], a = Math.atan2(V[1], V[0]) * 180 / Math.PI, k = Math.hypot(V[0], V[1]) / 108; return `<g transform="translate(${f1(sh[0])} ${f1(sh[1])}) rotate(${f2(a)}) scale(${f2(k)} ${Math.abs(a) > 90 ? -1 : 1})">${gooseWing(near)}</g>`; };
    const flapA = honk ? Math.sin(t * 6) * 6 : 0;
    if (honk) s += wingAt([-4, -142], [-86 + flapA, -230], false);
    // tail + white undertail
    s += `<path d="M-86 -114 L-122 -132 Q-129 -122 -122 -113 L-116 -107 Q-126 -102 -120 -94 L-86 -94Z" fill="#232327" stroke="${OUT}" stroke-width="3"/>`;
    // body
    s += `<path d="M-94 -104 C-98 -140 -60 -162 -8 -162 C34 -162 68 -150 78 -122 C86 -96 72 -66 30 -60 C-10 -54 -62 -58 -82 -74 C-92 -82 -94 -94 -94 -104Z" fill="url(#gGoose)" stroke="${OUT}" stroke-width="3.5"/>`;
    s += `<path d="M-92 -86 Q-104 -84 -110 -94 Q-98 -102 -86 -100Z" fill="#fbfaf4" stroke="${OUT}" stroke-width="2.5"/>`;
    // pale breast and belly
    s += `<path d="M44 -150 C70 -140 84 -110 74 -86 C64 -66 34 -60 0 -59 C-30 -57 -58 -62 -74 -73 C-40 -70 -4 -76 24 -92 C48 -106 54 -132 44 -150Z" fill="#e8dfcf"/>`;
    s += `<path d="M-60 -76 q8 4 16 0 M-36 -72 q8 4 16 0 M-12 -70 q8 4 16 0" stroke="#b9a98f" stroke-width="2" fill="none"/>`;
    // folded wing (the near wing unfolds when it is used as a hand)
    const gest = peel || scratch || pose === 'pay' || honk;
    const fold = `<path d="M46 -142 C24 -162 -36 -162 -78 -140 C-94 -132 -108 -122 -126 -112 L-106 -108 L-122 -99 L-100 -99 L-112 -90 L-88 -94 C-52 -86 8 -90 38 -106 C52 -114 56 -132 46 -142Z" fill="#6e5948" stroke="${OUT}" stroke-width="3"/>` +
      `<path d="M38 -132 Q30 -122 22 -132 Q14 -122 6 -132 Q-2 -122 -10 -131 Q-18 -121 -26 -129 Q-34 -119 -42 -126" stroke="#cbb79c" stroke-width="2.6" fill="none"/><path d="M30 -114 Q22 -104 14 -114 Q6 -104 -2 -113 Q-10 -103 -18 -111 Q-26 -101 -34 -108 Q-42 -99 -50 -106" stroke="#bba68a" stroke-width="2.4" fill="none"/>` +
      `<path d="M-50 -122 Q-84 -118 -112 -108 M-56 -108 Q-84 -104 -104 -98 M-62 -96 Q-80 -94 -94 -92" stroke="#3f3226" stroke-width="2" fill="none" opacity=".75"/><path d="M-10 -150 Q14 -154 34 -144" stroke="#9c8670" stroke-width="3" fill="none" opacity=".6"/>`;
    if (!gest) s += fold;
    else s += `<path d="M30 -140 C0 -154 -56 -150 -86 -130 Q-44 -114 26 -118Z" fill="#5e4b3b" stroke="${OUT}" stroke-width="2.6"/><path d="M14 -136 Q-20 -142 -60 -132" stroke="#9c8670" stroke-width="2.4" fill="none" opacity=".6"/>`;
    // tin sheriff star on the breast
    s += tinStar(55, -110, 17, t);
    // neck + head placement per pose
    let hx = 66 + nk * 6, hy = -284 - nk * 78 + breathe * .4, cxy = [28 - nk * 2, -212 - nk * 40], hRot = o.headRot || 0;
    if (honk) { hx -= 4; cxy = [54, -220 - nk * 40]; hRot += -32; }
    if (scratch) hRot += -10;
    if (peel) { hx = 104 + nk * 6; hy = -238 - nk * 60 + breathe * .4; cxy = [36, -230 - nk * 40]; hRot += 6; }
    const b0 = [38, -146];
    const nkS = neckShape(b0[0], b0[1], cxy[0], cxy[1], hx - 8, hy + 12, 34, 23);
    if (honk) s += wingAt(shN, [-66 - flapA, -238], true);
    // the back scratcher passes behind the neck; the near wing holds its grip
    let scr = null;
    if (scratch) {
      const m = Math.sin(t * 13) * 7, u = .8;
      const nx = (1 - u) * (1 - u) * b0[0] + 2 * (1 - u) * u * cxy[0] + u * u * (hx - 8), ny = (1 - u) * (1 - u) * b0[1] + 2 * (1 - u) * u * cxy[1] + u * u * (hy + 12);
      const C = [nx - 22, ny + m], T = [104, -164 + m];
      const V = [C[0] - T[0], C[1] - T[1]];
      scr = { T, C };
      s += backScratcher(T[0], T[1], Math.hypot(V[0], V[1]) / 142, Math.atan2(V[0], -V[1]) * 180 / Math.PI);
    }
    const np = 'M' + nkS.L.map(p => `${f1(p[0])} ${f1(p[1])}`).join(' L') + ' L' + nkS.R.slice().reverse().map(p => `${f1(p[0])} ${f1(p[1])}`).join(' L') + 'Z';
    s += `<path d="${np}" fill="url(#gGooseNeck)" stroke="${OUT}" stroke-width="3.2"/>`;
    s += `<path d="M${nkS.C.slice(2, 12).map((c, i) => `${f1(lerp(c[0], nkS.L[i + 2][0], .5))} ${f1(lerp(c[1], nkS.L[i + 2][1], .5))}`).join(' L')}" stroke="#70707e" stroke-width="3.2" fill="none" opacity=".5"/>`;
    s += `<g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${f2(hRot)})">`;
    s += `<path d="M-27 6 C-31 -14 -17 -27 2 -27 C19 -27 31 -19 35 -6 C37 4 31 14 15 16 C-4 18 -25 18 -27 6Z" fill="url(#gGooseHead)" stroke="${OUT}" stroke-width="3.5"/>`;
    s += `<path d="M-13 -2 C-7 -8 3 -5 8 3 C14 8 22 10 31 8 C27 17 12 21 -3 19 C-15 17 -19 7 -13 -2Z" fill="#fbfaf4" stroke="${OUT}" stroke-width="2"/>`;
    // beak (lower mandible opens)
    const open = talk * 24 + (honk ? 36 : 0) + (scratch ? 8 : 0);
    const upA = honk ? -12 : -talk * 4;
    if (open > 6) s += `<path d="M31 1 L${f1(31 + Math.cos((open + upA) * .5 * Math.PI / 180) * 30)} ${f1(1 + Math.sin(open * .5 * Math.PI / 180) * 18)} L${f1(31 + Math.cos(open * Math.PI / 180) * 26)} ${f1(2 + Math.sin(open * Math.PI / 180) * 26)}Z" fill="#7a2a2a"/>`;
    if (open > 14) s += `<path d="M34 4 Q44 ${f1(6 + open * .25)} 50 ${f1(8 + open * .35)}" stroke="#e0707a" stroke-width="4" fill="none"/>`;
    s += `<g transform="rotate(${f2(open)} 31 1)"><path d="M30 1 C42 2 53 3 60 1 C55 8 42 10 30 7Z" fill="#2b2b30" stroke="${OUT}" stroke-width="2.4"/></g>`;
    s += `<g transform="rotate(${f2(upA)} 31 0)"><path d="M29 -11 C41 -13 56 -8 64 -1 C57 3 44 3 31 2Z" fill="#26262b" stroke="${OUT}" stroke-width="2.4"/><ellipse cx="45" cy="-5" rx="3" ry="1.6" fill="#111"/><path d="M36 -8 Q46 -9 54 -5" stroke="#6a6a76" stroke-width="2" fill="none"/></g>`;
    // eye + brow
    const eo = { look: o.look || (peel ? [.9, .7] : [0, 0]), blink: o.blink || 0, skin: '#3a3a42', sw: 2.6 };
    if (mood === 'bliss' || mood === 'joy') eo.closed = 'happy';
    if (mood === 'squint') eo.lid = .42;
    if (mood === 'stern') eo.lid = .2;
    const wide = mood === 'alarm' ? 1.2 : 1;
    s += eye(14, -11, 8.5 * wide, 9.5 * wide, { ...eo, pr: 5.4 * wide });
    const ba = { stern: 16, squint: 20, alarm: -16, bliss: -10, happy: -4, joy: -6 }[mood] || 0;
    s += brow(14, -24 - (mood === 'alarm' ? 4 : 0), 19, ba, 4.5, '#111114', 3);
    if (o.hat !== false) s += gooseHat(2, -23, -6);
    // the stuck paper bill: flat across the beak at peel 0, pulled down and away as peel -> 1
    if (o.bill) s += `<g transform="translate(${f1(47 + pk * 10)} ${f1(-1 + pk * 26)}) rotate(${f2(pk * 38)})">${o.bill}</g>`;
    s += `</g>`;
    if (honk) {
      const k = (t * 3) % 1, a = hRot * Math.PI / 180;
      const bx = hx + Math.cos(a) * 66, by = hy + Math.sin(a) * 66 - 4;
      for (let i = 0; i < 3; i++) { const r = 12 + i * 11 + k * 9; s += `<path d="M${f1(bx + r * .45)} ${f1(by - r)} Q${f1(bx + r * 1.05)} ${f1(by)} ${f1(bx + r * .45)} ${f1(by + r)}" stroke="${OUT}" stroke-width="3.2" fill="none" opacity="${f2(clamp(1 - i * .25 - k * .35))}" transform="rotate(${f2(hRot)} ${f1(bx)} ${f1(by)})"/>`; }
    }
    // near wing used as a hand
    let T = null;
    if (peel) { const a = hRot * Math.PI / 180, lx = 30 + pk * 6, ly = 14 + pk * 34; T = [hx + Math.cos(a) * lx - Math.sin(a) * ly, hy + Math.sin(a) * lx + Math.cos(a) * ly]; }
    else if (pose === 'pay') T = [136, -160];
    else if (scratch) T = scr.T;
    if (T) {
      s += wingAt(shN, T, true);
      if (pose === 'pay') { const n = o.coins === undefined ? 2 : o.coins; for (let i = 0; i < n; i++) s += coin(T[0] - 6 + i * 17, T[1] - 15 - (i % 2) * 5, 15, { glow: o.coinGlow || 0 }); }
    }
    if (scratch) {
      const C = scr.C;
      s += `<path d="M${f1(C[0] - 20)} ${f1(C[1] - 14)} q-6 6 0 12 M${f1(C[0] - 27)} ${f1(C[1] - 5)} q-6 6 0 12" stroke="${OUT}" stroke-width="2.4" fill="none" opacity=".7"/>`;
      if (o.hearts !== false) s += heart(hx + 42, hy - 50 - ((t * 20) % 16), 7, '#ff7aa8', .9);
    }
    s += `</g>`;
    return place(o, s);
  };

  // ───────── BEA HONEYCUTT (honeybee teller) ─────────
  CH.bea = function (o) {
    const t = o.t || 0, pose = o.pose || 'hover', talk = clamp(o.talk || 0), mood = o.mood || 'happy';
    const hov = Math.sin(t * 3.1) * 5;
    let s = shadow(0, 2, 30, 5, .32);
    s += `<g transform="translate(0 ${f1(hov)})">`;
    // wings: fast flutter with ghost frames
    const fl = Math.sin(t * Math.PI * 2 * 10.3);
    const wing = (x, y, ang, len, wd, op) => `<g transform="translate(${x} ${y}) rotate(${f2(ang)})"><ellipse cx="0" cy="${f1(-len / 2)}" rx="${wd}" ry="${f1(len / 2)}" fill="url(#gWingB)" stroke="#6f9cc4" stroke-width="2.2" opacity="${f2(op)}"/><path d="M0 -4 Q${f1(wd * .35)} ${f1(-len * .5)} 0 ${f1(-len + 6)}" stroke="#9cc4e4" stroke-width="1.6" fill="none" opacity="${f2(op * .9)}"/></g>`;
    for (const g of [-1, 1]) s += wing(-12, -100, -38 + g * 22, 46, 15, .22) + wing(-16, -96, -72 + g * 18, 34, 11, .18);
    s += wing(-16, -96, -72 + fl * 18, 34, 11, .85) + wing(-12, -100, -38 + fl * 22, 46, 15, .9);
    // far arm
    const wv = Math.sin(t * 9);
    const jar = !!o.jar;
    const H = {
      hover: jar ? [[2, -54], [26, -54]] : [[-22, -60], [32, -58]],
      give: [[44, -78], [58, -74]],
      wave: [[jar ? 4 : -22, jar ? -54 : -60], [76 + wv * 6, -94 - wv * 5]],
    }[pose] || [[-22, -60], [32, -58]];
    const ARM = '#3b2a20';
    s += limb(-2, -74, H[0][0], H[0][1], ARM, 4.5, -4, 6) + ball(H[0][0], H[0][1], 5, '#4a3628', 2.2);
    // body + stripes + tiny stinger
    const bid = uid('bb');
    s += `<path d="M-40 -48 L-50 -42 L-41 -40Z" fill="#3b2719" stroke="${OUT}" stroke-width="2"/>`;
    s += `<g transform="rotate(-24 -8 -62)"><clipPath id="${bid}"><ellipse cx="-8" cy="-62" rx="34" ry="28"/></clipPath><ellipse cx="-8" cy="-62" rx="34" ry="28" fill="url(#gBee)"/>`;
    s += `<g clip-path="url(#${bid})"><path d="M-30 -96 Q-24 -62 -30 -28 L-20 -28 Q-14 -62 -20 -96Z M-8 -96 Q-2 -62 -8 -28 L4 -28 Q10 -62 4 -96Z" fill="#3b2719"/><path d="M-44 -96 L-34 -96 Q-40 -62 -34 -28 L-44 -28Z" fill="#3b2719"/></g>`;
    s += `<ellipse cx="-8" cy="-62" rx="34" ry="28" fill="none" stroke="${OUT}" stroke-width="3"/><path d="M-26 -80 Q-14 -88 2 -86" stroke="#fff3b0" stroke-width="3.5" fill="none" opacity=".7"/></g>`;
    // dangling legs
    s += `<path d="M-14 -38 q-3 8 -8 12 M-2 -36 q0 9 -4 14" stroke="${OUT}" stroke-width="4.5" fill="none"/><path d="M-14 -38 q-3 8 -8 12 M-2 -36 q0 9 -4 14" stroke="${ARM}" stroke-width="2" fill="none"/>`;
    // fuzzy collar
    let fz = ''; for (let i = 0; i < 9; i++) { const a = Math.PI * (.95 + i * .13); fz += `<circle cx="${f1(12 + Math.cos(a) * 22)}" cy="${f1(-76 + Math.sin(a) * 9 + 6)}" r="6" fill="#ffe680"/>`; }
    s += fz;
    // head
    const hx = 16, hy = -102;
    s += `<circle cx="${hx}" cy="${hy}" r="27" fill="url(#gBee)" stroke="${OUT}" stroke-width="3"/>`;
    // antennae
    const aw = Math.sin(t * 2.6) * 5;
    s += `<path d="M${hx - 6} ${hy - 25} Q${hx - 14} ${hy - 44} ${f1(hx - 4 + aw)} ${hy - 50} M${hx + 8} ${hy - 26} Q${hx + 12} ${hy - 46} ${f1(hx + 24 + aw)} ${hy - 48}" stroke="${OUT}" stroke-width="3" fill="none"/>`;
    s += ball(hx - 4 + aw, hy - 50, 4.5, '#3b2719', 2) + ball(hx + 24 + aw, hy - 48, 4.5, '#3b2719', 2);
    // face
    const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: '#f0b52a' };
    if (mood === 'joy') eo.closed = 'happy';
    s += eye(hx - 4, hy - 2, 8, 10, { ...eo, pr: 5.4 }) + eye(hx + 15, hy - 3, 9, 11, { ...eo, pr: 6 });
    if (!eo.closed) s += lashes(hx + 15, hy - 3, 9, 11, 1, 3) + lashes(hx - 4, hy - 2, 8, 10, -1, 2);
    s += `<ellipse cx="${hx - 12}" cy="${hy + 10}" rx="5" ry="3.2" fill="#ff7a8a" opacity=".6"/><ellipse cx="${hx + 25}" cy="${hy + 10}" rx="5.5" ry="3.4" fill="#ff7a8a" opacity=".6"/>`;
    const mo = talk;
    if (mo > .08) s += `<path d="M${hx + 1} ${hy + 11} Q${hx + 8} ${hy + 13} ${hx + 16} ${hy + 10} Q${hx + 14} ${f1(hy + 16 + mo * 9)} ${hx + 8} ${f1(hy + 17 + mo * 9)} Q${hx + 2} ${f1(hy + 16 + mo * 7)} ${hx + 1} ${hy + 11}Z" fill="#7a2a22" stroke="${OUT}" stroke-width="2.2"/>`;
    else s += `<path d="M${hx} ${hy + 10} Q${hx + 8} ${hy + 18} ${hx + 17} ${hy + 9}" stroke="${OUT}" stroke-width="2.6" fill="none"/>`;
    // green teller's visor + bow
    s += `<path d="M${hx - 26} ${hy - 5} Q${hx - 2} ${hy - 22} ${hx + 26} ${hy - 11}" stroke="#2f6b3e" stroke-width="5" fill="none"/>`;
    s += `<path d="M${hx + 2} ${hy - 16} C${hx + 18} ${hy - 26} ${hx + 42} ${hy - 25} ${hx + 54} ${hy - 11} C${hx + 40} ${hy - 13} ${hx + 22} ${hy - 11} ${hx + 6} ${hy - 9}Z" fill="#3fa266" fill-opacity=".88" stroke="${OUT}" stroke-width="2.6"/><path d="M${hx + 14} ${hy - 20} Q${hx + 30} ${hy - 25} ${hx + 44} ${hy - 18}" stroke="#bff0cf" stroke-width="2.4" fill="none" opacity=".7"/>`;
    s += `<g transform="translate(${hx - 20} ${hy - 16}) rotate(-28)"><path d="M0 0 C-12 -10 -16 4 -4 4Z M0 0 C12 -10 16 4 4 4Z" fill="#ff6f9f" stroke="${OUT}" stroke-width="2"/><circle r="3.6" fill="#ff8fb5" stroke="${OUT}" stroke-width="1.6"/></g>`;
    // jar + near arm
    if (jar) {
      if (pose === 'give') s += honeyJar(52, -50, .72, { rot: -4 });
      else if (pose === 'wave') s += honeyJar(4, -34, .7);
      else s += honeyJar(14, -34, .7);
    }
    s += limb(pose === 'wave' ? 24 : 16, pose === 'wave' ? -64 : -70, H[1][0], H[1][1], ARM, 4.5, 4, pose === 'wave' ? 10 : 6) + ball(H[1][0], H[1][1], 5, '#4a3628', 2.2);
    s += `</g>`;
    return place({ ...o, s: (o.s || 1) * .72 }, s);
  };

  // ───────── LADYBUG SHOPPER ─────────
  function basket(x, y, rot, seeds = 1) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f2(rot)})">`;
    g += `<path d="M-15 -12 Q0 -36 15 -12" stroke="${OUT}" stroke-width="5.5" fill="none"/><path d="M-15 -12 Q0 -36 15 -12" stroke="#c8955a" stroke-width="2.6" fill="none"/>`;
    if (seeds > 0) for (let i = 0; i < 7; i++) g += `<ellipse cx="${-12 + i * 4}" cy="${-13 - (i % 2) * 2.5}" rx="2.6" ry="3.6" transform="rotate(${-30 + i * 12} ${-12 + i * 4} ${-13 - (i % 2) * 2.5})" fill="${i % 2 ? '#8a6a44' : '#ecd093'}" stroke="${OUT}" stroke-width="1.1" opacity="${f2(seeds)}"/>`;
    g += `<path d="M-17 -12 L17 -12 L13 6 Q0 10 -13 6Z" fill="#d9a466" stroke="${OUT}" stroke-width="2.4"/><path d="M-15 -5 H15 M-14 1 H14 M-8 -12 V8 M0 -12 V9 M8 -12 V8" stroke="#9a6a36" stroke-width="1.4"/><path d="M-18 -12 H18" stroke="${OUT}" stroke-width="3.2"/>`;
    g += `</g>`;
    return g;
  }
  CH.ladybug = function (o) {
    const t = o.t || 0, d = clamp(o.drop || 0), talk = clamp(o.talk || 0);
    const fall = Ease.in(clamp(d / .4)), spill = Ease.out(clamp((d - .35) / .65)), awe = Ease.out(clamp(d / .3));
    const breathe = Math.sin(t * 2.6) * 1.2;
    const DK = '#2b2228';
    let s = shadow(2, 2, 34, 6, .45);
    // spilled seeds (scatter out of the tipped basket onto the floor in front)
    if (spill > 0) {
      for (let i = 0; i < 14; i++) {
        const k = clamp(spill * 1.35 - i * .025);
        if (k <= 0) continue;
        const ex = 54 + hash(i * 2.13 + .4) * 58, ey = -1 - hash(i * 4.31) * 4;
        const x = lerp(60, ex, k), y = lerp(-14, ey, k) - Math.sin(k * Math.PI) * (8 + hash(i) * 10);
        s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2.8" ry="3.9" transform="rotate(${f1(hash(i * 1.7) * 180)} ${f1(x)} ${f1(y)})" fill="${i % 3 ? '#ecd093' : '#8a6a44'}" stroke="${OUT}" stroke-width="1.1"/>`;
      }
    }
    s += `<path d="M-6 -16 L-8 -3 M8 -16 L10 -3" stroke="${OUT}" stroke-width="6"/><path d="M-6 -16 L-8 -3 M8 -16 L10 -3" stroke="${DK}" stroke-width="3"/>`;
    s += `<ellipse cx="-9" cy="-3" rx="7" ry="3.5" fill="${DK}" stroke="${OUT}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="7" ry="3.5" fill="${DK}" stroke="${OUT}" stroke-width="2"/>`;
    s += `<g transform="translate(0 ${f2(breathe)})">`;
    // hands: hold the basket handle, then clasp under the chin in awe
    const hF = [lerp(26, 22, awe), lerp(-42, -50, awe)], hN = [lerp(34, 29, awe), lerp(-40, -50, awe)];
    s += limb(4, -44, hF[0], hF[1], DK, 4, 0, 4) + ball(hF[0], hF[1], 4.5, DK, 2);
    // body + spotted shell
    s += `<ellipse cx="4" cy="-34" rx="22" ry="22" fill="${DK}" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M16 -50 C-4 -66 -38 -58 -38 -32 C-38 -10 -16 -4 4 -10 C-6 -22 -2 -40 16 -50Z" fill="url(#gLady)" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M10 -52 C-6 -44 -10 -26 0 -11" stroke="${OUT}" stroke-width="2.2" fill="none"/>`;
    s += [[-22, -42, 5], [-28, -24, 4.5], [-12, -20, 4], [-10, -46, 3.5], [4, -26, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${DK}"/>`).join('');
    s += `<path d="M-30 -42 Q-24 -54 -10 -56" stroke="#ffb7a8" stroke-width="3" fill="none" opacity=".75"/>`;
    // head
    const hx = 22, hy = -66 - awe * 2;
    const aw = Math.sin(t * 2.4) * 3 + awe * 4;
    s += `<path d="M${hx - 6} ${hy - 16} q-6 -12 ${f1(-4 + aw * .4)} -18 M${hx + 6} ${hy - 17} q4 -12 ${f1(10 + aw * .4)} -15" stroke="${OUT}" stroke-width="2.6" fill="none"/>` + ball(hx - 10 + aw * .4, hy - 34, 3.4, DK, 1.8) + ball(hx + 16 + aw * .4, hy - 32, 3.4, DK, 1.8);
    s += `<circle cx="${hx}" cy="${hy}" r="18" fill="${DK}" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M${hx - 16} ${hy + 6} q4 -6 10 -2 M${hx + 8} ${hy + 10} q6 -2 8 -8" stroke="#fffaf0" stroke-width="3" fill="none" opacity=".8"/>`;
    const w = 1 + awe * .18;
    const eo = { look: o.look || [0, -awe * .3], blink: d > .05 ? 0 : (o.blink || 0), skin: DK, sparkle: awe > .5, sw: 2.4 };
    s += eye(hx - 6, hy - 3, 6.5 * w, 8 * w, { ...eo, pr: 4.4 * w }) + eye(hx + 9, hy - 4, 7 * w, 8.8 * w, { ...eo, pr: 4.8 * w });
    s += `<ellipse cx="${hx - 12}" cy="${hy + 7}" rx="3.6" ry="2.4" fill="#ff8aa0" opacity=".8"/><ellipse cx="${hx + 15}" cy="${hy + 7}" rx="3.8" ry="2.4" fill="#ff8aa0" opacity=".8"/>`;
    const mo = Math.max(talk, awe * .9);
    if (mo > .1) s += `<ellipse cx="${hx + 2}" cy="${f1(hy + 9 + mo * 2)}" rx="${f1(2.5 + mo * 2)}" ry="${f1(2 + mo * 3.4)}" fill="#7a2a32" stroke="#ff9ab0" stroke-width="1.8"/>`;
    else s += `<path d="M${hx - 4} ${hy + 8} Q${hx + 2} ${hy + 13} ${hx + 8} ${hy + 7}" stroke="#ff9ab0" stroke-width="2.4" fill="none"/>`;
    // little straw sun hat with a ribbon and a daisy
    s += `<g transform="translate(${hx - 1} ${hy - 15}) rotate(-12)"><ellipse cx="0" cy="0" rx="21" ry="5" fill="#e6c068" stroke="${OUT}" stroke-width="2.2"/><path d="M-11 -1 Q-11 -13 0 -13 Q11 -13 11 -1Z" fill="#edc970" stroke="${OUT}" stroke-width="2.2"/><path d="M-11 -4 Q0 -7 11 -4" stroke="#ff8ab0" stroke-width="3" fill="none"/>${flower(10, -4, 2.2, '#fff', '#f3c33b')}</g>`;
    // basket: held by the handle, or dropped and tipped over (spilling toward +x)
    const bx = lerp(31, 52, fall), by = lerp(-26, -9, fall) - (fall > 0 && fall < 1 ? Math.sin(fall * Math.PI) * 4 : 0), br = lerp(0, 78, fall);
    s += basket(bx, by - (fall > 0 ? breathe : 0), br, 1 - spill);
    s += limb(14, -44, hN[0], hN[1], DK, 4, 0, 4) + ball(hN[0], hN[1], 4.5, DK, 2);
    if (awe > .3) for (let i = 0; i < 3; i++) s += star4(hx - 24 + i * 24, hy - 46 - (i % 2) * 6 + Math.sin(t * 3 + i) * 2, 4 + 2.5 * Math.abs(Math.sin(t * 4 + i * 2)), '#ffe17a', awe);
    s += `</g>`;
    return place({ ...o, s: (o.s || 1) * .8 }, s);
  };

  // ───────── FIELD MOUSE ─────────
  function oatSack(x, y, s = 1) {
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s)})">`;
    g += `<path d="M-36 0 Q-44 -30 -30 -54 Q-22 -64 -14 -66 L14 -66 Q22 -64 30 -54 Q44 -30 36 0 Q0 5 -36 0Z" fill="url(#gSack)" stroke="${OUT}" stroke-width="3"/>`;
    g += `<path d="M-14 -66 Q-21 -78 -10 -84 Q0 -78 10 -84 Q21 -78 14 -66Z" fill="#e2cb98" stroke="${OUT}" stroke-width="2.6"/>`;
    g += `<path d="M-15 -65 Q0 -60 15 -65" stroke="#9a6a36" stroke-width="3" fill="none"/>`;
    for (let i = 0; i < 5; i++) g += `<ellipse cx="${-8 + i * 4}" cy="${-82 + (i % 2) * 2}" rx="2" ry="4.2" transform="rotate(${-30 + i * 15} ${-8 + i * 4} ${-82 + (i % 2) * 2})" fill="#f0dca0" stroke="${OUT}" stroke-width="1"/>`;
    g += `<path d="M-32 -26 l6 3 M26 -36 l7 -2 M-24 -10 l5 4 M20 -14 l6 2" stroke="#a88a52" stroke-width="1.6"/>`;
    g += `<text x="2" y="-22" text-anchor="middle" font-family="Fraunces" font-weight="900" font-size="15" fill="#7a4a26" opacity=".85">OATS</text>`;
    g += `</g>`;
    return g;
  }
  function mouseHead(hx, hy, o, sigh, t, talk) {
    const MF = '#a8784f';
    let s = '';
    s += `<circle cx="${hx - 14}" cy="${hy - 22}" r="15" fill="${MF}" stroke="${OUT}" stroke-width="3"/><circle cx="${hx - 14}" cy="${hy - 22}" r="9" fill="#f4b0b0"/>`;
    s += `<path d="M${hx - 22} ${hy + 2} C${hx - 24} ${hy - 18} ${hx - 6} ${hy - 24} ${hx + 6} ${hy - 22} C${hx + 22} ${hy - 20} ${hx + 32} ${hy - 8} ${hx + 40} ${hy + 4} C${hx + 34} ${hy + 12} ${hx + 20} ${hy + 18} ${hx + 4} ${hy + 18} C${hx - 12} ${hy + 18} ${hx - 22} ${hy + 12} ${hx - 22} ${hy + 2}Z" fill="url(#gMouse)" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M${hx + 8} ${hy + 6} C${hx + 18} ${hy + 2} ${hx + 30} ${hy + 2} ${hx + 38} ${hy + 6} C${hx + 30} ${hy + 14} ${hx + 18} ${hy + 16} ${hx + 8} ${hy + 14}Z" fill="#f4dfc4"/>`;
    s += `<circle cx="${hx + 8}" cy="${hy - 22}" r="14" fill="${MF}" stroke="${OUT}" stroke-width="3"/><circle cx="${hx + 8}" cy="${hy - 22}" r="8.5" fill="#f4b0b0"/>`;
    s += `<circle cx="${hx + 40}" cy="${hy + 3}" r="4.5" fill="#e86a7a" stroke="${OUT}" stroke-width="1.8"/><circle cx="${hx + 39}" cy="${hy + 1.5}" r="1.3" fill="#fff" opacity=".7"/>`;
    const eo = { look: o.look || [0, 0], blink: o.blink || 0, skin: '#b8865c' };
    if (sigh) eo.closed = 'happy';
    s += eye(hx + 4, hy - 4, 6, 7.5, { ...eo, pr: 4.2 }) + eye(hx + 19, hy - 5, 6.5, 8, { ...eo, pr: 4.6 });
    s += `<ellipse cx="${hx + 22}" cy="${hy + 8}" rx="4.5" ry="2.8" fill="#ff8a9a" opacity="${sigh ? .85 : .6}"/>`;
    s += `<path d="M${hx + 42} ${hy + 3} l14 -5 M${hx + 42} ${hy + 6} l15 1 M${hx + 41} ${hy + 8} l12 5" stroke="${OUT}" stroke-width="1.4" opacity=".7"/>`;
    if (talk > .08) s += `<ellipse cx="${hx + 28}" cy="${f1(hy + 12 + talk * 2)}" rx="${f1(3 + talk * 2)}" ry="${f1(2 + talk * 3)}" fill="#7a2a32" stroke="${OUT}" stroke-width="1.6"/>`;
    else s += `<path d="M${hx + 22} ${hy + 11} Q${hx + 28} ${hy + 16} ${hx + 35} ${hy + 10}" stroke="${OUT}" stroke-width="2" fill="none"/>` + (sigh ? '' : `<rect x="${hx + 27}" y="${hy + 12.5}" width="4" height="4" rx="1" fill="#fff" stroke="${OUT}" stroke-width="1"/>`);
    return s;
  }
  CH.mouse = function (o) {
    const t = o.t || 0, pose = o.pose || 'idle', talk = clamp(o.talk || 0);
    const sigh = pose === 'sigh';
    const breathe = Math.sin(t * (sigh ? 1.3 : 2.8)) * (sigh ? 2 : 1.2);
    const MF = '#a8784f';
    let s = shadow(sigh ? 22 : 0, 2, sigh ? 62 : 30, 6, .45);
    if (sigh) s += oatSack(58, 0, .9);
    s += `<g transform="rotate(${sigh ? 16 : 0} 0 0)">`;
    // tail
    const tw = Math.sin(t * 1.6) * 4;
    const td = `M-18 -16 C-48 -10 -66 -20 -66 ${f1(-40 + tw)} C-66 ${f1(-52 + tw)} -56 ${f1(-56 + tw)} -50 ${f1(-50 + tw)}`;
    s += `<path d="${td}" stroke="${OUT}" stroke-width="6" fill="none"/><path d="${td}" stroke="#e0a090" stroke-width="3" fill="none"/>`;
    s += `<ellipse cx="-10" cy="-3" rx="10" ry="4.5" fill="#f2a6a0" stroke="${OUT}" stroke-width="2.2"/><ellipse cx="12" cy="-3" rx="10" ry="4.5" fill="#f2a6a0" stroke="${OUT}" stroke-width="2.2"/>`;
    s += `<g transform="translate(0 ${f2(breathe)})">`;
    const H = sigh ? [[30, -70], [40, -72]] : [[-16, -40], [22, -42]];
    s += limb(-6, -54, H[0][0], H[0][1], '#97694a', 5, 0, sigh ? 10 : 6) + ball(H[0][0], H[0][1], 5, '#f2a6a0', 2);
    s += `<path d="M-24 -30 C-28 -56 -14 -66 2 -66 C18 -66 28 -54 24 -30 C22 -10 -22 -10 -24 -30Z" fill="url(#gMouse)" stroke="${OUT}" stroke-width="3"/>`;
    s += `<ellipse cx="6" cy="-30" rx="13" ry="17" fill="#f4dfc4"/>`;
    // head (in the sigh the chin rests on the folded paws)
    const hx = sigh ? 14 : 10, hy = sigh ? -88 : -82;
    const ht = sigh ? 14 + Math.sin(t * 1.3) * 2 : (o.tilt || 0);
    s += `<g transform="rotate(${f2(ht)} ${hx} ${hy + 16})">` + mouseHead(hx, hy, o, sigh, t, talk) + `</g>`;
    s += limb(8, -54, H[1][0], H[1][1], MF, 5, 0, sigh ? 10 : 6) + ball(H[1][0], H[1][1], 5, '#f2a6a0', 2);
    s += `</g></g>`;
    const hearts = o.hearts === undefined ? (sigh ? 1 : 0) : (o.hearts === true ? 1 : +o.hearts);
    if (hearts > 0) for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1; s += heart(26 + Math.sin(k * 6 + i) * 7 + i * 7, -118 - k * 56, 5 + k * 3, '#ff7aa8', hearts * Math.sin(k * Math.PI)); }
    return place({ ...o, s: (o.s || 1) * .82 }, s);
  };

  // ───────── SNAIL ─────────
  CH.snail = function (o) {
    const t = o.t || 0, talk = clamp(o.talk || 0);
    const sl = o.sleep === undefined ? .62 : clamp(o.sleep);
    const breathe = Math.sin(t * 1.3) * 1.5;
    let s = shadow(4, 2, 58, 7, .45);
    s += `<path d="M-52 -2 Q-56 -12 -42 -14 L30 -16 Q42 -18 46 -32 Q50 -46 62 -46 Q76 -44 74 -28 Q72 -8 58 -2 Z" fill="url(#gSnailBody)" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M-44 -5 H50" stroke="#e4e8bf" stroke-width="3" opacity=".7"/>`;
    // shell
    s += `<g transform="translate(-8 ${f2(-42 + breathe)})"><circle r="34" fill="url(#gSnail)" stroke="${OUT}" stroke-width="3.5"/>`;
    let sp = ''; for (let i = 0; i <= 40; i++) { const a = i * .26, r = 28 - i * .62; sp += `${i ? 'L' : 'M'}${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)} `; }
    s += `<path d="${sp}" stroke="#a95f22" stroke-width="4" fill="none"/><path d="${sp}" stroke="#fde2a8" stroke-width="1.6" fill="none" opacity=".7"/>`;
    s += `<path d="M-24 -14 Q-16 -28 0 -30" stroke="#fff3cf" stroke-width="4" fill="none" opacity=".7"/></g>`;
    // a blanket (any SVG, e.g. a Fox Buck) tucked over the shell; the head peeks out in front
    if (o.blanket) s += `<g transform="translate(-10 ${f2(-34 + breathe)}) rotate(-4)">${o.blanket}</g>`;
    // eye stalks (sleepy, drooping)
    const dr = Math.sin(t * .9) * 4;
    const e1 = [58 + dr * .3, -80 + sl * 8], e2 = [74 + dr, -76 + sl * 10];
    s += `<path d="M58 -40 Q56 -60 ${f1(e1[0])} ${f1(e1[1])} M66 -40 Q70 -58 ${f1(e2[0])} ${f1(e2[1])}" stroke="${OUT}" stroke-width="7" fill="none"/><path d="M58 -40 Q56 -60 ${f1(e1[0])} ${f1(e1[1])} M66 -40 Q70 -58 ${f1(e2[0])} ${f1(e2[1])}" stroke="#bcc584" stroke-width="3.5" fill="none"/>`;
    const eo = { look: o.look || [.2, .3], blink: o.blink || 0, lid: sl, skin: '#bcc584', sw: 2.2 };
    if (sl > .93) eo.closed = true;
    s += eye(e1[0], e1[1], 7, 7.5, { ...eo, pr: 4.4 }) + eye(e2[0], e2[1], 7.5, 8, { ...eo, pr: 4.8 });
    s += `<ellipse cx="72" cy="-26" rx="4" ry="2.4" fill="#ff9a8a" opacity=".55"/>`;
    if (talk > .08) s += `<ellipse cx="66" cy="${f1(-22 + talk * 2)}" rx="${f1(2.5 + talk * 2)}" ry="${f1(1.6 + talk * 3)}" fill="#7a2a32" stroke="${OUT}" stroke-width="1.5"/>`;
    else s += `<path d="M60 -24 Q66 -20 71 -25" stroke="${OUT}" stroke-width="2" fill="none"/>`;
    if (o.zzz) for (let i = 0; i < 3; i++) { const z = (t * .45 + i / 3) % 1; s += `<text x="${f1(80 + z * 30 + Math.sin(z * 6) * 4)}" y="${f1(-84 - z * 44)}" font-family="Fraunces" font-weight="900" font-size="${f1(12 + z * 14)}" fill="#fff" stroke="${OUT}" stroke-width="3" paint-order="stroke" opacity="${f2(Math.min(1, z * 5) * (1 - z * z))}">z</text>`; }
    return place({ ...o, s: (o.s || 1) * .8 }, s);
  };

  // ───────── MONEY COWRIE (Monetaria moneta) ─────────
  CH.cowrie = function (o) {
    const t = o.t || 0, pk = clamp(o.peek || 0), wk = clamp(o.wink || 0);
    const BODY = '#f7d2c4';
    let s = shadow(0, 2, 56, 8, .5);
    // the soft foot slides out from under the shell
    if (pk > 0) s += `<path d="M-38 -1 Q-44 -6 -34 -7 L${f1(36 + pk * 20)} -7 Q${f1(54 + pk * 22)} -7 ${f1(54 + pk * 22)} -2 Q${f1(52 + pk * 20)} 1 ${f1(44 + pk * 18)} 1 L-34 1 Q-40 1 -38 -1Z" fill="${BODY}" stroke="${OUT}" stroke-width="2.4" opacity="${f2(clamp(pk * 3))}"/>`;
    s += `<g transform="rotate(-4 0 -36)">`;
    // one smooth egg-shaped porcelain shell, seen a little from below
    const did = uid('cw');
    const egg = 'M-60 -38 C-61 -63 -30 -77 2 -77 C36 -77 63 -62 60 -38 C58 -14 32 -3 0 -3 C-32 -3 -59 -14 -60 -38Z';
    s += `<clipPath id="${did}"><path d="${egg}"/></clipPath><path d="${egg}" fill="url(#gCowrie)"/>`;
    s += `<g clip-path="url(#${did})">`;
    // speckles on the back
    for (let i = 0; i < 24; i++) {
      const x = -50 + hash(i * 3.17 + .5) * 100, y = -74 + hash(i * 7.31 + .2) * 40, r = 1.6 + hash(i * 1.9) * 3.2;
      const col = i % 5 === 0 ? '#a796c4' : i % 2 ? '#c98a3c' : '#dba660';
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f2(r)}" fill="${col}" opacity="${f2(.45 + hash(i * 5.3) * .35)}"/>`;
    }
    // faint grey-green transverse bands (money cowries have them)
    for (const bx of [-30, -2, 26]) s += `<path d="M${bx - 6} -80 C${bx + 4} -66 ${bx + 6} -52 ${bx} -36" stroke="#8fa4a0" stroke-width="10" fill="none" opacity=".2"/>`;
    // the ivory underside (thickened margin) curving under
    s += `<path d="M-62 -42 C-34 -30 32 -30 62 -44 L62 4 L-62 4Z" fill="#fff6e6"/>`;
    s += `<path d="M-62 -42 C-34 -30 32 -30 62 -44" stroke="#e6bf80" stroke-width="2.4" fill="none"/>`;
    s += `<path d="M-56 -30 C-30 -18 30 -18 58 -32" stroke="#f6d9b4" stroke-width="5" fill="none" opacity=".7"/>`;
    s += `<ellipse cx="-14" cy="-60" rx="38" ry="17" fill="url(#gCowrieGloss)" transform="rotate(-8 -14 -60)"/>`;
    s += `</g>`;
    // the long toothed slit along the underside
    s += `<path d="M-46 -19 C-20 -12 22 -12 50 -21 C22 -15 -20 -15 -46 -19Z" fill="#4e2c1a" stroke="#4e2c1a" stroke-width="6.5"/>`;
    for (let i = 0; i < 12; i++) {
      const u = (i + .5) / 12, x = lerp(-41, 46, u), y = -17.6 + Math.sin(u * Math.PI) * 4;
      s += `<path d="M${f1(x - 1.2)} ${f1(y - 6.4)} q1.2 2.6 .6 4.6 M${f1(x + 2.6)} ${f1(y + 6.2)} q-1.2 -2.6 -.6 -4.4" stroke="#fffdf6" stroke-width="3.2" fill="none"/>`;
    }
    s += `<path d="M50 -21 q8 -1 11 -7" stroke="#4e2c1a" stroke-width="3.4" fill="none"/><path d="M-46 -19 q-7 -2 -11 -8" stroke="#4e2c1a" stroke-width="3.4" fill="none"/>`;
    s += `<path d="${egg}" fill="none" stroke="${OUT}" stroke-width="3.5"/>`;
    // crisp specular highlights, window glints and a rim light
    s += `<path d="M-42 -50 C-36 -64 -16 -72 6 -72" stroke="#fff" stroke-width="7" fill="none"/><circle cx="-47" cy="-42" r="3.8" fill="#fff"/>`;
    s += `<rect x="16" y="-73" width="13" height="7.5" rx="3" fill="#fff" opacity=".95" transform="rotate(12 22 -69)"/><rect x="32" y="-69" width="5.5" height="5.5" rx="2" fill="#fff" opacity=".85" transform="rotate(20 35 -66)"/>`;
    s += `<path d="M46 -60 Q56 -52 57 -40" stroke="#fff" stroke-width="3.2" fill="none" opacity=".65"/>`;
    s += `<path d="M-46 -9 C-28 -5 28 -5 46 -9" stroke="#fff" stroke-width="2.2" fill="none" opacity=".75"/>`;
    s += `</g>`;
    // twinkles
    for (let i = 0; i < 3; i++) { const k = .5 + .5 * Math.sin(t * 3.2 + i * 2.1); s += star4([-36, 22, 58][i], [-80, -90, -56][i], 4 + k * 6, '#fff', .35 + .65 * k); }
    // the little snail peeks out of the front end
    if (pk > 0) {
      const hx = 54 + pk * 14, hy = -12 - pk * 3;
      const st = pk * 26, sw = Math.sin(t * 2.2) * 3 * pk;
      const e1 = [hx - 6 + sw * .5, hy - 10 - st], e2 = [hx + 9 + sw, hy - 8 - st * .92];
      const stalk = `M${f1(hx - 4)} ${f1(hy - 4)} Q${f1(hx - 8)} ${f1(hy - 10 - st * .5)} ${f1(e1[0])} ${f1(e1[1])} M${f1(hx + 5)} ${f1(hy - 4)} Q${f1(hx + 8)} ${f1(hy - 10 - st * .5)} ${f1(e2[0])} ${f1(e2[1])}`;
      s += `<path d="${stalk}" stroke="${OUT}" stroke-width="6.4" fill="none"/><path d="${stalk}" stroke="${BODY}" stroke-width="3.2" fill="none"/>`;
      s += `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(8 + pk * 6)}" ry="${f1(6 + pk * 4)}" fill="${BODY}" stroke="${OUT}" stroke-width="2.4"/>`;
      s += `<path d="M${f1(hx + 1)} ${f1(hy + 2)} q4 3.5 8 0" stroke="${OUT}" stroke-width="1.8" fill="none"/><ellipse cx="${f1(hx + 11)}" cy="${f1(hy + 1)}" rx="2.6" ry="1.6" fill="#ff8a9a" opacity=".75"/>`;
      const er = 4 + pk * 2.4;
      s += eye(e1[0], e1[1], er, er * 1.1, { look: [.3, 0], blink: o.blink || 0, skin: BODY, pr: er * .66, sw: 2 });
      if (wk > .55) s += `<circle cx="${f1(e2[0])}" cy="${f1(e2[1])}" r="${f1(er * 1.08)}" fill="${BODY}" stroke="${OUT}" stroke-width="2.2"/><path d="M${f1(e2[0] - er * .7)} ${f1(e2[1] + 1)} Q${f1(e2[0])} ${f1(e2[1] - er * .8)} ${f1(e2[0] + er * .7)} ${f1(e2[1] + 1)}" stroke="${OUT}" stroke-width="2.2" fill="none"/>`;
      else s += eye(e2[0], e2[1], er * 1.06, er * 1.16, { look: [.3, 0], blink: Math.max(o.blink || 0, wk * 1.6), skin: BODY, pr: er * .7, sw: 2 });
    }
    return place(o, s);
  };
})();
