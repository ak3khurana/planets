"""Episode 7 beat sheet: "The Three Jars: Give, Save, Spend". Every spoken line, pause and visual hold, in order.

Each entry is one of:
  L(id, who, text, **opts)   a spoken line (text is the caption, verbatim from the script)
  H(id, secs, **opts)        a visual-only hold (action, transition, music moment); its comment describes the picture
  P(id, secs, prompt)        a viewer-response pause (Blue's Clues style), shown on screen

Line options:
  say    text sent to the voice engine when it must differ from the caption
         {beat} or {beat:1.2} inserts a silent beat; *asterisks* are stripped;
         {r:+8 p:-4 v:-3} changes rate (%), pitch (Hz) and level (dB) for the words that follow,
         relative to the line's own settings, and {=} goes back (see lib/tts.py). Changes sit at phrase breaks.
  r, p   rate (%) and pitch (Hz) offsets added to the character's base voice
  v      volume offset in dB at mix time
  fx     voice processing: distant | whisper | thought | offscreen | muffled
  gap    silence after the line (seconds); default 0.32
  pre    silence before the line (seconds)
  seg    starts a new segment (chapter)
  sfx    [(name, offset_seconds_from_line_start), ...]

CAST RULE (the creator's, non-negotiable): the characters are only animals, birds, fruits and vegetables, and every
plot belongs to them. No human being speaks anywhere and no Biblical person is drawn in this episode: in the Ring
Window, Grandpa Moss tells the story of Abram, Melchizedek and Jacob and reads the Scripture, while the picture shows
only places, objects, animals and light (a dusty homeward road with footprints, laden donkeys and a flock with
clonking bells; the gate of Salem with bread and a cup of wine on a stone table; ten golden sheaves with the first one
given; a stone pillow under the stars at Bethel with a stairway of light; the stone set up as a pillar, shining with
oil). The thinkers in the Owl's Deep Dive appear only as books, journals, quills, dates and quotations (source cards).
The market crowd, the shoppers and the Seed Lab audience are animals (rabbits, hedgehogs, a ladybug, a field mouse).

The beat ids are referenced by the score (score.py), the songs (songdefs.py) and the shot list (shots_*.js).
Voice direction: every line is cast for a feeling first (curious, deadpan, awed, tender, triumphant) and then tuned
with rate/pitch; quotations from Scripture are read a touch slower and lower.
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz)   returning voices exactly as in Episodes 1-2
    "SAMMY": ("en-US-AnaNeural", 0, 0),
    "HAZEL": ("en-US-EmmaNeural", -6, 16),
    "BENNY": ("en-US-BrianNeural", -12, 14),
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),
    "FELIX": ("en-US-RogerNeural", 6, -2),
    "OWL": ("en-GB-HollieNeural", -4, -4),
    "TURNIP": ("en-IE-EmilyNeural", -6, -6),
    "BEA": ("en-US-AvaNeural", 2, 22),              # Episode 2's sunny, buzzy honeybee teller
    # new in Episode 7: PASTOR ABEL HERON, a tall, gentle gray heron in a minister's collar who moves slowly and
    # deliberately (pastor of Little Oak Chapel). A warm, low, unhurried American voice, clearly apart from
    # Grandpa's British warmth and Benny's bright teen voice (auditioned against Luke, Mitchell, Connor, Steffan).
    "HERON": ("en-US-AndrewNeural", -12, -8),
}
ALL = ["SAMMY", "HAZEL", "BENNY", "GRANDPA"]
# caption labels (timeline.py)
LABELS = {"OWL": "PROFESSOR HOOT", "TURNIP": "MRS. TURNIP", "GRANDPA": "GRANDPA MOSS", "HERON": "PASTOR HERON"}

BEATS = []


def L(id, who, text, **o):
    BEATS.append(dict(kind="line", id=id, who=who, text=text, **o))


def H(id, secs, **o):
    BEATS.append(dict(kind="hold", id=id, dur=secs, **o))


def P(id, secs, prompt, **o):
    BEATS.append(dict(kind="pause", id=id, dur=secs, prompt=prompt, **o))


# ───────────────────────── COLD OPEN ─────────────────────────
H("c00", 4.2, seg="Cold Open", sfx=[("e7_market", 0.0), ("shop_bell", 1.6)])  # market day at Turnip's Trading Post: bunting, baskets, bustle (rabbits with baskets, a hedgehog pair, a ladybug); beside the door Sammy stands on an upturned barrel, eyes closed; his acorn cap lies upside down at his feet
H("c01", 24.2, sfx=[("e7_hush", 0.0), ("e7_capclink", 12.6), ("e7_capclink", 22.85), ("e7_capclink", 23.35)])  # Sammy sings, eyes closed, unaccompanied (audio: songs.py 'market'); the bustle hushes; shoppers drift closer; a coin drops into the cap after "bright", two more after "right"
H("c02", 5.4, sfx=[("e7_applause", 0.1), ("e7_sniffle", 1.5), ("glint", 3.0)])  # he opens his eyes: the animals are smiling and clapping; a field mouse dabs a tear with a leaf; Sammy looks down... three coins glint in his acorn cap
L("c03", "SAMMY", "Wait... WHAT?! Why are people giving me MONEY?!",
  say="{r:-10 p:-2}Wait... {beat:0.3} {=}{r:+8 p:+14}WHAT?! {beat:0.25} {=}{r:+6 p:+6}Why are people giving me money?!", gap=0.35)
L("c04", "TURNIP", "I told you, dear. Folks will pay to hear a voice like that.",
  say="I told you, dear. {beat:0.4} {r:-4 p:+2}Folks will pay to hear a voice like that.", pre=0.1, gap=0.45,
  sfx=[("shop_bell", 0.0)])  # from the doorway, with a wink
H("c05", 3.4, sfx=[("e7_capclink", 0.4), ("e7_capclink", 0.55)])  # Sammy lifts the cap in both wings and stares at the coins as if they might vanish; he gives it a tiny shake (they jingle); they're still there
L("c06", "SAMMY", "I just got paid... for SINGING! Now what do I DO with it?!",
  say="{r:-12 p:-4 v:-2}I just got paid... {beat:0.45} {=}{r:+4 p:+10}for singing! {beat:0.6} {=}{r:+8 p:+6}Now what do I {r:+2 p:+14}do with it?!", gap=0.3)  # to camera: an awed whisper that bursts into a shout, then a frantic question
P("c07", 2.5, "What would YOU do with your first coins?")

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title", sfx=[("shimmer", 8.2)])  # chant + swoop through Little Oak (audio: songs.py 'title'); gag: Sammy sings the last "LITTLE OAK!" so beautifully the title letters sway like they're dancing
H("t01", 3.0, sfx=[("e7_jar_clink", 0.7), ("e7_jar_clink", 1.15), ("e7_jar_clink", 1.6)])  # episode title card THE THREE JARS: GIVE, SAVE, SPEND; three little jars pop up under it, one coin clinking into each

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 3.8, seg="Act One: Mine-Mine?", sfx=[("snore", 0.2), ("whoosh", 1.2)])  # the Old Oak: Grandpa Moss dozes on his bench (one soft snore); Hazel with her clipboard; Benny with a little jar labeled TILL: 3; Sammy zooms in, cap held in his wings
L("a01", "SAMMY", "Everybody! I got PAID! For SINGING! Three coins!",
  say="{r:+8 p:+8}Everybody! {beat:0.15} I got paid! {beat:0.1} {r:+12 p:+14}For singing! {beat:0.3} {=}{r:+4 p:+10}Three coins!", sfx=[("e7_capclink", 3.0)])
H("a01b", 2.2, sfx=[("e7_capclink", 0.3), ("sparkle", 0.6)])  # Sammy tips the cap toward them: three coins gleam; Hazel and Benny lean in, eyes wide
L("a02", "HAZEL", "Sammy, that's amazing!", r=4, p=6, gap=0.25)
L("a03", "SAMMY", "Remember when I tried to buy a seed cake with a song, and Mrs. Turnip said no? Now people pay ME for songs!",
  say="Remember when I tried to buy a seed cake with a song, {beat:0.1} and Mrs. Turnip said no? {beat:0.45} {r:+6 p:+10}Now people pay me {beat:0.08} for songs!")
L("a04", "HAZEL", "That's money as a go-between! They had coins, you had a song, and the coins made the trade work!",
  say="That's money as a go-between! {beat:0.25} They had coins, {beat:0.08} you had a song, {beat:0.15} {r:+4 p:+4}and the coins made the trade work!", r=2)  # precise and delighted, like a solved sum
L("a05", "BENNY", "And I've sold three cups of berry-ade this week! Two of them were to Mrs. Turnip, but still! And Sammy, these aren't Grandpa's seed money. You EARNED these!",
  say="And I've sold three cups of berry aid this week! {beat:0.5} {r:-8 p:-4 v:-2}Two of them were to Mrs. Turnip, {beat:0.15} {r:-4 p:+2}but still! {beat:0.45} {=}And Sammy, {beat:0.1} these aren't Grandpa's seed money. {beat:0.3} {r:-6 p:+6}You earned these!",
  sfx=[("e7_capclink", 0.4)])  # holds up his till jar and gives it a proud rattle; then, sheepish, the confession
L("a06", "SAMMY", "So they're MINE! Mine-mine!", say="So they're mine! {beat:0.25} {r:+8 p:+16}Mine-mine!", r=4, p=6, gap=0.5)  # hugging the cap
L("a07", "GRANDPA", "Hmm. Whose are they, really?", say="Hmm... {beat:0.3} Whose are they... {beat:0.1} really?", r=-6, p=-2, pre=0.8, gap=0.5)  # eyes still closed
L("a08", "SAMMY", "I KNEW you were going to ask that. God's. Entrusted to me. But I earned them, so I get to choose how to steward them?",
  say="{r:-8 p:-6}I knew you were going to ask that. {beat:0.55} {=}{r:-10 p:-2}God's. {beat:0.25} Entrusted to me. {beat:0.45} {=}{r:+4 p:+8}But I earned them, {beat:0.1} so I get to choose how to steward them?")  # a groan, then the dutiful answer, then brightening into a hopeful question
L("a09", "GRANDPA", "That's right.", r=-8, gap=0.4)  # opening one eye
L("a10", "SAMMY", "Then I choose... THREE seed cakes! Or one GIANT seed cake! Or three giant seed cakes, and I share one crumb with each of you!",
  say="Then I choose... {beat:0.35} {r:+6 p:+8}three seed cakes! {beat:0.2} {r:+4 p:+4}Or one {r:-6 p:+12}giant seed cake! {beat:0.25} {=}{r:+10 p:+10}Or three giant seed cakes, {beat:0.15} {=}{r:-2 p:+2}and I share one crumb with each of you!",
  gap=0.4)  # the fantasy grows with every option; he means the crumb as a big gift
H("a10b", 3.6, sfx=[("thought_in", 0.1)])  # Sammy's daydream bubble: a wobbling tower of three enormous seed cakes, and three tiny crumbs on three tiny plates for his friends
L("a11", "BENNY", "One crumb. Wow. Generous.", say="One crumb. {beat:0.4} Wow. {beat:0.35} Generous.", r=-14, p=-6, gap=0.45)  # bone-dry
L("a12", "GRANDPA", "Before you spend, let me find something.", say="Before you spend, {beat:0.2} let me find something.", r=-4, gap=0.2)
H("a13", 3.0, sfx=[("e7_rummage", 0.3)])  # Grandpa reaches into the canvas satchel beside his bench. Slowly. Very slowly.
H("a14", 2.0, sfx=[("e7_teacup", 0.4)])  # out comes a teacup (he sets it on the bench)
H("a15", 2.0, sfx=[("e7_sock", 0.4)])  # a single striped sock
H("a16", 2.2, sfx=[("e7_harmonica", 0.35)])  # a harmonica (he gives it one tiny wheeze)
H("a17", 2.4, sfx=[("e7_sandwich", 0.4)])  # a very old sandwich (Sammy, Hazel and Benny lean back)
L("a18", "GRANDPA", "Ah. There you are, Tuesday.", say="Ah. {beat:0.45} {r:+2 p:+2}There you are, {beat:0.15} Tuesday.", r=-4, gap=0.5)  # warmly, to the sandwich
H("a18b", 1.6)  # Sammy, Hazel and Benny exchange a look; Grandpa gives the sandwich a fond pat, sets it down and keeps rummaging
H("a19", 4.4, sfx=[("e7_rummage", 0.1), ("e7_pinecone", 0.9), ("e7_flinch", 2.0)])  # more rummaging; a pinecone tumbles out and rolls toward Hazel; she flinches and stares at it a beat too long
L("a20", "BENNY", "Hazel? You okay?", say="Hazel? {beat:0.2} You okay?", r=-4, p=2)
L("a21", "HAZEL", "Fine! Totally fine. Pinecones are... great.",
  say="{r:+10 p:+8}Fine! {beat:0.08} Totally fine. {beat:0.35} {=}Pinecones are... {beat:0.4} {r:-4 p:+10}great.", gap=0.4)  # far too fast, then a thin, unconvincing smile
L("a22", "BENNY", "Hey, where do you keep YOUR coins, anyway?", say="Hey, {beat:0.1} where do you keep your coins, anyway?", r=-2, p=2, gap=0.25)
L("a23", "HAZEL", "Somewhere safe. Let's talk about Sammy!",
  say="Somewhere safe. {beat:0.2} {r:+12 p:+10}Let's talk about Sammy!", r=2, gap=0.4)  # quickly changing the subject
L("a24", "GRANDPA", "Here we are.", r=-8, gap=0.2)
H("a25", 4.6, sfx=[("e7_jar_set", 0.3), ("e7_jar_set", 1.0), ("e7_jar_set", 1.7), ("sparkle", 2.2)])  # Grandpa sets down three clear glass jars, hand-lettered: GIVE (open-hand icon), SAVE (acorn icon), SPEND (basket icon)
L("a26", "SAMMY", "Jars? Coins go in JARS?", say="Jars? {beat:0.3} Coins go in {r:+4 p:+12}jars?", r=-2, p=4, gap=0.35)
L("a27", "GRANDPA", "These jars are going to help you decide, Sammy. And I know just the bee to explain them.",
  say="These jars are going to help you decide, Sammy. {beat:0.5} And I know just the bee {beat:0.1} to explain them.", gap=0.25,
  sfx=[("buzz", 4.6)])

H("a28", 2.4, sfx=[("e7_bee_zip", 0.2)])  # a small buzzing shadow zips across the three jars; the friends look up and around

# Act One pacing: a touch slower and airier than the default, so the jokes land and the Seed Lab opens after 3:00
for _b in BEATS:
    if _b["kind"] == "line" and _b["id"].startswith("a"):
        _b["r"] = _b.get("r", 0) - 3
        _b.setdefault("gap", 0.45)

# ───────────────────────── THE SEED LAB ─────────────────────────
H("s00", 2.8, seg="The Seed Lab: Every Drop Counts", sfx=[("lab_bubble", 0.2), ("bulbs", 0.9), ("e7_bee_zip", 1.4)])  # the Seed Lab; Bea Honeycutt in a tiny teller's visor zips in and lands on the bench beside the three jars and a row of ten shiny coins (the grown-ups' reminder pill shows here)
L("s01", "BEA", "Every drop counts! Welcome to the Seed Lab! I'm Bea, head teller at the Honeycomb Bank, and I LOVE sorting coins!",
  say="{r:+4 p:+4}Every drop counts! {beat:0.25} {=}Welcome to the Seed Lab! {beat:0.2} I'm Bea, {beat:0.08} head teller at the Honeycomb Bank, {beat:0.15} and I {r:-6 p:+10}love sorting coins!")
L("s02", "SAMMY", "You and Hazel should start a club.", r=-6, p=-2, gap=0.4)  # aside
L("s03", "BEA", "We have! Meetings are very organized. Now: three jars. GIVE is for God and for helping others. SAVE is for later. SPEND is for now. Let's practice with ten coins.",
  say="We have! {beat:0.2} {r:-6 p:-2}Meetings are very organized. {beat:0.5} {=}Now: {beat:0.15} three jars. {beat:0.3} Give is for God {beat:0.08} and for helping others. {beat:0.3} Save is for later. {beat:0.3} Spend is for now. {beat:0.4} Let's practice with ten coins.",
  sfx=[("pop", 3.4), ("pop", 6.0), ("pop", 7.5), ("clinks5", 9.4)])  # each label lights as she names it
L("s04", "BEA", "Before we start, a question for you at home: which jar should Sammy fill FIRST?",
  say="Before we start, {beat:0.1} a question for you at home: {beat:0.35} which jar should Sammy fill {r:-8 p:+8}first?", gap=0.2)  # to camera
P("s05", 3.0, "Which jar should Sammy fill FIRST?")
L("s06", "BEA", "A lot of people think, \"Spend first, and give whatever's left over.\" But what's usually left over?",
  say="A lot of people think, {beat:0.15} {r:+6 p:+6}Spend first, {beat:0.08} and give whatever's left over. {beat:0.45} {=}But what's usually {beat:0.1} left over?")
L("s07", "SAMMY", "...Crumbs?", say="Crumbs?", r=-10, p=-2, pre=0.4, gap=0.3)  # peering into an empty jar
L("s08", "BEA", "Crumbs! So we flip it. GIVE first. Then SAVE. Then SPEND wisely. Give first, save next, spend wisely!",
  say="Crumbs! {beat:0.3} So we flip it. {beat:0.4} {r:-6 p:+4}Give first. {beat:0.25} {=}Then save. {beat:0.25} Then spend wisely. {beat:0.5} {r:+4 p:+6}Give first, {beat:0.08} save next, {beat:0.08} spend wisely!",
  sfx=[("e7_flip", 0.9)])  # the jars swap round with a flourish: GIVE moves to the front
H("s09", 4.2, sfx=[("e7_jar_clink", 0.4), ("e7_jar_clink", 1.1), ("e7_jar_clink", 1.35), ("e7_jar_clink", 1.6),
                   ("e7_jar_clink", 2.3), ("e7_jar_clink", 2.52), ("e7_jar_clink", 2.74), ("e7_jar_clink", 2.96), ("e7_jar_clink", 3.18), ("e7_jar_clink", 3.4)])  # Bea drops the coins: one into GIVE (clink), three into SAVE (clink-clink-clink), six into SPEND (six clinks)
L("s10", "BEA", "One to give, three to save, six to spend. That's ten.",
  say="One to give, {beat:0.2} three to save, {beat:0.2} six to spend. {beat:0.4} {r:-4 p:+4}That's ten.", gap=0.25)
H("s11", 3.4, sfx=[("chalk", 0.2), ("chalk", 1.0), ("chalk", 1.8)])  # the chalkboard draws the jars as bars, each labeled with numbers: GIVE 1 of 10 = 10%, SAVE 3 of 10 = 30%, SPEND 6 of 10 = 60%
L("s12", "BEA", "That's just one example! Every family chooses its own amounts. But the order matters most. The first and best part goes to God. The Bible calls that firstfruits.",
  say="That's just one example! {beat:0.25} Every family chooses its own amounts. {beat:0.45} But the order {r:-6}matters most. {beat:0.4} {=}The first and best part {beat:0.08} goes to God. {beat:0.4} {r:-6 p:-2}The Bible calls that {beat:0.15} first fruits.",
  sfx=[("badge", 10.6)])
H("s13", 2.8)  # VOCAB: FIRSTFRUITS = the first and best part, given to God
H("s14", 2.8, sfx=[("pop", 0.2)])  # VOCAB: SAVE = keep money for later instead of spending it now
L("s15", "SAMMY", "Okay! I have three coins. One to give... one to save... and one to spend!",
  say="Okay! {beat:0.2} I have three coins. {beat:0.45} {r:-10 p:-2}One to give... {beat:0.4} one to save... {beat:0.4} {=}{r:+6 p:+10}and one to spend!",
  sfx=[("e7_jar_clink", 2.7), ("e7_jar_clink", 4.4), ("e7_jar_clink", 6.2)])  # thinking hard, tongue out; a coin hovers over each jar as he says it
L("s16", "BEA", "A third to giving? Sammy, that's generous!", say="A third to giving? {beat:0.3} {r:+4 p:+6}Sammy, that's generous!", gap=0.4)
L("s17", "SAMMY", "And what about Grandpa's seed coin? Which jar?", say="And what about Grandpa's seed coin? {beat:0.3} Which jar?", r=-2, p=2)
L("s18", "BEA", "None of them! That coin isn't yours to divide. It's entrusted. Keep it in its own pouch, separate. When money has its own place, it's easier to treat it the right way.",
  say="None of them! {beat:0.3} That coin isn't yours to divide. {beat:0.3} {r:-6 p:-2}It's entrusted. {beat:0.45} {=}Keep it in its own pouch, {beat:0.1} separate. {beat:0.4} When money has its own place, {beat:0.1} it's easier to treat it the right way.",
  sfx=[("e7_pouch", 5.0)])  # a little drawstring pouch appears apart from the jars
L("s19", "GRANDPA", "Mm-hmm. And giving first isn't a new idea. It's very, very old. Let's count the rings.",
  say="Mm hmm. {beat:0.35} And giving first isn't a new idea. {beat:0.4} It's very, {beat:0.1} very old. {beat:0.55} {r:-4 p:-2}Let's count the rings.", gap=0.4)

# ───────────────────────── THE RING WINDOW ─────────────────────────
H("r00", 3.4, seg="The Ring Window: The King, the Priest, and the Tenth", sfx=[("ripple", 0.4), ("ripple", 1.6), ("glow", 2.2)])  # Grandpa's hand on the bark; the rings ripple outward; the knothole glows
L("r01", "GRANDPA", "Let's count back... past kings and kingdoms... about four thousand years... to a tired traveler coming home from a battle.",
  say="Let's count back... {beat:0.45} past kings and kingdoms... {beat:0.45} about four thousand years... {beat:0.5} {r:-6 p:-2}to a tired traveler {beat:0.1} coming home from a battle.",
  r=-6, sfx=[("timesweep", 0.3)])
H("r02", 5.6, sfx=[("wind", 0.0), ("e7_flock", 0.8)])  # watercolor and stained-glass light, letterboxed (no people are ever shown): a dusty road winds through hills at sunset; a long trail of footprints in the dust; laden donkeys and a flock of sheep and goats with clonking bells stream homeward; campfire smoke rises from tents on a far hill
L("r03", "GRANDPA", "Abram had just rescued his nephew Lot from the armies of four kings. On his way home, a mysterious man came out to meet him. The Bible says, \"Melchizedek king of Salem brought forth bread and wine: and he was the priest of the most high God.\"",
  say="Abram had just rescued his nephew Lot {beat:0.1} from the armies of four kings. {beat:0.5} On his way home, {beat:0.15} a mysterious man came out to meet him. {beat:0.55} The Bible says, {beat:0.3} {r:-10 p:-3}Melchizedek king of Salem {beat:0.1} brought forth bread and wine: {beat:0.3} and he was the priest of the most high God.",
  gap=0.4)
H("r04", 5.8, sfx=[("e7_bread", 1.2), ("e7_pour", 2.8), ("e7_dove", 4.4)])  # the gate of Salem, a small stone city on a hill in golden light; before the gate, on a plain stone table, a round loaf and a clay cup; the loaf breaks open, wine is poured into the cup, a dove settles on the gate (objects and light only)
L("r05", "GRANDPA", "Melchizedek blessed him: \"Blessed be Abram of the most high God, possessor of heaven and earth.\"",
  say="Melchizedek blessed him: {beat:0.35} {r:-10 p:-3}Blessed be Abram of the most high God, {beat:0.3} possessor of heaven and earth.",
  gap=0.4, sfx=[("glow", 3.0)])  # the light over the table grows warmer: sky above, hills below
L("r06", "SAMMY", "Possessor! That means OWNER! God owns heaven AND earth! Just like we learned at the very beginning!",
  say="{r:+4 p:+6}Possessor! {beat:0.15} That means {r:+6 p:+14}owner! {beat:0.3} {=}God owns heaven {r:-4 p:+10}and earth! {beat:0.3} {=}Just like we learned at the very beginning!",
  gap=0.35)
L("r07", "GRANDPA", "That's right, Sammy. And then Abram did something. The Bible says simply, \"And he gave him tithes of all.\"",
  say="That's right, Sammy. {beat:0.45} And then Abram did something. {beat:0.5} The Bible says simply, {beat:0.35} {r:-12 p:-3}And he gave him {beat:0.1} tithes of all.",
  gap=0.4)
H("r08", 6.0, sfx=[("e7_sheaf", 1.2), ("e7_sheaf", 2.0), ("glow", 3.0)])  # ten golden sheaves stand in a row on the road (with ten clay jars and ten sheep behind); the FIRST sheaf glows, then is carried forward to rest beside the bread and the cup on the stone table: one out of ten, given first
L("r09", "HAZEL", "What's a tithe?", say="What's a tithe?", r=-6, p=2, gap=0.3)  # quietly curious
L("r10", "GRANDPA", "A tenth. Before Abram kept anything for himself, he gave a tenth to God's priest.",
  say="A tenth. {beat:0.5} Before Abram kept anything for himself, {beat:0.2} he gave a tenth {beat:0.1} to God's priest.",
  sfx=[("badge", 5.2)])
H("r11", 2.8)  # VOCAB: TITHE = one-tenth, given to God
H("r12", 6.0, sfx=[("ripple", 0.2), ("e7_stars", 1.4), ("glow", 3.6)])  # the rings ripple: a deep starry night on a lonely hill at Bethel; a small traveler's bundle and a staff lie beside a smooth stone used as a pillow (no one is shown); from the stone, a stairway of soft golden light rises up into the stars
L("r13", "GRANDPA", "Years later, Abram's grandson Jacob was running away from home with almost nothing. God met him in a dream. When he woke, Jacob made a promise: \"of all that thou shalt give me I will surely give the tenth unto thee.\"",
  say="Years later, {beat:0.15} Abram's grandson Jacob was running away from home {beat:0.1} with almost nothing. {beat:0.55} God met him in a dream. {beat:0.55} When he woke, {beat:0.15} Jacob made a promise: {beat:0.4} {r:-12 p:-3}of all that thou shalt give me {beat:0.25} I will surely give the tenth unto thee.",
  gap=0.4)
H("r14", 5.2, sfx=[("e7_oil", 1.2), ("shimmer", 3.4)])  # dawn at Bethel: the pillow stone now stands upright as a pillar; oil glistens down its side; the first sunlight touches it (objects and light only)
L("r15", "BENNY", "\"Of all that THOU shalt give me.\" He knew it all came from God first.",
  say="Of all that {r:-10 p:+6}thou {=}shalt give me. {beat:0.45} He knew it all came from God {beat:0.1} first.", r=-8, p=-2)  # slowly, working it out
L("r16", "HAZEL", "So giving first is like saying, \"Thank You, God. It's all Yours anyway.\"",
  say="So giving first is like saying, {beat:0.3} {r:-6 p:-2}Thank You, God. {beat:0.25} It's all Yours anyway.", r=-4, p=-2, gap=0.45)  # softly
L("r17", "GRANDPA", "Mm-hmm. Christians talk about exactly how much to give today. But the Bible says, \"God loveth a cheerful giver.\" A tenth is a wonderful place to start.",
  say="Mm hmm. {beat:0.4} Christians talk about exactly how much to give today. {beat:0.5} But the Bible says, {beat:0.3} {r:-10 p:-2}God loveth a cheerful giver. {beat:0.55} {=}A tenth is a wonderful place to start.")
H("r18", 2.6, sfx=[("glow", 0.2), ("shimmer", 0.6)])  # the memory verse glows in golden script: "Honour the LORD with thy substance, and with the firstfruits of all thine increase:" (Proverbs 3:9)
L("r19", "GRANDPA", "\"Honour the LORD with thy substance, and with the firstfruits of all thine increase.\"",
  say="Honour the Lord with thy substance, {beat:0.45} and with the first fruits {beat:0.1} of all thine increase.",
  r=-8, p=-2, gap=0.55)  # Scripture: slower, lower, every word placed
L("r20", "GRANDPA", "That means give to God first, from the very first and best of what you get.",
  say="That means {beat:0.1} give to God first, {beat:0.3} from the very first and best {beat:0.1} of what you get.", gap=0.3)
H("r21", 3.0, sfx=[("badge", 0.3)])  # VIRTUE SPOTLIGHT: GENEROSITY

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 2.6, seg="Act Two: Firstfruits", sfx=[("strain", 0.8)])  # the Old Oak: Sammy before the three jars, one coin pinched in his wingtip, hovering over GIVE; it doesn't move
L("b01", "SAMMY", "Okay. Give first. Here I go. Why is this so HARD?",
  say="{r:-6}Okay. {beat:0.3} Give first. {beat:0.3} Here I go. {beat:1.2} {=}{r:+6 p:+12}Why is this so hard?",
  sfx=[("strain", 2.4)])  # straining; the coin won't budge, his whole wing trembles
L("b02", "GRANDPA", "Because your heart's learning something new. That's always a little hard.",
  say="Because your heart's learning something new. {beat:0.45} That's always {beat:0.1} a little hard.", r=-4, p=-2, gap=0.45)  # gently
L("b03", "FELIX", "Psst! Kid! If you're going to give, give to Felix's Give-to-Get Fund! Give me one coin, and I'll give you TWO back! Guaranteed blessings!",
  say="{r:-10 p:-2 v:-3}Psst! {beat:0.15} Kid! {beat:0.3} {=}If you're going to give, {beat:0.1} give to Felix's {r:-4 p:+4}Give-to-Get Fund! {beat:0.3} {=}Give me one coin, {beat:0.1} and I'll give you {r:-6 p:+8}two back! {beat:0.3} {=}{r:+6 p:+4}Guaranteed blessings!",
  sfx=[("swish", 0.0), ("sparkle", 6.8)])  # peeking around the trunk, then sliding out with jazz hands
L("b04", "SAMMY", "No thanks, Mr. Fox. Grandpa says we give because God gave to us first. Not so we can get more stuff back.",
  say="No thanks, Mr. Fox. {beat:0.4} Grandpa says we give {beat:0.1} because God gave to us first. {beat:0.4} {r:-4 p:-2}Not so we can get more stuff back.", r=-4)
L("b05", "FELIX", "...That is terrible for business.", say="That is terrible... {beat:0.2} for business.", r=-10, p=-4, pre=1.0, gap=0.4)  # a long beat; ears droop
H("b06", 3.0, sfx=[("e7_tiptoe", 0.1), ("e7_breath", 1.5), ("e7_jar_clink", 2.4)])  # Felix slinks away; Sammy takes a breath... and drops the coin into GIVE: clink!
L("b07", "SAMMY", "I did it! SAVE! And SPEND! Three jars, three coins!",
  say="{r:+6 p:+12}I did it! {beat:0.35} {=}{r:+10 p:+8}Save! {beat:0.45} And spend! {beat:0.5} {=}{r:+2 p:+6}Three jars, {beat:0.1} three coins!",
  sfx=[("e7_jar_clink", 1.55), ("e7_jar_clink", 2.75)])  # quickly: a coin into SAVE, a coin into SPEND
L("b08", "SAMMY", "But... who do I give it to?", say="But... {beat:0.4} who do I give it to?", r=-8, p=-2, gap=0.4)
H("b09", 3.4, sfx=[("e7_heron_step", 0.3), ("e7_heron_step", 1.1), ("e7_heron_step", 1.9), ("e7_heron_step", 2.7)])  # a tall, gentle gray heron in a minister's collar steps carefully across the roots: PASTOR ABEL HERON, carrying a big woven basket heaped with knitted scarves and blankets
L("b10", "HERON", "Grace and peace, little ones! The chapel is filling its Winter Warmth basket: scarves and blankets for families who need them when the snow comes.",
  say="{p:+4}Grace and peace, {beat:0.08} little ones! {beat:0.45} {=}The chapel is filling its Winter Warmth basket: {beat:0.3} scarves and blankets {beat:0.1} for families who need them {beat:0.1} when the snow comes.")
L("b11", "SAMMY", "I know what it's like to be cold. Really cold.",
  say="I know what it's like to be cold. {beat:0.55} {r:-8 p:-4 v:-2}Really cold.", r=-10, p=-4)  # touching his scarf, remembering
H("b12", 2.6, sfx=[("e7_roll", 0.5), ("e7_basket", 1.7)])  # he tips his GIVE jar; the coin rolls down the heron's wing and nestles into the basket among the scarves
L("b13", "SAMMY", "For somebody's scarf.", r=-12, p=-4, v=-1, gap=0.45)  # tender
L("b14", "HERON", "Bless you, Sammy. \"God loveth a cheerful giver.\"",
  say="Bless you, Sammy. {beat:0.45} {r:-6 p:-2}God lov-eth a cheerful giver.", gap=0.3)  # bowing his long neck
H("b15", 2.2, sfx=[("e7_fluff", 0.3), ("sparkle", 0.7)])  # Sammy's feathers fluff up; his face glows
L("b16", "SAMMY", "That felt... better than a seed cake! Wait. Is that allowed?",
  say="That felt... {beat:0.4} {r:+4 p:+10}better than a seed cake! {beat:0.7} {=}{r:-6 p:-2}Wait. {beat:0.3} {r:-2 p:+6}Is that allowed?", gap=0.35)  # pure surprise, then worry
L("b17", "GRANDPA", "It's more than allowed, little one. It's how God made us.",
  say="{r:+4 p:+3}Oh, ho ho! {beat:0.3} {=}It's more than allowed, {beat:0.1} little one. {beat:0.45} {r:-4 p:-2}It's how God made us.")  # laughing warmly
L("b18", "SAMMY", "And my SPEND coin... I think I'll keep it for something I really want. Spending wisely means I don't have to spend it today!",
  say="And my spend coin... {beat:0.4} I think I'll keep it {beat:0.1} for something I really want. {beat:0.4} {r:+4 p:+6}Spending wisely means {beat:0.08} I don't have to spend it today!")
L("b19", "BENNY", "Okay, who are you, and what have you done with Sammy?",
  say="Okay, {beat:0.15} who are you, {beat:0.1} and what have you done with Sammy?", r=-4, p=4, gap=0.45)
L("b20", "SAMMY", "But Grandpa, what about your coin? What does a steward do with his master's money?",
  say="But Grandpa, {beat:0.1} what about your coin? {beat:0.4} What does a steward do {beat:0.08} with his master's money?",
  sfx=[("e7_pouch", 0.2)])  # pulling out his seed pouch
L("b21", "GRANDPA", "What do you think?", r=-6, gap=0.45)
L("b22", "SAMMY", "Make it... grow?", say="Make it... {beat:0.35} grow?", r=-6, p=4, gap=0.25)
L("b23", "BENNY", "PARTNERS! Put it in Benny's Berry-ade! One coin buys enough berries and honey for two more cups. When they sell, two coins go back in your seed pouch.",
  say="{r:+10 p:+10}Partners! {beat:0.15} Put it in Benny's Berry aid! {beat:0.35} {=}One coin buys enough berries and honey {beat:0.08} for two more cups. {beat:0.35} When they sell, {beat:0.1} two coins go back in your seed pouch.",
  sfx=[("e7_capclink", 2.4)])
L("b24", "SAMMY", "What if they don't sell?", r=-6, p=-2, gap=0.4)
L("b25", "BENNY", "Then you might get less back. That's the risk. I won't pretend there isn't one.",
  say="Then you might get less back. {beat:0.4} That's the risk. {beat:0.45} {r:-4 p:-2}I won't pretend there isn't one.", r=-12, p=-4, gap=0.4)  # honestly, no salesman in it
L("b26", "SAMMY", "And if I sing at your stand on Saturdays, more folks will come!",
  say="And if I sing at your stand on Saturdays, {beat:0.15} {r:+6 p:+8}more folks will come!", r=-2)  # thinking it through, lighting up
L("b27", "BENNY", "Deal!", r=6, p=8, gap=0.2)
H("b28", 3.0, sfx=[("e7_shake", 0.3), ("e7_capclink", 1.6)])  # Benny's hand and Sammy's wing shake on it; Sammy drops his seed coin into Benny's palm; Grandpa watches, eyes crinkling
L("b29", "GRANDPA", "Two stewards, one plan. Now that's a harvest waiting to happen.",
  say="Two stewards, {beat:0.15} one plan. {beat:0.55} Now that's a harvest {beat:0.1} waiting to happen.", r=-4, gap=0.5)

# ───────────────────────── THE OWL'S DEEP DIVE ─────────────────────────
H("o00", 2.8, seg="The Owl's Deep Dive: Why Jars Work", sfx=[("swoop", 0.3), ("pages", 1.0), ("e7_jar_set", 1.9)])  # Little Oak College Library; Professor Hoot arranges three tiny glass jars on her desk
L("o01", "OWL", "Gather round, my thinkers! Grown-ups and big kids, this one's for you. Sprouts, there's a hardworking bee at the end.",
  say="Gather round, my thinkers! {beat:0.3} Grown-ups and big kids, {beat:0.1} this one's for you. {beat:0.4} {r:+4 p:+4}Sprouts, {beat:0.1} there's a hardworking bee at the end.")
L("o02", "OWL", "The economist Richard Thaler noticed that people don't treat all money the same.",
  say="The economist Richard Thaler {beat:0.1} noticed that people don't treat all money the same.", sfx=[("pages", 0.2)])  # his book and journal appear as a source card
L("o03", "OWL", "We sort it into mental \"accounts\": rent money, fun money, birthday money.",
  say="We sort it into mental accounts: {beat:0.25} rent money, {beat:0.08} fun money, {beat:0.08} birthday money.",
  sfx=[("pop", 2.6), ("pop", 3.4), ("pop", 4.2)])  # three labeled envelopes pop up
L("o04", "OWL", "Economists call this mental accounting, and it often leads us astray. But it can be put to good use.",
  say="Economists call this mental accounting, {beat:0.1} and it often leads us astray. {beat:0.4} {r:+2 p:+4}But it can be put to good use.")
H("o05", 2.4)  # SOURCE CARD: Richard H. Thaler, "Mental Accounting Matters," Journal of Behavioral Decision Making, 1999
L("o06", "OWL", "In a field study with laborers in rural India, researchers Dilip Soman and Amar Cheema found that families who received part of their wages set aside in separate, sealed envelopes saved more.",
  say="In a field study with laborers in rural India, {beat:0.15} researchers Dilip Soman and Ah-mar Cheema found {beat:0.1} that families who received part of their wages {beat:0.08} set aside in separate, {beat:0.08} sealed envelopes {beat:0.1} saved more.",
  sfx=[("pages", 0.2)])
L("o07", "OWL", "And when the envelopes carried pictures of their children, they saved more still.",
  say="And when the envelopes carried pictures of their children, {beat:0.2} {r:-4 p:+4}they saved more still.", gap=0.3)
H("o08", 2.4)  # SOURCE CARD: Soman & Cheema, "Earmarking and Partitioning: Increasing Saving by Low-Income Households," Journal of Marketing Research, 2011
L("o09", "OWL", "In the 1700s, the preacher John Wesley gave three famous rules: \"Gain all you can... save all you can... give all you can.\"",
  say="In the seventeen hundreds, {beat:0.1} the preacher John Wesley gave three famous rules: {beat:0.35} {r:-6 p:-2}Gain all you can... {beat:0.35} save all you can... {beat:0.35} give all you can.",
  sfx=[("pages", 0.2)])  # a quill writes the three rules on a parchment beneath the date 1760 (no portrait)
L("o10", "OWL", "But note: by \"save,\" Wesley meant cut out waste, not hoard. He even warned that money locked away and never used might as well be thrown into the sea, or buried in the earth (paraphrase).",
  say="But note: {beat:0.2} by save, {beat:0.1} Wesley meant cut out waste, {beat:0.15} {r:-6}not hoard. {beat:0.45} {=}He even warned that money locked away and never used {beat:0.1} might as well be thrown into the sea, {beat:0.2} or buried in the earth.",
  gap=0.15)  # "(paraphrase)" is shown on screen, not spoken
H("o11", 1.2, sfx=[("e7_gulp", 0.15)])  # off-screen: a small gulp from Hazel (cut to her ear twitching behind a bookshelf)
H("o12", 2.4)  # SOURCE CARD: John Wesley, Sermon 50, "The Use of Money"
L("o13", "OWL", "Randy Alcorn calls the tithe \"training wheels\" for giving: a beginning, not a ceiling.",
  say="Randy Alcorn calls the tithe {beat:0.1} training wheels for giving: {beat:0.25} a beginning, {beat:0.1} {r:-4}not a ceiling.", sfx=[("e7_bell_bike", 2.6)])  # a little bicycle with training wheels rolls across the desk
L("o14", "OWL", "Oaks, try this: when money comes in, give and save first, automatically, before you can spend it. Separate accounts work like grown-up jars.",
  say="Oaks, {beat:0.15} try this: {beat:0.2} when money comes in, {beat:0.1} give and save first, {beat:0.1} automatically, {beat:0.1} before you can spend it. {beat:0.4} Separate accounts work like grown-up jars.")
L("o15", "OWL", "And now, Sprouts! A worker honeybee makes only about one-twelfth of a teaspoon of honey in her whole life. That's tiny! But she gives it all to her hive. And together, little gifts fill the whole honeycomb!",
  say="And now, Sprouts! {beat:0.35} A worker honeybee makes only about one twelfth of a teaspoon of honey {beat:0.1} in her whole life. {beat:0.4} {r:-6 p:+8}That's tiny! {beat:0.35} {=}But she gives it all to her hive. {beat:0.35} {r:+2 p:+4}And together, {beat:0.1} little gifts fill the whole honeycomb!")
H("o16", 3.2, sfx=[("e7_drop", 0.6), ("e7_highfive", 1.9), ("sparkle", 2.1)])  # an animated bee adds one shimmering drop to a honeycomb cell, then high-fives the bee next to her

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.6, seg="Steward Challenge", sfx=[("badge", 0.3), ("e7_tape", 1.4)])  # Benny holds up three empty jam jars and a roll of tape; Sammy holds up hand-drawn labels
L("k01", "BENNY", "Steward Challenge! Make your own three jars!",
  say="Steward Challenge! {beat:0.3} {r:+4 p:+6}Make your own three jars!", r=4)
L("k02", "SAMMY", "When I get money this week, I will put some in my GIVE jar first. Then SAVE. Then SPEND!",
  say="When I get money this week, {beat:0.1} I will put some in my give jar {r:-6 p:+6}first. {beat:0.3} {=}Then save. {beat:0.2} Then spend!")
H("k03", 2.8)  # ON-SCREEN: WHEN I get money, I WILL fill my GIVE jar first.
L("k04", "BENNY", "Find three old jars or boxes with a grown-up. The labels are on page seven of your Steward's Seed Journal. Your family picks your own amounts.",
  say="Find three old jars or boxes {beat:0.08} with a grown-up. {beat:0.35} The labels are on page seven of your Steward's Seed Journal. {beat:0.35} Your family picks your own amounts.")
L("k05", "SAMMY", "And decide together who your GIVE jar will help! That's the best part!",
  say="And decide together who your give jar will help! {beat:0.3} {r:+4 p:+8}That's the best part!", gap=0.5)

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.0, seg="Seed Recap", sfx=[("ding", 0.3)])  # the acorn board; Hazel taps each acorn with a pencil, extremely precisely
L("q01", "HAZEL", "Seed Recap! Question one: What are the three jars?",
  say="Seed Recap! {beat:0.3} Question one: {beat:0.15} What are the three jars?", sfx=[("tap_pencil", 1.3)])
P("q02", 2.0, "What are the three jars?")
L("q03", "HAZEL", "GIVE, SAVE, and SPEND!", say="Give, {beat:0.1} save, {beat:0.1} and spend!", r=-6, p=6, sfx=[("correct", 0.0)], gap=0.5)
L("q04", "HAZEL", "Question two: Which jar do we fill first?",
  say="Question two: {beat:0.15} Which jar do we fill first?", sfx=[("tap_pencil", 0.2)])
P("q05", 2.0, "Which jar comes first?")
L("q06", "HAZEL", "GIVE! Firstfruits first!", say="Give! {beat:0.2} First fruits first!", r=-4, p=6, sfx=[("correct", 0.0)], gap=0.5)
L("q07", "HAZEL", "Question three: What did Abram give to Melchizedek?",
  say="Question three: {beat:0.15} What did Abram give to Mel-kiz-eh-dek?", sfx=[("tap_pencil", 0.2)])
P("q08", 2.0, "What did Abram give?")
L("q09", "HAZEL", "A tithe! A tenth of everything.", say="A tithe! {beat:0.25} A tenth of everything.", p=4, sfx=[("correct", 0.0)], gap=0.5)
L("q10", "HAZEL", "And a Seed from the Past: In a frosty winter, is a warm scarf a need or a want?",
  say="And a Seed from the Past! {beat:0.3} In a frosty winter, {beat:0.1} is a warm scarf {beat:0.1} a need? {beat:0.05} Or a want?",
  sfx=[("tap_pencil", 0.2), ("e7_frost", 2.2)])
P("q11", 2.0, "Need or want?")
L("q12", "HAZEL", "A need! A diamond-studded one is a want. Sammy.",
  say="A need! {beat:0.55} {r:-6 p:-2}A diamond-studded one is a want. {beat:0.5} {r:-10 p:-4}Sammy.", sfx=[("correct", 0.0)], gap=0.6)  # a pointed look over her glasses; Sammy hides a sparkly catalog behind his back

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 44.0, seg="Memory Verse Song")  # 4/4 folk song in G, 112 BPM, 80 beats (audio built by songs.py; see songdefs.py): banjo and glockenspiel; a coin clinks into a glowing jar on "substance", "firstfruits" and "increase"

# ───────────────────────── OPEN LOOP & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 2.4, seg="Next Time & Grown-Ups' Moment", sfx=[("crickets", 0.0)])  # evening at the Old Oak; Grandpa Moss holds up a single, perfect, golden seed cake; the kids lean in
L("e01", "GRANDPA", "Tomorrow... the Seed Cake Challenge. You may have one seed cake right away. Or, if you can wait while I walk to Tilly's bakery counter and back, you'll get two.",
  say="Tomorrow... {beat:0.45} {r:-4 p:-2}the Seed Cake Challenge. {beat:0.5} {=}You may have one seed cake {beat:0.1} right away. {beat:0.45} Or, {beat:0.15} if you can wait while I walk to Tilly's bakery counter and back, {beat:0.35} {r:-6}you'll get two.")
L("e02", "SAMMY", "TWO?! Easy! How long could THAT take?",
  say="{r:+8 p:+14}Two?! {beat:0.2} {=}{r:+6 p:+6}Easy! {beat:0.25} How long could that take?", gap=0.3)
H("e03", 4.8, sfx=[("e7_slowstep", 0.2)])  # Grandpa takes one step. It takes four seconds. Benny and Hazel exchange a look.
L("e04", "BENNY", "Oh, Sammy.", say="Oh, {beat:0.2} Sammy.", r=-14, p=-4, gap=0.5)
# NEXT TIME teaser (about 13 s): glimpses of Episode 8, "Worth the Wait: The Power of Patience" (Sammy's waiting struggle)
H("e05", 1.0, sfx=[("pop", 0.1)])  # the NEXT TIME on LITTLE OAK banner swoops in
L("n01", "SAMMY", "Next time on Little Oak... can Sammy wait for TWO seed cakes?",
  say="{r:-8 p:-2}Next time on Little Oak... {beat:0.25} {=}can Sammy wait {beat:0.1} for {r:+4 p:+10}two seed cakes?", gap=0.2)  # glimpse: one golden seed cake on a little table in the town square, honey dripping; Hazel clicks her stopwatch
L("n02", "GRANDPA", "Take your time, Sammy. I certainly will.",
  say="Take your time, Sammy. {beat:0.35} {r:-6 p:-2}I certainly will.", r=-4, gap=0.25)  # glimpse: Grandpa's back as he takes one slooow step across the square, without turning around
L("n03", "SAMMY", "FORTY seconds?! I've aged a YEAR!",
  say="{r:+6 p:+12}Forty seconds?! {beat:0.25} {=}{r:-4 p:+4}I've aged a year!", gap=0.25)  # glimpse: Sammy nose to nose with the cake; the stopwatch reads 0:40
H("n04", 2.2, sfx=[("sparkle", 0.2)])  # TITLE: NEXT TIME: Worth the Wait: The Power of Patience
H("e06", 1.6)  # Grandpa Moss settles onto his bench and looks warmly into the camera
L("e07", "GRANDPA", "Grown-ups, a simple set of jars on a shelf can shape a lifetime of generosity.",
  say="Grown-ups, {beat:0.2} a simple set of jars on a shelf {beat:0.1} can shape a lifetime of generosity.", r=-2, gap=0.4)
L("e08", "GRANDPA", "If your family tries the three jars this week, we'd love for you to pass the idea, and this episode, along to another family or your church's children's ministry. Little by little, faithful and true...",
  say="If your family tries the three jars this week, {beat:0.15} we'd love for you to pass the idea, {beat:0.1} and this episode, {beat:0.1} along to another family {beat:0.08} or your church's children's ministry. {beat:0.55} {r:-6 p:-2}Little by little, {beat:0.15} faithful and true...",
  gap=0.25)
L("e09", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── END ─────────────────────────
H("z00", 9.0, seg="End", sfx=[("crickets", 0.2)])  # Sammy's nest at night: three tiny jars on the edge, GIVE (empty, a little heart drawn on it), SAVE (1 coin), SPEND (1 coin); beside them a pouch labeled "GRANDPA'S SEED COIN: AT WORK!"; fade to the Little Oak oak-leaf logo
