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

Fun pass (January 2027, STANDARDS.md §0; see the FUN FORMULA block in the script). Unchanged beats keep their ids (the
animation exists); new beats have letter suffixes (c00a, a18a, b08a...), and the new tag is x00-x05. The story now:
  - SHOCK OPEN (c00-c00d): frame one, Sammy toboggans straight at us on a frosted leaf down an iced branch, ski-jumps
    over the camera and frosts the lens; a wingtip wipes a peephole: "Oops! Sorry!" Then the unravelling as before.
  - ACT ONE SET-PIECE (a18a-a18n): Benny's BEAN-iant "shiny scarf" of frozen dewdrops: one string, then a collar as big
    as a lampshade that rings like a wind chime when Sammy shivers (JOYFUL LAUGHTER 1, a18h-a18j), then the sun melts
    it all. The flip: Hazel's plain bushy tail is the cozy thing.
  - THE TWIST (b08a-b08d): the rest of the scarf is not lost. The little spider from the cold open has wound up every
    inch of it and rolls a yarn ball taller than Sammy into the shop. Clues: her thumbs-up (c04), her winding (a02a),
    the ball rolling past the window (b03).
  - RULE OF THREE: Felix's "Sparkle Swing 2.0!" pitch (c07, b04), flipped by Sammy with a toy kazoo: "Sammy's Scarf
    2.0! Same old scarf! Brand-new stripe! Still only... ZERO coins!" (b19b). Also Felix's cold nose: he flicks off
    an icicle (c07a), a longer one as he boasts "Who needs a scarf?" (b05a), and exits "Cold-cold-cold!" (b23d).
  - IRONY / PARADOX: the shiny one leaves you cold, the cozy one makes you shine. The "new and improved" swing has
    less (no seat), the old scarf is the real upgrade, and the seller can't sit on his own swing: Felix's Fast EXIT is
    a sled with no seat, so he toboggans off on his own tail (b23a-b23d).
  - Series gags, fresh punches: Grandpa's shortcut is frozen shut (a11a-a11b); Hazel counts Sammy's shivers (a02b);
    Benny's BEAN-iant idea (a18a); Felix's Fast EXIT on a seatless sled (b23b-b23d); Professor Hoot's books (o09a);
    Glitz and Glam: "Like it... want it... NEED it!" (b34b-b34d), then JOYFUL LAUGHTER 2 (b34g-b34i). Mrs. Turnip
    reminds Felix he still owes her a coin from Episode 2 (b23a).
  - TAG "Moonlight Surprise" (x00-x05), starring Sammy and the spider: eight tiny socks, four thumbs up, "Both!"
  - Laughter, "Wheee!" and shivers are voiced lines; overlapping laughs use pre=-0.6.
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
# SHOCK OPEN: frame one is already at full speed. No fade-in, no establishing shot.
H("c00", 0.5, seg="Cold Open", sfx=[("e4_toboggan", 0.0), ("e4_frost", 0.1)])
#   CHANGED (was 1.2 s: frosty dawn, Sammy zooms in). FRAME ONE: low and head-on, full speed: Sammy toboggans straight
#   at us on a curled, frosted oak leaf down the Old Oak's long iced branch, frost spraying off both sides, red scarf
#   streaming, every leaf in Little Oak silvered behind him.
L("c00a", "SAMMY", "WHEEEEE!", say="Wheeeeeee!", r=8, p=10, gap=0.0)  # NEW: the first line lands at 0.5 s
H("c00b", 1.4, sfx=[("swoop", 0.0), ("e4_frost_lens", 0.35)])
#   NEW. The branch's curled tip flips him up and OVER the camera like a ski jump (his cream tummy and the streaming
#   scarf sail overhead), and the spray of frost he kicks up hits the "lens": soft white frost ferns creep across the
#   whole screen in half a second, like breath on a cold window (a soft spread, never a flash). Silence.
H("c00c", 1.0, sfx=[("e4_squeak", 0.1), ("e4_squeak", 0.5)])
#   NEW. Squeak, squeak: from the other side of the glass a little wingtip wipes a round peephole in the frost, and one
#   of Sammy's big eyes peers in at us, blinking.
L("c00d", "SAMMY", "Oops! Sorry! ...Frosty mornings are the BEST!", say="Oops! {beat:0.1} Sorry! {beat:0.4} {r:+4 p:+6}Frosty mornings are the best!",
  sfx=[("e4_squeak", 1.0)], gap=0.2)
