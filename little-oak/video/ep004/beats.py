"""Episode 4 beat sheet: "Needs vs. Wants: Cozy or Shiny?" Every spoken line, pause and visual hold, in order.

Each entry is one of:
  L(id, who, text, **opts)   a spoken line (text is the caption, verbatim from the script)
  H(id, secs, **opts)        a visual-only hold (action, transition, music moment)
  P(id, secs, prompt)        a viewer-response pause (Blue's Clues style), shown on screen

Line options:
  say    text sent to the voice engine when it must differ from the caption
         {beat} or {beat:1.2} inserts a silent beat; *asterisks* are stripped;
         {r:+8 p:-4 v:-3} changes rate (%), pitch (Hz) and level (dB) for the words that follow,
         relative to the line's own settings, and {=} goes back (see lib/tts.py). This is how one line
         moves from a whisper to a shout, or slows down to savor a word. Changes sit at phrase breaks.
  r, p   rate (%) and pitch (Hz) offsets added to the character's base voice
  v      volume offset in dB at mix time
  fx     voice processing: distant | whisper | thought | offscreen | muffled | phone_bright
  gap    silence after the line (seconds); default 0.32
  pre    silence before the line (seconds)
  seg    starts a new segment (chapter)
  sfx    [(name, offset_seconds_from_line_start), ...]

The beat ids are referenced by the score (score.py), the songs (songdefs.py) and the shot list (shots_*.js).
Every H carries a comment saying what is on screen, so the animators know the picture.

Voice direction for this episode: the cold open is breathless joy that unravels into shivers; Act One is quick,
comic banter that slows whenever someone says something true (Hazel's "wanting something really badly doesn't
make it a need", Sammy's slow "...needs first"); the Seed Lab is a game show with warm preschool-teacher clarity on the
definitions ("Need... or want?" slow, clear, with room to answer); the Ring Window is told low and unhurried,
Scripture a touch slower and lower again, Sammy, Hazel and Benny's reactions hushed with wonder; Act Two is cozy and warm,
with comic timing for Felix, the magpies and Benny; the Seed Recap plays Grandpa's slowness against Sammy's hurry;
the open loop is Hazel muttering, then small and honest.
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz)  (the same voices as Episodes 1 and 2)
    "SAMMY": ("en-US-AnaNeural", 0, 0),
    "HAZEL": ("en-US-EmmaNeural", -6, 16),
    "BENNY": ("en-US-BrianNeural", -12, 14),
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),
    "FELIX": ("en-US-RogerNeural", 6, -2),
    "OWL": ("en-GB-HollieNeural", -4, -4),
    "TURNIP": ("en-IE-EmilyNeural", -6, -6),
    "GLITZ": ("en-US-AriaNeural", 12, 24),         # the magpie twins, as in Episode 1
    "GLAM": ("en-US-JennyNeural", 12, 30),
}
ALL = ["SAMMY", "HAZEL", "BENNY", "GRANDPA"]
# caption labels (timeline.py)
LABELS = {"OWL": "PROFESSOR HOOT", "TURNIP": "MRS. TURNIP", "GRANDPA": "GRANDPA MOSS"}

BEATS = []


def L(id, who, text, **o):
    BEATS.append(dict(kind="line", id=id, who=who, text=text, **o))


def H(id, secs, **o):
    BEATS.append(dict(kind="hold", id=id, dur=secs, **o))


def P(id, secs, prompt, **o):
    BEATS.append(dict(kind="pause", id=id, dur=secs, prompt=prompt, **o))


# ───────────────────────── COLD OPEN ─────────────────────────
H("c00", 1.2, seg="Cold Open", sfx=[("e4_frost", 0.0), ("swoop", 0.4)])
# frosty dawn: every leaf in Little Oak is silvered; Sammy zooms in between the branches, red scarf streaming behind
# him (kept short so the hook line lands in the first five seconds)
L("c01", "SAMMY", "Wheee! Frosty mornings are the BEST! Watch this! Triple loop-de—",
  say="{r:+4 p:+12}Wheee! {beat:0.2} {=}{r:+4 p:+4}Frosty mornings are the BEST! {beat:0.3} {r:+6 p:+6}Watch this! {beat:0.2} {r:+10 p:+10}Triple loop de",
  gap=0.0, sfx=[("swish", 3.6)])
H("c02", 5.0, sfx=[("e4_snag", 0.0), ("e4_unravel", 0.25), ("swoop", 1.9), ("swish", 3.3)])
# a loose thread snags a twig; Sammy flies on, and the scarf unravels behind him in one long red line, zigzagging
# through the frosty trees like a ribbon (graceful and funny, not frantic)
L("c03", "SAMMY", "—loop? Why do I feel... breezy?",
  say="{r:-6 p:+4}loop? Why do I feel... {beat:0.5} {r:-12 p:+4}breezy?", gap=0.3)
H("c04", 6.2, sfx=[("e4_land", 0.2), ("e4_wind", 0.8), ("pop", 5.0)])
# Sammy lands on a branch: around his neck, one tiny knot of red yarn. Pull back: a giant red web of yarn stretches
# across half the forest. A small spider looks at it... and gives a silent, impressed thumbs-up (the pop)
L("c05", "SAMMY", "B-b-b-brrr. Okay. That's a problem.",
  say="Buh-buh-buh-brrrr. {beat:0.6} {r:-8 p:-4}Okay. {beat:0.45} {r:-6 p:-2}That's a problem.",
  sfx=[("e4_chatter", 0.0)], gap=0.5)
H("c06", 2.1, sfx=[("e4_kazoo", 0.1)])
# a jaunty kazoo fanfare: below, Felix Fenton pops up beside his tinsel-draped cart, the Sparkle Swing 2.0 on top
L("c07", "FELIX", "Somebody looks like he needs a little SPARKLE! Sparkle Swing 2.0! New! Improved! Fifty percent fewer sticks! Still only ONE coin!",
  say="Somebody looks like he needs a little... {beat:0.25} {r:-4 p:+6}SPARKLE! {beat:0.4} {=}{r:+4 p:+2}Sparkle Swing two point oh! {beat:0.2} {r:+8 p:+4}New! {beat:0.1} Improved! {beat:0.3} {r:+2 p:+5}Fifty percent fewer sticks! {beat:0.4} {r:-6 p:-1}Still only ONE coin!",
  sfx=[("sparkle", 2.3)])
H("c08", 5.0, sfx=[("sparkle", 0.3), ("e4_wind", 2.0)])
# Sammy looks at the glittering swing... then down the lane at Turnip's Trading Post, where a fluffy red scarf hangs
# in the window under a sign: COZY SCARF, 1 COIN
L("c09", "SAMMY", "One coin. Two choices. A cozy scarf... or the shiniest swing in Little Oak?",
  say="One coin. {beat:0.4} Two choices. {beat:0.55} {r:-8 p:-2}A cozy scarf... {beat:0.45} {=}{r:+2 p:+4}or... {beat:0.3} {r:+4 p:+8}the shiniest swing in Little Oak?",
  sfx=[("e4_chatter", 0.0)], gap=0.2)
P("c10", 3.0, "Cozy... or SHINY?", sfx=[("pop", 0.1)])
# Sammy to camera, teeth chattering; ON-SCREEN: Cozy... or SHINY? (frosty scarf on one side, glittering swing on the other)

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title")  # chant + swoop through frosty Little Oak (audio built by songs.py)
H("t01", 6.2, sfx=[("e4_breath", 0.7), ("e4_thaw", 3.8), ("sparkle", 4.3)])
# episode title card: the letters are frozen; Grandpa Moss breathes on the "H" to thaw it... very... slowly; drip, sparkle

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 4.6, seg="Act One: The Leaf Shawl", sfx=[("e4_leaf", 1.2), ("e4_leaf", 2.0), ("e4_leaf", 2.8)])
# the Old Oak, frosty morning: Sammy arrives wrapped in a big dry leaf like a shawl; Hazel has her clipboard;
# Benny is sketching in a notebook
L("a01", "BENNY", "Sammy! Why are you wearing a leaf?", say="Sammy! {beat:0.2} Why are you wearing a... {beat:0.2} leaf?", r=2, pre=0.3)
L("a02", "SAMMY", "Fashion. (Ah-CHOO!) And because my scarf is now a spiderweb.",
  say="{r:-6 p:+4}Fashion. {beat:0.45} {r:+4 p:+10}Ahh-CHOO! {beat:0.5} {=}{r:-8 p:-3}And because my scarf is now a spiderweb.",
  sfx=[("e4_leaf", 1.4)], gap=0.5)
L("a03", "HAZEL", "Oh, Sammy! Thirty-two days until the Harvest Fair, and it's already frosty. You need a new scarf right away!",
  say="Oh, Sammy! {beat:0.3} Thirty-two days until the Harvest Fair, {beat:0.1} and it's already frosty. {beat:0.3} {r:+4 p:+4}You need a new scarf right away!",
  sfx=[("tap_pencil", 1.0)])
L("a04", "SAMMY", "I KNOW! But I also need the Sparkle Swing 2.0!",
  say="I KNOW! {beat:0.3} {r:-4 p:+6}But I also need... {beat:0.3} {r:+2 p:+10}the Sparkle Swing two point oh!", sfx=[("sparkle", 2.4)])
L("a05", "BENNY", "Didn't the last Sparkle Swing turn out to be painted sticks?",
  say="Didn't the last Sparkle Swing {beat:0.1} turn out to be... {beat:0.25} {r:-6 p:-2}painted sticks?", r=-4, gap=0.1)
H("a05b", 2.6, sfx=[("glitter_fall", 0.3), ("crack", 1.5)])
# flashback insert (Episode 1, in a soft sepia vignette): the first Sparkle Swing's glitter flakes away and the painted
# sticks crack apart
L("a06", "SAMMY", "This one has fifty percent FEWER sticks!", say="This one has fifty percent {beat:0.08} {r:+6 p:+8}FEWER sticks!", r=4, p=4, gap=0.7)
L("a07", "HAZEL", "Fifty percent fewer sticks means fifty percent more... what, exactly?",
  say="Fifty percent fewer sticks {beat:0.1} means fifty percent more... {beat:0.55} {r:-6 p:-2}what, exactly?",
  sfx=[("e4_scribble", 0.2)])
L("a08", "SAMMY", "SPARKLE! Obviously! I need it, Hazel. I need it SO bad.",
  say="{r:+6 p:+10}SPARKLE! {beat:0.15} {r:+2 p:+4}Obviously! {beat:0.45} {=}{r:-6 p:+2}I need it, Hazel. {beat:0.3} {r:-12 p:-2}I need it... {beat:0.25} so bad.", gap=0.3)
L("a09", "HAZEL", "Sammy, wanting something really badly doesn't make it a need.",
  say="Sammy, {beat:0.25} wanting something really badly {beat:0.15} doesn't make it a need.", r=-8, p=-2, pre=0.7, gap=0.45)
L("a10", "SAMMY", "Says the squirrel with nine clipboards.", say="Says the squirrel {beat:0.1} with nine clipboards.", r=-6, p=-3, gap=0.6)
L("a11", "HAZEL", "Eleven. And I NEED all of them. ...Okay. I see the problem.",
  say="Eleven. {beat:0.3} {r:+4 p:+4}And I NEED all of them. {beat:1.6} {r:-10 p:-4}Okay. {beat:0.4} I see the problem.",
  sfx=[("flip", 2.4)], gap=0.45)
H("a12", 5.4, sfx=[("e4_shuffle", 0.1), ("e4_shuffle", 2.4)])
# Grandpa Moss shuffles up, a long woolly muffler wound around his neck (he has been arriving for a while)
L("a13", "GRANDPA", "Morning, frosty sprouts. Sammy, why the leaf?",
  say="Morning, {beat:0.15} frosty sprouts. {beat:0.55} Sammy... {beat:0.25} why the leaf?", pre=0.5)
L("a14", "SAMMY", "Grandpa, can a steward use the coin you gave him for a scarf? Or a swing? Or... both? Is there a \"both\"?",
  say="Grandpa, {beat:0.15} can a steward use the coin you gave him {beat:0.08} for a scarf? {beat:0.3} {r:+4 p:+6}Or a swing? {beat:0.4} {r:-6 p:+2}Or... {beat:0.3} {r:+2 p:+8}both? {beat:0.35} {r:+6 p:+12}Is there a both?")
L("a15", "GRANDPA", "Now, that's a steward's question. You're asking the owner before you spend. What do you think the coin is for, Sammy?",
  say="{p:+2}Now, {beat:0.15} that's a steward's question. {beat:0.45} You're asking the owner {beat:0.1} before you spend. {beat:1.0} {=}What do you think the coin is for, Sammy?",
  pre=0.8, sfx=[("glint", 0.9)])
L("a16", "SAMMY", "For... looking after. And using wisely. I think?",
  say="For... {beat:0.5} looking after. {beat:0.35} And using wisely. {beat:0.5} {r:+4 p:+8}I think?", r=-6)
L("a17", "BENNY", "Money's a tool, right? So which job is the right job for this tool?",
  say="Money's a tool, right? {beat:0.3} So which job {beat:0.1} is the right job {beat:0.1} for this tool?", r=2)
L("a18", "SAMMY", "That's my whole problem! Every job looks right when it's shiny!",
  say="That's my whole problem! {beat:0.25} {r:+4 p:+8}Every job looks right {beat:0.1} when it's shiny!", gap=0.5)
L("a19", "GRANDPA", "Mm-hmm. Then let's sort it out. Hazel, you love sorting.",
  say="Mm hmm. {beat:0.35} Then let's sort it out. {beat:0.45} Hazel, {beat:0.1} you love sorting.", pre=0.5, gap=0.25)
L("a20", "HAZEL", "I LOVE sorting!", say="I LOVE sorting!", r=8, p=16, pre=0.35, gap=0.3, sfx=[("e4_gasp", -0.35)])
H("a21", 3.4, sfx=[("e4_paperbag", 0.4), ("whoosh", 2.0)])
# Hazel hugs her eleven clipboards, beaming; she pulls out a twelfth, labeled SORTING; the scene wipes to the Seed Lab

# ───────────────────────── THE SEED LAB ─────────────────────────
H("s00", 2.6, seg="The Seed Lab: The Great Basket Sort", sfx=[("lab_bubble", 0.2), ("bulbs", 1.0)])
# the Seed Lab bench: two big woven baskets, one tagged with a little house icon (NEED), one with a star (WANT);
# a pile of objects waits beside them. (The grown-ups' reminder pill appears here.)
L("s01", "HAZEL", "Welcome to the Seed Lab! Today: the Great Basket Sort!",
  say="Welcome to the Seed Lab! {beat:0.3} Today: {beat:0.15} {r:+2 p:+6}the Great Basket Sort!", r=2)
L("s02", "HAZEL", "A need is something you must have to live and be well.",
  say="A need {beat:0.15} is something you must have {beat:0.1} to live and be well.", r=-8, p=-2, sfx=[("badge", 0.1)])
H("s03", 2.6)  # VOCAB: NEED = something you must have to live and be well (house icon on the NEED basket)
L("s04", "HAZEL", "A want is something nice to have, but you can live without it.",
  say="A want {beat:0.15} is something nice to have, {beat:0.15} but you can live without it.", r=-8, p=-2, sfx=[("badge", 0.1)])
H("s05", 2.6)  # VOCAB: WANT = something nice to have that you can live without (star icon on the WANT basket)
L("s06", "HAZEL", "Item one: a cup of water.", say="Item one: {beat:0.15} a cup of water.", sfx=[("e4_water", 1.0)])
L("s07", "SAMMY", "NEED!", r=6, p=10, gap=0.5, sfx=[("e4_basket", 0.35)])
L("s08", "HAZEL", "Item two: a bottle of fizzy berry-pop.", say="Item two: {beat:0.15} a bottle of fizzy berry pop.", sfx=[("e4_fizz", 1.3)])
L("s09", "SAMMY", "Need-need-need-need... ...want.",
  say="{r:+6 p:+8}Need, need, need, need... {beat:1.0} {r:-14 p:-6}want.", gap=0.45, sfx=[("e4_eyebrow", 1.45), ("e4_basket", 2.3)])
L("s10", "HAZEL", "Item three: warm winter boots. And item four... light-up boots that play a song!",
  say="Item three: {beat:0.15} warm winter boots. {beat:0.45} And item four... {beat:1.7} {r:+4 p:+8}light-up boots that play a song!",
  sfx=[("e4_boots", 1.2), ("e4_switch", 3.6), ("e4_tinny", 3.75)])
L("s11", "BENNY", "Ooh, fancy.", say="Oooh. {beat:0.25} Fancy.", r=-8, p=4, gap=0.4)
L("s12", "SAMMY", "The warm ones are a need. The light-up ones are a want!",
  say="The warm ones are a need. {beat:0.3} {r:+4 p:+6}The light-up ones are a want!", sfx=[("e4_basket", 1.5), ("e4_basket", 3.4)])
L("s13", "HAZEL", "Exactly! The need is staying warm. The lights and music are extras.",
  say="Exactly! {beat:0.3} The need is staying warm. {beat:0.3} The lights and music {beat:0.08} are extras.", sfx=[("correct", 0.0)])
L("s14", "BENNY", "Item five! Medicine from Dr. Hare... and a wind-up toy beetle.",
  say="Item five! {beat:0.2} Medicine from Doctor Hare... {beat:0.4} and a wind-up toy beetle.", r=2, gap=0.1)
H("s15", 2.2, sfx=[("e4_windup", 0.0), ("e4_skitter", 0.9)])  # Benny winds the beetle; it skitters off the table
L("s16", "SAMMY", "Medicine's a need! The beetle's a want. A very fast want.",
  say="Medicine's a need! {beat:0.2} The beetle's a want. {beat:0.65} {r:-8 p:-2}A very fast want.", gap=0.45)
L("s17", "HAZEL", "Now, the tricky one. A scarf. Need... or want?",
  say="Now, {beat:0.15} the tricky one. {beat:0.65} {r:-4}A scarf. {beat:0.55} {r:-10 p:+2}Need... {beat:0.45} or want?",
  sfx=[("e4_leaf", 1.5)])
P("s18", 3.0, "Need... or want?")  # Hazel holds up a plain red scarf; NEED / WANT basket icons glow softly
L("s19", "HAZEL", "In a frosty winter, a warm scarf is a need! But a diamond-studded scarf? That's a want.",
  say="In a frosty winter, {beat:0.1} a warm scarf is a need! {beat:0.5} But a diamond-studded scarf? {beat:1.0} {r:-6 p:-2}That's a want.",
  sfx=[("correct", 0.0), ("e4_bling", 4.4)])
L("s20", "SAMMY", "So lots of people think if they want something super-duper badly, it's a need. But a need isn't about how big your feeling is. It's about what keeps you alive and well!",
  say="So, {beat:0.1} lots of people think {beat:0.1} if they want something {r:+4 p:+8}super-duper badly, {beat:0.1} {=}it's a need. {beat:0.55} {r:-6 p:-2}But a need isn't about how big your feeling is. {beat:0.45} {=}{r:-2 p:+4}It's about what keeps you alive and well!")
L("s21", "GRANDPA", "Well said, Sammy.", r=-4, gap=0.4)
L("s22", "HAZEL", "And wants aren't bad! God gives us lots of good things to enjoy. Needs just come first. That's called a priority.",
  say="And wants aren't bad! {beat:0.3} God gives us lots of good things to enjoy. {beat:0.45} Needs just come first. {beat:0.4} {r:-8 p:-2}That's called... {beat:0.25} a priority.",
  sfx=[("badge", 7.6)])
H("s23", 2.6)  # VOCAB: PRIORITY = what comes first
H("s24", 4.4, sfx=[("chalk", 0.1), ("e4_stone", 1.2), ("e4_stone", 1.65), ("e4_stone", 2.1), ("e4_stone", 2.55), ("e4_stone", 3.0), ("e4_vane", 3.4)])
# the chalkboard: a simple house diagram draws itself; foundation stones drop in one by one, FOOD, WATER, CLOTHES,
# SHELTER, CARE; on the roof a little star-shaped weather vane spins, labeled WANTS
L("s25", "HAZEL", "Needs are the foundation. Wants are the weather vane on top. You build from the bottom up!",
  say="Needs are the foundation! {beat:0.4} Wants are the weather vane on top. {beat:0.45} {r:+2 p:+4}You build from the bottom up!")
H("s26", 2.4, sfx=[("pop", 0.2), ("pop", 0.9), ("pop", 1.6)])  # numbers appear: SAMMY'S COINS: 1. SCARF: 1 coin. SWING: 1 coin.
L("s27", "BENNY", "One coin, two choices. You can't have both. So...",
  say="One coin, {beat:0.1} two choices. {beat:0.4} You can't have both. {beat:0.5} So...", r=-4)
L("s28", "SAMMY", "...needs first.", say="Needs... {beat:0.25} first.", r=-14, p=-3, pre=0.6, gap=0.55)
L("s29", "GRANDPA", "Mm-hmm. And I know a story about God meeting needs for forty years. Let's count the rings.",
  say="Mm hmm. {beat:0.4} And I know a story {beat:0.1} about God meeting needs {beat:0.1} for forty years. {beat:0.55} Let's count the rings.", gap=0.4)

# ───────────────────────── THE RING WINDOW ─────────────────────────
H("r00", 3.6, seg="The Ring Window: Bread from Heaven", sfx=[("ripple", 0.4), ("ripple", 1.6), ("glow", 2.3)])
# Grandpa lays his paw on the frosty bark; the rings ripple outward; the knothole glows warm gold
L("r01", "GRANDPA", "This old tree has stood through more frosty winters than anyone can remember. But let's count back... way back... to a place with no winter at all. A desert.",
  say="This old tree has stood through more frosty winters {beat:0.1} than anyone can remember. {beat:0.55} But let's count back... {beat:0.45} way back... {beat:0.5} to a place with no winter at all. {beat:0.65} {r:-6 p:-2}A desert.",
  r=-4, sfx=[("timesweep", 4.2)])
H("r02", 4.4, sfx=[("e4_desert", 0.0), ("e4_manna", 1.8)])
# watercolor and stained-glass light: a vast golden desert at dawn, empty tents to the horizon, their flaps lifting
# in the breeze; the sand around them glitters with something white and delicate, almost like frost (no figures)
L("r03", "GRANDPA", "God had rescued His people from slavery in Egypt. Now they were walking through the wilderness: no farms, no shops, no Trading Post.",
  say="God had rescued His people from slavery in Egypt. {beat:0.5} Now they were walking through the wilderness: {beat:0.25} no farms, {beat:0.12} no shops, {beat:0.15} {r:+2 p:+2}no Trading Post.")
L("r04", "GRANDPA", "So every morning God sent bread from heaven. They called it manna. It was \"like coriander seed, white; and the taste of it was like wafers made with honey.\"",
  say="So every morning {beat:0.1} God sent bread from heaven. {beat:0.45} They called it {beat:0.15} manna. {beat:0.6} It was {beat:0.15} {r:-8 p:-2}like coriander seed, white; {beat:0.35} and the taste of it {beat:0.1} was like wafers made with honey.",
  sfx=[("e4_manna", 0.3)])
L("r05", "SAMMY", "Honey wafers... from the SKY?! Every morning?",
  say="{r:-8 p:+4}Honey wafers... {beat:0.35} {r:+6 p:+12}from the SKY?! {beat:0.3} {=}{r:+2 p:+6}Every morning?", gap=0.4)
L("r06", "GRANDPA", "Every morning. And when they gathered it, \"he that gathered much had nothing over, and he that gathered little had no lack.\" Everyone had just what they needed.",
  say="Every morning. {beat:0.5} And when they gathered it, {beat:0.25} {r:-8 p:-2}he that gathered much had nothing over, {beat:0.35} and he that gathered little {beat:0.1} had no lack. {beat:0.6} {=}Everyone had just what they needed.")
H("r07", 5.0, sfx=[("e4_gather", 0.4), ("e4_gather", 2.0), ("ting", 4.0)])
# close on the glittering ground beside the tents: woven baskets, big and small, slowly fill with the white flakes
# as golden light sweeps over them; a row of measuring bowls, each filled exactly to the brim (every one just right)
L("r08", "HAZEL", "Not a feast. Not a parade. Just... enough.",
  say="Not a feast. {beat:0.35} Not a parade. {beat:0.5} Just... {beat:0.4} enough.", r=-10, p=-4, v=-1, gap=0.5)
L("r09", "GRANDPA", "That's right. And here's my favorite part. Forty years later, Moses reminded the people, \"Thy raiment waxed not old upon thee, neither did thy foot swell, these forty years.\"",
  say="That's right. {beat:0.45} {r:+2 p:+2}And here's my favorite part. {beat:0.55} {=}Forty years later, {beat:0.15} Moses reminded the people, {beat:0.35} {r:-8 p:-2}Thy raiment waxed not old upon thee, {beat:0.3} neither did thy foot swell, {beat:0.3} these forty years.")
L("r10", "SAMMY", "What's raiment?", say="Whats ray ment?", r=-2, p=6, gap=0.35)
L("r11", "GRANDPA", "Clothes. For forty years, God kept their clothes from wearing out.",
  say="Clothes. {beat:0.45} For forty years, {beat:0.15} God kept their clothes from wearing out.", gap=0.2)
H("r12", 4.8, sfx=[("glint", 3.2)])
# a small woven robe and a pair of sandals hang on a tent peg, still whole and warm after forty years; the light
# glints on the unfrayed hem, and a desert sparrow hops onto the peg beside them (the emotional button; no figures)
L("r13", "SAMMY", "God cares about... clothes?", say="God cares about... {beat:0.45} clothes?", r=-8, p=-2, v=-1, gap=0.5)
L("r14", "GRANDPA", "God cares about every need, little one: food, water, warmth. He gave them what they needed, when they needed it. Not every shiny thing they might have wanted.",
  say="God cares about every need, {beat:0.15} little one: {beat:0.3} food, {beat:0.15} water, {beat:0.15} warmth. {beat:0.55} He gave them what they needed, {beat:0.1} when they needed it. {beat:0.5} {r:-4 p:-2}Not every shiny thing they might have wanted.",
  r=-4)
L("r15", "BENNY", "So God put needs first too.", say="So God put needs first too.", r=-8, p=-2, gap=0.5)
H("r16", 2.6, sfx=[("glow", 0.2), ("shimmer", 0.6)])  # the memory verse glows in golden script (1 Timothy 6:8)
L("r17", "GRANDPA", "\"And having food and raiment let us be therewith content.\" That means if we have food to eat and clothes to wear, we can be happy and thankful.",
  say="{r:-10 p:-3}And having food and raiment {beat:0.3} let us be therewith content. {beat:0.7} {=}That means {beat:0.1} if we have food to eat and clothes to wear, {beat:0.2} we can be happy and thankful.",
  gap=0.45)
H("r18", 3.0, sfx=[("badge", 0.3)])  # VIRTUE SPOTLIGHT: PRUDENCE
L("r19", "GRANDPA", "Prudence means choosing wisely and carefully. Needs first. Then, if there's room, a want or two, with a thankful heart.",
  say="Prudence {beat:0.2} means choosing wisely and carefully. {beat:0.5} Needs first. {beat:0.45} Then, {beat:0.1} if there's room, {beat:0.1} a want or two, {beat:0.2} {r:-4 p:-1}with a thankful heart.",
  gap=0.4)
H("r20", 2.0, sfx=[("close_bloom", 0.1)])  # the Ring Window closes; the rings settle back into frosty bark

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 2.8, seg="Act Two: The Steward Stripe", sfx=[("e4_stove", 0.0)])
# Turnip's Trading Post, toasty and glowing; a little stove crackles; the red COZY SCARF hangs on its hook;
# Sammy, still in his leaf, stands at the counter with Grandpa Moss beside him
L("b01", "SAMMY", "Mrs. Turnip, I'd like the cozy scarf, please. Grandpa says a faithful steward can use his coin for a real need.",
  say="Mrs. Turnip, {beat:0.1} I'd like the cozy scarf, please. {beat:0.4} Grandpa says a faithful steward {beat:0.1} can use his coin for a real need.",
  r=-4)
L("b02", "TURNIP", "Good choice, dear. One coin.", say="Good choice, dear. {beat:0.35} One coin.", gap=0.2)
H("b03", 2.6, sfx=[("glint", 0.3), ("cart_squeal", 0.9)])
# Sammy holds out his coin; through the window, Felix's tinsel cart rolls slowly past
L("b04", "FELIX", "Last chance, little buddy! Sparkle Swing 2.0! Today only! ...Again!",
  say="Last chance, little buddy! {beat:0.15} Sparkle Swing two point oh! {beat:0.2} {r:+6 p:+4}Today only! {beat:0.75} {r:-6 p:-3}Again!",
  fx="offscreen", gap=0.25)
L("b05", "SAMMY", "No thanks, Mr. Fox! Needs first!", say="No thanks, Mr. Fox! {beat:0.2} {r:+2 p:+6}Needs first!", r=4, p=4, gap=0.4)
L("b06", "TURNIP", "Before you pay, dear, let me see what's left of your old scarf.",
  say="Before you pay, dear, {beat:0.2} let me see what's left of your old scarf.", r=-2)
H("b07", 2.8, sfx=[("e4_leaf", 0.3), ("e4_yarn", 0.8)])
# Sammy pulls a tangled red wad of yarn from under his leaf; Mrs. Turnip turns it over in her leafy hands
L("b08", "TURNIP", "Hmm. Good wool. Strong. It isn't worn out, Sammy. It's only unraveled.",
  say="Hmm. {beat:0.45} Good wool. {beat:0.3} {r:-4 p:+2}Strong. {beat:0.55} {=} It isn't worn out, Sammy. {beat:0.3} {r:-4 p:+2}It's only unraveled.")
L("b09", "TURNIP", "A new scarf costs a coin. But mending this one... costs nothing at all, if you'll help me sort this yarn basket. It's been a mess since spring.",
  say="A new scarf costs a coin. {beat:0.4} But mending this one... {beat:1.0} {r:+2 p:+4}costs nothing at all, {beat:0.15} {=}if you'll help me sort this yarn basket. {beat:0.4} {r:-4 p:-2}It's been a mess since spring.",
  sfx=[("e4_basket_lift", 3.1)])
L("b10", "SAMMY", "Wait... WHAT?! I can be warm AND keep my coin?",
  say="Wait... {beat:0.25} {r:+8 p:+14}WHAT?! {beat:0.3} {=}{r:+4 p:+8}I can be warm AND keep my coin?", gap=0.4)
L("b11", "GRANDPA", "That's prudence, Sammy. Meet the need in the wisest way.",
  say="That's prudence, Sammy. {beat:0.45} Meet the need {beat:0.1} in the wisest way.", gap=0.3)
H("b12", 6.667, sfx=[("e4_yarn", 0.4), ("e4_yarn", 2.0), ("e4_needles", 3.4)])
# montage (4 bars of the fiddle-and-glockenspiel theme): Sammy sorts yarn into neat piles by color; Mrs. Turnip
# shows him, slowly, how to loop and knit
H("b13", 17.7)
# montage continues: Sammy begins to hum, then to sing softly as he works (audio: songs.py 'hum'); his voice fills
# the shop; the animal customers (a hedgehog, two rabbits) slow down; a field mouse stops counting oats to listen. Caption: ♪ (Sammy hums softly) ♪
L("b14", "TURNIP", "Sammy... where did you learn to sing like that?",
  say="Sammy... {beat:0.5} where did you learn to sing like that?", r=-8, p=-2, v=-1, gap=0.4)
L("b15", "SAMMY", "I just... do it. Doesn't everybody?", say="I just... {beat:0.3} do it. {beat:0.35} {r:+2 p:+6}Doesn't everybody?", r=-4, gap=0.45)
L("b16", "TURNIP", "No, dear. Not like that.", say="No, dear. {beat:0.65} {r:-6 p:-2}Not like that.", r=-6, gap=0.5)
H("b17", 3.0, sfx=[("shimmer", 0.3), ("sparkle", 1.0)])
# the finished scarf: Sammy's own red scarf, knitted whole again, now with one bright gold stripe across the middle
L("b18", "SAMMY", "A gold stripe!", r=4, p=12, gap=0.3)
L("b19", "TURNIP", "For a faithful little steward. I call it the Steward Stripe.",
  say="For a faithful little steward. {beat:0.45} I call it... {beat:0.25} the Steward Stripe.", sfx=[("badge", 3.6)], gap=0.45)
H("b20", 3.6, sfx=[("phone_ping", 0.3), ("shutter", 0.8), ("e4_slide_down", 1.3), ("e4_flop", 2.05)])
# outside: Glitz plops onto the Sparkle Swing 2.0 for a MagPics photo... and drops straight through to the ground;
# there's no seat, only a glittering frame (a short, soft fall; she's unhurt)
L("b21", "GLITZ", "Where's the SEAT?!", say="Where's the SEAT?!", r=-2, p=-4, gap=0.3)
L("b22", "FELIX", "Seat sold separately! Two coins!", say="Seat, sold separately! {beat:0.3} {r:+4 p:+4}Two coins!", sfx=[("tap_pencil", 0.0)])
L("b23", "GLAM", "Like it... want it... ...actually, kinda don't?",
  say="Like it... {beat:0.3} want it... {beat:0.85} {r:-8 p:-4}actually, {beat:0.1} kinda don't?", sfx=[("shutter", 0.0)], gap=0.5)
H("b24", 1.8, sfx=[("shop_bell", 0.2), ("e4_gust", 0.25)])  # the bell jingles; Hazel and Benny tumble in out of the cold
L("b25", "HAZEL", "Sammy! Your scarf! And a gold stripe! Is it... color-coded?",
  say="Sammy! {beat:0.15} Your scarf! {beat:0.2} {r:+4 p:+6}And a gold stripe! {beat:0.45} {=}{r:-6 p:+4}Is it... {beat:0.3} color-coded?")
L("b26", "SAMMY", "It's a Steward Stripe! And I still have my coin!",
  say="It's a Steward Stripe! {beat:0.25} {r:+4 p:+6}And I still have my coin!", sfx=[("glint", 2.2)])
L("b27", "BENNY", "Wait. You got warm AND kept the coin? That's a BEAN-iant deal. Mrs. Turnip, do you mend goggles?",
  say="Wait. {beat:0.3} You got warm AND kept the coin? {beat:0.35} {r:+4 p:+6}That's a Bean-yunt deal. {beat:0.55} {=}Mrs. Turnip, {beat:0.1} do you mend goggles?")
L("b28", "TURNIP", "Only on Tuesdays, dear.", say="Only on Tuesdays, {beat:0.1} dear.", r=-6, p=-2, gap=0.5)
H("b29", 2.4, sfx=[("glint", 0.6)])  # Sammy, snug in his striped scarf, laughs and holds up his coin, still safe
L("b30", "SAMMY", "Grandpa, can I say thank you to God? Right here?",
  say="Grandpa, {beat:0.15} can I say thank you to God? {beat:0.3} Right here?", r=-6, p=-2)
L("b31", "GRANDPA", "Best place there is.", r=-6, gap=0.5)
L("b32", "SAMMY", "Dear God, thank You for my scarf, and for Mrs. Turnip, and for manna, even though I've never tried any. And thank You for not letting me buy a swing with no seat. Amen.",
  say="Dear God, {beat:0.3} thank You for my scarf, {beat:0.15} and for Mrs. Turnip, {beat:0.15} and for manna, {beat:0.15} even though I've never tried any. {beat:0.55} And thank You for not letting me buy a swing with no seat. {beat:0.45} Amen.",
  r=-8, p=-2, v=-1)
L("b33", "TURNIP", "Amen!", say="Ah-men!", r=-2, p=2, gap=0.15)
L("b34", "GRANDPA", "Amen.", r=-8, p=-2, gap=0.5)
H("b35", 1.6, sfx=[("e4_stove", 0.0)])  # the shop glows; the stove crackles; Sammy tucks his chin into his warm scarf

# ───────────────────────── THE OWL'S DEEP DIVE ─────────────────────────
H("o00", 2.6, seg="The Owl's Deep Dive: The Pyramid That Wasn't", sfx=[("e4_stove", 0.0), ("pages", 1.4)])
# Little Oak College Library, a fire glowing in a stone hearth; Professor Hoot in a wingback chair, a book on her lap
L("o01", "OWL", "Ah, there you are! I've been saving you a perch. Big kids and grown-ups, let's go deeper. Sprouts, stay cozy, because a desert animal with a secret lunchbox is on its way.",
  say="Ah, {beat:0.1} there you are! {beat:0.2} I've been saving you a perch. {beat:0.45} Big kids and grown-ups, {beat:0.1} let's go deeper. {beat:0.45} {r:+4 p:+4}Sprouts, stay cozy, {beat:0.1} because a desert animal with a secret lunchbox {beat:0.1} is on its way.")
L("o02", "OWL", "In 1943, the psychologist Abraham Maslow proposed that human needs come in a rough order: first physical needs like food, water, and warmth; then safety; then love and belonging; then esteem; and finally what he called \"self-actualization,\" becoming all you can be.",
  say="In nineteen forty-three, {beat:0.15} the psychologist Abraham Maslow {beat:0.1} proposed that human needs come in a rough order: {beat:0.4} first, physical needs, {beat:0.1} like food, water, and warmth; {beat:0.3} then safety; {beat:0.3} then love and belonging; {beat:0.3} then esteem; {beat:0.35} and finally {beat:0.1} what he called self-actualization, {beat:0.2} becoming all you can be.",
  sfx=[("pages", 0.2)])
H("o03", 2.8)  # SOURCE CARD (text only, no portrait): Abraham H. Maslow, "A Theory of Human Motivation," Psychological Review, 1943; the five levels in words
L("o04", "OWL", "You've probably seen it drawn as a pyramid. Myth or fact? \"Maslow drew the pyramid.\"",
  say="You've probably seen it drawn as a pyramid. {beat:0.45} {r:+4 p:+4}Myth or fact? {beat:0.45} {=}Maslow drew the pyramid.",
  sfx=[("e4_stone", 0.6), ("ding", 2.9)])
P("o05", 2.0, "Myth or fact?")  # the pyramid graphic, with a big question mark on top
L("o06", "OWL", "Myth! Maslow described his levels in words; the famous pyramid was drawn by others, years later.",
  say="Myth! {beat:0.4} Maslow described his levels in words; {beat:0.2} the famous pyramid was drawn by others, {beat:0.1} years later.",
  sfx=[("stamp", 0.05)])
L("o07", "OWL", "And later research suggests people pursue several needs at once. A family with very little money can still be rich in love and meaning.",
  say="And later research suggests {beat:0.1} people pursue several needs at once. {beat:0.5} {r:-4 p:-2}A family with very little money {beat:0.1} can still be rich in love and meaning.")
H("o08", 2.6, sfx=[("pages", 0.2)])  # SOURCE CARD: Bridgman, Cummings & Ballard, "Who Built Maslow's Pyramid?", AMLE, 2019
L("o09", "OWL", "Economists add one more insight. Needs can be met. But wants? Wants are unlimited. Satisfy one, and three more appear. That leads us straight to next episode's big idea: scarcity.",
  say="Economists add one more insight. {beat:0.4} Needs can be met. {beat:0.35} But wants? {beat:0.45} {r:-4 p:+2}Wants are unlimited. {beat:0.4} {=}Satisfy one, {beat:0.15} {r:+4 p:+4}and three more appear. {beat:0.5} {=}That leads us straight to next episode's big idea: {beat:0.3} {r:-4}scarcity.")
L("o10", "OWL", "Oaks, a practical habit: before replacing something, ask, \"Can it be repaired?\" Mending, fixing, and maintaining are among the most powerful and least celebrated money skills there are. Generations before us knew it well.",
  say="Oaks, {beat:0.15} a practical habit: {beat:0.2} before replacing something, ask, {beat:0.25} {p:+4}Can it be repaired? {beat:0.5} {=}Mending, {beat:0.08} fixing, {beat:0.08} and maintaining {beat:0.1} are among the most powerful {beat:0.1} and least celebrated money skills there are. {beat:0.45} {r:-4 p:-2}Generations before us knew it well.")
L("o11", "OWL", "And now, Sprouts! A camel's hump isn't full of water. It's full of fat! When food is scarce, the camel's body uses that fat for energy. A built-in lunchbox for the desert!",
  say="And now, Sprouts! {beat:0.4} A camel's hump {beat:0.1} isn't full of water. {beat:0.4} {r:+4 p:+6}It's full of fat! {beat:0.45} {=}When food is scarce, {beat:0.1} the camel's body uses that fat for energy. {beat:0.45} {r:+4 p:+6}A built-in lunchbox for the desert!")
H("o12", 3.4, sfx=[("zip", 0.5), ("e4_peek", 1.4), ("ting", 2.4)])
# an animated camel unzips its hump like a lunchbox, peeks inside, and nods, satisfied

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.4, seg="Steward Challenge", sfx=[("badge", 0.4), ("e4_paperbag", 1.4)])
# Hazel holds two paper grocery bags: one stamped with a house (NEED), one with a star (WANT)
L("k01", "HAZEL", "Steward Challenge! It's the Need-or-Want Game!",
  say="Steward Challenge! {beat:0.3} It's the {r:-4 p:+6}Need-or-Want Game!", r=2)
L("k02", "SAMMY", "When I want to buy something this week, I will stop and ask, \"Is this a need, or a want?\"",
  say="When I want to buy something this week, {beat:0.15} I will stop and ask, {beat:0.25} {r:-4 p:+4}Is this a need, {beat:0.15} or a want?")
H("k03", 2.8)  # WHEN I want to buy something, I WILL ask: "Is this a need or a want?"
L("k04", "HAZEL", "And with a grown-up, sort your family's grocery list into needs and wants. The sorting chart is on page four of your Steward's Seed Journal.",
  say="And with a grown-up, {beat:0.1} sort your family's grocery list into needs and wants. {beat:0.4} The sorting chart is on page four {beat:0.1} of your Steward's Seed Journal.",
  sfx=[("e4_paperbag", 1.6)])
L("k05", "SAMMY", "Bonus points if you find something to mend instead of replace! Steward Stripe!",
  say="Bonus points if you find something to mend {beat:0.1} instead of replace! {beat:0.45} {r:+4 p:+8}Steward Stripe!", sfx=[("sparkle", 3.9)], gap=0.5)

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.2, seg="Seed Recap", sfx=[("acorn_pop", 1.5)])  # the acorn board; Grandpa Moss taps the first acorn... very... slowly
L("q01", "GRANDPA", "Seed... Recap. Question... one...",
  say="Seed... {beat:0.7} Recap. {beat:1.0} Question... {beat:0.9} one...", r=-12, gap=0.15)
L("q02", "SAMMY", "Grandpa, we only have thirty seconds!", say="Grandpa, {beat:0.08} we only have thirty seconds!", r=10, p=8, gap=0.3)
L("q03", "GRANDPA", "...Water. Need, or want?", say="Water. {beat:0.45} Need, {beat:0.2} or want?", r=-8, pre=0.5)
P("q04", 2.0, "Need, or want?")
L("q05", "GRANDPA", "A need.", sfx=[("correct", 0.0)], gap=0.5)
L("q06", "GRANDPA", "Question two. Light-up boots that play a song?",
  say="Question two. {beat:0.3} Light-up boots {beat:0.1} that play a song?", sfx=[("acorn_pop", 0.0)])
P("q07", 2.0, "Need, or want?")
L("q08", "GRANDPA", "A want. Warm boots are the need; the lights and music are extras.",
  say="A want. {beat:0.4} Warm boots are the need; {beat:0.2} the lights and music are extras.", sfx=[("correct", 0.0)], gap=0.5)
L("q09", "GRANDPA", "Question three. What did God send His people every morning in the wilderness?",
  say="Question three. {beat:0.3} What did God send His people every morning {beat:0.1} in the wilderness?", sfx=[("acorn_pop", 0.0)])
P("q10", 2.0, "What did God send?")
L("q11", "GRANDPA", "Manna. Bread from heaven. And their clothes didn't wear out.",
  say="Manna. {beat:0.3} Bread from heaven. {beat:0.4} And their clothes didn't wear out.", sfx=[("correct", 0.0)], gap=0.5)
L("q12", "GRANDPA", "And a Seed from the Past, from our very first visit. Who owns everything in the whole world?",
  say="And a Seed from the Past, {beat:0.1} from our very first visit. {beat:0.45} Who owns everything {beat:0.1} in the whole world?", sfx=[("acorn_pop", 0.0)])
P("q13", 2.0, "Who owns everything?")
L("q14", "GRANDPA", "God does. \"The earth is the LORD's.\"",
  say="God does. {beat:0.45} {r:-8 p:-2}The earth is the Lord's.", sfx=[("correct", 0.0)], gap=0.4)
L("q15", "SAMMY", "Fifty-eight seconds. New record!", say="Fifty-eight seconds. {beat:0.3} {r:+6 p:+8}New record!", sfx=[("stopwatch", 0.0)], gap=0.6)

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 51.0, seg="Memory Verse Song")  # 6/8 lullaby in G, dotted quarter = 72 (audio built by songs.py)

# ───────────────────────── OPEN LOOP, NEXT TIME & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 2.6, seg="Next Time & Grown-Ups' Moment", sfx=[("crickets", 0.0)])
# night: Hazel's tidy home in a hollow branch, color-coded jars lining the walls; she sits at her desk under a lantern,
# her clipboard covered in crossed-out math; two coins sit in front of her
L("e01", "HAZEL", "A costume for the Harvest Parade: two coins. A thank-you gift for Grandpa: two coins. Wildflower seeds for the Old Oak: two coins.",
  say="A costume for the Harvest Parade: {beat:0.15} two coins. {beat:0.35} A thank-you gift for Grandpa: {beat:0.15} two coins. {beat:0.35} Wildflower seeds for the Old Oak: {beat:0.15} two coins.",
  r=2, p=-2, v=-2, sfx=[("e4_scribble", 2.0), ("e4_scribble", 4.7), ("e4_scribble", 7.4)])
L("e02", "HAZEL", "Six coins of plans... and two coins of coins.",
  say="Six coins of plans... {beat:0.5} {r:-8 p:-4}and two coins of coins.", r=-6, pre=0.6, gap=0.2)
H("e03", 3.0, sfx=[("e4_erase", 0.2), ("e4_scribble", 1.0), ("e4_erase", 1.6), ("e4_snap", 2.4)])
# she erases; adds again; erases again; her pencil snaps
L("e04", "HAZEL", "Okay, okay, okay. Deep breath. Why is there never enough?",
  say="Okay, okay, okay. {beat:0.3} Deep breath. {beat:1.3} {r:-8 p:-4 v:-3}Why is there never enough?",
  r=4, sfx=[("e4_inhale", 1.85)], gap=2.2)  # the gap holds on Hazel staring at her two coins (a bassoon asks the question)
# NEXT TIME teaser (about 14 s): glimpses of Episode 5, "Scarcity: Why We Can't Have Everything"
H("e05", 1.0, sfx=[("pop", 0.1)])  # ON-SCREEN: the NEXT TIME on LITTLE OAK banner swoops in over Hazel's lantern
L("n01", "SAMMY", "Next time on Little Oak... too many wants, and one very worried squirrel!",
  say="{r:-6 p:-2}Next time on Little Oak... {beat:0.3} {=}too many wants, {beat:0.15} {r:+4 p:+6}and one very worried squirrel!",
  gap=0.2)  # glimpses: Hazel's thought bubbles crowd her head, she breathes into a paper bag; Mrs. Turnip's ten acorns and fifteen want cards
L("n02", "HAZEL", "Nobody can see. Nobody can know...",
  say="Nobody can see. {beat:0.3} Nobody can know...", r=-6, p=-2, fx="whisper", gap=0.3)  # glimpse: dusk under the willow, two small paws bury two coins; a pinecone on top
L("n03", "SAMMY", "Why can't we have... EVERYTHING?",
  say="{r:-6}Why can't we have... {beat:0.3} {r:+4 p:+8}everything?", gap=0.2)  # glimpse: an old flour barrel with one last handful of flour in a clay bowl (Ring Window watercolor, objects only); Sammy to camera
H("n04", 2.4, sfx=[("sparkle", 0.2)])  # TITLE: Scarcity: Why We Can't Have Everything
H("e06", 1.6, sfx=[("clack", 0.7)])  # the library hearth; Professor Hoot looks up from her book
L("e07", "OWL", "Grown-ups, telling needs from wants may be the most useful sorting skill a child can learn, and most of us are still practicing it ourselves.",
  say="Grown-ups, {beat:0.15} telling needs from wants {beat:0.1} may be the most useful sorting skill a child can learn, {beat:0.3} {r:-2 p:+2}and most of us are still practicing it ourselves.")
L("e08", "OWL", "If Little Oak is helping your household practice together, please consider subscribing, and sharing it with a family who would enjoy it too. Little by little, faithful and true...",
  say="If Little Oak is helping your household practice together, {beat:0.15} please consider subscribing, {beat:0.1} and sharing it with a family who would enjoy it too. {beat:0.5} {r:-6 p:-2}Little by little, {beat:0.15} faithful and true...",
  gap=0.25)
L("e09", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── END ─────────────────────────
H("z00", 9.0, seg="End")
# Sammy asleep in his nest, wrapped snugly in his striped scarf; moonlight glints off the gold stripe; fade to the
# Little Oak oak-leaf logo
