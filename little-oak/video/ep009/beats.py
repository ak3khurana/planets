"""Episode 9 beat sheet: "The Secret of Contentment: Why More Is Never Enough". Every spoken line, pause and visual
hold, in order.

Each entry is one of:
  L(id, who, text, **opts)   a spoken line (text is the caption, verbatim from the script)
  H(id, secs, **opts)        a visual-only hold (action, transition, music moment)
  P(id, secs, prompt)        a viewer-response pause (Blue's Clues style), shown on screen

Line options:
  say    text sent to the voice engine when it must differ from the caption
         {beat} or {beat:1.2} inserts a silent beat (cut in at a word boundary); *asterisks* are stripped.
         Each line is ONE utterance, so the sentence keeps its natural melody: pacing is written with
         punctuation and {beat}. In-line {r:.. p:..} changes up to 8 % / 6 Hz are ignored by lib/tts.py;
         a bigger one starts a new utterance and is kept for a deliberate change of voice (here only the
         Scripture in r11, read slower and lower), and {=} goes back.
  r, p   rate (%) and pitch (Hz) offsets added to the character's base voice (lib/tts.py clamps them to
         +-10 % and +-4 Hz)
  v      volume offset in dB at mix time
  fx     voice processing: distant | whisper | thought | offscreen | muffled | phone_bright
  gap    silence after the line (seconds); default 0.32
  pre    silence before the line (seconds)
  seg    starts a new segment (chapter)
  sfx    [(name, offset_seconds_from_line_start), ...]

The beat ids are referenced by the score (score.py), the songs (songdefs.py) and the shot list (shots_*.js).
Every H carries a comment saying what is on screen, so the animators know the picture.

Picture thesis (from the script): colour drains from Sammy's nest with each "Like it! Want it! GOT it!" and returns,
item by item, on the gratitude walk. Use a slow, painterly shift, never a snap. The dialogue says "GRAY" out loud for
viewers with colour-vision differences.

CAST RULE: the characters are only animals, birds, fruits and vegetables. In the Ring Window the apostle Paul
appears only BRIEFLY (one still glimpse, as Adam does in Episode 1) and never speaks; Grandpa Moss tells the story and
the Scripture is read. The Roman room is told through places, objects, animals and light: rooftops at dusk, the oil
lamp, the parchment and quill, the iron chain across the floorboards, the guard's sandals and leaning spear (no face),
the knock, the traveller's dusty sandals and staff at the door (Epaphroditus is never shown above the shoulders), the
bundle from Philippi, a sparrow on the sill. The Deep Dive's researchers and King Solomon appear only as books, source
cards, dates and quotations.

Voice direction for this episode: the cold open is two bright, glossy phone voices against Sammy's small, flat murmur
(the hook lands inside five seconds); Act One is quick market banter, Felix silky and sly with a comic beat before
"later!", Hazel's "And I have..." trailing off into a too-fast "Waiting! Safely!"; the Seed Lab is Benny's proud
showman voice that slows down and warms on the definitions; the Ring Window is told low and unhurried, Scripture a
touch slower and lower again, Sammy and Hazel hushed; Act Two is a list that speeds up with joy (Sammy) and slows to
"noticing" (Hazel), Glam's tired honesty, Hazel's brave too-bright voice at the willow; the Owl is crisp and warm;
the open loop is Hazel whispering among the roots, then very small.
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz) -- the returning cast; Sammy, Benny and the Owl come from
    # lib/tts.py SERIES_CAST (which overrides these rows), the others as in Episodes 1 and 2
    "SAMMY": ("en-CA-ClaraNeural", 4, 16),
    "HAZEL": ("en-US-EmmaNeural", -6, 16),
    "BENNY": ("en-US-GuyNeural", -4, 12),
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),
    "FELIX": ("en-US-RogerNeural", 6, -2),
    "OWL": ("en-US-AvaMultilingualNeural", -4, -4),
    "GLITZ": ("en-US-AriaNeural", 12, 24),          # the magpie twins, as in Episode 1
    "GLAM": ("en-US-JennyNeural", 12, 30),
    "BARNABY": ("en-CA-LiamNeural", -6, -10),       # Episode 2's beaver builder, heard in the NEXT TIME teaser
    # No new speaking characters. Paul, the Roman guard and Epaphroditus never speak (see the CAST RULE above).
}
ALL = ["SAMMY", "HAZEL", "BENNY", "GRANDPA"]
# caption labels (timeline.py)
LABELS = {"OWL": "PROFESSOR HOOT", "GRANDPA": "GRANDPA MOSS", "GLITZ+GLAM": "GLITZ & GLAM"}

BEATS = []


def L(id, who, text, **o):
    BEATS.append(dict(kind="line", id=id, who=who, text=text, **o))


def H(id, secs, **o):
    BEATS.append(dict(kind="hold", id=id, dur=secs, **o))


def P(id, secs, prompt, **o):
    BEATS.append(dict(kind="pause", id=id, dur=secs, prompt=prompt, **o))


# ───────────────────────── COLD OPEN ─────────────────────────
H("c00", 1.0, seg="Cold Open", sfx=[("phone_ping", 0.1)])
# night: Sammy's nest, lit only by the glow of his leaf-phone; on its screen GLITZ and GLAM, magpie twins, swing on
# dazzling Sparkle Swing PRO MAXes that flash, spin and play music (kept short so the hook line lands in five seconds)
L("c01", "GLITZ", "Hey, MagPics fam! Watch THIS! The PRO MAX has a built-in MIRROR...",
  say="Hey, Mag Pics fam! Watch THIS! The Pro Max has a built-in mirror...",
  fx="phone_bright", gap=0.1)
L("c02", "GLAM", "...so you can see how fabulous you look while you swing!",
  say="so you can see how fabulous you look... while you swing!", fx="phone_bright", gap=0.25,
  sfx=[("sparkle", 0.9)])
L("c03", "GLITZ+GLAM", "Like it! Want it! GOT it!",
  say="Like it! Want it! Got it!", fx="phone_bright", gap=0.2,
  sfx=[("e9_drain", 0.5), ("e9_drain", 1.6), ("e9_drain", 3.0), ("shutter", 3.3)])
# with each "Like it! Want it! GOT it!" a little more colour drains from Sammy's nest: first the twigs, then his
# feather, then his striped scarf (a slow painterly wash to gray, one stage per phrase)
H("c04", 3.6, sfx=[("e9_drain", 0.3), ("e9_scroll", 1.4), ("e9_scroll", 2.8)])
# the last of the colour seeps out of the nest (a slow painterly wash) until everything is gray; Sammy doesn't
# notice; his wing keeps scrolling, his face lit blue-white by the screen
L("c05", "SAMMY", "They have matching ones. In SILVER. My swing doesn't have a mirror. My swing doesn't even have a seat. My swing is... a branch.",
  say="They have matching ones. In silver. {beat:0.65} My swing doesn't have a mirror. My swing doesn't even have a seat. {beat:0.7} My swing is... a branch.",
  r=-6, p=-2, v=-1.5, sfx=[("e9_scroll", 3.0)])
H("c06", 2.4, sfx=[("e9_lantern", 0.2), ("e9_lantern", 1.6)])
# HAZEL NUTLEY (red squirrel) scampers up the branch to the nest with a lantern and a clipboard. She stops.
L("c07", "HAZEL", "Sammy? Why is your nest GRAY?",
  say="Sammy? Why is your nest... gray?", gap=0.25)
L("c08", "SAMMY", "It was fine this morning!", r=6, p=10, gap=0.3, sfx=[("e9_flinch", 0.0)])  # looking up, startled; the phone drops face-down
H("c08b", 1.8)  # Sammy holds up the end of his scarf: gray; he looks all around his gray nest in the lantern light
L("c09", "SAMMY", "Why does stuff that made me happy yesterday feel boring today?",
  say="Why does stuff that made me happy yesterday... feel boring today?", gap=0.3)  # to camera
P("c10", 2.6, "Where did the happy go?", sfx=[("pop", 0.1)])
# Sammy to camera in his gray nest; ON-SCREEN TEXT: Where did the happy go?

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title")  # chant + the swoop through Little Oak (audio built by songs.py)
H("t01", 5.4, sfx=[("e9_scroll", 0.3), ("e9_scroll", 0.9), ("e9_scroll", 1.5), ("e9_like", 2.6), ("e9_shrug", 3.6), ("pop", 4.5)])
# episode title card gag: the title letters scroll up past the camera like a MagPics feed; the final "W" stops, peeks
# at its little like-counter (3 likes), shrugs, and settles into its place

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 5.6, seg="Act One: Like It! Want It!", sfx=[("e9_banner", 0.4), ("e9_banner", 1.6), ("clink", 3.6), ("clink", 4.1), ("ting", 4.9)])
# the next morning: the town square bustles with Harvest Fair preparations; banners go up, HARVEST FAIR TOMORROW!;
# at Benny's Berry-ade, BENNY BEAN hands cups to two of Barnaby's bridge-crew beavers, clink, clink; the till jar
# reads TILL: 9
L("a01", "BENNY", "Nine cups! Only three to go before the Fair!",
  say="Nine cups! Only three to go before the Fair!", r=4)
H("a02", 4.4, sfx=[("e9_unveil", 0.3), ("e9_promax", 1.1)])
# across the square FELIX FOX whips a velvet cloth off a Sparkle Swing PRO MAX on a velvet stand; it flashes, spins
# and plays a tinny tune
L("a03", "FELIX", "Step right up! The very same swing the famous magpies use! Only three coins! Ah, Sammy! For you, a special deal. Just ONE coin now... and the rest... later!",
  say="Step right up! The very same swing the famous magpies use! Only three coins! {beat:0.6} Ah, Sammy! For you, a special deal. Just one coin now... and the rest... later!",
  sfx=[("sparkle", 6.6)])  # spotting Sammy mid-pitch; silky, leaning in
H("a03b", 2.0, sfx=[("sparkle", 0.3), ("e9_promax", 0.6)])  # close on Sammy: the flashing swing reflected in his wide eyes; he drifts one hop closer
L("a04", "SAMMY", "One coin? I have one coin in my SPEND jar!",
  say="One coin? I have one coin in my spend jar!", gap=0.3)  # tempted
L("a05", "HAZEL", "\"The rest later\" means you would owe him two more coins.",
  say="The rest later... means you would owe him two more coins.", sfx=[("flip", 0.0)])  # reading the fine print, nose close to the tag
L("a06", "SAMMY", "What happens later?", r=-2, p=6, gap=0.35)
L("a07", "FELIX", "Later is a problem for Later Sammy!",
  say="Later is a problem for Later Sammy!", gap=0.9)  # waving a paw, breezy
L("a08", "SAMMY", "Later Sammy does seem like a pretty responsible bird...",
  say="Later Sammy does seem like a pretty responsible bird...", r=-6, p=-2, gap=0.7)  # considering, chin on wing
L("a09", "BENNY", "Sammy! Remember the polishing cloth? Some things start out as your servant and end up your master!",
  say="Sammy! Remember the polishing cloth? Some things start out as your servant... and end up your master!",
  fx="offscreen", v=1)  # calling over from his stand
H("a09b", 2.6, sfx=[("glint", 0.3), ("e9_polish", 0.8), ("e9_polish", 1.8)])
# flashback insert (Episode 3, in a soft sepia vignette): Benny polishing coin after coin with his polishing cloth,
# a little moat dug around his coin "vault", the coins looming over him like bosses
L("a10", "SAMMY", "I just want to feel the way Glitz and Glam look.",
  say="I just want to feel... the way Glitz and Glam look.", r=-6, p=-2, sfx=[("sigh", 0.0)], gap=0.4)
L("a11", "BENNY", "Sammy, they post forty times a day. Nobody looks like that all the time. Not even them.",
  say="Sammy, they post forty times a day. Nobody looks like that all the time. Not even them.",
  r=-6, gap=0.45)  # gentle; he has walked over
H("a12", 5.0, sfx=[("e9_scroll", 0.4), ("e9_scroll", 2.0), ("e9_scroll", 3.8)])
# Hazel pulls out her leaf-phone; her MagPics feed scrolls: Benny's stand ("9 SOLD!"), a clip of Sammy singing at
# Turnip's (a hedgehog and two rabbits listening), Glitz and Glam's glittering swings
L("a13", "HAZEL", "Everybody's growing. Benny has a business. Sammy has jars and a song. Glitz and Glam have... everything. And I have...",
  say="Everybody's growing. Benny has a business. Sammy has jars and a song. Glitz and Glam have... everything. {beat:0.8} And I have...",
  r=-6, p=-2, v=-1, gap=0.15)  # quietly; she stops
L("a14", "SAMMY", "Two coins!", r=6, p=10, gap=0.15)  # helpful, bright
L("a15", "HAZEL", "Two coins! Yes! Waiting! Safely!",
  say="Two coins! Yes! Waiting! Safely!", gap=0.35)  # quickly, too quickly
H("a16", 5.0, sfx=[("e9_wagon", 0.0)])
# a cheerful bell and the creak of wheels: a painted wagon rolls into the square, WILDFLOWER SEEDS, 2 COINS A PACKET,
# SELLING ALL THROUGH THE FAIR!
L("a17", "HAZEL", "The seed wagon! Grandpa's gift! I'll go get my coins tonight. Probably.",
  say="The seed wagon! Grandpa's gift! I'll go get my coins tonight. {beat:1.1} Probably.",
  sfx=[("e9_gasp", 0.0)], gap=0.7)  # gasping; then her smile fades
H("a18", 4.6, sfx=[("e9_shuffle", 0.2), ("e9_shuffle", 1.8), ("e9_shuffle", 3.4)])
# GRANDPA MOSS (giant tortoise) ambles up, takes one look at Sammy's slumped shoulders and Hazel's twitching
# clipboard, and smiles (he has been arriving for a while)
L("a19", "GRANDPA", "Two glum faces the day before the Harvest Fair? That calls for a walk.",
  say="Two glum faces, the day before the Harvest Fair? That calls for a walk!", pre=0.2)
L("a20", "SAMMY", "A walk? Grandpa, I'm sad, not... exercised.",
  say="A walk? Grandpa, I'm sad, not... exercised.", gap=0.7)
L("a21", "GRANDPA", "A gratitude walk. But first, Benny has something to show you.",
  say="A gratitude walk. But first, Benny has something to show you.", gap=0.2)
L("a22", "BENNY", "I've been DYING to show somebody!", say="I've been dying to show somebody!", r=10, p=12, sfx=[("pop", 0.0)], gap=0.4)  # popping up between them
H("a23", 2.6, sfx=[("whoosh", 1.4)])  # Benny tugs everyone toward his bean-pole trellis workshop; wipe to the Seed Lab

# ───────────────────────── THE SEED LAB ─────────────────────────
H("s00", 3.2, seg="The Seed Lab: The Happiness-O-Meter 3000", sfx=[("lab_bubble", 0.2), ("bulbs", 1.0), ("e9_gauge", 2.2)])
# Benny's bean-pole-trellis workshop, turned into the Seed Lab: on the bench a big brass gauge with a needle and a dial
# from EMPTY to FULL, the HAPPINESS-O-METER 3000; Benny wears safety goggles. (The grown-ups' reminder pill appears here.)
L("s01", "BENNY", "Welcome to the Seed Lab! Behold, my greatest invention: the Happiness-O-Meter 3000! It measures how happy something makes you!",
  say="Welcome to the Seed Lab! Behold, my greatest invention: the Happiness-Oh-Meter three thousand! It measures how happy something makes you!",
  r=2, sfx=[("e9_gauge", 6.8)])
L("s02", "SAMMY", "Does it work?", r=-4, p=4, gap=0.6)
L("s03", "BENNY", "...Scientifically? Let's pretend. Today's test: I just got this brand-new whistle!",
  say="Scientifically? Let's pretend. Today's test: I just got this brand-new whistle!",
  pre=0.3, sfx=[("glint", 6.3)])
H("s04", 3.4, sfx=[("e9_whistle", 0.3), ("e9_needle_up", 1.0), ("e9_calendar", 2.4)])
# Benny blows the shiny whistle, TWEEET!; the needle swings all the way to FULL; a little calendar flips: DAY 1
L("s05", "BENNY", "Day one: FULL! Best whistle EVER! Now, what do you think will happen to the meter after a whole week of the same whistle?",
  say="Day one: full! Best whistle ever! Now, what do you think will happen to the meter... after a whole week of the same whistle?")
P("s06", 3.0, "What will the meter do?")  # the gauge at FULL, the calendar at DAY 1; Benny waits, eyebrows up
H("s07", 6.2, sfx=[("e9_calendar", 0.3), ("e9_needle_down", 0.8), ("e9_calendar", 2.0), ("e9_needle_down", 2.5),
                   ("e9_calendar", 3.7), ("e9_needle_down", 4.2), ("e9_tweet_tired", 5.3)])
# the calendar flips: DAY 2, the needle dips; DAY 4, lower; DAY 7, the needle droops near EMPTY; Benny blows the
# whistle without even looking up: tweet.
L("s08", "BENNY", "Lots of people think a new thing will make them happy forever. But we get used to good things. Scientists call it hedonic adaptation. I call it the Whistle Wilt.",
  say="Lots of people think a new thing will make them happy forever. But we get used to good things. Scientists call it hedonic adaptation. {beat:0.6} I call it... the Whistle Wilt.",
  r=-4, sfx=[("e9_wilt", 12.9)], gap=0.45)
L("s09", "HAZEL", "So the PRO MAX would wilt too.", say="So the Pro Max would wilt too.", r=-6, p=-2, gap=0.3)  # realizing
L("s10", "BENNY", "Every new thing wilts. Glitz and Glam's swings are already wilting. That's why they need a new one every week.",
  say="Every new thing wilts. Glitz and Glam's swings are already wilting. That's why they need a new one every week.")
L("s11", "SAMMY", "So how do you fill it back up?", say="So... how do you fill it back up?", r=-4, p=4, pre=0.3,
  sfx=[("e9_gulp", -0.3)])  # gulping
L("s12", "BENNY", "Experiment two! Gratitude: noticing good gifts and saying thank you, especially to God. I'll name three. My friends. My stand. And... Grandpa's seed cakes!",
  say="Experiment two! Gratitude: noticing good gifts and saying thank you, especially to God. I'll name three. My friends. My stand. And... Grandpa's seed cakes!",
  sfx=[("e9_needle_up", 9.4), ("e9_needle_up", 11.2), ("e9_needle_up", 14.9)], gap=0.45)
# the needle rises with each one: a quarter, a half, three-quarters full
L("s13", "BENNY", "It doesn't come from getting something new. It comes from noticing what you already have! Being thankful and at peace with what you have is called contentment.",
  say="It doesn't come from getting something new. It comes from noticing what you already have! {beat:0.6} Being thankful and at peace with what you have is called... contentment.",
  sfx=[("badge", 11.4)], gap=0.2)
H("s14", 3.0)  # VOCAB: CONTENTMENT = being at peace and thankful with what you have (a full gauge icon)
H("s15", 3.0, sfx=[("badge", 0.2)])  # VOCAB: GRATITUDE = noticing good gifts and saying thank you (a little gift-box icon)
L("s16", "BENNY", "And the opposite is coveting: wanting what belongs to someone else so badly it steals your joy. God's Tenth Commandment says, \"Thou shalt not covet.\"",
  say="And the opposite is coveting: wanting what belongs to someone else so badly it steals your joy. God's Tenth Commandment says, Thou shalt not covet.",
  r=-4, sfx=[("badge", 9.2)], gap=0.2)
H("s17", 3.0)  # VOCAB: COVET = wanting what's someone else's so badly it steals your joy (a drooping gauge icon)
L("s18", "SAMMY", "So every time I scroll MagPics...", say="So every time I scroll Mag Pics...", r=-6, p=-2, v=-1, gap=0.1)  # looking at his phone
L("s19", "BENNY", "...the needle drops. Shall we go on that walk?",
  say="the needle drops. {beat:0.65} Shall we go on that walk?", sfx=[("e9_needle_down", 0.35)], gap=0.3)
H("s20", 2.0, sfx=[("whoosh", 0.8)])  # Benny pushes up his goggles; the friends head out of the workshop toward the Old Oak

# ───────────────────────── THE RING WINDOW ─────────────────────────
H("r00", 4.4, seg="The Ring Window: Content in Chains", sfx=[("wind", 0.0), ("e9_bark", 2.2)])
# the gratitude walk pauses at the Old Oak; Grandpa Moss runs a paw along a smooth, cut stump beside it, where the
# rings show clearly: some fat and wide, some thin as thread
L("r01", "GRANDPA", "See this fat ring? A rainy year: plenty of everything. And this thin one? A dry year, hard and hungry. But look: the tree kept growing through both.",
  say="See this fat ring? A rainy year: plenty of everything. {beat:0.6} And this thin one? A dry year, hard and hungry. {beat:0.65} But look: the tree kept growing through both.",
  pre=0.2)
L("r02", "GRANDPA", "Let's count back... to a man who learned that secret.",
  say="Let's count back, back... to a man who learned that secret.",
  pre=0.6, sfx=[("ripple", 0.3), ("ripple", 1.5), ("glow", 2.6)], gap=0.2)  # placing his paw on the Old Oak; the rings ripple outward
H("r03", 5.2, sfx=[("timesweep", 0.1), ("e9_rome", 1.4)])
# the knothole glows; watercolor and stained-glass light; ancient Rome at dusk: tiled rooftops, a narrow street, then
# one small rented room with a high window, an oil lamp, a writing table with parchment and a quill (no figures yet)
L("r04", "GRANDPA", "The apostle Paul was a prisoner in Rome. The Bible says he lived \"in his own hired house,\" a rented room, with a soldier guarding him, bound, he said, \"with this chain.\"",
  say="The apostle Paul was a prisoner in Rome. The Bible says he lived in his own hired house, a rented room, with a soldier guarding him... bound, he said, with this chain.",
  sfx=[("e9_chain", 11.6)], gap=0.2)
H("r05", 6.0, sfx=[("e9_chain", 0.4), ("e9_quill", 2.4), ("e9_foottap", 4.2)])
# the chain: a heavy iron chain runs across the floorboards, from the writing table to a pair of Roman sandals and a
# spear leaning by the door (the guard is bored, not cruel: one sandal taps; we never see his face). For one still
# moment we glimpse Paul himself, an older man with a gray beard, writing peacefully, the chain loose at his wrist
# (brief, as with Adam in Episode 1); then back to the quill moving across the parchment
L("r06", "SAMMY", "Chained? To a SOLDIER?", say="Chained? To a soldier?", fx="whisper", r=-4, gap=0.4)
L("r07", "GRANDPA", "Day and night. No swing. No mirror. And then one day, a visitor knocked.",
  say="Day and night. No swing, no mirror. {beat:0.65} And then one day, a visitor knocked.",
  gap=0.1)
H("r08", 5.8, sfx=[("e9_knock", 0.1), ("e9_door", 1.0), ("e9_bundle", 3.0), ("e9_lamp", 4.2)])
# knock, knock: the door swings open on dusty travelling sandals and a walking staff (EPAPHRODITUS, a weary
# traveller, seen only from the shoulders down); a bundle tied with cord is set on the writing table; the little oil
# lamp flares warmer, as if the whole room were smiling
L("r09", "GRANDPA", "His name was Epaphroditus. He had traveled all the way from Paul's friends in the city of Philippi, carrying a gift to care for him. So Paul wrote them a thank-you letter. And in it, he wrote this.",
  say="His name was Epaphroditus. He had traveled all the way from Paul's friends in the city of Philippi, carrying a gift to care for him. {beat:0.6} So Paul wrote them a thank-you letter. And in it, he wrote this.",
  gap=0.2)
H("r10", 3.2, sfx=[("glow", 0.2), ("shimmer", 0.6)])
# the memory verse glows in golden script across the parchment (Philippians 4:11); the quill rests in its pot
L("r11", "GRANDPA", "\"Not that I speak in respect of want: for I have learned, in whatsoever state I am, therewith to be content.\" That means: \"I've learned to be thankful and at peace with whatever I have, whether it's a lot or a little.\"",
  say="{r:-10 p:-3}Not that I speak in respect of want: for I have learned, in whatsoever state I am, therewith to be content. {beat:0.85} {=}That means: I've learned to be thankful and at peace with whatever I have, whether it's a lot or a little.",
  gap=0.5)
L("r12", "HAZEL", "He *learned* it.", say="He learned it.", r=-10, p=-4, v=-1, gap=0.45)  # softly
L("r13", "GRANDPA", "Mm-hmm, like waiting. And he said, \"I know both how to be abased, and I know how to abound.\" Fat rings and thin rings.",
  say="Mm-hmm... like waiting. And he said, I know both how to be abased, and I know how to abound. {beat:0.65} Fat rings, and thin rings.",
  gap=0.2)
H("r14", 4.6, sfx=[("shimmer", 0.4)])
# inside the stained-glass light a thin ring and a fat ring glow side by side; on Paul's table a lean little loaf sits
# beside a full basket of figs from the bundle, both bathed in the same thankful lamplight
L("r15", "GRANDPA", "And in that same verse, he used a word for \"instructed\" that meant something like \"let in on a secret.\" Then he wrote, \"I can do all things through Christ which strengtheneth me.\"",
  say="And in that same verse, he used a word for instructed that meant something like let in on a secret. {beat:0.6} Then he wrote, I can do all things through Christ which strengtheneth me.",
  sfx=[("e9_key", 5.3)])
L("r16", "BENNY", "Hey! That's on my bean-ball poster!", say="Hey! That's on my bean-ball poster!", r=4, p=8, gap=0.45)
L("r17", "GRANDPA", "It's a wonderful promise. But Paul wrote it about contentment: Christ gave him strength to be content with a little or a lot, even in chains.",
  say="It's a wonderful promise. But Paul wrote it about contentment: Christ gave him strength to be content with a little or a lot, even in chains.",
  gap=0.2)
H("r18", 4.2, sfx=[("glint", 0.4), ("e9_sparrow", 1.6)])
# the window: the chain on the floor catches the lamplight and glints gold; a little sparrow lands on the high
# windowsill and sings over the rooftops
L("r19", "SAMMY", "Paul was chained to a soldier, and he was thankful. I have a whole branch... and a scarf with a gold stripe.",
  say="Paul was chained to a soldier, and he was thankful. {beat:0.65} I have a whole branch... and a scarf with a gold stripe.",
  r=-8, p=-2, v=-1, gap=0.45)  # quietly
L("r20", "GRANDPA", "Your feelings are real, Sammy. Paul had to learn this too. That's the good news. It means you can learn it.",
  say="Your feelings are real, Sammy. Paul had to learn this too. That's the good news: it means you can learn it.",
  r=-4, gap=0.3)
H("r21", 3.2, sfx=[("badge", 0.3)])  # VIRTUE SPOTLIGHT: CONTENTMENT
H("r22", 2.0, sfx=[("close_bloom", 0.1)])  # the Ring Window closes; the rings settle back into bark

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 3.6, seg="Act Two: The Gratitude Walk", sfx=[("e9_creek", 0.0), ("e9_leaf", 2.2)])
# the walk continues along Willow Creek; Grandpa hands Sammy a leaf and a stub of pencil
L("b01", "GRANDPA", "Every time you notice a gift, write it down.", r=-4, gap=0.4)
L("b02", "SAMMY", "Um... the sun? My scarf. Mrs. Turnip mended it for free. My song! My friends! Seed cakes! Grandpa!",
  say="Um... the sun? {beat:0.65} My scarf. Mrs. Turnip mended it for free. My song! My friends! Seed cakes! Grandpa!",
  sfx=[("e9_pencil", 1.7), ("e9_pencil", 3.2), ("e9_pencil", 6.1), ("e9_pencil", 7.6), ("e9_pencil", 9.2), ("e9_pencil", 11.0), ("e9_pencil", 12.5)])
# looking around, then writing faster and faster; each gift appears on screen in his handwriting as he says it
L("b03", "HAZEL", "You've got eleven already. I've got... two. Even my gratitude list is behind!",
  say="You've got eleven already. I've got... two. Even my gratitude list is behind!")  # peeking at Sammy's leaf
L("b04", "GRANDPA", "Hazel, it isn't a race. Thankfulness isn't something you win. It's something you notice.",
  say="Hazel, it isn't a race. Thankfulness isn't something you win. It's something you notice.",
  r=-4, gap=0.45)
L("b05", "HAZEL", "Noticing. Okay. The creek. Benny's terrible jokes.",
  say="Noticing. Okay... the creek. {beat:0.3} Benny's terrible jokes.",
  r=-6, sfx=[("e9_pencil", 3.2), ("e9_pencil", 4.9)], gap=0.35)  # slowly writing
L("b06", "BENNY", "Hey! Thank you!", say="Hey... thank you!", r=2, gap=0.5)
H("b07", 5.4, sfx=[("e9_colorback", 0.3), ("e9_colorback", 2.0), ("shimmer", 3.4), ("glint", 4.2)])
# with each item, colour seeps back into the world around Sammy: the creek sparkles blue, the leaves glow gold, and
# his scarf's gold Steward Stripe gleams (slow and painterly)
H("b08", 2.6, sfx=[("swoop", 0.2), ("shutter", 1.1), ("shutter", 1.5)])
# Glitz and Glam swoop past, filming themselves; Glam lags behind, rubbing her eyes
L("b09", "GLITZ", "Come ON, Glam! We have to post again in six minutes!",
  say="Come on, Glam! We have to post again in six minutes!", r=4)
L("b10", "GLAM", "Honestly? The PRO MAX mirror gives me a headache. What are you doing?",
  say="Honestly? The Pro Max mirror gives me a headache. {beat:0.7} What are you doing?",
  r=-8, p=-6, sfx=[("flutter", -0.3), ("sigh", 0.0)])  # landing beside Sammy, sighing
L("b11", "SAMMY", "Counting gifts. Wanna count clouds with us? No phone needed.",
  say="Counting gifts. Want to count clouds with us? No phone needed.", r=-2)
L("b12", "GLAM", "...That one looks like an acorn.",
  say="That one... looks like an acorn.", r=-10, p=-4, v=-1, pre=0.9, gap=0.4)  # glancing up at the sky, almost smiling
L("b13", "GLITZ", "GLAM! The light is PERFECT!", say="Glam! The light is perfect!", r=6, p=4, fx="offscreen")  # from above
L("b14", "GLAM", "Maybe... another time.", say="Maybe... another time.", r=-8, p=-4, sfx=[("flutter", 0.6)], gap=0.3)  # flying off, looking back
L("b15", "SAMMY", "We'll save you a cloud!", r=4, p=8, gap=0.6, sfx=[("swoop", 1.0)])  # waving
H("b16", 4.6, sfx=[("e9_creek", 0.0), ("e9_leaf", 2.0)])
# the path curves past the big weeping willow at the edge of the creek; Hazel slows down and stares at its tangle of
# roots; her pencil stops (the big flat stone is just upstream, but she doesn't look at it)
L("b17", "HAZEL", "Third root? Fourth? There was a pinecone. Where's the pinecone?",
  say="Third root? Fourth? {beat:0.65} There was a pinecone. Where's the pinecone?",
  fx="whisper", r=-2, gap=0.35)  # under her breath, squinting
L("b18", "BENNY", "Hazel? You okay?", say="Hazel? You okay?", r=-8, p=-2, gap=0.3)
L("b19", "HAZEL", "Writing my list! Grandpa. Friends. All eleven clipboards. Everything I can find.",
  say="Writing my list! Grandpa. Friends. All eleven clipboards. {beat:0.75} Everything I can find.",
  gap=0.6)  # too brightly; her voice wobbles on the last words
H("b20", 3.2, sfx=[("e9_tag", 0.5), ("e9_promax", 1.2)])
# back at the square, late afternoon light; Felix dangles the PRO MAX's price tag in front of Sammy
L("b21", "FELIX", "Last chance, Sammy! One coin now!", say="Last chance, Sammy! One coin now!", r=4)
L("b22", "SAMMY", "No thanks, Felix. I already have a swing. It's called a branch.",
  say="No thanks, Felix. I already have a swing. {beat:0.65} It's called a branch.", gap=0.4)
L("b23", "FELIX", "A BRANCH? You can't post a branch!", say="A branch? You can't post a branch!", r=4, gap=0.4)
L("b24", "SAMMY", "I don't need to.", r=-4, p=4, gap=0.8)  # grinning
H("b25", 3.8, sfx=[("crickets", 0.2), ("shimmer", 1.4)])
# evening: Sammy at home in his nest, now in full warm colour, holds up his gratitude leaf, crowded with words
L("b26", "SAMMY", "Thank You, God, for my scarf, my song, my friends, and my nest. Thank You for Paul's secret. Help me remember it when I scroll. In Jesus' name, amen.",
  say="Thank You, God, for my scarf, my song, my friends, and my nest. Thank You for Paul's secret. Help me remember it when I scroll. In Jesus' name, amen.",
  r=-8, p=-2, v=-1, gap=0.4)
H("b27", 2.6, sfx=[("e9_leaf", 0.4)])  # Sammy pins the gratitude leaf to a twig and snuggles in; his leaf-phone lies face-down, dark

# ───────────────────────── THE OWL'S DEEP DIVE ─────────────────────────
H("o00", 3.0, seg="The Owl's Deep Dive: The Happiness Treadmill", sfx=[("pages", 1.0), ("e9_medal", 1.8)])
# Little Oak College Library; Professor Hoot sits behind a stack of books, slowly turning an old prize medal in her wing
L("o01", "OWL", "Quick question, scholars: what's the best thing you ever bought... and how long did the happy last?",
  say="Quick question, scholars: what's the best thing you ever bought... and how long did the happy last?")
P("o02", 2.0, "How long did the happy last?")  # Hoot raises an eyebrow over the medal; ON-SCREEN prompt
L("o03", "OWL", "Big kids and grown-ups, let's investigate. Sprouts, a nose fact is coming at the end.",
  say="Big kids and grown-ups, let's investigate. Sprouts, a nose fact is coming at the end.",
  gap=0.4)
L("o04", "OWL", "In 1978, psychologists Philip Brickman, Dan Coates, and Ronnie Janoff-Bulman interviewed people who had won big state lotteries within the past year and a half.",
  say="In nineteen seventy-eight, psychologists Philip Brickman, Dan Coates, and Ronnie Janoff-Bulman interviewed people who had won big state lotteries within the past year and a half.",
  sfx=[("pages", 0.2)], gap=0.2)
H("o05", 3.2)  # SOURCE CARD (text only, no portraits): Brickman, Coates & Janoff-Bulman, "Lottery Winners and Accident Victims: Is Happiness Relative?" JPSP, 1978
L("o06", "OWL", "The winners weren't much happier than people who hadn't won, and they found less pleasure in everyday things, like a funny joke or a compliment.",
  say="The winners weren't much happier than people who hadn't won, and they found less pleasure in everyday things, like a funny joke or a compliment.")
L("o07", "OWL", "Scientists call this the \"hedonic treadmill.\" You run toward the next thing, but you stay in the same place. King Solomon noticed it three thousand years ago: \"He that loveth silver shall not be satisfied with silver.\"",
  say="Scientists call this the hedonic treadmill. You run toward the next thing, but you stay in the same place. {beat:0.6} King Solomon noticed it three thousand years ago: He that loveth silver shall not be satisfied with silver.",
  sfx=[("e9_treadmill", 2.4)], gap=0.2)
H("o08", 3.6, sfx=[("e9_treadmill", 0.1), ("pages", 2.4)])
# a field mouse jogs on a little treadmill toward a shiny new bauble dangling just out of reach; then a scroll of
# Ecclesiastes unrolls beside a heap of silver coins (Ecclesiastes 5:10 in golden script; no portrait of Solomon)
L("o09", "OWL", "Now, the good news. In 2003, Robert Emmons and Michael McCullough asked people to write down, every week, a few things they were grateful for.",
  say="Now, the good news. In two thousand three, Robert Emmons and Michael McCullough asked people to write down, every week, a few things they were grateful for.",
  gap=0.2)
H("o10", 3.2, sfx=[("pages", 0.2)])  # SOURCE CARD: Emmons & McCullough, "Counting Blessings Versus Burdens," JPSP, 2003; a weekly journal page fills with little ticks
L("o11", "OWL", "Compared with people who listed hassles or ordinary events, the gratitude writers felt better about their lives and more hopeful about the week ahead. They even exercised more.",
  say="Compared with people who listed hassles or ordinary events, the gratitude writers felt better about their lives and more hopeful about the week ahead. {beat:0.6} They even exercised more.",
  gap=0.45)
L("o12", "OWL", "And comparison? In 1954, psychologist Leon Festinger described how we judge ourselves by comparing with others. Today's feeds show everyone's best moments, but only their best moments.",
  say="And comparison? In nineteen fifty-four, psychologist Leon Festinger described how we judge ourselves by comparing with others. Today's feeds show everyone's best moments, but only their best moments.",
  gap=0.2)
H("o13", 3.2, sfx=[("pages", 0.2)])
# a book on the desk: Festinger, "A Theory of Social Comparison Processes," 1954 (book, date and title only); beside it
# a phone feed of sparkly highlight pictures, each frame neatly cropping out the messy edges just outside it
L("o14", "OWL", "Oaks, here's a plan: unfollow accounts that make you covet, write three thanks before bed, and remember, \"be content with such things as ye have.\"",
  say="Oaks, here's a plan: unfollow accounts that make you covet, write three thanks before bed, and remember, be content with such things as ye have.",
  gap=0.5)
L("o15", "OWL", "And now, Sprouts! When you walk into a bakery, it smells amazing. But stay a few minutes, and your nose stops noticing! God designed your senses to pay attention to new things. That's why we have to notice our blessings on purpose.",
  say="And now, Sprouts! When you walk into a bakery, it smells amazing. But stay a few minutes, and your nose stops noticing! God designed your senses to pay attention to new things. That's why we have to notice our blessings... on purpose.",
  gap=0.2)
H("o16", 3.8, sfx=[("e9_sniff", 0.3), ("sigh", 1.3), ("snore", 2.5)])
# an animated cartoon nose sniffs a loaf of bread, sighs blissfully, then slowly dozes off

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.4, seg="Steward Challenge", sfx=[("badge", 0.4)])
# Sammy and Grandpa Moss sit on the Old Oak's roots, Sammy holding his gratitude leaf
L("k01", "SAMMY", "Steward Challenge! The Three Thanks!", say="Steward Challenge! The Three Thanks!", r=4)
L("k02", "GRANDPA", "When I feel like I need what someone else has, I will stop and name three gifts God has already given me.",
  say="When I feel like I need what someone else has, I will stop and name three gifts God has already given me.",
  gap=0.2)
H("k03", 3.2)  # ON-SCREEN: WHEN I want what someone else has, I WILL name three gifts I already have.
L("k04", "SAMMY", "Try it right now! Say three out loud!", say="Try it right now! Say three out loud!", r=2)
P("k05", 3.0, "Name three gifts, out loud!")  # Sammy counts on his wing feathers, lips moving: one, two, three... four... five...
L("k06", "SAMMY", "I said seven. I'm an overachiever.", say="I said seven. I'm an overachiever.", gap=0.5)
L("k07", "GRANDPA", "Write your list on page nine of your Steward's Seed Journal, and keep adding all week. Grown-ups, share your own list at dinner.",
  say="Write your list on page nine of your Steward's Seed Journal... and keep adding all week! Grown-ups, share your own list at dinner.",
  gap=0.5)

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.0, seg="Seed Recap", sfx=[("ding", 0.3)])  # the acorn board; Sammy taps the first acorn with his pencil stub
L("q01", "SAMMY", "Seed Recap! Question one: Where was Paul when he wrote, \"I have learned... to be content\"?",
  say="Seed Recap! Question one: Where was Paul when he wrote, I have learned... to be content?",
  sfx=[("tap_pencil", 1.6)])
P("q02", 2.0, "Where was Paul?")
L("q03", "SAMMY", "In Rome, chained to a soldier!", sfx=[("correct", 0.0)], gap=0.5)
L("q04", "SAMMY", "Question two: What makes the Happiness-O-Meter go back up?",
  say="Question two: What makes the Happiness-Oh-Meter go back up?", sfx=[("tap_pencil", 0.2)])
P("q05", 2.0, "What fills the meter?")
L("q06", "SAMMY", "Gratitude! Noticing gifts and saying thank you!",
  say="Gratitude! Noticing gifts and saying thank you!", sfx=[("correct", 0.0), ("e9_needle_up", 0.6)], gap=0.5)
L("q07", "SAMMY", "Question three: Finish the verse. \"...for I have learned, in whatsoever state I am...\"",
  say="Question three: Finish the verse. for I have learned, in whatsoever state I am...",
  sfx=[("tap_pencil", 0.2)])
P("q08", 2.0, "Finish the verse!")
L("q09", "SAMMY", "\"...therewith to be content!\"", say="therewith, to be content!", r=4, p=6, sfx=[("correct", 0.0)], gap=0.5)
L("q10", "SAMMY", "And a Seed from the Past: What do you call the next-best thing you give up when you choose?",
  say="And a Seed from the Past: What do you call the next-best thing you give up when you choose?",
  sfx=[("acorn_pop", 0.2)])
P("q11", 2.0, "What's it called?")
L("q12", "SAMMY", "Opportunity cost! Like a swing that would cost my coins, AND my contentment!",
  say="Opportunity cost! Like a swing that would cost my coins, and my contentment!",
  sfx=[("correct", 0.0)], gap=0.6)

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 55.3, seg="Memory Verse Song")  # sunny calypso in G, 104 BPM (audio built by songs.py); karaoke lyrics on screen

# ───────────────────────── OPEN LOOP, NEXT TIME & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 4.2, seg="Next Time & Grown-Ups' Moment", sfx=[("e9_creek", 0.0), ("crickets", 0.3), ("e9_trowel", 1.6), ("e9_trowel", 2.9)])
# night: a small lantern bobs beneath the big willow by the creek; Hazel kneels among the roots with a tiny trowel;
# a pile of loose dirt grows beside her (lonely, not frightening)
L("e01", "HAZEL", "Third root... nothing. Fourth root... nothing. It was seven hops from... from...",
  say="Third root... {beat:0.6} nothing. {beat:0.75} Fourth root... {beat:0.6} nothing. {beat:0.85} It was seven hops from... from...",
  fx="whisper", r=-4, sfx=[("e9_trowel", 1.2), ("e9_trowel", 4.0)], gap=0.2)
H("e02", 1.6)  # she sits back on her heels, trowel in her lap
L("e03", "HAZEL", "Seven hops from WHAT?", say="Seven hops from... what?", r=-2, p=4, gap=0.3)
H("e04", 2.6, sfx=[("e9_owlhoot", 0.2), ("e9_owlhoot", 1.3)])  # an owl hoots far away; the creek gurgles; the lantern flickers
L("e05", "HAZEL", "Grandpa trusted me with them. The Fair is tomorrow. And Grandpa's going to ask.",
  say="Grandpa trusted me with them. {beat:0.6} The Fair is tomorrow. {beat:0.75} And Grandpa's going to ask.",
  r=-10, p=-6, v=-2, gap=1.6)  # voice small; the gap holds on her face in the lantern light (a clarinet asks the question)
# NEXT TIME teaser (about 13 s): glimpses of Episode 10, "The Parable of the Talents: Plant It, Don't Bury It"
H("e06", 0.9, sfx=[("pop", 0.1)])  # ON-SCREEN: NEXT TIME on LITTLE OAK: The Season Finale! (banner swoops in over Hazel's lantern)
L("n01", "SAMMY", "Next time on Little Oak: the Season Finale! Two tiny coins, and the whole town digs!",
  say="Next time on Little Oak: the Season Finale! Two tiny coins, and the whole town digs!",
  r=4, gap=0.2)  # glimpses: dawn mist under the willow, dozens of little holes; a long line of ants marches in perfect search formation
L("n02", "BARNABY", "Measure twice, dig once!", say="Measure twice, dig once!", r=2, gap=0.25)  # glimpse: Barnaby the beaver raises a shovel
L("n03", "SAMMY", "Will they find them... before sunset?",
  say="Will they find them... before sunset?", gap=0.2)  # glimpse: two clay pots on Grandpa's booth, A: BURIED and B: PLANTED, the sun sinking behind the Old Oak
H("n04", 2.1, sfx=[("sparkle", 0.2)])  # TITLE: The Parable of the Talents: Plant It, Don't Bury It (Season 1 Finale)
H("e07", 2.0, sfx=[("crickets", 0.0)])  # Grandpa Moss on his porch under the stars, holding Sammy's gratitude leaf
L("e08", "GRANDPA", "Grown-ups, our children learn contentment by watching ours. Maybe tonight, share three gifts you're thankful for before you mention one thing you want.",
  say="Grown-ups, our children learn contentment by watching ours! Maybe tonight, share three gifts you're thankful for... before you mention one thing you want.",
  gap=0.4)
L("e09", "GRANDPA", "And if this series is helping your family, subscribing tells us to keep going. Little by little, faithful and true...",
  say="And if this series is helping your family, subscribing tells us to keep going. Little by little... faithful and true.",
  gap=0.25)
L("e10", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── END ─────────────────────────
H("z00", 9.0, seg="End", sfx=[("crickets", 0.0)])
# Sammy's nest, glowing with warm colour in the moonlight; pinned to a twig, his gratitude leaf; Sammy's jars: GIVE
# empty, SAVE 1, SPEND 1; fade to the Little Oak oak-leaf logo