#   NEW (Sammy's fourth-wall aside). "Sorry!" with a sheepish grin through the peephole; then he wipes it bigger, beams
#   in at us on "the BEST!", and pops out of sight; the frost on the lens melts away in a few drips as the wood
#   comes back into view, Sammy already zooming off between the silvered trunks. (The leaf he rode is his shawl in a00.)
L("c01", "SAMMY", "Watch this! Triple loop-de—",
  say="{r:+6 p:+6}Watch this! {beat:0.2} {r:+10 p:+10}Triple loop de",
  gap=0.0, sfx=[("swish", 1.3)])
#   CHANGED (line trimmed: "Wheee! Frosty mornings are the BEST!" moved into c00a/c00d). Picture as before: Sammy zooms
#   between the frosty branches, scarf streaming, and swings up into his loop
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
H("c07a", 1.5, sfx=[("e4_icicle", 0.15), ("e4_flick", 1.0)])
#   NEW (Felix's icicle nose, 1 of 3). Felix holds his big showman grin in the frost, in his thin striped vest and straw
#   boater (no scarf, no coat)... a tiny icicle grows on the tip of his nose, tink. Without dropping the grin, he flicks
#   it off, ping.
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
# the Old Oak, frosty morning: Sammy arrives wrapped in a big dry leaf like a shawl (the leaf he tobogganed on in the
# cold open); Hazel has her clipboard; Benny is sketching in a notebook
L("a01", "BENNY", "Sammy! Why are you wearing a leaf?", say="Sammy! {beat:0.2} Why are you wearing a... {beat:0.2} leaf?", r=2, pre=0.3)
L("a02", "SAMMY", "Fashion. (Ah-CHOO!) And because my scarf is now a spiderweb.",
  say="{r:-6 p:+4}Fashion. {beat:0.45} {r:+4 p:+10}Ahh-CHOO! {beat:0.5} {=}{r:-8 p:-3}And because my scarf is now a spiderweb.",
  sfx=[("e4_leaf", 1.4)], gap=0.5)
H("a02a", 2.6, sfx=[("e4_tiptoe", 0.1), ("e4_yarn", 1.2)])
#   NEW (the twist's first clue; nobody in the story sees it). Cutaway, far off in the frosty wood at the end of the
#   giant red yarn web: the little spider from c04 ties the loose end of yarn round her middle and walks backwards along
#   the strand, rolling the yarn up as she goes. Her ball is the size of a pea... then a cherry. Busy, pleased.
L("a02b", "HAZEL", "Forty-seven shivers. Not that I'm counting. ...I'm counting.",
  say="Forty-seven shivers. {beat:0.3} Not that I'm counting. {beat:0.7} {r:-6 p:-2}I'm counting.",
  pre=0.4, sfx=[("e4_chatter", -0.4), ("tap_pencil", 1.0)], gap=0.4)
#   NEW (series gag, fresh punch). Back at the Old Oak: Sammy shivers all over inside his leaf (chatter); Hazel makes a
#   tick on her clipboard, and another when he shivers again mid-line; on "I'm counting." she looks straight at us.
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
  say="Eleven. {beat:0.3} And I NEED all of them. {beat:1.6} Okay... {beat:0.3} I see the problem.",
  sfx=[("flip", 2.4)], gap=0.45)
H("a11a", 2.0, sfx=[("e4_knock", 0.2), ("e4_knock", 0.5), ("e4_knock", 0.8), ("e4_thaw", 1.2)])
#   NEW (series gag, fresh punch: Grandpa's "Shortcut." For once it fails). Knock, knock, knock: at the foot of the Old
#   Oak the little knothole door of his root-slide (Episode 1) rattles from inside, frozen shut under a thick crust of
#   frost; a puff of frost dust, a wobbling icicle. The kids turn and stare at it.
L("a11b", "GRANDPA", "Mm. Shortcut's frozen. ...Long way, then.",
  say="Mm. {beat:0.3} Shortcut's frozen. {beat:0.6} Long way, then.", fx="muffled", r=-4, gap=0.5)
