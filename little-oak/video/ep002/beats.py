"""Episode 2 beat sheet: "What Is Money, Anyway?" Every spoken line, pause and visual hold, in order.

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
  fx     voice processing: distant | whisper | thought | offscreen | muffled
  gap    silence after the line (seconds); default 0.32
  pre    silence before the line (seconds)
  seg    starts a new segment (chapter)
  sfx    [(name, offset_seconds_from_line_start), ...]

The beat ids are referenced by the score (score.py), the songs (songdefs.py) and the shot list (shots_*.js).
Voice direction: every line is cast for a feeling first (curious, deadpan, awed, tender, triumphant)
and then tuned with rate/pitch; quotations from Scripture are read a touch slower and lower.
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz)
    "SAMMY": ("en-US-AnaNeural", 0, 0),
    "HAZEL": ("en-US-EmmaNeural", -6, 16),
    "BENNY": ("en-US-BrianNeural", -12, 14),
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),
    "FELIX": ("en-US-RogerNeural", 6, -2),
    "OWL": ("en-GB-HollieNeural", -4, -4),
    "TURNIP": ("en-IE-EmilyNeural", -6, -6),
    # new in Episode 2
    "BARNABY": ("en-CA-LiamNeural", -6, -10),     # sturdy, folksy builder (a Canadian beaver)
    "ADA": ("en-NZ-MollyNeural", 6, 8),            # brisk, bright forewoman
    "GOOSE": ("en-US-ChristopherNeural", -8, -12),  # booming, deadpan lawman
    "BEA": ("en-US-AvaNeural", 2, 22),             # sunny, buzzy honeybee teller
}
ALL = ["SAMMY", "HAZEL", "BENNY", "GRANDPA"]
# caption labels (timeline.py)
LABELS = {"OWL": "PROFESSOR HOOT", "TURNIP": "MRS. TURNIP", "GRANDPA": "GRANDPA MOSS", "GOOSE": "SHERIFF GOOSE",
          "SAMMY+HAZEL+BENNY": "SAMMY, HAZEL & BENNY"}

BEATS = []


def L(id, who, text, **o):
    BEATS.append(dict(kind="line", id=id, who=who, text=text, **o))


def H(id, secs, **o):
    BEATS.append(dict(kind="hold", id=id, dur=secs, **o))


def P(id, secs, prompt, **o):
    BEATS.append(dict(kind="pause", id=id, dur=secs, prompt=prompt, **o))


# ───────────────────────── COLD OPEN ─────────────────────────
# SHOCK OPEN (fun pass): frame one is already moving. Yesterday Mrs. Turnip said his pebble was "a rock", so this
# morning Sammy has brought a much BIGGER one. It is the same boulder Benny fails to lift in the Seed Lab (s24).
H("c00", 1.0, seg="Cold Open", sfx=[("door_bang", 0.0), ("e2_rumble", 0.05)])  # FRAME ONE: BANG! The Trading Post door flies open and a GIANT round boulder with a big smiley face painted on it rumbles in; behind it, a tiny Sammy pushes with all his might, legs a blur, scarf flying
L("c00a", "SAMMY", "One seed cake, PLEEEASE!", say="One seed cake, pleeease!", r=6, gap=0.1)  # still pushing, cheeks puffed, eyes squeezed shut (the line lands inside the first two seconds)
H("c00b", 3.4, sfx=[("e2_rumble", 0.0), ("e2_kathunk", 0.8), ("e2_slide_up", 0.95), ("e2_slide_down", 2.0), ("ting", 3.0)])  # the boulder rolls up a flour-sack ramp onto the Honest Scale: KA-THUNK! The far pan catapults the brass weights and one seed cake high into the air; the ladybug and the field mouse duck; every head tilts up, following it... it falls toward Sammy's wide-open beak... and Mrs. Turnip catches it on a plate an inch above it (ting)
L("c01", "SAMMY", "Quick question. Would YOU trade a warm, fresh, delicious seed cake... for THIS?",
  say="Quick question. {beat:0.35} Would YOU trade a warm, {beat:0.08} fresh, {beat:0.08} {r:-10 p:+2}delicious seed cake... {beat:0.5} {r:+2 p:+10}for THIS?",
  r=-4, gap=0.2, sfx=[("pop", 6.3)])  # CHANGED PICTURE: Sammy, perched on top of the boulder on the squashed scale, panting, presents it to camera with both wings; Mrs. Turnip holds the seed cake on its plate beside him
P("c02", 2.0, "Would YOU trade?")
L("c03", "SAMMY", "Before you answer: it's BIG. It's round-ish. And if you squint... it's smiling.",
  say="Before you answer: {beat:0.2} it's big. {beat:0.3} It's round-ish. {beat:0.35} And if you squint... {beat:0.55} {r:+6 p:+8}it's smiling.")  # CHANGED: "smooth" -> "BIG" (kid logic: bigger rock, more money); he pats the painted smile
L("c04", "TURNIP", "Sammy, dear, I squinted. It's still a rock.",
  say="Sammy, dear, {beat:0.45} I squinted. {beat:0.7} {r:-6 p:-2}It's still a rock.", pre=0.3, gap=0.45)
H("c04a", 2.4, sfx=[("e2_creak", 0.1), ("e2_rumble", 0.5), ("e2_splash_far", 2.2)])  # the Honest Scale creaks... tips... the boulder rolls off the pan (Sammy hops clear), across the floor, out the door and away down the lane. Silence. A faraway SPLOOSH (Willow Creek). Sammy winces at the camera.
L("c05", "SAMMY", "Okay, fine. Then I'll pay you with... a SONG!",
  say="Okay, {beat:0.1} {r:-12 p:-4}fine. {beat:0.3} {=}Then I'll pay you with... {beat:0.45} {r:+8 p:+12}a SONG!", gap=0.25)
L("c06", "SAMMY", "Ahem.", r=-6, p=-2, gap=0.2)
H("c07", 4.4)  # four clear, lovely notes (audio: songs.py 'notes'); the whole shop freezes
H("c08", 2.6, sfx=[("basket_drop", 0.15), ("sigh", 1.3)])  # the ladybug drops her basket; a field mouse sighs on the oats
L("c09", "TURNIP", "Oh my. That was beautiful, sweetheart. But I can't pay the bees for my honey with a lullaby.",
  say="Oh my. {beat:0.45} {r:-6 p:+4}That was beautiful, sweetheart. {beat:0.55} {=}But I can't pay the bees for my honey... {beat:0.15} with a lullaby.")
L("c10", "SAMMY", "Why not?! They'd LOVE it!", r=10, p=8, gap=0.4)
L("c11", "TURNIP", "The bees want coins.", r=-10, gap=0.3)
H("c12", 2.6, sfx=[("deflate", 0.2)])  # Sammy slowly deflates onto the counter like a sad balloon
L("c13", "SAMMY", "So rocks aren't money. Songs aren't money. Then what IS money? And why does everybody want it?!",
  say="{r:-8 p:-4}So rocks aren't money. {beat:0.25} Songs aren't money. {beat:0.45} {=}Then what IS money? {beat:0.35} {r:+8 p:+8}And why does everybody want it?!",
  gap=0.3)
H("c14", 2.6, sfx=[("pop", 0.1)])  # ON-SCREEN: What makes money... MONEY?

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title")  # chant + swoop through Little Oak (audio built by songs.py)
H("t01", 2.2, sfx=[("clack", 0.75), ("bonk", 1.55)])  # episode title card; the pebble rolls through, clacks off the W, bonks Benny
L("t02", "BENNY", "Ow.", r=-20, p=-2, gap=0.6)

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 1.6, seg="Act One: The Great Trading Tangle", sfx=[("door_bang", 0.2), ("shop_bell", 0.25)])
L("a01", "BENNY", "Good morning, Trading Post! Behold: the Bean-o-Matic Back Scratcher! Reaches every itch! Patent pending!",
  say="Good morning, Trading Post! {beat:0.3} {r:-8 p:+4}Behold: {beat:0.3} {r:+2 p:+8}the Bean-o-Matic Back Scratcher! {beat:0.2} {=}Reaches every itch! {beat:0.3} {r:+4 p:-2 v:-3}Patent, pending!",
  r=6, sfx=[("sparkle", 2.4)])
L("a03", "BENNY", "One jar of your famous honey, please. And I'll pay you with... one Back Scratcher!",
  say="One jar of your famous honey, please. {beat:0.25} And I'll pay you with... {beat:0.4} {p:+10 r:+6}one Back Scratcher!", gap=0.45)
L("a04", "TURNIP", "I'm a turnip, dear. I don't really have a back. Not one that itches, anyway.",
  say="I'm a turnip, dear. {beat:0.35} I don't really have a back. {beat:0.45} {r:-6 p:-2}Not one that itches, anyway.")
L("a05", "BENNY", "...Okay. Then what DO you need?", say="Okay. {beat:0.4} Then what DO you need?", pre=0.9)
L("a06", "TURNIP", "A new broom. Mine's down to three bristles.", say="A new broom. {beat:0.3} Mine's down to... {beat:0.25} three bristles.",
  sfx=[("ting", 2.4)])
L("a07", "BENNY", "A broom! Easy! Be right back!", r=14, p=6, gap=0.1, sfx=[("whoosh", 1.6), ("shop_bell", 1.7)])
H("a08", 1.4, sfx=[("zip", 0.1)])  # montage starts: the little corner clock spins
H("a09", 1.8, sfx=[("gnaw", 0.0), ("skid", 1.0)])  # Barnaby's Lodge: Barnaby saws a log with his teeth; Benny skids up
L("a10", "BENNY", "Barnaby! Trade you a Back Scratcher for a broom?", r=8)
L("a11", "BARNABY", "Sorry, Benny. I need nails. Measure twice, cut once!",
  say="Sorry, Benny. {beat:0.25} I need nails. {beat:0.35} {r:-6 p:+2}Measure twice, {beat:0.1} cut once!", gap=0.2)  # CHANGED: trimmed (was "...and never run out of nails!")
H("a11a", 1.8, sfx=[("e2_chomp", 0.8), ("e2_chomp", 1.25)])  # Barnaby sniffs the Back Scratcher in Benny's hand... and CHOMPS the carved claw clean off, munching happily like corn on the cob; Benny stares at the bare stick
L("a11b", "BENNY", "It's not a SNACK!", say="It's not a snack!", r=4, gap=0.2)
L("a11c", "BARNABY", "Oops. Force of habit.", say="Oops. {beat:0.3} Force of habit.", gap=0.3)  # still chewing, a sheepish buck-toothed grin; a wood chip on his whiskers
# the Very Serious Goose, told three times (the third time flipped at b18): 1) lurking, 2) caught lurking, 3) pouncing... to BUY
H("a11d", 2.6, sfx=[("zip", 0.0), ("scratch", 0.6), ("scratch", 1.3), ("e2_scribble", 1.8)])  # GOOSE SIGHTING 1 (only we see it): Benny zips off; the camera drifts to the cattails, where SHERIFF GOOSE stands, stern as a statue, rubbing his long neck up and down a cattail stalk, eyes locked on Benny's armful of Back Scratchers. He scribbles in a tiny notebook and waddles after him.
H("a12", 1.4, sfx=[("zip", 0.0), ("march", 0.5)])  # Ant Hill Works: Ada directs a marching line of workers
L("a13", "BENNY", "Ada! Nails, for a Back Scratcher?", r=10, p=2)
L("a14", "ADA", "Nails we've got! But we need string. Many hands, one plan, lots of string!",
  say="Nails we've got! {beat:0.15} But we need string. {beat:0.3} {r:+6 p:+4}Many hands, {beat:0.08} one plan, {beat:0.12} lots of string!",
  sfx=[("whistle", 3.4)], gap=0.2)
H("a14a", 2.0, sfx=[("scratch", 0.1), ("rattle", 0.4), ("e2_whistle", 0.9)])  # GOOSE SIGHTING 2: behind the scaffold, the Sheriff rubs his neck against the crane rope; the hanging NAILS crate swings and rattles. Benny turns. The goose freezes, snaps his notebook shut and gazes at the sky, whistling innocently
L("a14b", "BENNY", "Is that goose... following me?!", say="Is that goose... {beat:0.3} following me?!", fx="whisper", r=-4, gap=0.2)  # a gulp; he hugs his Back Scratchers tighter
L("a14c", "GOOSE", "Don't mind me, son. Just keeping an eye on those sticks.", say="Don't mind me, son. {beat:0.35} Just keeping an eye... {beat:0.2} on those sticks.", r=-4, gap=0.35)  # deadpan, one eye narrowed. (A fair clue: he means he WANTS one.) Benny bolts.
H("a15", 1.3, sfx=[("zip", 0.0)])  # Felix's Fast Deals: one ball of string under a giant price tag
L("a16", "FELIX", "String? For you, my friend... one Back Scratcher... plus three more... plus those goggles... plus—",
  say="String? {beat:0.25} {r:-8 p:-2}For you, my friend... {beat:0.35} {=}one Back Scratcher... {beat:0.25} {r:+4 p:+1}plus three more... {beat:0.15} {r:+10 p:+3}plus those goggles... {beat:0.05} {r:+16 p:+5}plus",
  gap=0.02)
L("a17", "BENNY", "NOPE.", r=-6, p=-8, gap=0.55, sfx=[("whoosh", 0.4)])
H("a18", 1.6, sfx=[("shop_bell", 0.2), ("stagger", 0.5)])  # back at Turnip's: Benny staggers in with every Back Scratcher (one now has a beaver bite where its claw was); behind him, the Sheriff's silhouette glides past the shop window (only we see it)
L("a19", "BENNY", "Mrs. Turnip... I need honey... so I need a broom... so I need nails... so I need string... and NOBODY... wants... Back Scratchers!",
  say="Mrs. Turnip... {beat:0.35} I need honey... {beat:0.25} so I need a broom... {beat:0.15} so I need nails... {beat:0.15} so I need string... {beat:0.4} {r:+6 p:+8}and NOBODY... {beat:0.35} {r:-12 p:-2}wants... {beat:0.35} {r:-6 p:+4}Back Scratchers!",
  r=-4)
L("a20", "HAZEL", "You've been gone two hours and fourteen minutes. You traded zero things.",
  say="You've been gone two hours and fourteen minutes. {beat:0.55} {r:-6 p:-2}You traded zero things.", sfx=[("stopwatch", 0.0)])
L("a22", "BENNY", "I've spent all morning in a supply chain.", say="I've spent all morning... {beat:0.35} in a supply chain.", r=-10, p=-4, gap=0.1)
H("a23", 2.8, sfx=[("flour_poof", 0.35)])  # face-first into the acorn flour; sad trombone (score cue)
H("a24", 1.6, sfx=[("shop_bell", 0.1)])  # Grandpa Moss in the doorway; he has been arriving for a while
L("a25", "GRANDPA", "Morning, everyone. Sammy... still have the coin I entrusted to you?",
  say="Morning, everyone. {beat:0.5} Sammy... {beat:0.3} still have the coin I entrusted to you?")
L("a26", "SAMMY", "Yes! I haven't even looked at it. Okay, I've looked at it forty-one times. But I didn't spend it!",
  say="{r:+6 p:+8}Yes! {beat:0.1} I haven't even looked at it. {beat:0.75} {=}{r:-6 p:-3}Okay, {beat:0.15} I've looked at it forty-one times. {beat:0.3} {=}{r:+6 p:+6}But I didn't spend it!",
  sfx=[("glint", 1.0)])
L("a27", "GRANDPA", "Mm-hmm. Good steward. Tilly, if Sammy wanted to, would you take that little coin for a seed cake?",
  say="Mm hmm. {beat:0.3} Good steward. {beat:0.65} Tilly, {beat:0.15} if Sammy wanted to, {beat:0.1} would you take that little coin for a seed cake?")
L("a28", "TURNIP", "In a heartbeat.", r=4, p=4, gap=0.45)
L("a29", "SAMMY", "But that's not FAIR! My coin is teeny. My rock was WAY bigger. And my song was way prettier!",
  say="But that's not FAIR! {beat:0.25} {r:-8 p:+8}My coin is teeny. {beat:0.15} {=}{r:+2 p:-4}My rock was way bigger. {beat:0.15} {=}{r:+6 p:+8}And my song was way prettier!")  # CHANGED: "My pebble is way bigger" -> "My rock was WAY bigger" (the boulder)
L("a32", "SAMMY", "So why does everybody want one little coin, and nobody wants our stuff?",
  say="So why does everybody want one little coin... {beat:0.15} and nobody wants our stuff?", r=-4, p=2, gap=0.45)
L("a33", "GRANDPA", "One of the oldest questions in the world. Benny... you're hosting the Seed Lab today.",
  say="One of the oldest questions in the world. {beat:0.65} Benny... {beat:0.35} you're hosting the Seed Lab today.", gap=0.2)
H("a34", 1.2, sfx=[("flour_poof", 0.1), ("e2_poof_big", 0.15)])  # CHANGED: Benny pops up out of the flour sack so fast it goes POOF: a huge white cloud billows out and fills the whole shop
L("a35", "BENNY", "I'm HOSTING?!", r=10, p=14, gap=0.5)  # inside the cloud: only his goggles show
# JOYFUL LAUGHTER 1: everybody is a snowman
H("a35a", 2.0, sfx=[("e2_sift", 0.2)])  # the cloud settles... EVERYONE is white with flour: Sammy, Hazel, Mrs. Turnip, Grandpa (and his tea), the ladybug, the mouse. They blink. Flour sifts down.
L("a35b", "TURNIP", "Well. I did need to dust.", say="Well. {beat:0.4} I did need to dust.", gap=0.35)  # sweetly, not a bit cross
L("a35c", "SAMMY", "Ha ha ha ha!", gap=0.0)
L("a35d", "HAZEL", "Hee hee hee hee!", pre=-0.6, gap=0.0)
L("a35e", "BENNY", "Ha ha ha ha ha!", pre=-0.7, gap=0.5)  # big belly laughs; a puff of flour shakes off them with every "ha"; Benny laughs hardest
H("a35f", 1.2)  # they all turn to Grandpa, expecting... he just blinks, white as a snowman, and sips his tea. Nothing. (His laugh is on its way: s01a.)

# ───────────────────────── THE SEED LAB ─────────────────────────
H("s00", 2.4, seg="The Seed Lab: The Great Trading Game", sfx=[("lab_bubble", 0.2), ("bulbs", 0.9)])
L("s01", "BENNY", "Welcome to the Seed Lab's Great Little Oak Trading Game! Three players! Three treasures!",
  say="Welcome to the Seed Lab's {beat:0.1} {r:-4 p:+6}Great Little Oak Trading Game! {beat:0.35} {=}{r:+6 p:+4}Three players! {beat:0.2} Three treasures!",
  r=2, sfx=[("ding", 4.6), ("ding", 5.7)])
# Grandpa's very late laugh (series gag), new punch: it arrives a whole scene late
L("s01a", "GRANDPA", "Ho. Ho. Ho.", say="Ho. {beat:0.5} Ho. {beat:0.5} Ho.", gap=0.4)  # out of nowhere, at the bench with his feathers, a flour smudge still on his visor; everyone turns and stares
L("s01b", "HAZEL", "Grandpa... that was back at the Trading Post!", say="Grandpa... {beat:0.3} that was back at the Trading Post!", gap=0.25)
L("s01c", "GRANDPA", "Mm-hmm. Still funny.", say="Mm hmm. {beat:0.35} Still funny.", r=-4, gap=0.5)  # perfectly content; Benny snorts behind his bow tie
L("s02", "BENNY", "Sammy has acorns, but wants berries. Hazel has berries, but wants feathers. Grandpa has feathers, but wants acorns.", r=-6,
  say="Sammy has acorns, {beat:0.1} but wants berries. {beat:0.4} Hazel has berries, {beat:0.1} but wants feathers. {beat:0.4} Grandpa has feathers, {beat:0.1} but wants acorns.",
  sfx=[("acorn_pop", 0.1), ("acorn_pop", 2.6), ("acorn_pop", 5.1)])
L("s03", "GRANDPA", "I'm a tortoise of simple tastes.", r=-4, p=-2, gap=0.5)
L("s04", "BENNY", "No money allowed. Only stuff for stuff. That's called barter.",
  say="No money allowed. {beat:0.25} Only stuff for stuff. {beat:0.4} {r:-8 p:-2}That's called... {beat:0.25} barter.", sfx=[("badge", 3.6)])
H("s05", 2.6)  # VOCAB: BARTER = trading things for things, without money
L("s06", "BENNY", "So here's the question. Can Sammy get his berries with just one trade?",
  say="So here's the question. {beat:0.35} Can Sammy get his berries... {beat:0.15} with just ONE trade?")
P("s07", 3.0, "Can he? What do YOU think?")
L("s08", "BENNY", "Lots of folks think, \"Easy! Just trade!\" Let's watch.",
  say="Lots of folks think, {beat:0.1} {r:+8 p:+10}Easy! Just trade! {beat:0.35} {=}{r:-6}Let's watch.")
L("s09", "SAMMY", "Hazel! My acorns for your berries?", r=6, p=4)
L("s10", "HAZEL", "Sorry, Sammy. I want feathers.", say="Sorry, Sammy. {beat:0.2} I want feathers.")
L("s11", "SAMMY", "Grandpa! My acorns for your... oh. You have feathers. I don't want feathers.",
  say="Grandpa! {beat:0.1} My acorns for your... {beat:0.35} {r:-14 p:-4}oh. {beat:0.45} {=}You have feathers. {beat:0.2} {r:-4 p:-2}I don't want feathers.")
H("s12", 3.4, sfx=[("chalk", 0.2), ("chalk", 1.0), ("chalk", 1.8), ("pop", 2.6)])  # the arrows-triangle draws itself; question marks spin
L("s13", "BENNY", "See the problem? For barter to work, I have to want YOUR thing at the exact moment you want MINE.",
  say="See the problem? {beat:0.35} For barter to work, {beat:0.1} I have to want YOUR thing... {beat:0.2} at the exact moment... {beat:0.1} you want MINE.")
L("s14", "HAZEL", "Like Benny and the Back Scratchers.", r=-2, p=-2, gap=0.45)
L("s15", "BENNY", "We don't talk about the Back Scratchers. Now, let's add coins, and everybody agrees to accept them.",
  say="{r:-10 p:-6}We don't talk about the Back Scratchers. {beat:0.55} {=}Now, {beat:0.1} let's add coins, {beat:0.15} and everybody agrees to accept them.")
H("s16", 3.8, sfx=[("clinks2", 0.2), ("clink", 1.2), ("clink", 2.0), ("clink", 2.8), ("correct", 3.3)])  # three quick trades
L("s17", "SAMMY", "Wait... WHAT?! That took three seconds!",
  say="Wait... {beat:0.2} {r:+8 p:+14}WHAT?! {beat:0.2} {=}{r:+4 p:+6}That took three seconds!")
L("s18", "BENNY", "Because everybody agrees to accept money. That's what makes it money!",
  say="Because everybody agrees to accept money. {beat:0.35} {r:-4 p:+4}That's what makes it money!", sfx=[("badge", 3.9)])
H("s19", 2.6)  # VOCAB: MONEY = something everyone agrees to accept in trade
L("s20", "HAZEL", "And good money has six traits. Let me check my numbers!", r=2, sfx=[("flip", 3.2)])
L("s21", "HAZEL", "One: durable. It doesn't rot.", say="One: {beat:0.15} durable. {beat:0.3} It doesn't rot.", sfx=[("pop", 0.2)], gap=0.1)
H("s22", 1.6, sfx=[("squish", 0.3), ("ting", 1.0)])  # a berry squishes flat; the coin is fine
L("s23", "HAZEL", "Two: portable, so it's easy to carry.", say="Two: {beat:0.15} portable, {beat:0.1} so it's easy to carry.", sfx=[("pop", 0.2)], gap=0.1)
H("s24", 2.4, sfx=[("strain", 0.2), ("thud", 1.5)])  # Benny tries to lift the MONEY? boulder; sits down hard (optional touch: it is Sammy's smiley boulder from the cold open, fished out of the creek, a strand of weed still on it)
L("s25", "HAZEL", "Three: divisible. You can make change.", say="Three: {beat:0.15} divisible. {beat:0.25} You can make change.", sfx=[("pop", 0.2)])
L("s26", "SAMMY", "Can you divide a song?", r=4, p=6, gap=0.15)
H("s27", 1.5)  # Sammy sings "La—" (audio: songs.py 'la')
L("s28", "HAZEL", "Half a song is just \"La.\"", say="Half a song is just... {beat:0.2} La.", r=-4, p=-2, gap=0.5)
L("s29", "HAZEL", "Four: uniform, every coin the same.", say="Four: {beat:0.15} uniform, {beat:0.1} every coin the same.", sfx=[("pop", 0.2)])
L("s30", "HAZEL", "Five: limited. Nobody can make more whenever they want.",
  say="Five: {beat:0.15} limited. {beat:0.25} Nobody can make more whenever they want.", sfx=[("pop", 0.2)])
L("s31", "SAMMY", "Ohhh! If pebbles were money, I'd pick up a MILLION pebbles!",
  say="{r:-12 p:+6}Ohhh! {beat:0.2} {=}If pebbles were money, {beat:0.1} {r:+8 p:+8}I'd pick up a MILLION pebbles!")
L("s32", "HAZEL", "And one seed cake would cost a million pebbles.", r=-4, p=-2, gap=0.45)
L("s33", "HAZEL", "Six: accepted. Everybody agrees to use it.", say="Six: {beat:0.15} accepted. {beat:0.25} Everybody agrees to use it.", sfx=[("pop", 0.2)])
L("s34", "GRANDPA", "So a tiny coin has value, and a big, smiling rock doesn't. We all agree on the coin, and nobody can scoop more off the ground.",
  say="So a tiny coin has value, {beat:0.15} and a big, smiling rock... {beat:0.2} doesn't. {beat:0.5} We all agree on the coin, {beat:0.15} and nobody can scoop more off the ground.",
  sfx=[("badge", 3.6)])
H("s35", 2.6)  # VOCAB: VALUE = how much something is worth to people
L("s36", "SAMMY", "Huh. You're more interesting than you look.", say="Huh. {beat:0.35} {r:-6 p:-2}You're more interesting than you look.", sfx=[("glint", 0.2)])
L("s37", "GRANDPA", "Mm-hmm. Let's count the rings.", say="Mm hmm. {beat:0.35} Let's count the rings.", gap=0.4)

# ───────────────────────── THE RING WINDOW ─────────────────────────
H("r00", 3.4, seg="The Ring Window: Silver in the Sacks", sfx=[("ripple", 0.4), ("ripple", 1.6), ("glow", 2.2)])
L("r01", "GRANDPA", "Back we go... past the Harvest Fairs... past the very first coin ever stamped... to a time with no coins at all.",
  say="Back we go... {beat:0.45} past the Harvest Fairs... {beat:0.4} past the very first coin ever stamped... {beat:0.45} {r:-6 p:-2}to a time with no coins at all.",
  r=-6, sfx=[("timesweep", 0.3)])
H("r02", 2.4, sfx=[("wind", 0.0)])  # Canaan in famine: Jacob sends his sons off with donkeys and pouches
L("r03", "GRANDPA", "There was a terrible famine. But Egypt had grain. The Bible says, \"Joseph's ten brethren went down to buy corn in Egypt.\" \"Corn\" means grain.",
  say="There was a terrible famine. {beat:0.45} But Egypt had grain. {beat:0.55} The Bible says, {beat:0.25} {r:-8 p:-2}Joseph's ten brethren went down to buy corn in Egypt. {beat:0.55} {=}Corn means grain.")
L("r04", "BENNY", "How did they pay? There weren't any coins yet!", r=4, p=2)
L("r05", "GRANDPA", "Silver. People weighed it on scales.", say="Silver. {beat:0.4} People weighed it on scales.", gap=0.2)
H("r06", 2.6, sfx=[("grain_pour", 0.0)])  # the vast granary; a scribe weighs silver on a balance
L("r07", "HAZEL", "Silver works like money! It doesn't rot, it's easy to carry, and everybody wants it!",
  say="Silver works like money! {beat:0.2} It doesn't rot, {beat:0.08} it's easy to carry, {beat:0.08} and everybody wants it!")
L("r08", "GRANDPA", "That's right. Now, the man in charge of the grain was Joseph, the brother they had sold as a slave years before. They didn't recognize him. But he knew them.",
  say="That's right. {beat:0.45} Now, the man in charge of the grain was Joseph, {beat:0.2} the brother they had sold as a slave years before. {beat:0.5} They didn't recognize him. {beat:0.55} {r:-10 p:-3}But he knew them.",
  gap=0.2)
H("r09", 4.6)  # Joseph's hidden tears: slow push-in
L("r10", "GRANDPA", "Joseph quietly had each man's silver put back in his sack. On the way home, one brother looked, and \"behold, it was in his sack's mouth.\"",
  say="Joseph quietly had each man's silver put back in his sack. {beat:0.55} On the way home, {beat:0.15} one brother looked, {beat:0.3} and {beat:0.15} {r:-8 p:-2}behold, {beat:0.25} it was in his sack's mouth.",
  sfx=[("glint", 7.6)])
L("r11", "SAMMY", "Free grain AND their money back? JACKPOT!", say="Free grain AND their money back? {beat:0.15} {r:+6 p:+10}JACKPOT!", r=6, p=6, gap=0.5)
L("r12", "GRANDPA", "They were frightened. They said, \"What is this that God hath done unto us?\"",
  say="They were frightened. {beat:0.45} They said, {beat:0.25} {r:-10 p:-3}What is this that God hath done unto us?", gap=0.5)
H("r13", 2.2)  # back in Canaan: Jacob, worried but steady
L("r14", "GRANDPA", "Next trip, their father said, \"take double money in your hand,\" and return the silver they'd found, since \"peradventure it was an oversight.\" Maybe it was a mistake.",
  say="Next trip, their father said, {beat:0.25} {r:-8 p:-2}take double money in your hand, {beat:0.35} {=}and return the silver they'd found, {beat:0.15} since {beat:0.1} {r:-8 p:-2}peradventure it was an oversight. {beat:0.5} {=}Maybe it was a mistake.")
L("r15", "HAZEL", "They gave it back. Even though nobody would have known.",
  say="They gave it back. {beat:0.45} Even though nobody would have known.", r=-12, p=-6, v=-1.5, gap=0.5)
L("r16", "GRANDPA", "Mm-hmm. Money only works when people trust each other. Those brothers had once been terribly dishonest. Now they were learning honesty.",
  say="Mm hmm. {beat:0.35} Money only works when people trust each other. {beat:0.55} Those brothers had once been terribly dishonest. {beat:0.45} {r:-4 p:+2}Now they were learning honesty.")
H("r17", 2.4, sfx=[("hammer", 0.9), ("hammer", 1.9)])  # the window turns to engraving: a Lydian craftsman stamps electrum
L("r18", "GRANDPA", "Centuries later, in Lydia, in what is now Turkey, people stamped little lumps of electrum, gold mixed with silver, so nobody had to weigh them.",
  say="Centuries later, {beat:0.15} in Lydia, {beat:0.1} in what is now Turkey, {beat:0.2} people stamped little lumps of electrum, {beat:0.15} gold mixed with silver, {beat:0.2} so nobody had to weigh them.")
L("r19", "GRANDPA", "Some of the very first coins! About twenty-six hundred years ago.",
  say="Some of the very first coins! {beat:0.3} About twenty-six hundred years ago.", sfx=[("ting", 0.4)])
L("r20", "GRANDPA", "But something is even more precious than silver.", r=-8, p=-2, gap=0.2)
H("r21", 2.2, sfx=[("glow", 0.2), ("shimmer", 0.6)])  # the memory verse glows in illuminated golden script
L("r22", "GRANDPA", "\"How much better is it to get wisdom than gold! and to get understanding rather to be chosen than silver!\"",
  say="How much better is it to get wisdom than gold! {beat:0.55} And to get understanding {beat:0.1} rather to be chosen than silver!",
  r=-8, p=-2, gap=0.55)
L("r23", "GRANDPA", "That means getting wisdom is way better than getting gold. Money's a fine tool. Wisdom tells you how to use it.",
  say="That means getting wisdom is way better than getting gold. {beat:0.5} Money's a fine tool. {beat:0.35} Wisdom tells you how to use it.")
H("r24", 3.0, sfx=[("badge", 0.3)])  # VIRTUE SPOTLIGHT: HONESTY

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 2.2, seg="Act Two: Felix's Fabulous Fox Bucks", sfx=[("press", 0.3)])  # the square; the press on Felix's cart
L("b01", "FELIX", "Step right up! Why carry heavy, boring coins when you can carry... FELIX'S FABULOUS FOX BUCKS! Each one worth a HUNDRED coins!",
  say="Step right up! {beat:0.25} Why carry heavy, boring coins... {beat:0.15} when you can carry... {beat:0.45} {r:-4 p:+6}Felix's Fabulous Fox Bucks! {beat:0.35} {=}{r:+6 p:+3}Each one worth a HUNDRED coins!",
  sfx=[("sparkle", 4.6)])
L("b02", "SAMMY", "A HUNDRED?!", r=6, p=14, gap=0.35)
L("b03", "FELIX", "I'll trade you TEN Fox Bucks for that one little coin. That's a thousand coins!",
  say="I'll trade you TEN Fox Bucks... {beat:0.25} for that one little coin. {beat:0.35} {r:+6 p:+4}That's a thousand coins!", r=-2)
L("b04", "SAMMY", "Whoa! Shiny paper!", say="{r:-14 p:+8}Whoa! {beat:0.15} {=}{p:+6}Shiny paper!", gap=0.2)
H("b05", 3.2, sfx=[("sparkle", 0.6), ("pop", 1.4), ("pop", 1.6), ("pop", 1.8), ("pop", 2.0), ("pop", 2.2), ("pop", 2.4)])  # the wing drifts, stops; six trait icons ring his head
L("b06", "SAMMY", "Wait. Mr. Fox... how many Fox Bucks can you make?", say="Wait. {beat:0.5} Mr. Fox... {beat:0.25} how many Fox Bucks can you make?", r=-6)
L("b07", "FELIX", "As many as I want! That's the beauty of it!", r=6, p=4, sfx=[("press", 0.1)])
L("b08", "SAMMY", "Then they're not limited. Just like my pebbles!", say="Then they're not limited. {beat:0.35} {p:+6}Just like my pebbles!")
L("b09", "SAMMY", "Mrs. Turnip! Would you take a Fox Buck for a seed cake?", say="Mrs. Turnip! {beat:0.15} Would you take a Fox Buck for a seed, cake?", r=4, p=8, v=1)
L("b10", "TURNIP", "Not on your life, dear.", fx="distant", gap=0.35)
L("b11", "SAMMY", "And they're not accepted.", r=-4, gap=0.4)
L("b12", "FELIX", "They're backed by the full faith and credit of... ME!",
  say="They're backed by the full faith and credit of... {beat:0.45} {r:+4 p:+8}ME!", r=2, gap=0.2)
H("b13", 4.4, sfx=[("press", 0.0), ("rattle", 1.0), ("clank", 1.9), ("burst", 2.5), ("paper_storm", 2.6)])  # the press jams and bursts
H("b14", 2.4, sfx=[("snore", 0.3), ("splat", 1.5)])  # a snail tucks in under a Fox Buck; one sticks across the Sheriff's beak
L("b15", "GOOSE", "HONK! If it smells like a scam, it IS a scam!",
  say="{beat:0.35} If it smells like a scam, {beat:0.25} {r:-6 p:-2}it IS a scam!", sfx=[("honk", 0.0)])  # (fun pass: at the sight of the goose, Benny ducks behind Sammy, Back Scratchers and all)
L("b16", "FELIX", "Come back! You're each worth a HUNDRED coins! ...Each!",
  say="Come back! {beat:0.15} You're each worth a HUNDRED coins! {beat:0.65} {r:-8 p:-4 v:-4}Each!", r=6, fx="offscreen")
# THE IRONIC TURN: Felix is caught by his own price tag
H("b16a", 1.6, sfx=[("bulbs", 0.5)])  # Felix scurries back to his cart, arms full of bills. Benny plucks a Fox Buck off a drift, reads the big "100"... and a BEAN-iant idea lights up his face. He marches up to the cart.
L("b16b", "BENNY", "Mr. Fox! One ball of string, please. Here's a Fox Buck. That's a HUNDRED coins! Keep the change!",
  say="Mister Fox! {beat:0.2} One ball of string, please. {beat:0.3} Here's a Fox Buck. {beat:0.2} That's a hundred coins! {beat:0.3} {r:+4 p:+4}Keep the change!", r=4)  # slaps it on the counter, grinning
L("b16c", "FELIX", "I'm not taking THAT! It's worthless!", say="I'm not taking that! {beat:0.15} It's worthless!", r=6, gap=0.1)  # a snap reflex, pushing the bill away with one claw
H("b16d", 1.8, sfx=[("e2_record_scratch", 0.0)])  # record scratch; dead silence. Every head in the square turns slowly to Felix: Sammy, Hazel, Mrs. Turnip in her doorway, the ladybug, the mouse, even the snail under his Fox Buck blanket. Felix claps a paw over his mouth.
L("b16e", "FELIX", "...Did I say that out loud?", say="Did I say that... out loud?", r=-6, gap=0.3)  # peeking over his paw
L("b16f", "HAZEL", "If even Felix won't take Fox Bucks...", gap=0.1)
L("b16g", "SAMMY+HAZEL+BENNY", "...they're not MONEY!", say="they're not money!", gap=0.4)
L("b17", "SAMMY", "Sorry, Mr. Fox. I'm a steward. This coin isn't mine to trade for paper anybody can print.",
  say="Sorry, Mr. Fox. {beat:0.35} I'm a steward. {beat:0.45} This coin isn't mine to trade... {beat:0.15} for paper anybody can print.",
  r=-4, p=-2, gap=0.45)  # kindly, patting his pouch
# FELIX'S FAST EXIT (series gag; Episode 2's getaway: a paper airplane folded from one jumbo Fox Buck)
L("b17a", "FELIX", "Felix's Fast Deals is now... Felix's Fast EXIT!", say="Felix's Fast Deals is now... {beat:0.3} Felix's Fast Exit!", r=6, sfx=[("sign_flip", 1.2)], gap=0.1)  # he flips the cart sign to CLOSED
H("b17b", 3.4, sfx=[("e2_fold", 0.1), ("e2_plane", 0.9), ("e2_slide_down", 2.2), ("e2_splash_far", 3.1)])  # snap, snap, snap: he folds a jumbo Fox Buck into a paper airplane, hops aboard and glides off over the rooftops, hat clamped to his head; the plane loops once, wobbles, and dives gently out of sight behind the Honeycomb Bank... a faraway SPLOOSH (the duck pond)
L("b17c", "FELIX", "Soft landing!", fx="distant", gap=0.6)
# THE TWIST: the very serious goose was never hunting Benny. He wanted a back scratcher all along.
H("b18", 2.2, sfx=[("thud", 0.2), ("thud", 0.9)])  # CHANGED: the square goes quiet; a long shadow falls over Benny. He turns, very slowly: the Sheriff towers over him, stern, a Fox Buck still stuck to one cheek, rubbing his neck on the lamp post, eyes locked on Benny's armful
L("b18a", "BENNY", "Okay, okay! I confess! I traded ZERO things!", say="Okay, okay! {beat:0.2} I confess! {beat:0.3} I traded zero things!", r=6, gap=0.3)  # drops to his knees, wrists held out, Back Scratchers clattering everywhere
L("b19", "GOOSE", "Son, is that a back scratcher? Do you know how far a goose's neck goes? I'll pay you two coins!",
  say="Son... {beat:0.25} is that a back scratcher? {beat:0.45} Do you know how far a goose's neck goes? {beat:0.45} {r:+6 p:+4}I'll pay you two coins!",
  sfx=[("e2_slide_up", 3.2)])  # CHANGED (picture + sfx): on "how far a goose's neck goes" his neck stretches up... and up... and up, to the itch right at the top
L("b19a", "GOOSE", "Been following you all morning, son. Couldn't work up the nerve to ask.",
  say="Been following you all morning, son. {beat:0.35} Couldn't work up the nerve to ask.", r=-6, gap=0.4)  # shyly flips his little notebook open: a doodle of a back scratcher with a heart around it
L("b20", "BENNY", "Sheriff, you have no idea how much I needed to hear that.",
  say="Sheriff... {beat:0.35} you have no idea how much I needed to hear that.", r=-8, p=4, gap=0.45)
# JOYFUL LAUGHTER 2: the happiest goose in Little Oak
H("b21", 2.4, sfx=[("clinks2", 0.2), ("scratch", 0.9), ("e2_thump_foot", 1.3)])  # CHANGED: two coins clink into Benny's hand; the Sheriff tries a Back Scratcher on the spot way up his neck: scritch... his eyes roll up in bliss and one webbed foot thumps the cobbles like a happy puppy
L("b21a", "GOOSE", "Ohhh... right THERE.", say="Ohhh... {beat:0.3} right there.", r=-8, gap=0.2)
L("b21b", "BENNY", "Ha ha ha ha!", gap=0.0)
L("b21c", "SAMMY", "Ha ha ha ha!", pre=-0.6, gap=0.0)
L("b21d", "HAZEL", "Hee hee hee hee!", pre=-0.7, gap=0.0)
L("b21e", "GOOSE", "Honk honk honk!", say="Honk, honk, honk!", pre=-0.6, gap=0.5, sfx=[("buzz", 0.9)])  # the Sheriff laughs too, a happy honking laugh; Bea buzzes in over the laughter with a fresh jar of honey
L("b22", "BEA", "Fresh delivery, Tilly! Every drop counts!", say="Fresh delivery, Tilly! {beat:0.2} {r:+4 p:+4}Every drop counts!", r=4)
H("b24", 4.6, sfx=[("clink", 0.7), ("whoosh", 1.2), ("clink", 2.0), ("whoosh", 2.6), ("clink", 3.4), ("chime", 4.0)])  # one coin's journey (CHANGED detail: the honey costs two coins, so Benny hands over BOTH of the Sheriff's coins and Grandpa's five seed coins stay untouched, as Episode 3 needs)
L("b25", "BENNY", "Back Scratcher to coins! Coins to honey! No broom! No nails! No STRING!",
  say="Back Scratcher to coins! {beat:0.15} Coins to honey! {beat:0.35} {r:+6 p:+6}No broom! {beat:0.1} No nails! {beat:0.15} {r:+10 p:+12}No STRING!")
L("b26", "SAMMY", "It's a tiny traveler! Sheriff to Benny, Benny to Mrs. Turnip, Mrs. Turnip to the bees, and everybody gets what they need!",
  say="It's a tiny traveler! {beat:0.3} Sheriff to Benny, {beat:0.1} Benny to Mrs. Turnip, {beat:0.1} Mrs. Turnip to the bees, {beat:0.3} {r:-4 p:+4}and everybody gets what they need!")
L("b27", "GRANDPA", "Mm-hmm. A good tool in honest hands.", say="Mm hmm. {beat:0.4} A good tool... {beat:0.2} in honest hands.", pre=0.8, gap=0.45)
H("b28", 2.2)  # the friends on the Trading Post steps, sharing the honey; Benny bows his head
L("b29", "BENNY", "Thanks, God, for coins and honey and wisdom. And for the Sheriff's very long neck. Amen.",
  say="Thanks, God, {beat:0.2} for coins and honey and wisdom. {beat:0.65} And for the Sheriff's very long neck. {beat:0.35} Amen.",
  r=-8, p=-2, v=-1)
L("b30", "ALL", "Amen!", gap=0.6)
L("b31", "SAMMY", "I still didn't get a seed cake, though.", say="I still didn't get a seed, cake, though.", r=-8, p=-2, gap=0.4)
L("b32", "TURNIP", "You know, Sammy, about that song this morning. I'd wager there are folks in this town who'd gladly pay a coin to hear a voice like yours.",
  say="You know, Sammy, {beat:0.2} about that song this morning. {beat:0.5} I'd wager there are folks in this town... {beat:0.15} who'd gladly pay a coin to hear a voice like yours.",
  sfx=[("shop_bell", 0.0)])
L("b33", "SAMMY", "Pay... for my SONG?", say="Pay... {beat:0.4} for my SONG?", r=-6, p=8, gap=0.5)
L("b34", "GRANDPA", "Hmm. Someday, maybe.", say="Hmm. {beat:0.45} Someday, maybe.", r=-6)
H("b35", 1.8, sfx=[("sparkle", 0.3)])  # a small, knowing smile

# ───────────────────────── THE OWL'S DEEP DIVE ─────────────────────────
H("o00", 2.6, seg="The Owl's Deep Dive: The Three Jobs of Money", sfx=[("swoop", 0.3), ("pages", 1.2)])
L("o01", "OWL", "Sources at the ready! Big kids and grown-ups, this one's for you. Sprouts, stay close, because at the end there's a sea creature with a very funny name.",
  say="Sources at the ready! {beat:0.3} Big kids and grown-ups, {beat:0.1} this one's for you. {beat:0.4} {r:+4 p:+4}Sprouts, stay close, {beat:0.1} because at the end there's a sea creature with a very funny name.")
L("o02", "OWL", "Economists say money does three jobs.", gap=0.4)
L("o03", "OWL", "It's a medium of exchange, a go-between, like the Sheriff's coins.",
  say="It's a medium of exchange, {beat:0.15} a go-between, {beat:0.1} like the Sheriff's coins.", sfx=[("pop", 0.2)])
L("o03a", "BENNY", "If there's a medium... is there a LARGE?", say="If there's a medium... {beat:0.2} is there a large?", fx="offscreen", gap=0.25)  # Benny's literal-minded heckle from behind a bookshelf; Hoot peers over her spectacles
L("o03b", "OWL", "No, Benny. \"Medium\" means in the middle.", say="No, Benny. {beat:0.3} Medium means... in the middle.", gap=0.4)  # patient, peering over her spectacles, the faintest smile
L("o04", "OWL", "It's a unit of account, a shared measuring stick, so a broom costs \"two coins,\" not \"three nails and some string.\"",
  say="It's a unit of account, {beat:0.15} a shared measuring stick, {beat:0.15} so a broom costs two coins, {beat:0.15} {r:+6 p:+3}not three nails and some string.",
  sfx=[("pop", 0.2)])
L("o05", "OWL", "And it's a store of value: it keeps until tomorrow without spoiling.",
  say="And it's a store of value: {beat:0.2} it keeps until tomorrow without spoiling.", sfx=[("pop", 0.2)])
H("o06", 2.4)  # three-jobs card
L("o07", "OWL", "The British economist William Stanley Jevons gave barter's headache a famous name. He said every trade needs a \"double coincidence.\"",
  say="The British economist William Stanley Jevons {beat:0.1} gave barter's headache a famous name. {beat:0.35} He said every trade needs a {beat:0.1} double coincidence.",
  sfx=[("pages", 0.2)])
L("o08", "OWL", "Today we call it the \"double coincidence of wants.\" I must want what you have, and you must want what I have, at the same time.",
  say="Today we call it the double coincidence of wants. {beat:0.4} I must want what you have, {beat:0.15} and you must want what I have, {beat:0.15} at the same time.")
L("o09", "OWL", "Adam Smith described the same tangle a century earlier.", sfx=[("pages", 0.2)], gap=0.5)
L("o10", "OWL", "People have used remarkable things as money: cowrie shells across Africa, South Asia, and China; and in eleventh-century Song China, the first widely used government-backed paper money, jiaozi.",
  say="People have used remarkable things as money: {beat:0.25} cowrie shells across Africa, South Asia, and China; {beat:0.35} and in eleventh-century Song China, {beat:0.15} the first widely used government-backed paper money, {beat:0.2} {r:-8}jyow-zuh.")
L("o11", "OWL", "Now, Myth or Fact? \"Roman soldiers were paid in salt, which is where we get the word 'salary.'\"",
  say="Now, {beat:0.15} {r:+4 p:+4}Myth or Fact? {beat:0.4} {=}Roman soldiers were paid in salt, {beat:0.1} which is where we get the word salary.",
  sfx=[("ding", 0.3)])
L("o12", "OWL", "The Latin word salarium really is related to sal, salt. But historians have found no solid evidence that soldiers were actually paid in salt.",
  say="The Latin word salarium {beat:0.1} really is related to sal, {beat:0.1} salt. {beat:0.4} But historians have found no solid evidence {beat:0.1} that soldiers were actually paid in salt.")
L("o13", "OWL", "Verdict: unproven. Take it with a grain of... well, you know.",
  say="Verdict: {beat:0.25} unproven. {beat:0.55} Take it with a grain of... {beat:0.45} {r:-8 p:+3}well, you know.", sfx=[("stamp", 1.0)], gap=0.5)
L("o14", "OWL", "Oaks, Felix learned it the hard way: money keeps its value only when it's limited and trusted. Next time you hold a banknote, ask: what makes people trust this?",
  say="Oaks, {beat:0.15} Felix learned it the hard way: {beat:0.2} money keeps its value only when it's limited and trusted. {beat:0.45} Next time you hold a banknote, ask: {beat:0.2} what makes people trust this?")
L("o15", "OWL", "And now, Sprouts, your surprise! There's a little sea snail whose shiny shell was used as money for hundreds of years.",
  say="And now, Sprouts, {beat:0.1} {r:+6 p:+6}your surprise! {beat:0.35} {=}There's a little sea snail {beat:0.1} whose shiny shell was used as money for hundreds of years.")
L("o16", "OWL", "Its scientific name is Monetaria moneta. Say it with me... \"Money, money!\"",
  say="Its scientific name is {beat:0.15} {r:-12}Mo-neh-tah-ree-uh, mo-neh-tah. {beat:0.45} {=}Say it with me... {beat:0.3} {r:+4 p:+8}Money, money!", gap=0.2)
P("o17", 1.8, "Say it: MONEY, MONEY!")
H("o18", 2.2, sfx=[("sparkle", 0.3), ("ting", 1.3)])  # the cowrie snail peeks out and winks

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.4, seg="Steward Challenge", sfx=[("badge", 0.4)])
L("k01", "BENNY", "Steward Challenge time! It's called the No-Money Game.",
  say="Steward Challenge time! {beat:0.3} It's called... {beat:0.15} {r:-4 p:+6}the No-Money Game.", sfx=[("plop", 3.4)])
L("k02", "HAZEL", "When you see a price tag this week, ask your grown-up, \"If there were no money, what could we trade for this?\"",
  say="When you see a price tag this week, {beat:0.1} ask your grown-up, {beat:0.2} {p:+4}If there were no money, {beat:0.1} what could we trade for this?")
H("k03", 2.6)  # WHEN I see a price tag, I WILL ask...
L("k04", "BENNY", "Then thank God together for coins, honest shopkeepers, and never needing string. It's on page two of your Steward's Seed Journal!",
  say="Then thank God together {beat:0.1} for coins, {beat:0.08} honest shopkeepers, {beat:0.1} and never needing string. {beat:0.4} It's on page two of your Steward's Seed Journal!")
L("k05", "SAMMY", "I'm gonna try to barter my pebble one more time. Just to be sure.",
  say="I'm gonna try to bar-ter my pebble one more time. {beat:0.55} {r:-6 p:-2}Just to be sure.", gap=0.5)

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.0, seg="Seed Recap", sfx=[("ding", 0.3)])
L("q01", "HAZEL", "Seed Recap! Question one: What do we call trading stuff for stuff, with no money?",
  say="Seed Recap! {beat:0.3} Question one: {beat:0.15} What do we call trading stuff for stuff, {beat:0.1} with no money?", sfx=[("tap_pencil", 1.4)])
P("q02", 2.0, "What's it called?")
L("q03", "HAZEL", "Barter!", r=-12, p=6, sfx=[("correct", 0.0)], gap=0.5)
L("q04", "HAZEL", "Question two: Why wouldn't Mrs. Turnip take Sammy's big rock?",
  say="Question two: {beat:0.15} Why wouldn't Mrs. Turnip take Sammy's big rock?", sfx=[("tap_pencil", 0.2)])  # CHANGED: "pebble" -> "big rock" (the boulder)
P("q05", 2.0, "Why not?")
L("q06", "HAZEL", "Rocks are everywhere! Good money is limited and accepted.",
  say="Rocks are everywhere! {beat:0.3} Good money is limited {beat:0.05} and accepted.", sfx=[("correct", 0.0)], gap=0.5)  # CHANGED: "Anyone can pick up a pebble!" -> "Rocks are everywhere!"
L("q07", "HAZEL", "Question three: What does Proverbs say is better than gold?",
  say="Question three: {beat:0.15} What does Proverbs say is better than gold?", sfx=[("tap_pencil", 0.2)])
P("q08", 2.0, "Better than gold?")
L("q09", "HAZEL", "Wisdom!", p=6, sfx=[("correct", 0.0)], gap=0.3)
L("q09a", "SAMMY", "Better than seed cakes?", fx="offscreen", gap=0.2)  # a small, hopeful voice from behind the board
L("q09b", "HAZEL", "Even seed cakes, Sammy.", gap=0.5)  # Sammy's head pops up: an astonished "oh!" face
L("q10", "GRANDPA", "And a Seed from the Past. Last time we learned a word for someone trusted to take care of what belongs to someone else. What's that word?",
  say="And a Seed from the Past. {beat:0.4} Last time we learned a word for someone trusted {beat:0.1} to take care of what belongs to someone else. {beat:0.4} What's that word?")
P("q11", 2.0, "What's the word?")
L("q12", "GRANDPA", "A steward! And whose things are we stewarding? God's.",
  say="A steward! {beat:0.45} And whose things are we stewarding? {beat:0.45} {r:-6 p:-2}God's.", sfx=[("correct", 0.0)], gap=0.6)

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 47.0, seg="Memory Verse Song")  # 3/4 waltz in D, 96 BPM, 75 beats (audio built by songs.py)

# ───────────────────────── OPEN LOOP & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 2.2, seg="Next Time & Grown-Ups' Moment", sfx=[("crickets", 0.0)])  # night; Benny's workshop; one candle
L("e01", "BENNY", "One... two... three... four... five. Okay. Once more. One...",
  say="One... {beat:0.4} two... {beat:0.4} three... {beat:0.4} four... {beat:0.4} five. {beat:0.9} Okay. {beat:0.35} Once more. {beat:0.45} One...",
  fx="whisper", r=-8, gap=0.4, sfx=[("ting", 0.1), ("ting", 1.1), ("ting", 2.1), ("ting", 3.1), ("ting", 4.1)])
H("e02", 1.2, sfx=[("window_open", 0.2)])  # Sammy's sleepy head pops in through the window
L("e03", "SAMMY", "Benny? It's the middle of the night. What are you doing?",
  say="Benny? {beat:0.35} It's the middle of the night. {beat:0.3} What are you doing?", r=-10, p=-4, v=-2)
L("e04", "BENNY", "Shhh. Counting. They're so shiny. Somebody has to keep them company.",
  say="Shhh. {beat:0.35} Counting. {beat:0.55} They're so shiny. {beat:0.55} {r:-6 p:-2}Somebody has to keep them company.", fx="whisper", gap=0.4)
H("e05", 1.6)  # Sammy turns slowly to the camera
L("e06", "SAMMY", "Is Benny... okay?", say="Is Benny, okay?", r=-8, gap=0.4)
# NEXT TIME teaser (about 12 s): glimpses of Episode 3, "Good Servant, Terrible Master"
H("e07", 1.3, sfx=[("pop", 0.1)])  # the NEXT TIME on LITTLE OAK banner swoops in
L("n01", "SAMMY", "Next time on Little Oak... Benny's coins start bossing HIM around!",
  say="{r:-8 p:-2}Next time on Little Oak... {beat:0.35} {=}Benny's coins start {r:+6 p:+8}bossing HIM around!", gap=0.25)  # glimpse: Benny polishing coin 48, a moat around his coin "vault"
L("n02", "BENNY", "DON'T TOUCH THEM!", say="DON'T, touch them!", r=6, p=-4, v=2, gap=0.35)  # glimpse: Benny shields the coins from Sammy's wing
L("n03", "SAMMY", "Can a tool... turn into a boss?", say="{r:-6}Can a tool... {beat:0.3} {r:-10 p:-4}turn into a boss?", gap=0.3)  # glimpse: a hammer and a birdhouse; Sammy to camera
H("n04", 2.4, sfx=[("sparkle", 0.2)])  # TITLE: Money... Good Servant or Terrible Master?
H("e08", 1.6, sfx=[("clack", 0.6)])  # the library at dusk; Professor Hoot closes a book
L("e09", "OWL", "Grown-ups, a confession from an old professor: I didn't properly learn what money is until university. Your children just learned it before lunch.",
  say="Grown-ups, {beat:0.15} a confession from an old professor: {beat:0.25} I didn't properly learn what money is until university. {beat:0.4} {r:+2 p:+4}Your children just learned it before lunch.")
L("e10", "OWL", "If you know a family, classroom, or co-op who would enjoy learning alongside you, sharing Little Oak with them is a lovely way to plant a seed. Little by little, faithful and true...",
  say="If you know a family, classroom, or co-op who would enjoy learning alongside you, {beat:0.15} sharing Little Oak with them is a lovely way to plant a seed. {beat:0.5} {r:-6 p:-2}Little by little, {beat:0.15} faithful and true...",
  gap=0.25)
L("e11", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── SUNSET TAG ─────────────────────────
# The button: the fox who printed a million can't buy one seed cake, and gets Sammy's line from Episode 1.
# The seed-cake gag, third time flipped: it isn't Sammy who finally gets a seed cake. It's Felix.
H("x00", 2.2, seg="Sunset Surprise", sfx=[("e2_wheelbarrow", 0.1), ("e2_tummy", 1.3)])  # sunset at the Trading Post: Felix trudges up, damp from the duck pond, a lily pad on his straw hat, pushing a squeaky wheelbarrow heaped with Fox Bucks; his tummy rumbles. Mrs. Turnip leans out of her window.
L("x01", "FELIX", "One seed cake, please! I'll pay... a MILLION Fox Bucks!", say="One seed cake, please! {beat:0.3} I'll pay... {beat:0.3} a million Fox Bucks!", r=2)  # a grand sweep of his paw at the wheelbarrow
L("x02", "TURNIP", "Felix, dear... that's paper.", say="Felix, dear... {beat:0.4} that's paper.", gap=0.3)
L("x03", "FELIX", "But it's my FAVORITE paper!", say="But it's my favorite paper!", r=4, gap=0.5)  # Sammy's line from Episode 1 ("But it's my FAVORITE rock!"), now from the fox
L("x04", "FELIX", "I spent every coin I had... on ink.", say="I spent every coin I had... {beat:0.4} on ink.", r=-8, gap=0.4, sfx=[("e2_drip", 2.4)])  # he turns out his pockets: empty; a single drop of ink drips out
H("x05", 1.6, sfx=[("swish", 0.6)])  # Mrs. Turnip's face softens; she slides a warm seed cake across the windowsill to him
L("x06", "TURNIP", "Pay me tomorrow, dear. With a real coin.", say="Pay me tomorrow, dear. {beat:0.3} With a real coin.", gap=0.3)
L("x07", "FELIX", "...Deal.", say="Deal.", r=-4, gap=0.5)  # touched; he takes the cake in both paws, a real smile for once
H("x08", 1.0, sfx=[("pop", 0.2)])  # Sammy's head pops up at the corner of the window; his beak drops open
L("x09", "SAMMY", "HE got a seed cake?!", say="He got a seed cake?!", r=6, gap=1.0)  # to camera, outraged in the cutest way

# ───────────────────────── END ─────────────────────────
H("z00", 9.0, seg="End")  # pull back from the Trading Post at sunset; one stray Fox Buck flutters off Felix's wheelbarrow, past the window, and lands in a puddle; oak-leaf logo
