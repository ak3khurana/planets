"""Episode 8 beat sheet: "Worth the Wait: The Power of Patience". Every spoken line, pause and visual hold, in order.

Each entry is one of:
  L(id, who, text, **opts)   a spoken line (text is the caption, verbatim from the script)
  H(id, secs, **opts)        a visual-only hold (action, transition, music moment)
  P(id, secs, prompt)        a viewer-response pause (Blue's Clues style), shown on screen

Line options:
  say    text sent to the voice engine when it must differ from the caption
         {beat} or {beat:1.2} inserts a silent beat; *asterisks* are stripped;
         each line is synthesized as ONE utterance so the sentence keeps its natural melody (lib/tts.py);
         pacing is written with punctuation and {beat}s, not with in-line {r p} changes, which this
         episode no longer uses (small ones are ignored, and splitting a sentence made it sound robotic)
  r, p   rate (%) and pitch (Hz) offsets added to the character's base voice (clamped to +-10 % and +-4 Hz)
  v      volume offset in dB at mix time
  fx     voice processing: distant | whisper | thought | offscreen | muffled | phone_bright
  gap    silence after the line (seconds); default 0.32
  pre    silence before the line (seconds)
  seg    starts a new segment (chapter)
  sfx    [(name, offset_seconds_from_line_start), ...]

The beat ids are referenced by the score (score.py), the songs (songdefs.py) and the shot list (shots_*.js).
Every H carries a comment saying what is on screen, so the animators know the picture.

CAST RULE (the creator's): the characters are only animals, birds, fruits and vegetables, and every plot is theirs.
The plot here is Sammy's wait for the second seed cake and Benny's wait for his harvest. Esau's story stays inside
Grandpa Moss's Ring Window, told through the steaming red lentil bowl, the hunter's bow set down, the tent, the
double share of flocks and grain a birthright meant, and light. Esau and Jacob may be glimpsed only for a moment
(as Adam is in Episode 1), never as the focus, and they never speak: Grandpa reads their words as Scripture.
Abraham is shown only as a night sky full of stars over a tent. The marshmallow researchers in the Owl's Deep Dive
appear only as their journals and source cards; the children in the studies are drawn as little plates and timers.
The whispering seed cake is not a character: it is Sammy's imagination, so it speaks in Sammy's own voice made tiny
and sugary, whispered, and only Sammy reacts. It never moves (soft glow, a tiny sparkle when it "speaks").

Voice direction for this episode: the cold open is Grandpa's calm, twinkly challenge against Sammy's breathless
over-confidence, which shrinks as Grandpa's first step takes four whole seconds. Act One is a comic clock: Hazel
dry and precise (the stopwatch), Sammy wriggling and melodramatic, Benny glum then tempted (Felix fast and oily,
with a sales-pitch accelerando), Hazel's "third root... or was it the fourth?" trailing off into a worried hush.
The Seed Lab is warm, clear teaching: each rung of the Waiting Ladder is named slowly with a beat before it, the
two big words are said slowly and kindly. The Ring Window is unhurried and low (Grandpa's own slow voice, set
only a touch brisker where it measured more natural); Scripture framed by a beat either side, the children hushed, Benny's realisation slow and quiet. Act Two
moves from Sammy's soft song to the bustle of customers, Benny's steady, resolved refusal, the held breath of the
near-slip (whispered, eyes closed), then joy that nearly bursts and a tender, warm share. The Owl is brisk and
delighted, and slows for Scripture. The open loop is quiet, wistful night.
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz). Sammy, Benny and the Owl come from lib/tts.py SERIES_CAST, which
    # overrides these three rows (Sammy en-CA-ClaraNeural, Benny en-US-GuyNeural, Owl en-US-AvaMultilingualNeural).
    "SAMMY": ("en-CA-ClaraNeural", 4, 16),
    "HAZEL": ("en-US-EmmaNeural", -6, 16),
    "BENNY": ("en-US-GuyNeural", -4, 12),
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),
    "FELIX": ("en-US-RogerNeural", 6, -2),
    "OWL": ("en-US-AvaMultilingualNeural", -4, -4),
    "BARNABY": ("en-CA-LiamNeural", -6, -10),        # Episode 2's beaver builder
    "ADA": ("en-NZ-MollyNeural", 6, 8),               # Episode 2's ant forewoman
    "GLITZ": ("en-US-AriaNeural", 12, 24),            # the magpie vloggers, as in Episode 1
    "GLAM": ("en-US-JennyNeural", 12, 30),
    # The seed cake's whisper is Sammy's imagination, so it is Sammy's own voice, a little slower and sweeter,
    # always whispered (fx="whisper"). Not a cast member: an imagined voice, captioned "(imagined)".
    "CAKE": ("en-CA-ClaraNeural", -6, 20),
}
ALL = ["SAMMY", "HAZEL", "BENNY", "GRANDPA"]
# caption labels (timeline.py)
LABELS = {"OWL": "PROFESSOR HOOT", "GRANDPA": "GRANDPA MOSS", "CAKE": "SEED CAKE (imagined)"}

BEATS = []


def L(id, who, text, **o):
    BEATS.append(dict(kind="line", id=id, who=who, text=text, **o))


def H(id, secs, **o):
    BEATS.append(dict(kind="hold", id=id, dur=secs, **o))


def P(id, secs, prompt, **o):
    BEATS.append(dict(kind="pause", id=id, dur=secs, prompt=prompt, **o))


# ───────────────────────── COLD OPEN ─────────────────────────
H("c00", 3.0, seg="Cold Open", sfx=[("e8_birds", 0.0), ("glint", 1.2)]) # the town square, morning; Grandpa Moss holds a single golden seed cake on a little plate, looking straight into the camera
L("c01", "GRANDPA", "One seed cake now... or two seed cakes later. Which would YOU choose?",
  say="One seed cake now... {beat:0.5} or two seed cakes... {beat:0.25} later. {beat:0.6} Which would YOU choose?",
  r=4, gap=0.15)
P("c02", 2.0, "One now... or TWO later?")
L("c03", "SAMMY", "TWO! Obviously! Waiting is EASY!",
  say="TWO! {beat:0.15} Obviously! {beat:0.25} Waiting is EASY!",
  sfx=[("swoop", 0.0)], pre=0.1)  # Sammy bursts into frame
L("c04", "GRANDPA", "Well then, here's the deal, Sammy. You may eat this cake whenever you like. But if it's still here when I get back from Tilly's bakery counter... you'll have two.",
  say="Well then, here's the deal, Sammy. {beat:0.4} You may eat this cake whenever you like. {beat:0.5} But if it's still here when I get back from Tilly's bakery counter... {beat:0.3} you'll have two.",
  r=4, pre=0.3)
H("c04b", 1.6, sfx=[("e8_shake", 0.3)]) # Sammy and Grandpa shake on it: wingtip and wrinkly paw, very solemnly
H("c05", 4.8, sfx=[("e8_plate", 0.2), ("e8_slowstep", 0.9)]) # Grandpa sets the plate on a little table in front of Sammy, turns toward the far side of the square, and lifts one foot... the single step takes four full seconds; Sammy's head follows it
L("c06", "SAMMY", "...Okay. Maybe it's medium.",
  say="Okay. {beat:0.55} Maybe it's... {beat:0.3} medium.", r=-4, gap=0.4)
L("c07", "GRANDPA", "Take your time, Sammy. I certainly will.",
  say="Take your time, Sammy. {beat:0.5} I certainly will.", r=10, fx="offscreen", gap=0.5) # without turning around
H("c08", 3.6, sfx=[("e8_drip", 0.6), ("e8_glow", 1.6)]) # close on the seed cake: it glistens; honey drips slowly down one side; a soft glow and a tiny sparkle (imagined: it never moves)
L("c09", "CAKE", "Psst... eat meeee...", fx="whisper", gap=0.45)
L("c10", "SAMMY", "Did that cake just TALK?!",
  say="Did that cake... {beat:0.25} just TALK?!", sfx=[("gasp_swoosh", 0.0)], gap=0.4)
L("c11", "SAMMY", "How long can a sparrow wait?!",
  say="How long can a sparrow... {beat:0.3} wait?!", gap=0.1) # to camera
P("c12", 2.4, "How long can YOU wait?", sfx=[("pop", 0.1)])

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title") # chant + swoop through Little Oak (audio built by songs.py)
H("t01", 4.0, sfx=[("e8_letter", 0.2), ("e8_letter", 0.75), ("e8_letter", 1.3), ("e8_letter", 1.85), ("e8_yawn", 2.3)]) # episode title card WORTH THE WAIT: The Power of Patience; the letters appear one... at... a... time, at Grandpa speed; the final "W" (of WAIT) stretches and yawns
L("t02", "SAMMY", "Worth... the... wait.", say="Worth... {beat:0.35} the... {beat:0.35} wait.", r=-6, p=-3, gap=0.6) # Sammy, chin on the table, eyeing the cake, reads the card through gritted beak

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 4.4, seg="Act One: The Seed Cake Challenge", sfx=[("e8_birds", 0.0), ("stopwatch", 1.6)]) # Hazel Nutley sits beside Sammy with a stopwatch and her clipboard; across the square Benny Bean slumps behind the counter of Benny's Berry-ade; his till jar reads TILL: 5
L("a01", "HAZEL", "Official Seed Cake Challenge, minute one. Grandpa has traveled... four feet.",
  say="Official Seed Cake Challenge, {beat:0.1} minute one. {beat:0.45} Grandpa has traveled... {beat:0.65} four feet.") # she squints across the square before "four feet"
H("a01b", 2.4, sfx=[("e8_slowstep", 0.0)]) # far across the square, Grandpa, one foot still in the air; a snail glides past him and politely tips its shell
L("a02", "SAMMY", "How long has it been?", r=4, p=4, gap=0.25)
L("a03", "HAZEL", "Forty seconds.", r=-6, sfx=[("stopwatch", 0.0)], gap=0.1)
H("a03b", 1.3) # close on the stopwatch: 0:40 (readable)
L("a04", "SAMMY", "FORTY?! I've aged a YEAR.",
  say="FORTY?! {beat:0.35} I've aged a YEAR.", gap=0.1)
H("a04b", 1.8, sfx=[("thought_in", 0.0)]) # a thought bubble: Sammy as a very old sparrow with spectacles and a tiny walking stick, still waiting; he shakes it away
L("a05", "SAMMY", "It smells like honey. And sunshine. And... more honey.",
  say="It smells like honey. {beat:0.4} And sunshine. {beat:0.45} And... {beat:0.4} more honey.",
  sfx=[("e8_sniff", 0.0)])  # leaning in, sniffing, beak an inch from the cake
L("a06", "HAZEL", "You're leaning.", r=-10, p=-3, pre=0.35, gap=0.35)
L("a07", "SAMMY", "I'm not leaning. I'm... observing. Up close.",
  say="I'm not leaning. {beat:0.3} I'm... observing. {beat:0.3} Up close.", gap=0.45)
H("a08", 3.0, sfx=[("sigh", 0.2), ("e8_jar_tap", 1.3)]) # across the square, Benny sighs and taps his till jar (TILL: 5)
L("a09", "BENNY", "Five cups. In TWO WEEKS. At this rate I'll sell out by NEXT year's Harvest Fair.",
  say="Five cups. {beat:0.4} In TWO WEEKS. {beat:0.5} At this rate I'll sell out... {beat:0.2} by NEXT year's Harvest Fair.",
  r=-6, p=-3, gap=0.2)
H("a09b", 1.8, sfx=[("slide", 0.3)]) # Felix Fox sidles up to the stand, sunglasses down his nose
L("a10", "FELIX", "Benny, Benny, Benny. Why wait? I'll buy all your leftover berries and honey, seven cups' worth, for three coins. Cash. Right now. Today!",
  say="Benny, {beat:0.08} Benny, {beat:0.08} Benny. {beat:0.35} Why wait? {beat:0.3} I'll buy all your leftover berries and honey, {beat:0.15} seven cups' worth, {beat:0.15} for three coins. {beat:0.35} Cash. {beat:0.15} Right now. {beat:0.15} Today!",
  pre=0.2)  # Felix Fox leans on the counter, a paw sweeping over the berries and the honey pot
H("a10b", 1.0, sfx=[("sparkle", 0.1)]) # Benny's eyes go round and shiny, a coin glinting in each
L("a11", "BENNY", "Three coins... right NOW...",
  say="Three coins... {beat:0.4} right NOW...", r=-6, gap=0.3) # perking up, eyes shining
L("a12", "SAMMY", "Benny! Two of those cups are MINE!", r=6, p=4, v=1, gap=0.3) # calling across the square
L("a13", "BENNY", "I'm just... thinking about it!", say="I'm just... {beat:0.3} thinking about it!", r=2, p=2, gap=0.35)
L("a14", "BENNY", "Three coins I can hold today... or seven coins that might never come. Nobody might buy. A bird in the hand is worth two in the bush...",
  say="Three coins I can hold today... {beat:0.4} or seven coins that might never come. {beat:0.5} Nobody might buy. {beat:0.55} A bird in the hand... {beat:0.15} is worth two in the bush...",
  r=-8, p=-2, v=-2, gap=0.2)  # muttering to himself
L("a15", "SAMMY", "HEY.", say="Hey.", r=-8, p=4, pre=0.3, gap=0.4) # offended; feathers puffed
L("a16", "BENNY", "Sorry, Sammy. Figure of speech.", say="Sorry, Sammy. {beat:0.3} Figure of speech.", r=-6, gap=0.5)
L("a17", "HAZEL", "I don't know what everyone's fussing about. I'm great at waiting. My coins have been waiting safely for two whole weeks. When the seed wagon comes, I'll just go get them from under the... third root. Or was it the fourth?",
  say="I don't know what everyone's fussing about. {beat:0.3} I'm great at waiting. {beat:0.3} My coins have been waiting safely for two whole weeks. {beat:0.4} When the seed wagon comes, {beat:0.1} I'll just go get them from under the... {beat:0.85} third root. {beat:0.75} Or was it the fourth?",
  gap=0.3)  # calmly, to Sammy; her pencil stops mid-word on "the..."
L("a18", "SAMMY", "What?", r=-4, p=4, pre=0.5, gap=0.2)
L("a19", "HAZEL", "Nothing! One minute, twelve seconds!",
  say="Nothing! {beat:0.2} One minute, {beat:0.08} twelve seconds!", sfx=[("stopwatch", 0.75)], gap=0.1)
H("a19b", 1.3) # close on the stopwatch: 1:12 (readable)
L("a20", "SAMMY", "This is the longest day of my LIFE.",
  say="This is the longest day... {beat:0.25} of my LIFE.", r=-8, p=-2, sfx=[("e8_flop", 2.0)], gap=0.3)  # flops face-down beside the plate
H("a20b", 3.6, sfx=[("drum_fingers", 0.2), ("drum_fingers", 1.4), ("e8_slowstep", 1.0)]) # time crawls: Sammy drums his wingtips on the table; a single leaf takes forever to fall; far off, Grandpa finally finishes his second step
H("a21", 1.6, sfx=[("e8_glow", 0.2)]) # close on the cake: the soft glow returns
L("a22", "CAKE", "Eat meeee... just one little nibble...",
  say="Eat meeee... {beat:0.45} just one little... {beat:0.25} nibble...", fx="whisper", gap=0.4)
L("a23", "SAMMY", "Hazel, how do I MAKE it? Is waiting just... being super-duper strong?",
  say="Hazel, {beat:0.1} how do I MAKE it? {beat:0.4} Is waiting just... {beat:0.3} being super-duper strong?",
  gap=0.35)
L("a24", "HAZEL", "Excellent question. You can't leave the table, so... we're bringing the Seed Lab to YOU!",
  say="Excellent question. {beat:0.35} You can't leave the table, so... {beat:0.45} we're bringing the Seed Lab to YOU!",
  gap=0.1)  # she whips a cloth off a little wheeled cart on "we're bringing" (sfx in s00)

# ───────────────────────── THE SEED LAB ─────────────────────────
H("s00", 3.0, seg="The Seed Lab: The Waiting Ladder", sfx=[("e8_cloth", 0.0), ("cart_squeal", 0.4), ("bulbs", 1.6)]) # the cloth flies off Hazel's portable Seed Lab cart: a timer, a clear cup, two empty plates, a mini chalkboard; Hazel snaps on her safety goggles. (The grown-ups' reminder pill appears here, top of frame, 7 s.)
L("s01", "HAZEL", "Welcome to the Seed Lab, coming to you LIVE! Today's experiment: Can Sammy wait?",
  say="Welcome to the Seed Lab, {beat:0.1} coming to you LIVE! {beat:0.45} Today's experiment: {beat:0.3} Can Sammy wait?",
  sfx=[("ding", 2.2)])
L("s02", "HAZEL", "So, what do YOU think? Will Sammy make it until Grandpa gets back?",
  say="So, {beat:0.15} what do YOU think? {beat:0.35} Will Sammy make it... {beat:0.15} until Grandpa gets back?", gap=0.1)  # to camera
P("s03", 3.0, "Will Sammy make it?")
L("s04", "HAZEL", "Lots of people think waiting is just gritting your teeth. Either you're a good waiter, or you're not. But scientists found that waiting is a skill, and skills have tricks! Here's my Waiting Ladder.",
  say="Lots of people think waiting is just... {beat:0.15} gritting your teeth. {beat:0.4} Either you're a good waiter, {beat:0.1} or you're not. {beat:0.55} But scientists found that waiting is a skill, {beat:0.15} and skills have tricks! {beat:0.45} Here's my Waiting Ladder.")
H("s05", 2.4, sfx=[("chalk", 0.2)]) # the mini chalkboard: a ladder with four rungs draws itself (WAITING LADDER)
L("s06", "HAZEL", "Rung one: hide it!", say="Rung one: {beat:0.25} hide it!", sfx=[("e8_rung1", 0.0)], gap=0.2) # rung 1 lights up (icon: a cup over a cake)
H("s07", 3.0, sfx=[("e8_cup", 0.4), ("swish", 1.7)]) # Hazel sets the clear cup upside down over the cake, then drapes a napkin over the cup
L("s08", "SAMMY", "Oh. Out of sight, out of... what were we talking about?",
  say="Oh. {beat:0.5} Out of sight, {beat:0.1} out of... {beat:0.55} what were we talking about?", gap=0.45) # instantly calmer, blinking
L("s09", "HAZEL", "Rung two: do something else. Sing, hum, count clouds.",
  say="Rung two: {beat:0.25} do something else. {beat:0.35} Sing, {beat:0.1} hum, {beat:0.1} count clouds.", sfx=[("e8_rung2", 0.0)])  # rung 2 lights (icon: a music note)
L("s10", "HAZEL", "Rung three: think about it differently. That's not a delicious seed cake. It's just a round, brown... pebble.",
  say="Rung three: {beat:0.25} think about it differently. {beat:0.45} That's not a delicious seed cake. {beat:0.3} It's just a round, brown... {beat:0.45} pebble.",
  sfx=[("e8_rung3", 0.0)])  # rung 3 lights (icon: a thought bubble with a pebble)
L("s11", "SAMMY", "Ooh, I'm a pebble expert. Yep. Boring pebble.",
  say="Ooh, {beat:0.1} I'm a pebble expert. {beat:0.75} Yep. {beat:0.3} Boring pebble.", gap=0.45) # squinting at the napkin before "Yep"
L("s12", "HAZEL", "And rung four: remember who made the promise.",
  say="And rung four: {beat:0.3} remember who made the promise.", sfx=[("e8_rung4", 0.0)]) # rung 4 lights (icon: a heart with a little clock)
L("s13", "SAMMY", "Grandpa. And Grandpa always keeps his promises. Slowly. But always.",
  say="Grandpa. {beat:0.35} And Grandpa always keeps his promises. {beat:0.65} Slowly. {beat:0.4} But always.",
  r=-4, gap=0.45)
L("s14", "HAZEL", "That's called patience: waiting calmly, without giving up.",
  say="That's called patience: {beat:0.3} waiting calmly, {beat:0.1} without giving up.", r=-4, sfx=[("badge", 0.3)])
H("s15", 2.6) # VOCAB: PATIENCE = waiting calmly, without giving up
L("s16", "HAZEL", "And waiting now for something better later has a big name: delayed gratification.",
  say="And waiting now for something better later {beat:0.1} has a big name: {beat:0.35} delayed gratification.", sfx=[("badge", 4.6)])
H("s17", 2.8) # VOCAB: DELAYED GRATIFICATION = waiting now for something better later
L("s18", "SAMMY", "Delayed grati-WHAT?", say="Delayed gratta... {beat:0.1} WHAT?", gap=0.3)
L("s19", "HAZEL", "\"Wait now, better later.\"", say="Wait now, {beat:0.25} better later.", r=-8, p=2, gap=0.4)
H("s20", 3.4, sfx=[("chalk", 0.2), ("pop", 1.4), ("pop", 2.6)]) # the chalkboard shows the numbers. SAMMY: 1 cake now vs. 2 cakes later (twice as much!). BENNY: 3 coins now from Felix vs. up to 7 coins later, if every cup sells (5 for Benny, 2 for Sammy)
L("s21", "HAZEL", "Sammy's wait doubles his cake. And Benny's wait could bring in more than twice as many coins.",
  say="Sammy's wait doubles his cake. {beat:0.45} And Benny's wait could bring in... {beat:0.15} more than twice as many coins.", gap=0.35)
L("s22", "SAMMY", "But what if Grandpa takes FOREVER?",
  say="But what if Grandpa takes... {beat:0.25} FOREVER?", sfx=[("e8_gulp", 0.0)], pre=0.15, gap=0.4) # gulping
H("s23", 3.4, sfx=[("e8_leaves", 0.3)]) # far across the square, Grandpa (still crossing) has stopped beside the Old Oak at its center; he lays his hand on the bark
L("s24", "SAMMY", "GRANDPA! You're supposed to be WALKING!",
  say="GRANDPA! {beat:0.2} You're supposed to be WALKING!", r=6, p=8, v=1, gap=0.4)
L("s25", "GRANDPA", "I am walking. Just... thoughtfully. And I'll be back, Sammy. I keep my promises. But while I'm passing... let's count the rings.",
  say="I am walking. {beat:0.45} Just... {beat:0.45} thoughtfully. {beat:0.65} And I'll be back, Sammy. {beat:0.3} I keep my promises. {beat:0.6} But while I'm passing... {beat:0.4} let's count the rings.",
  r=4, gap=0.4)  # serenely, hand still on the bark

# ───────────────────────── THE RING WINDOW ─────────────────────────
H("r00", 3.6, seg="The Ring Window: A Bowl of Red Stew", sfx=[("ripple", 0.4), ("ripple", 1.6), ("glow", 2.3)]) # the rings ripple out across the bark and the knothole glows; Sammy, Hazel and Benny (who has wandered over from his stand) crowd around; Sammy glances back at his covered cake
L("r01", "GRANDPA", "Some trees grow fast and topple in the first big storm. Others take a hundred years to grow and stand for a thousand. Let's count back... to two brothers.",
  say="Some trees grow fast... {beat:0.2} and topple in the first big storm. {beat:0.55} Others take a hundred years to grow... {beat:0.2} and stand for a thousand. {beat:0.65} Let's count back... {beat:0.45} to two brothers.",
  r=4, sfx=[("timesweep", 9.0)])  # on screen: a quick sapling bends and snaps in painted rain; a slow oak stands through it
H("r02", 5.2, sfx=[("e8_fire", 0.0), ("e8_bubble", 0.8)]) # Watercolor and stained-glass light: a tent camp in the hills of Canaan, late afternoon. A clay pot of thick red stew bubbles over a small fire, steam curling gold; by the tent, a hunter's bow and an empty game bag lie set down in the dust; a line of tired footprints comes in from the fields. (For a moment only, two small, far-off silhouettes by the tent: never the focus.)
L("r03", "GRANDPA", "Esau was a hunter. Jacob was cooking. And Esau came home from the field starving. He said, \"Feed me, I pray thee, with that same red pottage; for I am faint.\"",
  say="Esau was a hunter. {beat:0.35} Jacob was cooking. {beat:0.5} And Esau came home from the field... {beat:0.2} starving. {beat:0.55} He said, {beat:0.3} Feed me, I pray thee, {beat:0.15} with that same red pottage; {beat:0.3} for I am faint.",
  r=4)  # the bow by the tent; the steaming pot in close-up; KJV text on screen (Genesis 25:30)
L("r04", "SAMMY", "Pottage?", say="Pott-idge?", r=-10, p=4, gap=0.3)
L("r05", "GRANDPA", "Stew. Red lentil stew. And Jacob said, \"Sell me this day thy birthright.\"",
  say="Stew. {beat:0.35} Red lentil stew. {beat:0.55} And Jacob said, {beat:0.3} Sell me this day thy birthright.",
  r=10)  # a ladle lifts a glistening red spoonful; KJV text on screen (Genesis 25:31)
L("r06", "BENNY", "What's a birthright?", r=-2, p=4, gap=0.3)
L("r07", "GRANDPA", "It meant the oldest son's special inheritance: a double share of everything his father owned, and someday, leading the whole family. It was Esau's whole future.",
  say="It meant the oldest son's special inheritance: a double share of everything his father owned, and someday, leading the whole family. {beat:0.6} It was Esau's whole future.",
  r=4, sfx=[("badge", 0.4)])
H("r08", 5.0, sfx=[("e8_sheep", 0.5), ("e8_sheep", 2.2), ("e8_grain", 1.2)]) # what a birthright meant: the father's tent pole hung with a shepherd's staff; two flocks of sheep stream over the hills where there would have been one; two heaped grain sacks for every one. VOCAB: BIRTHRIGHT = the oldest son's special inheritance (a double share)
L("r09", "GRANDPA", "And Esau said, \"Behold, I am at the point to die: and what profit shall this birthright do to me?\" He swore an oath, and sold it.",
  say="And Esau said, {beat:0.3} Behold, I am at the point to die: {beat:0.3} and what profit shall this birthright do to me? {beat:0.6} He swore an oath, {beat:0.2} and sold it.",
  r=10)  # the steam from the red bowl curls up and drifts across the double flock and the sacks; the picture fades like a puff of steam
H("r10", 2.8, sfx=[("e8_spoon", 0.4), ("e8_tentflap", 1.4)]) # the bowl, scraped empty, a wooden spoon resting in it; the bow lies forgotten; the tent flap swings in the evening wind
L("r11", "GRANDPA", "Then he \"did eat and drink, and rose up, and went his way.\" The Bible says, \"thus Esau despised his birthright.\"",
  say="Then he did eat and drink, and rose up, and went his way. {beat:0.6} The Bible says, {beat:0.3} thus Esau despised his birthright.",
  r=4, gap=0.45)  # a line of footprints walking away; KJV text on screen (Genesis 25:34)
L("r12", "SAMMY", "He traded his whole FUTURE... for SOUP?!",
  say="He traded his whole FUTURE... {beat:0.35} for SOUP?!", gap=0.35) # horrified
L("r13", "BENNY", "Lentil soup.", r=-10, p=-4, gap=0.55) # deadpan
L("r14", "GRANDPA", "His hunger felt like forever. But it was one afternoon. Later the Bible called it selling his birthright \"for one morsel of meat.\"",
  say="His hunger felt like forever. {beat:0.5} But it was one afternoon. {beat:0.6} Later the Bible called it selling his birthright {beat:0.25} for one morsel of meat.",
  r=4)  # the sun crosses the sky over the empty bowl in one sweep; KJV text on screen (Hebrews 12:16)
L("r15", "HAZEL", "And Jacob wasn't being very kind, either.", r=-8, p=-2, gap=0.4) # thoughtful, pencil to her chin
L("r16", "GRANDPA", "No, he wasn't, Hazel. He took advantage of his hungry brother. A good neighbor never wins by making someone else lose.",
  say="No, {beat:0.15} he wasn't, Hazel. {beat:0.4} He took advantage of his hungry brother. {beat:0.6} A good neighbor never wins... {beat:0.15} by making someone else lose.",
  r=10, gap=0.4)  # the window shows two cups on a scale: one tipped unfairly, then set level
H("r17", 2.4) # Benny turns and looks back across the square at Felix, still lounging by the stand; the window's glow on his face
L("r18", "BENNY", "Felix's three coins are my bowl of stew, aren't they?",
  say="Felix's three coins... {beat:0.4} are my bowl of stew, {beat:0.35} aren't they?", r=-10, p=-3, gap=0.45)  # slowly
L("r19", "GRANDPA", "Abraham, their grandfather, waited years for God's promise, and the Bible says, \"after he had patiently endured, he obtained the promise.\"",
  say="Abraham, their grandfather, {beat:0.15} waited years for God's promise, {beat:0.3} and the Bible says, {beat:0.3} after he had patiently endured, {beat:0.2} he obtained the promise.",
  r=4, sfx=[("shimmer", 1.4)])  # a night sky full of stars over a single tent, the stars too many to count; KJV text on screen (Hebrews 6:15)
H("r20", 2.6, sfx=[("glow", 0.2), ("shimmer", 0.6)]) # the memory verse glows in golden script: "And let us not be weary in well doing: for in due season we shall reap, if we faint not." Galatians 6:9
L("r21", "GRANDPA", "\"And let us not be weary in well doing: for in due season we shall reap, if we faint not.\"",
  say="And let us not be weary in well doing: {beat:0.5} for in due season {beat:0.15} we shall reap, {beat:0.35} if we faint not.",
  r=4, gap=0.55)
L("r22", "GRANDPA", "That means don't give up doing good. When the right time comes, you'll reap your harvest, as long as you keep going.",
  say="That means: {beat:0.15} don't give up doing good. {beat:0.45} When the right time comes, {beat:0.15} you'll reap your harvest, {beat:0.2} as long as you keep going.",
  r=4, gap=0.3)  # golden wheat ripening across the verse
H("r23", 2.0, sfx=[("close_bloom", 0.1)]) # Grandpa steps away from the bark; the Ring Window closes and the rings settle back into the Old Oak
L("r24", "GRANDPA", "Now. Where was I going?", say="Now. {beat:0.55} Where was I going?", gap=0.2)
L("r25", "SAMMY", "THE BAKERY!", say="The BAKERY!", r=8, p=4, v=1, gap=0.4)
H("r26", 3.0, sfx=[("badge", 0.3)]) # VIRTUE SPOTLIGHT: PATIENCE

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 2.6, seg="Act Two: In Due Season", sfx=[("stopwatch", 1.0)]) # Sammy back at his table, the napkin-covered cup in front of him; Hazel's stopwatch reads 11:30
L("b01", "SAMMY", "Rung two. Do something else. I'll sing.",
  say="Rung two. {beat:0.3} Do something else. {beat:1.1} I'll sing.", sfx=[("e8_breath", 2.0)], gap=0.3) # a deep breath before "I'll sing"
H("b02", 1.2, sfx=[("e8_turn", 0.2)]) # Sammy turns his back on the cake, wings folded, and lifts his head
H("b03", 23.2, sfx=[("e8_steps", 14.5)]) # Sammy sings his market-day melody from Episode 7 (audio: songs.py 'market'); his voice floats across the square to Benny's Berry-ade; Ada Antwell and Barnaby Beaver, walking by, stop to listen, smile, notice the stand, and step up to the counter
L("b04", "ADA", "Two cups of berry-ade, please! That singing made me thirsty!",
  say="Two cups of berry-ade, please! {beat:0.25} That singing made me thirsty!", pre=0.1)
L("b05", "BARNABY", "Measure twice, sip once!", say="Measure twice, {beat:0.15} sip once!", r=-2, gap=0.3)
H("b06", 2.0, sfx=[("clink", 0.2), ("clink", 0.65), ("e8_till", 1.1)]) # clink, clink: two coins drop in the till jar; it now reads TILL: 7
L("b07", "BENNY", "Seven! In due season...",
  say="Seven! {beat:0.65} In, due season...", gap=0.5) # stunned, then looking up, half to himself
L("b08", "FELIX", "Three coins, Bean! Last offer! Fresh berries won't last forever, you know!",
  say="Three coins, Bean! {beat:0.2} Last offer! {beat:0.3} Fresh berries won't last forever, {beat:0.1} you know!",
  sfx=[("slide", 0.0)], pre=0.15)  # sliding back in along the counter
L("b09", "BENNY", "You're right about that. But two of those cups are Sammy's. They're not mine to sell. And mine? I'll wait for my harvest.",
  say="You're right about that. {beat:0.65} But two of those cups are Sammy's. {beat:0.3} They're not mine to sell. {beat:0.5} And mine? {beat:0.4} I'll wait for my harvest.",
  r=-6, gap=0.4)  # steady, resolved
L("b10", "HAZEL", "And Benny, if you're worried about the berries, cook them with honey into syrup! Syrup keeps for weeks!",
  say="And Benny, {beat:0.1} if you're worried about the berries, {beat:0.15} cook them with honey into syrup! {beat:0.3} Syrup keeps for weeks!",
  v=1)  # calling over from the table
L("b11", "BENNY", "Hazel, you're a genius!", say="Hazel, {beat:0.1} you're a genius!", r=6, p=4, gap=0.35)
L("b12", "FELIX", "Patience, syrup, honest berry-ade... this town is ruining me.",
  say="Patience, {beat:0.15} syrup, {beat:0.15} honest berry-aid... {beat:0.5} this town is ruining me.",
  r=-2, gap=0.5)  # stalking off, tail low
H("b13", 4.2, sfx=[("stopwatch", 0.4), ("e8_lift", 2.6)]) # back at the table: Hazel's stopwatch reads 18:02; Sammy has stopped singing and stares at the napkin; slowly, his wingtip lifts the edge of the cup... just a crack (hold the moment)
L("b14", "CAKE", "Just one crumb...", say="Just... {beat:0.25} one crumb...", fx="whisper", gap=0.6)
L("b15", "SAMMY", "Grandpa always keeps his promises.",
  say="Grandpa always keeps... {beat:0.25} his promises.", r=-12, p=-3, v=-2, gap=0.4)  # closing his eyes; quietly
H("b16", 3.6, sfx=[("e8_cupdown", 0.3), ("e8_shadow", 1.2)]) # Sammy lowers the cup; at that moment a long shadow falls across the table: Grandpa Moss has arrived, holding a second golden seed cake
L("b17", "HAZEL", "Nineteen minutes and forty seconds!", r=2, p=4, sfx=[("stopwatch", 0.0)], gap=0.35) # checking; STOPWATCH: 19:40
L("b18", "GRANDPA", "You waited, Sammy.", say="You waited, {beat:0.25} Sammy.", r=-8, p=-1, gap=0.4)
L("b19", "SAMMY", "I WAITED! I really, really waited! Two cakes!",
  say="I WAITED! {beat:0.25} I really, {beat:0.1} really waited! {beat:0.3} Two cakes!",
  sfx=[("sparkle", 0.1)], gap=0.4)  # nearly bursting
H("b20", 4.2, sfx=[("flutter", 2.8)]) # Sammy looks at his two cakes, then across the square at Benny, wiping his counter alone; he picks up one cake and flies it over
L("b21", "SAMMY", "You waited too, Benny. This one's yours.",
  say="You waited too, Benny. {beat:0.4} This one's yours.", r=-6, p=-2, gap=0.4)
L("b22", "BENNY", "Sammy... you waited nineteen minutes for this.",
  say="Sammy... {beat:0.45} you waited nineteen minutes for this.", r=-8, gap=0.35) # voice cracking
L("b23", "SAMMY", "And now I get to share it. That's even better than two!",
  say="And now I get to share it. {beat:0.35} That's even better than two!", gap=0.45)
L("b24", "GRANDPA", "You know what I saw today? A sparrow who waited for a blessing, and then gave half of it away. That's the Little Oak I love.",
  say="You know what I saw today? {beat:0.45} A sparrow who waited for a blessing, {beat:0.25} and then gave half of it away. {beat:0.6} That's the Little Oak I love.",
  r=4, gap=0.3)
H("b25", 1.0, sfx=[("e8_munch", 0.1)]) # Benny takes a big bite of his half
L("b26", "BENNY", "And a stand that's still open.", say="And a stand that's... {beat:0.15} still open.", r=-6, p=2, gap=0.5) # mouth full, happily
H("b27", 2.6) # Grandpa Moss, Sammy, Hazel and Benny sit together on the stand's bench in the afternoon sun
L("b28", "GRANDPA", "Lord, thank You that You always keep Your promises. Teach us to wait on You, and to keep on doing good, even when the harvest is slow. In Jesus' name.",
  say="Lord, {beat:0.25} thank You that You always keep Your promises. {beat:0.6} Teach us to wait on You, {beat:0.2} and to keep on doing good, {beat:0.2} even when the harvest is slow. {beat:0.5} In Jesus' name.",
  r=4, v=-1, gap=0.3)
L("b29", "ALL", "Amen.", gap=0.7)

# ───────────────────────── THE OWL'S DEEP DIVE ─────────────────────────
H("o00", 2.6, seg="The Owl's Deep Dive: The Marshmallow and the Promise", sfx=[("swoop", 0.3), ("pages", 1.2)]) # Little Oak College Library; Professor Hoot stands beside a single marshmallow on a plate, staring at it
L("o01", "OWL", "Patience, everyone... oh, who am I kidding, I can't wait either! Big kids and grown-ups, let's dive in. Sprouts, an amazing waiting insect is coming at the end.",
  say="Patience, everyone... {beat:0.55} oh, who am I kidding, {beat:0.1} I can't wait either! {beat:0.45} Big kids and grown-ups, {beat:0.1} let's dive in. {beat:0.4} Sprouts, {beat:0.1} an amazing waiting insect is coming at the end.")
L("o02", "OWL", "In the 1960s and 70s, psychologist Walter Mischel offered preschoolers a choice: one treat now, or two if they waited. In follow-ups years later, the children who had waited longer tended, on average, to do better on several measures as teenagers.",
  say="In the nineteen-sixties and seventies, {beat:0.15} psychologist Walter Mischelle {beat:0.1} offered preschoolers a choice: {beat:0.25} one treat now, {beat:0.15} or two if they waited. {beat:0.5} In follow-ups years later, {beat:0.15} the children who had waited longer tended, {beat:0.1} on average, {beat:0.1} to do better on several measures as teenagers.",
  sfx=[("pages", 0.2)])  # SOURCE CARD: Mischel, Shoda & Rodriguez, "Delay of Gratification in Children," Science, 1989 (the journal, no portraits); little plates, one treat and two, with timers
L("o03", "OWL", "But good scholars check again. In 2018, Tyler Watts, Greg Duncan, and Haonan Quan repeated the test with a much larger and more diverse group.",
  say="But good scholars check again. {beat:0.4} In twenty eighteen, {beat:0.1} Tyler Watts, {beat:0.08} Greg Duncan, {beat:0.08} and How-nahn Chwen {beat:0.1} repeated the test with a much larger {beat:0.1} and more diverse group.",
  sfx=[("pages", 0.2)])  # SOURCE CARD: Watts, Duncan & Quan, "Revisiting the Marshmallow Test," Psychological Science, 2018
L("o04", "OWL", "The link was about half as strong, and it shrank further once they accounted for family background and early abilities.",
  say="The link was about half as strong, {beat:0.2} and it shrank further {beat:0.1} once they accounted for family background {beat:0.1} and early abilities.")  # a bar chart: the original bar, then a bar half as tall, then smaller still
L("o05", "OWL", "So: waiting isn't a crystal ball. It's a skill, and skills can grow.",
  say="So: {beat:0.2} waiting isn't a crystal ball. {beat:0.4} It's a skill, {beat:0.15} and skills can grow.", gap=0.45) # a crystal ball goes cloudy; a seedling grows beside it
L("o06", "OWL", "My favorite study? Celeste Kidd and colleagues first had an adult either keep or break a small promise.",
  say="My favorite study? {beat:0.35} Celeste Kidd and colleagues {beat:0.1} first had an adult either keep {beat:0.1} or break {beat:0.1} a small promise.",
  sfx=[("pages", 0.2)])  # SOURCE CARD: Kidd, Palmeri & Aslin, "Rational Snacking," Cognition, 2013; two boxes of promised art supplies: one delivered, one empty
L("o07", "OWL", "Children who had just seen the adult keep their word waited about four times longer than children who had seen it broken. Trust changes everything.",
  say="Children who had just seen the adult keep their word {beat:0.1} waited about four times longer {beat:0.1} than children who had seen it broken. {beat:0.5} Trust changes everything.",
  gap=0.45)  # two timer bars: one four times longer than the other (12 min vs. 3 min)
L("o08", "OWL", "Which is why waiting on God isn't wishful thinking. \"The LORD is good unto them that wait for him.\" We can wait because He is trustworthy.",
  say="Which is why waiting on God isn't wishful thinking. {beat:0.5} The Lord is good unto them that wait for him. {beat:0.55} We can wait because He is trustworthy.",
  gap=0.45)  # KJV text on screen (Lamentations 3:25)
L("o09", "OWL", "Oaks, build waiting into your life: keep a 30-day list for big purchases, and unsubscribe from flash-sale messages. Make the stew harder to reach.",
  say="Oaks, {beat:0.15} build waiting into your life: {beat:0.25} keep a thirty-day list for big purchases, {beat:0.15} and unsubscribe from flash-sale messages. {beat:0.5} Make the stew harder to reach.",
  gap=0.45)  # a "30-DAY LIST" note pinned up; a little red bowl slid onto a high shelf
L("o10", "OWL", "And now, Sprouts! Some cicadas wait underground for thirteen or seventeen whole years, sipping sap from tree roots. Then, all at once, millions climb out and sing!",
  say="And now, Sprouts! {beat:0.3} Some cicadas wait underground {beat:0.1} for thirteen or seventeen whole years, {beat:0.2} sipping sap from tree roots. {beat:0.5} Then, {beat:0.15} all at once, {beat:0.2} millions climb out and sing!",
  gap=0.1)  # a cut-away of the ground: a cicada nymph sipping at an oak root, a calendar flipping 13... 17
H("o11", 3.2, sfx=[("e8_cicadas", 0.0)]) # animated cicadas pop out of the ground like popcorn and buzz a happy chorus
L("o12", "OWL", "Sammy, nineteen minutes is starting to look rather manageable.",
  say="Sammy, {beat:0.2} nineteen minutes is starting to look... {beat:0.3} rather manageable.", gap=0.5)

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.4, seg="Steward Challenge", sfx=[("badge", 0.4), ("e8_timer", 1.4)]) # Benny holds up a plate with one cookie on it, covered by an upside-down bowl; Hazel holds a kitchen timer
L("k01", "HAZEL", "Steward Challenge! Climb the Waiting Ladder!", say="Steward Challenge! {beat:0.3} Climb the Waiting Ladder!")
L("k02", "BENNY", "When I want something right now, I will try a waiting trick: hide it, do something else, think about it differently, or remember the promise.",
  say="When I want something right now, {beat:0.15} I will try a waiting trick: {beat:0.3} hide it, {beat:0.1} do something else, {beat:0.1} think about it differently, {beat:0.15} or remember the promise.",
  sfx=[("e8_rung1", 3.4), ("e8_rung2", 4.3), ("e8_rung3", 5.6), ("e8_rung4", 7.6)])
H("k03", 2.6) # ON-SCREEN: WHEN I want something right now, I WILL try a waiting trick. (the four ladder icons beneath)
L("k04", "HAZEL", "Try your own Seed Cake Challenge at home with a grown-up. Grown-ups, the most important part is yours: keep your promise! The Waiting Ladder is on page eight of your Steward's Seed Journal.",
  say="Try your own Seed Cake Challenge at home {beat:0.1} with a grown-up. {beat:0.45} Grown-ups, {beat:0.15} the most important part is yours: {beat:0.25} keep your promise! {beat:0.45} The Waiting Ladder is on page eight of your Steward's Seed Journal.")
L("k05", "BENNY", "And if the cookie starts whispering... that's normal. Probably.",
  say="And if the cookie starts whispering... {beat:0.45} that's normal. {beat:0.65} Probably.", gap=0.6) # Benny eyes the bowl suspiciously

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.0, seg="Seed Recap", sfx=[("ding", 0.3)]) # the acorn board; Benny taps each acorn with the Squeeze-o-Matic's lever handle
L("q01", "BENNY", "Seed Recap! Question one: What did Esau trade his birthright for?",
  say="Seed Recap! {beat:0.3} Question one: {beat:0.15} What did Esau trade his birthright for?", sfx=[("acorn_pop", 1.3)], gap=0.1)
P("q02", 2.0, "What did he trade it for?")
L("q03", "BENNY", "A bowl of red lentil stew! One afternoon's dinner!",
  say="A bowl of red lentil stew! {beat:0.25} One afternoon's dinner!", sfx=[("correct", 0.0)], gap=0.5)
L("q04", "BENNY", "Question two: Name one trick from the Waiting Ladder.",
  say="Question two: {beat:0.15} Name one trick from the Waiting Ladder.", sfx=[("acorn_pop", 0.2)], gap=0.1)
P("q05", 2.0, "Name one trick!")
L("q06", "BENNY", "Hide it, do something else, think about it differently, or remember the promise!",
  say="Hide it, {beat:0.1} do something else, {beat:0.1} think about it differently, {beat:0.1} or remember the promise!",
  sfx=[("correct", 0.0)], gap=0.5)
L("q07", "BENNY", "Question three: Finish the verse. \"And let us not be weary in well doing: for in due season...\"",
  say="Question three: {beat:0.15} Finish the verse. {beat:0.35} And let us not be weary in well doing: {beat:0.3} for in due season...",
  sfx=[("acorn_pop", 0.2)], gap=0.1)
P("q08", 2.0, "Finish the verse!")
L("q09", "BENNY", "\"...we shall reap, if we faint not!\"", say="We shall reap, {beat:0.2} if we faint not!", r=-4, sfx=[("correct", 0.0)], gap=0.5)
L("q10", "BENNY", "And a Seed from the Past: What's it called when there isn't enough of everything for everyone to have all they want?",
  say="And a Seed from the Past: {beat:0.3} What's it called {beat:0.1} when there isn't enough of everything {beat:0.1} for everyone to have all they want?",
  sfx=[("acorn_pop", 0.2)], gap=0.1)
P("q11", 2.0, "What's it called?")
L("q12", "BENNY", "Scarcity! Like my berries. Which are now syrup.",
  say="Scarcity! {beat:0.45} Like my berries. {beat:0.5} Which are now syrup.", sfx=[("correct", 0.0)], gap=0.6)

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 57.0, seg="Memory Verse Song") # folk song in B-flat, 88 BPM, 4/4, 81 beats, voices gathering line by line (audio built by songs.py; see songdefs.py); karaoke lyrics on screen

# ───────────────────────── OPEN LOOP, NEXT TIME & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 2.4, seg="Next Time & Grown-Ups' Moment", sfx=[("crickets", 0.0), ("e8_buzz", 0.9)]) # evening; Sammy's nest; a leaf-phone buzzes: MagPics! On the screen, Glitz and Glam bounce on two dazzling swings that light up and play music
L("e01", "GLITZ", "Hey, MagPics fam! Unboxing the brand-new Sparkle Swing PRO MAX!",
  say="Hey, Mag Pics fam! {beat:0.2} Unboxing the brand-new Sparkle Swing... {beat:0.15} Pro Max!", p=-4, fx="phone_bright", sfx=[("phone_ping", 0.0)])
L("e02", "GLAM", "Like it! Want it! GOT it!", say="Like it! {beat:0.1} Want it! {beat:0.1} GOT it!", fx="phone_bright", gap=0.4)
H("e03", 3.4, sfx=[("e8_dim", 0.6)]) # Sammy looks up from the screen at his own nest: twigs, a feather, his striped scarf; the colors around him seem to dim, just a little
L("e04", "SAMMY", "Is my nest... kind of... shabby?", say="Is my nest... {beat:0.4} kind of... {beat:0.45} shabby?", r=-10, p=-3, v=-2, gap=0.5) # quietly
H("e05", 2.6) # across Little Oak, Hazel sits at her window, looking at a drawing of three jars and Benny's till jar; she rests her chin on her paws
L("e06", "HAZEL", "Everybody's growing. Except me.", say="Everybody's growing. {beat:0.65} Except me.", r=-10, p=-4, v=-2, gap=0.5) # softly
# NEXT TIME teaser (about 12 s): glimpses of Episode 9, "The Secret of Contentment: Why More Is Never Enough"
H("e07", 1.3, sfx=[("pop", 0.1)]) # the NEXT TIME on LITTLE OAK banner swoops in over Hazel's window
L("n01", "SAMMY", "Next time on Little Oak... my nest turns GRAY, and Benny invents a Happiness-O-Meter!",
  say="Next time on Little Oak... {beat:0.35} my nest turns GRAY, {beat:0.2} and Benny invents a Happiness-O-Meter!",
  gap=0.25)  # glimpses: color draining from Sammy's nest as the MagPics swings flash; Benny's brass Happiness-O-Meter 3000, its needle swinging to FULL, then drooping
L("n02", "FELIX", "Later is a problem for Later Sammy!", say="Later is a problem... {beat:0.2} for Later Sammy!", r=2, gap=0.3) # glimpse: Felix unveils a Sparkle Swing PRO MAX on a velvet stand, waving a paw
L("n03", "SAMMY", "Where did the happy go?", say="Where did the happy... {beat:0.3} go?", gap=0.3) # glimpse: a fat tree ring and a thin one on a cut stump; Sammy to camera
H("n04", 2.4, sfx=[("sparkle", 0.2)]) # TITLE: The Secret of Contentment: Why More Is Never Enough
H("e08", 1.8, sfx=[("e8_munch", 0.5)]) # the library at dusk; Professor Hoot finally eats the marshmallow, looking very pleased with herself
L("e09", "OWL", "Grown-ups, research suggests children wait best when the adults around them keep their promises. What a calling that is for all of us.",
  say="Grown-ups, {beat:0.15} research suggests children wait best {beat:0.1} when the adults around them keep their promises. {beat:0.5} What a calling that is for all of us.")
L("e10", "OWL", "If this episode encouraged you, we'd be grateful if you'd subscribe and share it with a parent who could use the encouragement too. Little by little, faithful and true...",
  say="If this episode encouraged you, {beat:0.15} we'd be grateful if you'd subscribe {beat:0.1} and share it with a parent who could use the encouragement too. {beat:0.55} Little by little, {beat:0.15} faithful and true...",
  gap=0.25)
L("e11", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── END ─────────────────────────
H("z00", 9.0, seg="End") # Benny's Berry-ade at sunset: rows of little jars of deep purple berry syrup line the counter; the till jar reads TILL: 7; fade to the Little Oak oak-leaf logo