#   NEW: muffled, from inside the tree, perfectly calm (a12: he arrives the long way round)
H("a12", 5.4, sfx=[("e4_shuffle", 0.1), ("e4_shuffle", 2.4)])
# Grandpa Moss shuffles up round the vast trunk (the long way), a long woolly muffler wound around his neck (he has been
# arriving for a while)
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
# ACT ONE SET-PIECE: the Dewdrop Scarf (escalation of three, the third flipped). One held, readable two-shot: no cutting
L("a18a", "BENNY", "Then why choose? I've got a BEAN-iant idea! A SHINY scarf!",
  say="Then why choose? {beat:0.3} {r:+4 p:+6}I've got a bean-yunt idea! {beat:0.2} A shiny scarf!", r=2,
  sfx=[("bulbs", 1.4)], gap=0.2)  # NEW: he snaps his sketchbook shut, goggles down
H("a18b", 3.2, sfx=[("e4_bead", 0.5), ("e4_bead", 0.9), ("e4_bead", 1.3), ("e4_bead", 1.7), ("sparkle", 2.5)])
#   NEW. Quick as a jeweller, Benny pulls a thread from his cap, plucks round frozen dewdrops off the frosty grass and
#   strings them (tink, tink, tink), then drapes the string loosely round Sammy's neck, over the leaf. The ice beads
#   catch the sun like diamonds. (Round beads only: nothing pointed near his neck.)
L("a18c", "SAMMY", "Ooh! Shiny! ...And c-c-cold.", say="Ooh! {beat:0.1} Shiny! {beat:0.6} {r:-8 p:-2}And cuh-cuh-cold.",
  sfx=[("e4_chatter", 1.5)], gap=0.3)
L("a18d", "BENNY", "Needs MORE shiny!", say="Needs more shiny!", r=4, p=4, gap=0.1)
H("a18e", 3.0, sfx=[("e4_bead", 0.2), ("e4_bead", 0.5), ("e4_bead", 0.8), ("e4_bead", 1.1), ("e4_bead", 1.4), ("e4_chime", 2.0)])
#   NEW. String after string after string: Benny keeps adding rows until Sammy wears a glittering collar of ice beads as
#   big as a lampshade, only his eyes and beak peeking over the top. He shivers, and the whole collar rings like a wind
#   chime.
L("a18f", "SAMMY", "It's sh-sh-shiny... but it's c-c-c-COLD!", say="It's shuh-shuh-shiny... {beat:0.3} but it's cuh-cuh-cuh-cold!",
  sfx=[("e4_chime", 0.0)], gap=0.2)
H("a18g", 2.2, sfx=[("e4_chime_tune", 0.1)])
#   NEW. He notices the chime... shivers on purpose... and shivers out a little tune on his collar, ting-ting, ting-ting,
#   ting-ting-ting, eyebrows bouncing, delighted with himself. Benny's jaw drops; Hazel's pencil stops in mid-air.
# JOYFUL LAUGHTER 1: they laugh together; Sammy's giggles ring the collar, which makes them all laugh harder
L("a18h", "SAMMY", "Hee hee hee!", say="Hee hee hee hee!", sfx=[("e4_chime", 0.2)], gap=0.0)  # NEW: giggling, ringing
L("a18i", "BENNY", "Ha ha ha ha!", say="Ha ha ha ha ha!", pre=-0.6, gap=0.0)  # NEW: doubled over, his cap falls off
L("a18j", "HAZEL", "Hee hee hee hee!", pre=-0.7, gap=0.4)  # NEW: into her clipboard; Grandpa's shell garden shakes with a silent chuckle
H("a18k", 2.6, sfx=[("e4_melt", 0.3), ("e4_drip", 1.2), ("e4_drip", 1.5), ("e4_drip", 1.8)])
#   NEW (the flip). The sun slides out from behind a cloud. The whole dazzling collar melts at once: drip... drip...
#   plink, plink, plink, into a little puddle at Sammy's feet, leaving one bare, droopy thread round his neck. (The
#   water runs off his leaf; he stays dry.)
L("a18l", "SAMMY", "Shiny... all gone.", say="Shiny... {beat:0.5} {r:-6 p:-4}all gone.", r=-6, gap=0.4)
H("a18m", 2.2, sfx=[("e4_fluff", 0.4)])
#   NEW. Hazel tucks her pencil behind her ear, sits beside him and wraps her big bushy tail round him like a blanket.
#   His shivering stops at once; his eyes close in bliss.
L("a18n", "SAMMY", "Ohhh. THAT'S cozy.", say="Ohhh. {beat:0.3} That's cozy.", r=-8, p=-2, gap=0.5)
#   NEW: plain beats shiny (true to life: squirrels wrap their tails round themselves to keep warm)
L("a19", "GRANDPA", "Mm-hmm. Then let's sort it out. Hazel, you love sorting.",
  say="Mm hmm. {beat:0.35} Then let's sort it out. {beat:0.45} Hazel, {beat:0.1} you love sorting.", pre=0.5, gap=0.25)
L("a20", "HAZEL", "I LOVE sorting!", say="I LOVE sorting!", r=8, p=16, pre=0.35, gap=0.3, sfx=[("e4_gasp", -0.35)])
#   (picture note, fun pass: she springs up with joy and her tail whips away from Sammy, who shivers again: brrr)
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
#   (picture note, fun pass, a callback chuckle: as the diamond-studded scarf sparkles, Sammy remembers the dewdrop
#   collar and gives one big full-body shiver, brrr; Benny quietly slips his sketchbook behind his back)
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
L("r19", "GRANDPA", "Prudence means choosing wisely and carefully. Needs come first. And then, if there's room, a want or two... with a thankful heart.",
  say="Prudence means choosing wisely and carefully. {beat:0.5} Needs come first. {beat:0.4} And then, if there's room, a want or two... {beat:0.2} with a thankful heart.",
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
# Sammy holds out his coin; through the window, Felix's tinsel cart rolls slowly past. (Fun pass, picture only: the
# twist's third clue, for a second watch: far behind the cart, a red ball of yarn as big as a pumpkin rolls along the
# lane on eight tiny legs.)
L("b04", "FELIX", "Last chance, little buddy! Sparkle Swing 2.0! Today only! ...Again!",
  say="Last chance, little buddy! {beat:0.15} Sparkle Swing two point oh! {beat:0.2} {r:+6 p:+4}Today only! {beat:0.75} {r:-6 p:-3}Again!",
  fx="offscreen", gap=0.25)
L("b05", "SAMMY", "No thanks, Mr. Fox! Needs first!", say="No thanks, Mr. Fox! {beat:0.2} {r:+2 p:+6}Needs first!", r=4, p=4, gap=0.4)
L("b05a", "FELIX", "Suit yourself! Who needs a scarf? I've got STYLE!",
  say="Suit yourself! {beat:0.2} Who needs a scarf? {beat:0.3} {r:+4 p:+4}I've got style!", fx="offscreen",
  sfx=[("e4_icicle", 2.5), ("e4_flick", 3.2)], gap=0.4)
#   NEW (Felix's icicle nose, 2 of 3). Through the frosty window, rolling on: he tips his boater with a flourish... an
#   icicle grows on his nose, longer this time (tink); he flicks it off, grin a little wobblier now (ping), teeth giving
#   one tiny chatter as he rolls out of sight.
L("b06", "TURNIP", "Before you pay, dear, let me see what's left of your old scarf.",
  say="Before you pay, dear, {beat:0.2} let me see what's left of your old scarf.", r=-2)
H("b07", 2.8, sfx=[("e4_leaf", 0.3), ("e4_yarn", 0.8)])
# Sammy pulls a tangled red wad of yarn from under his leaf; Mrs. Turnip turns it over in her leafy hands
L("b08", "TURNIP", "Hmm. Good wool. Strong. It isn't worn out, Sammy. It's only unraveled.",
  say="Hmm. {beat:0.45} Good wool. {beat:0.3} {r:-4 p:+2}Strong. {beat:0.55} {=} It isn't worn out, Sammy. {beat:0.3} {r:-4 p:+2}It's only unraveled.")
# THE TWIST: the rest of the scarf isn't lost. The little spider has wound up every inch of it.
L("b08a", "SAMMY", "But the rest of it is still out in the woods... in a giant web!",
  say="But the rest of it is still out in the woods... {beat:0.3} {r:+4 p:+6}in a giant web!", r=-2, gap=0.3)
H("b08b", 5.6, sfx=[("e4_tap", 0.1), ("e4_tap", 0.45), ("e4_tap", 0.8), ("shop_bell", 1.5), ("e4_gust", 1.55),
                    ("e4_roll", 2.5), ("e4_bump", 4.7)])
#   NEW: THE TWIST. Tap... tap... tap, very low on the door. Everyone turns. The bell jingles and the door swings open on
#   the frosty lane: nobody there. A beat. Then, bump, over the doorstep rolls an ENORMOUS, perfect ball of red yarn,
#   taller than Sammy, trundling slowly across the floorboards (hold the wide: the whole shop watches it roll), and it
#   comes to rest against the counter with a soft bump. From behind it pops the little spider, puffing, and gives a
#   thumbs-up. (Second-watch clues: her thumbs-up at the web, c04; her winding, a02a; the ball passing the window, b03.)
L("b08c", "SAMMY", "The little spider! You wound up my WHOLE scarf?!",
  say="The little spider! {beat:0.3} {r:+6 p:+10}You wound up my whole scarf?!", r=2, p=4, gap=0.2)
H("b08d", 1.6, sfx=[("e4_pat", 0.3), ("e4_pat", 0.55)])
#   NEW. The spider nods proudly, pats the ball with two legs and wipes her brow with two more (still puffing)
L("b09", "TURNIP", "A new scarf costs a coin. But mending this one... costs nothing at all, if you'll help me sort this yarn basket. It's been a mess since spring.",
  say="A new scarf costs a coin. {beat:0.4} But mending this one... {beat:1.0} {r:+2 p:+4}costs nothing at all, {beat:0.15} {=}if you'll help me sort this yarn basket. {beat:0.4} {r:-4 p:-2}It's been a mess since spring.",
  sfx=[("e4_basket_lift", 3.1)])
L("b10", "SAMMY", "Wait... WHAT?! I can be warm AND keep my coin?",
  say="Wait... {beat:0.25} {r:+8 p:+14}WHAT?! {beat:0.3} {=}{r:+4 p:+8}I can be warm AND keep my coin?", gap=0.4)
L("b11", "GRANDPA", "That's prudence, Sammy. Meet the need in the wisest way.",
  say="That's prudence, Sammy. {beat:0.45} Meet the need {beat:0.1} in the wisest way.", gap=0.3)
H("b12", 6.667, sfx=[("e4_yarn", 0.4), ("e4_yarn", 2.0), ("e4_needles", 3.4)])
# montage (4 bars of the fiddle-and-glockenspiel theme): Sammy sorts yarn into neat piles by color; Mrs. Turnip
# shows him, slowly, how to loop and knit, unwinding the spider's big ball. (Fun pass, picture only: on the counter the
# little spider knits too, with eight tiny needles at once, four times as fast as Mrs. Turnip.)
H("b13", 17.7)
# montage continues: Sammy begins to hum, then to sing softly as he works (audio: songs.py 'hum'); his voice fills
# the shop; the animal customers (a hedgehog, two rabbits) slow down; a field mouse stops counting oats to listen (fun
# pass, picture only: she loses count, blinks, and starts again from one). Caption: ♪ (Sammy hums softly) ♪
L("b14", "TURNIP", "Sammy... where did you learn to sing like that?",
  say="Sammy... {beat:0.5} where did you learn to sing like that?", r=-8, p=-2, v=-1, gap=0.4)
L("b15", "SAMMY", "I just... do it. Doesn't everybody?", say="I just... {beat:0.3} do it. {beat:0.35} {r:+2 p:+6}Doesn't everybody?", r=-4, gap=0.45)
L("b16", "TURNIP", "No, dear. Not like that.", say="No, dear. {beat:0.65} {r:-6 p:-2}Not like that.", r=-6, gap=0.5)
H("b17", 3.0, sfx=[("shimmer", 0.3), ("sparkle", 1.0)])
# the finished scarf: Sammy's own red scarf, knitted whole again, now with one bright gold stripe across the middle
L("b18", "SAMMY", "A gold stripe!", r=4, p=12, gap=0.3)
L("b19", "TURNIP", "For a faithful little steward. I call it the Steward Stripe.",
  say="For a faithful little steward. {beat:0.45} I call it... {beat:0.25} the Steward Stripe.", sfx=[("badge", 3.6)], gap=0.45)
# THE RULE OF THREE, flipped: Felix's "Sparkle Swing 2.0!" pitch (c07, b04), now Sammy's, for an OLD scarf
H("b19a", 1.6, sfx=[("e4_kazoo", 0.05)])
#   NEW. Sammy grabs a toy kazoo off Mrs. Turnip's shelf and toots Felix's fanfare (the same tune as c06), then puts it
#   back and strikes a showman's pose
L("b19b", "SAMMY", "Sammy's Scarf 2.0! Same old scarf! Brand-new stripe! Still only... ZERO coins!",
  say="Sammy's Scarf two point oh! {beat:0.2} Same old scarf! {beat:0.15} Brand-new stripe! {beat:0.4} {r:-4 p:-2}Still only... {beat:0.35} {r:+4 p:+8}zero coins!",
  r=4, p=2, sfx=[("e4_claps", 5.4)], gap=0.5)
#   NEW: twirling like a model, presenting the scarf with both wings in his best Felix voice; on "ZERO coins!" the
#   little spider on the counter applauds with all eight feet (pitter-pat) and Mrs. Turnip chuckles
H("b20", 3.6, sfx=[("phone_ping", 0.3), ("shutter", 0.8), ("e4_slide_down", 1.3), ("e4_flop", 2.05)])
# outside: Glitz plops onto the Sparkle Swing 2.0 for a MagPics photo... and drops straight through to the ground;
# there's no seat, only a glittering frame (a short, soft fall; she's unhurt)
L("b21", "GLITZ", "Where's the SEAT?!", say="Where's the SEAT?!", r=-2, p=-4, gap=0.3)
L("b22", "FELIX", "Seat sold separately! Two coins!", say="Seat, sold separately! {beat:0.3} {r:+4 p:+4}Two coins!", sfx=[("tap_pencil", 0.0)])
L("b23", "GLAM", "Like it... want it... ...actually, kinda don't?",
  say="Like it... {beat:0.3} want it... {beat:0.85} {r:-8 p:-4}actually, {beat:0.1} kinda don't?", sfx=[("shutter", 0.0)], gap=0.5)
# ACT TWO SET-PIECE, "The Seatless Swing" (b20-b23d): it drops Glitz (b20), then its own seller. Felix's Fast EXIT
# (series gag; Episode 1's was a wobbling unicycle, Episode 2's a paper airplane, Episode 3's a boat): a sled with no seat
L("b23a", "TURNIP", "And Felix, dear? You still owe me a coin.", say="And Felix, dear? {beat:0.35} You still owe me a coin.",
  r=-2, gap=0.3)
#   NEW (a callback to Episode 2's tag: she let him have a seed cake on credit). Sweetly, from her open doorway, an oven
#   mitt on her hip. Felix freezes mid-grin.
L("b23b", "FELIX", "Felix's Fast EXIT!", say="Felix's Fast Exit!", r=6, p=4, sfx=[("sign_flip", 0.2)], gap=0.1)
#   NEW: all teeth, flipping the little sign on his cart to CLOSED
H("b23c", 3.6, sfx=[("clank", 0.2), ("swoop", 0.9), ("e4_slide_down", 1.2), ("e4_flop", 1.6), ("e4_toboggan", 1.9)])
#   NEW. He flips the seatless Sparkle Swing 2.0 upside down like a sled, runs, leaps aboard... and drops straight
#   through where the seat should be, FLUMP, onto the soft frosty lane. Undaunted, he whooshes off downhill sitting on his
#   own bushy tail like a toboggan, clutching the glittering frame in front of him like a steering bar, his cart
#   trundling after him by itself. (The seller can't sit on his own swing.)
L("b23d", "FELIX", "Cold-cold-cold-cold-COLD!", say="Cold, cold, cold, cold, cold!", fx="distant", r=8, p=6, gap=0.4)
#   NEW: fading away down the lane, still grinning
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
L("b32", "SAMMY", "Dear God, thank You for my scarf, and for Mrs. Turnip, and for my little spider friend, and for manna, even though I've never tried any. And thank You for not letting me buy a swing with no seat. Amen.",
  say="Dear God, {beat:0.3} thank You for my scarf, {beat:0.15} and for Mrs. Turnip, {beat:0.15} and for my little spider friend, {beat:0.15} and for manna, {beat:0.15} even though I've never tried any. {beat:0.55} And thank You for not letting me buy a swing with no seat. {beat:0.45} Amen.",
  r=-8, p=-2, v=-1)
#   CHANGED (fun pass: adds "and for my little spider friend"). On those words the spider, on the counter, puts one leg
#   to her heart
L("b33", "TURNIP", "Amen!", say="Ah-men!", r=-2, p=2, gap=0.15)
L("b34", "GRANDPA", "Amen.", r=-8, p=-2, gap=0.5)
# the magpies' catchphrase, new twist: the first thing they have ever NEEDED
H("b34a", 1.8, sfx=[("e4_tap", 0.3), ("e4_tap", 0.6), ("e4_chatter", 1.0)])
#   NEW. Tap-tap on the frosty window: Glitz and Glam are huddled on the sill outside, feathers fluffed, beaks pressed to
#   the glass, staring at Sammy's scarf, their leaf-phone forgotten
L("b34b", "GLITZ", "Like it...", r=-6, gap=0.1)
L("b34c", "GLAM", "Want it...", r=-6, gap=0.15)
L("b34d", "GLITZ+GLAM", "...NEED it!", say="Need it!", r=4, sfx=[("e4_chatter", 0.4)], gap=0.3)  # NEW: teeth chattering
L("b34e", "TURNIP", "I've got another yarn basket, dears!", say="I've got another yarn basket, {beat:0.1} dears!", r=2, p=2, gap=0.3)
#   NEW: cheerfully, she hauls out from under the counter a second yarn basket, twice as big as Sammy's and twice as
#   hopelessly tangled (the size surprise)
H("b34f", 1.6, sfx=[("e4_gulp", 0.9)])  # NEW: the magpies look at the giant basket... look at each other... gulp
# JOYFUL LAUGHTER 2: everyone laughs together, the magpies too
L("b34g", "SAMMY+HAZEL+BENNY", "Ha ha ha ha ha!", gap=0.0)  # NEW: the friends burst out laughing (Benny's goggles slip down his nose)
L("b34h", "TURNIP", "Tee-hee-hee!", say="Tee hee hee hee!", pre=-0.6, gap=0.0)  # NEW: a sing-song giggle, leafy top shaking; the spider rolls on her back, eight legs waving
L("b34i", "GLITZ+GLAM", "Ha ha ha!", say="Ha ha ha ha!", pre=-0.7, fx="muffled", gap=0.6)  # NEW: through the glass, the magpies laugh too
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
L("o09", "OWL", "Economists add one more insight. Needs can be met. But wants? Wants are unlimited. Satisfy one, and three more appear.",
  say="Economists add one more insight. {beat:0.4} Needs can be met. {beat:0.35} But wants? {beat:0.45} {r:-4 p:+2}Wants are unlimited. {beat:0.4} {=}Satisfy one, {beat:0.15} {r:+4 p:+4}and three more appear.")
#   CHANGED (line split: its last sentence moves to o09b, after the books)
H("o09a", 1.8, sfx=[("bonk", 0.25), ("bonk", 0.75), ("bonk", 1.25)])
#   NEW (the Deep Dive's chuckle; series gag: Professor Hoot and her own flying books). On "three more appear", three
#   books slide off the shelf above her wingback chair, one, two, three, and land in a neat stack on her head: bonk,
#   bonk, bonk (soft cloth covers; she doesn't even wobble).
L("o09b", "OWL", "Oof. Case in point. That leads us straight to next episode's big idea: scarcity.",
  say="Oof. {beat:0.4} {r:-4 p:-2}Case in point. {beat:0.5} {=}That leads us straight to next episode's big idea: {beat:0.3} {r:-4}scarcity.")
#   NEW: "Oof. Case in point." dry, balancing the stack in the hearth shot; then the existing NEXT EPISODE'S BIG IDEA
#   board (flour barrel, SCARCITY) plays under "That leads us straight...", re-keyed from o09 to this line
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
L("k04a", "BENNY", "Seed cakes. NEED!", say="Seed cakes. {beat:0.2} Need!", r=4, p=4, gap=0.2)  # NEW (the Challenge's chuckle): he drops a seed cake into the NEED bag, confidently
L("k04b", "HAZEL", "Want.", r=-6, gap=0.3)  # NEW: she moves it to the WANT bag without looking up from her list
L("k04c", "BENNY", "...Need-ish?", say="Need... ish?", r=-8, p=-2, gap=0.5)  # NEW: hopeful, one eyebrow up; Hazel gives him the look; he grins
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
L("n03a", "SAMMY", "And why would anyone BURY their money?!", say="And why would anyone {r:+4 p:+8}bury their money?!", gap=0.3)
#   NEW: the cliffhanger question. Glimpse (Episode 5's situation, not its gags): dusk under the willow by Willow Creek,
#   fresh-patted soil between the roots with a pinecone set on top, just so; a breeze... the pinecone wobbles. Freeze.
H("n04", 2.4, sfx=[("sparkle", 0.2)])  # TITLE: Scarcity: Why We Can't Have Everything
H("e06", 1.6, sfx=[("clack", 0.7)])  # the library hearth; Professor Hoot looks up from her book
L("e07", "OWL", "Grown-ups, telling needs from wants may be the most useful sorting skill a child can learn, and most of us are still practicing it ourselves.",
  say="Grown-ups, {beat:0.15} telling needs from wants {beat:0.1} may be the most useful sorting skill a child can learn, {beat:0.3} {r:-2 p:+2}and most of us are still practicing it ourselves.")
L("e08", "OWL", "If Little Oak is helping your household practice together, please consider subscribing, and sharing it with a family who would enjoy it too. Little by little, faithful and true...",
  say="If Little Oak is helping your household practice together, {beat:0.15} please consider subscribing, {beat:0.1} and sharing it with a family who would enjoy it too. {beat:0.5} {r:-6 p:-2}Little by little, {beat:0.15} faithful and true...",
  gap=0.25)
L("e09", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── MOONLIGHT SURPRISE (the tag, after the Grown-Ups' Moment) ─────────────────────────
# The button gag, starring Sammy and the little spider (not Felix)
H("x00", 3.2, seg="Moonlight Surprise", sfx=[("crickets", 0.0), ("e4_tinychatter", 1.4)])
#   NEW. Moonlight and frost. Sammy's nest: Sammy, snug in his striped scarf, is just closing his eyes when he hears the
#   tiniest chattering: on her frosted silk web beside the nest, the little spider is shivering, all eight knees knocking.
L("x01", "SAMMY", "You wound up all my yarn... and didn't keep any for you!",
  say="You wound up all my yarn... {beat:0.3} and didn't keep any for you!", r=-6, p=-2, v=-1, gap=0.3)
H("x02", 4.6, sfx=[("e4_yarn", 0.1), ("e4_needles", 0.5), ("pop", 2.2), ("pop", 2.45), ("pop", 2.7), ("pop", 2.95),
                   ("pop", 3.2), ("pop", 3.45), ("pop", 3.7), ("pop", 3.95)])
#   NEW. Sammy rummages in the nest, pulls out the last little leftover ball of red and gold yarn and two knitting
#   needles (a present from Mrs. Turnip), knits in a blur of wingtips (click-clack, click-clack)... and holds up EIGHT
#   tiny red socks, each with a gold stripe. The spider gasps and pulls them on, one... two... three... eight (eight
#   little pops), and wiggles all her toes
L("x03", "SAMMY", "Eight socks. Need... or want?", say="Eight socks. {beat:0.4} Need... {beat:0.3} or want?", r=-4, gap=0.3)
H("x04", 2.4, sfx=[("ting", 0.3), ("ting", 0.7), ("ting", 1.1), ("ting", 1.5)])
#   NEW (the button). The spider thinks... then gives a thumbs-up. And another. And another. And ANOTHER: four thumbs up
#   at once, balancing on her other four feet (ting, ting, ting, ting)
L("x05", "SAMMY", "Ha! Both!", say="Ha! {beat:0.3} Both!", r=-2, gap=0.6)
#   NEW: Sammy's Act One question ("Is there a both?") answered: warm feet are the need, the gold stripes a thankful
#   little extra. He giggles and snuggles down; she curls up in her web; the scene settles into z00

# ───────────────────────── END ─────────────────────────
H("z00", 9.0, seg="End")
# Sammy asleep in his nest, wrapped snugly in his striped scarf; moonlight glints off the gold stripe; (fun pass,
# picture: beside the nest the little spider sleeps in her web in her eight striped socks); fade to the Little Oak
# oak-leaf logo
