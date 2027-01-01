"""Episode 10 beat sheet: "The Parable of the Talents: Plant It, Don't Bury It" (Season 1 Finale).
Every spoken line, pause and visual hold, in order. The hold comments are the animators' picture notes.

Each entry is one of:
  L(id, who, text, **opts)   a spoken line (text is the caption, verbatim from the script)
  H(id, secs, **opts)        a visual-only hold (action, transition, music moment)
  P(id, secs, prompt)        a viewer-response pause (Blue's Clues style), shown on screen

Line options:
  say    text sent to the voice engine when it must differ from the caption
         {beat} or {beat:1.2} inserts a silent beat; *asterisks* are stripped;
         each line is synthesized as ONE utterance so the sentence keeps its natural melody; pacing is
         written with punctuation and {beat}s (cut in at word boundaries), not in-line rate/pitch changes
         (lib/tts.py folds small ones away and splits the line only for a put-on voice; none here).
  r, p   rate (%) and pitch (Hz) offsets added to the character's base voice
  v      volume offset in dB at mix time
  fx     voice processing: distant | whisper | thought | offscreen | muffled
  gap    silence after the line (seconds); default 0.32
  pre    silence before the line (seconds)
  seg    starts a new segment (chapter)
  sfx    [(name, offset_seconds_from_line_start), ...]

The beat ids are referenced by the score (score.py), the songs (songdefs.py) and the shot list (shots_*.js).
Every H carries a comment saying what is on screen, so the animators know the picture.

CAST RULE (the creator's): Little Oak's characters are only animals, birds, fruits and vegetables, and the plot is
theirs (here, Hazel's: she buried the seed money out of fear). The parable stays inside Grandpa's Ring Window and is
told mostly through things and light: three sacks of silver, an open field, a hole in the earth, a far road, a door
of golden light. The Mount of Olives is shown as a place (olive leaves, the city below, a ring of listeners' cloaks
seen from far behind, no faces). The master and the servants appear only briefly, as ink-and-parchment silhouettes,
and never speak as characters: Grandpa reads all their words as Scripture (KJV).

Voice direction for this episode
  - Cold open: Hazel is TOO bright ("I lost... nothing!"), then crumbles, small and fast; Benny's one word, "Hazel.",
    is the gentlest line in his whole season; Sammy turns it around with a rally and a muffin joke, then sells the
    countdown to camera.
  - Act One is a town-wide comic dig: quick cameos, each in its own signature voice (Ada brisk, Barnaby folksy, the
    Sheriff deadpan with a long squint, Mrs. Turnip motherly, Felix haggling himself down, Pastor Heron's gentle, unhurried
    warmth, Glam quiet and sincere for once). Then it slows: Hazel's fast breathing, Sammy's calm "Close your eyes",
    Hazel's memory surfacing word by word until it bursts out ("THE FLAT STONE!"), and her small, quiet "It grew."
  - The Seed Lab is Grandpa's: slow, dry ("Dirtier, Sammy. Just dirtier."), with room for the prediction; Hazel's
    "That's mine." is barely audible.
  - The Ring Window is low and unhurried. Scripture is a touch slower and lower again. The master's "Well done" is
    read warm, with a smile in it; the third servant's excuse is tight, small and defensive; the judgment is serious
    and brief, then a long quiet hold; "Not hard. Good. Trustworthy. Joyful." lifts word by word.
  - Act Two, the accounts: Benny proud (and sniffly), Sammy astonished, Hazel's excuses tumble out fast, stop dead,
    and the confession plays in one unhurried take that gets smaller as it goes and breaks on "Here they are.";
    no music while Grandpa lowers himself; his grace is tender and slow; Hazel brightens on "right now?"
  - The Owl is crisp and celebratory ("Finale facts!"); the open loop's flood is stunned and quiet; the teaser is a
    bright Season 2 promise; Professor Hoot's thank-you to families closes Season One warmly.
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz). Sammy, Benny and the Owl are set by lib/tts.py SERIES_CAST (listed here
    # as they sound); guests sit close to their voice's natural pitch (within 8 Hz, rate within 10%)
    "SAMMY": ("en-CA-ClaraNeural", 4, 16),
    "HAZEL": ("en-US-EmmaNeural", -6, 16),
    "BENNY": ("en-US-GuyNeural", -4, 12),
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),
    "FELIX": ("en-US-RogerNeural", 6, -2),
    "OWL": ("en-US-AvaMultilingualNeural", -4, -4),
    "TURNIP": ("en-IE-EmilyNeural", -2, 0),         # (lib/tts.py SERIES_CAST)
    "BARNABY": ("en-CA-LiamNeural", -6, -8), # Episode 2's beaver builder
    "ADA": ("en-NZ-MollyNeural", 6, 8), # Episode 2's brisk ant forewoman
    "GOOSE": ("en-US-ChristopherNeural", -6, -8), # Episode 2's deadpan Sheriff Goose
    "GLAM": ("en-US-JennyNeural", 8, 8), # the magpie, as in Episodes 1, 4 and 5
    "PASTOR": ("en-US-AndrewNeural", -10, -8), # Pastor Abel Heron, as in Episode 7 (HERON there): tall, gentle, deliberate
    # new in Episode 10
    "MAYOR": ("en-US-SteffanNeural", -2, -6),       # Mayor Rutherford Rutabaga: round, hearty, loves an announcement
}
ALL = ["SAMMY", "HAZEL", "BENNY", "GRANDPA"]
CROWD = "BENNY+HAZEL+GLAM+ADA" # the diggers cheering at the flat stone (Benny leads; Sammy is already pointing at the sprout)
# caption labels (timeline.py)
LABELS = {"OWL": "PROFESSOR HOOT", "TURNIP": "MRS. TURNIP", "GRANDPA": "GRANDPA MOSS", "GOOSE": "SHERIFF GOOSE",
          "MAYOR": "MAYOR RUTABAGA", "PASTOR": "PASTOR HERON", CROWD: "ALL"}

BEATS = []


def L(id, who, text, **o):
    BEATS.append(dict(kind="line", id=id, who=who, text=text, **o))


def H(id, secs, **o):
    BEATS.append(dict(kind="hold", id=id, dur=secs, **o))


def P(id, secs, prompt, **o):
    BEATS.append(dict(kind="pause", id=id, dur=secs, prompt=prompt, **o))


# ───────────────────────── COLD OPEN ─────────────────────────
H("c00", 1.7, seg="Cold Open", sfx=[("e10_mist", 0.0), ("e10_trowel", 0.4), ("e10_trowel", 1.1)])
# dawn on Harvest Fair day: mist over Willow Creek; beneath the big willow, dozens of little holes pock the ground; in
# the middle of them sits Hazel, muddy to the elbows, scraping with a tiny trowel; Sammy and Benny arrive with a basket
# of breakfast muffins and stop (kept short so the hook line lands inside the first five seconds)
L("c01", "SAMMY", "Hazel... why does the willow look like a giant mole moved in?",
  say="Hazel... {beat:0.4} why does the willow look like... {beat:0.25} a giant mole moved in?", r=-2)
L("c02", "HAZEL", "No reason! I lost... nothing! I lost nothing at all!",
  say="No reason! I lost... {beat:0.4} nothing! I lost nothing at all!",
  gap=0.1)
H("c03", 1.8, sfx=[("plop", 0.9)])
# Hazel's huge, bright smile holds... and holds; a clod of mud drops off her trowel, plop
L("c04", "BENNY", "Hazel.", r=-16, p=-6, pre=0.1, gap=0.7)
L("c05", "HAZEL", "I buried Grandpa's coins. Weeks ago. To keep them safe. And now I can't find them. And the accounts are at SUNSET.",
  say="I buried Grandpa's coins. {beat:0.55} Weeks ago. {beat:0.35} To keep them safe. {beat:0.6} And now I can't find them. {beat:0.4} And the accounts are at... {beat:0.25} sunset.",
  gap=0.45) # her face crumpling; the smile falls apart word by word
L("c06", "SAMMY", "Then we dig!", r=6, p=8, gap=0.25, sfx=[("basket_drop", 0.0)])
L("c07", "BENNY", "And we get help. All of Little Oak, if we have to!",
  say="And we get help. {beat:0.3} All of Little Oak, if we have to!", r=2)
L("c08", "HAZEL", "You'd do that? Even though it's my fault?",
  say="You'd do that? {beat:0.5} Even though it's my fault?", r=-8, p=-2, gap=0.5, sfx=[("e10_sniff", 0.0)])
L("c09", "SAMMY", "That's what friends are for. Well, that and muffins.",
  say="That's what friends are for. {beat:0.65} Well, that and muffins.", r=-4, gap=0.3)
H("c10", 2.0, sfx=[("e10_munch", 0.6)]) # Sammy holds out a muffin; Hazel takes it with a wobbly smile and a muddy paw
L("c11", "SAMMY", "Two tiny coins. One whole town. And only until sunset!",
  say="Two tiny coins. {beat:0.4} One whole town. {beat:0.5} And only until sunset!",
  gap=0.2) # to camera
H("c12", 2.8, sfx=[("pop", 0.1)])
# ON-SCREEN TEXT: Can they find them in time? (a little sun icon slips one notch toward the horizon)

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title")
# chant + swoop through Little Oak, hung with Harvest Fair banners (audio built by songs.py; a grand finale brass
# flourish is added to the title cue in score.py)
H("t01", 3.4, sfx=[("e10_partyhorn", 1.5), ("sparkle", 2.2)])
# episode title card, THE PARABLE OF THE TALENTS: PLANT IT, DON'T BURY IT, with a SEASON FINALE ribbon; gag: the last
# letter wears a party hat and blows a party horn

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 5.0, seg="Act One: The Great Little Oak Dig", sfx=[("e10_fair", 0.0)])
# the Harvest Fair opens in the square: pie tables, a quilt display, a giant pumpkin with a blue ribbon; Benny's
# Berry-ade has a short line; the till jar reads TILL: 9
L("a01", "BENNY", "Attention, Little Oak! Hazel lost two coins near the willow! Anybody who helps dig gets... berry-ade!",
  say="Attention, Little Oak! {beat:0.3} Hazel lost two coins near the willow! {beat:0.35} Anybody who helps dig gets... {beat:0.45} berry aid!",
  r=4) # cupping his hands to the crowd
L("a02", "ADA", "Ant Hill crew! Search line!", say="Ant Hill crew! Search line!",
  sfx=[("e10_snap", 0.0), ("whistle", 1.4)], gap=0.1)
H("a03", 2.4, sfx=[("march", 0.0)]) # a long line of ants marches toward the willow in perfect formation
L("a04", "BARNABY", "Measure twice, dig once!", say="Measure twice, dig once!", sfx=[("e10_shovel", 0.0)]) # raising a shovel
L("a05", "GOOSE", "Nobody panic.", gap=1.2, sfx=[("e10_beetle", 1.5)])
L("a05b", "GOOSE", "I am... ...on the case.", say="I am... on the case.")
# (peering through a magnifying glass; between his two lines he squints for a long moment at a beetle, who squints back)
L("a06", "TURNIP", "I'll check my flowerpots, just in case you buried them there in your sleep, dear.",
  say="I'll check my flowerpots, just in case you buried them there in your sleep, dear.")
L("a07", "FELIX", "I'll find your coins, Hazel, for a small finder's fee. Fifty percent.",
  say="I'll find your coins, Hazel, for a small finder's fee. {beat:0.45} Fifty percent.",
  sfx=[("swish", 0.0)]) # sliding up
L("a08", "TURNIP", "Felix, dear.", pre=0.3, gap=0.5) # a look (the script's "Felix." with her motherly "dear": a lone name sounded synthetic)
L("a09", "FELIX", "Ten percent?", gap=1.0)
L("a09b", "FELIX", "FINE. Free! But I'm telling everyone I was generous.", say="Fine, free! {beat:0.3} But I'm telling everyone I was generous.")
# (between "Ten percent?" and "FINE.", Mrs. Turnip gives him another look)
L("a10", "PASTOR", "Grace and peace! I'll pray while you dig. And dig while I pray.",
  say="Grace and peace! {beat:0.35} I'll pray while you dig. {beat:0.4} And dig while I pray.", pre=0.2)
H("a11", 2.0, sfx=[("flutter", 0.2), ("e10_shovel", 1.3)]) # Glam lands beside Hazel with a tiny shovel, her phone tucked away
L("a12", "GLAM", "Sammy saved me a cloud. So I'm here to help find a coin. Where do I dig?",
  say="Sammy saved me a cloud, so I'm here to help find a coin. {beat:0.3} Where do I dig?", gap=0.4) # quiet and sincere for once
H("a13", 4.0, sfx=[("e10_pots", 0.2), ("e10_dig", 1.2), ("e10_dig", 1.8), ("e10_hat", 2.8)])
# digging montage: flowerpots tipped out; Barnaby measures, digs, and uncovers a worm, who tips his tiny hat
H("a14", 3.4, sfx=[("march", 0.0), ("ting", 0.7), ("ting", 1.4), ("e10_sandwich", 2.2)])
# the ants carry back a button, a thimble, and a very old sandwich (green and wobbly; an ant holds his nose)
H("a14b", 2.8, sfx=[("e10_dig", 0.3), ("glint", 1.1), ("e10_dig", 1.9), ("pop", 2.4)])
# more of the dig: Pastor Heron digs with his long beak between prayers, eyes closed; Sheriff Goose interrogates a
# suspicious acorn through his magnifying glass; Felix digs one showy scoop and bows to nobody in particular
H("a15", 3.4, sfx=[("e10_pour", 0.2), ("clink", 1.2), ("clink", 1.7), ("clink", 2.2)])
# Benny pours cups of berry-ade for the thirsty diggers; clink, clink, clink into the till jar
H("a16", 2.2, sfx=[("sign_flip", 0.9)]) # the till jar: TILL: 12; Benny flips a little sign: SOLD OUT!
L("a17", "BENNY", "Sold out. Twelve cups!", say="Sold out. {beat:0.55} Twelve cups!", r=-6, gap=0.5) # stunned
H("a18", 3.8, sfx=[("e10_evening", 0.0)])
# late afternoon, long shadows; the diggers slump on the grass, exhausted; Hazel sits among the holes, her breath
# coming fast; the sun is low over the willow
L("a19", "HAZEL", "It's no use. The sun's going down. I'll never...",
  say="It's no use. {beat:0.25} The sun's going down. I'll never...", r=6, p=2, gap=0.35,
  sfx=[("e10_quickbreath", -0.6)]) # breathing too fast
L("a20", "SAMMY", "Want me to breathe for you? I'm still a really good breather.",
  say="Want me to breathe for you? {beat:0.45} I'm still a really good breather.", r=-8, p=-2, gap=0.5)
# (sitting beside her; Episode 5's callback)
L("a21", "HAZEL", "Okay, okay. I can do this.", gap=0.2) # a wobbly laugh; she nods (the script's "Okay. Okay. Okay." merged: repeated single words sound synthetic)
H("a22", 3.0, sfx=[("e10_breath_in", 0.2), ("e10_breath_out", 1.6)]) # slow breath in... slow breath out; Sammy breathes with her
L("a23", "SAMMY", "Close your eyes. Where were you standing when you started counting?",
  say="Close your eyes. {beat:0.55} Where were you standing when you started counting?", r=-12, p=-2)
L("a24", "HAZEL", "On something hard. And flat. By the water. THE FLAT STONE! Seven hops from the flat stone!",
  say="On something hard. {beat:0.5} And flat. {beat:0.5} By the water. {beat:0.75} The flat stone! Seven hops from the flat stone!",
  sfx=[("ting", 4.5)]) # eyes closed... then her eyes snap open
H("a25", 1.4, sfx=[("whoosh", 0.1)]) # Hazel races to a big flat stone at the creek's edge, a little upstream from the digging
H("a26", 3.2, sfx=[("e10_hop", 0.2), ("e10_hop", 0.6), ("e10_hop", 1.0), ("e10_hop", 1.4), ("e10_hop", 1.8),
                    ("e10_hop", 2.2), ("e10_hop", 2.6)])
# she hops: one, two, three, four, five, six, seven (small on-screen numerals, as in Episode 5)
H("a27", 2.4, sfx=[("e10_dig", 0.1), ("e10_dig", 0.6), ("e10_plink", 1.4)]) # she digs; plink: two muddy coins
L("a28", CROWD, "HOORAY!", say="Hooray!", r=4, p=6, gap=0.35, sfx=[("e10_cheer", 0.0)]) # everyone, cheering
L("a29", "SAMMY", "Look! Somebody's forgotten acorn sprouted into a little tree!",
  say="Look! {beat:0.25} Somebody's forgotten acorn sprouted into a little tree!", sfx=[("sparkle", 1.4)]) # pointing
H("a30", 2.6) # close: a sprouted acorn, two bright leaves on a thin stem, right beside Hazel's two muddy coins in her paws
L("a31", "HAZEL", "It grew. And my coins... didn't grow at all.",
  say="It grew. {beat:0.65} And my coins... {beat:0.55} didn't grow at all.", r=-12, p=-6, v=-1, gap=0.6) # quietly
H("a32", 2.6, sfx=[("e10_townbell", 0.1)]) # a great bell rings across Little Oak; every head turns toward the Old Oak
L("a33", "MAYOR", "The accounts! At the Old Oak! At sunset!",
  say="The accounts! {beat:0.3} At the Old Oak! {beat:0.3} At sunset!", fx="distant", r=-4, gap=0.5) # far off

# ───────────────────────── THE SEED LAB ─────────────────────────
H("s00", 3.0, seg="The Seed Lab: Bury or Plant?", sfx=[("lab_bubble", 0.2), ("bulbs", 1.0)])
# Grandpa Moss's Harvest Fair booth, hung with a hand-painted sign: THE SEED LAB; two clay pots on the counter, one
# labeled A: BURIED, the other B: PLANTED; the friends gather, Hazel at the back. (The grown-ups' reminder pill
# appears here.)
L("s01", "GRANDPA", "Welcome to the Seed Lab, Harvest Fair edition. On the very first day of harvest season, I filled these two pots.",
  say="Welcome to the Seed Lab, Harvest Fair edition. {beat:0.5} On the very first day of harvest season, I filled these two pots.", gap=0.45)
L("s01b", "GRANDPA", "In Pot A, I buried a coin. In Pot B, I planted one sunflower seed. Forty-two days later... let's look.",
  say="In Pot A, I buried a coin. {beat:0.4} In Pot B, I planted one sunflower seed. {beat:0.55} Forty-two days later... {beat:0.45} let's look.",
  sfx=[("e10_pot_tap", 0.2), ("e10_pot_tap", 2.3)])
H("s02", 2.6, sfx=[("e10_pot_tip", 0.4), ("e10_coin_soil", 1.6)]) # Grandpa tips Pot A... very... slowly; out tumbles one coin, a little dirty
L("s03", "GRANDPA", "One coin in. One coin out.", say="One coin in. {beat:0.5} One coin out.")
L("s04", "SAMMY", "Did it at least get shinier?", r=2, p=6, gap=0.4)
L("s05", "GRANDPA", "Dirtier, Sammy. Just dirtier.", say="Dirtier, Sammy. {beat:0.55} Just dirtier.", gap=0.5)
H("s06", 2.6, sfx=[("shimmer", 0.3)]) # Pot B holds a sturdy green sunflower seedling, already knee-high to a squirrel
L("s07", "GRANDPA", "Now, imagine next summer. Which pot will hold more?",
  say="Now, imagine next summer. {beat:0.55} Which pot will hold more?")
P("s08", 3.0, "Which pot will hold more?") # the two pots side by side, A and B, a question mark between them
H("s09", 3.8, sfx=[("e10_grow", 0.1), ("e10_counter", 1.6), ("sparkle", 3.0)])
# time-lapse projection: the sunflower shoots up taller than Grandpa; a huge golden head opens, packed with seeds;
# number counters spin
L("s10", "GRANDPA", "One sunflower head can hold hundreds of seeds. The biggest hold more than a thousand. And every one of them can be planted again.",
  say="One sunflower head can hold hundreds of seeds. {beat:0.4} The biggest hold more than a thousand. {beat:0.45} And every one of them can be planted again.", gap=0.65)
L("s10b", "GRANDPA", "Pot A? Still one coin.", say="Pot A? {beat:0.45} Still one coin.")
L("s11", "BENNY", "But a coin cannot sprout.", r=-4, p=-2, gap=0.4)
L("s12", "GRANDPA", "No, it can't. But money that's put to work, in an honest business or in a bank that pays interest, can grow. A little like a seed.",
  say="No... it can't. {beat:0.4} But money that's put to work, in an honest business, or in a bank that pays interest, can grow. {beat:0.45} A little like a seed.",
  sfx=[("e10_grow", 7.4)])
L("s13", "GRANDPA", "That's what it means to be faithful: doing what you've been trusted to do, steadily and well.",
  say="That's what it means to be faithful. {beat:0.3} Doing what you've been trusted to do, steadily and well.",
  sfx=[("badge", 2.0)])
H("s14", 2.8) # VOCAB: FAITHFUL = doing what you've been trusted to do, steadily and well
L("s15", "GRANDPA", "And tonight, each of you will give an account: telling truthfully what you did with what you were given.",
  say="And tonight, each of you will give an account: {beat:0.3} telling truthfully what you did with what you were given.",
  sfx=[("badge", 2.6)])
H("s16", 2.8) # VOCAB: ACCOUNT = telling truthfully what you did with what you were given
L("s17", "HAZEL", "That's mine.", r=-14, p=-8, v=-6, pre=0.5, gap=0.9) # barely audible, looking at Pot A
L("s18", "GRANDPA", "Come, all of you. Before the accounts, there's a story I tell every Harvest Fair.",
  say="Come, all of you. {beat:0.55} Before the accounts, there's a story I tell every Harvest Fair.",
  r=-2, gap=0.5) # gently; he heard

# ───────────────────────── THE RING WINDOW ─────────────────────────
H("r00", 4.2, seg="The Ring Window: The Talents", sfx=[("ripple", 0.4), ("ripple", 1.6), ("glow", 2.4)])
# sunset at the Old Oak: the whole town sits on blankets in the grass; Grandpa lays his hand on the bark; the rings
# ripple out, wider than ever; the knothole glows gold
L("r01", "GRANDPA", "This one we count all the way back to the story behind our seed money. The one Jesus told.",
  say="This one we count all the way back... {beat:0.4} to the story behind our seed money. {beat:0.65} The one Jesus told.",
  r=-4, sfx=[("timesweep", 0.3)])
H("r02", 5.0, sfx=[("e10_olives", 0.0)])
# watercolor and stained-glass light: the Mount of Olives at dusk, overlooking Jerusalem; a gentle wind moves the
# olive leaves; the city walls glow gold below; far off on the hillside, seen from behind, a small ring of listeners'
# cloaks gathered close around their Teacher (one brief, distant, reverent glimpse; no faces)
L("r03", "GRANDPA", "It was just days before the cross. Jesus sat on the Mount of Olives, teaching His disciples how to live while they waited for Him to come again. And He told them this story.",
  say="It was just days before the cross. {beat:0.5} Jesus sat on the Mount of Olives, teaching His disciples how to live while they waited for Him to come again. {beat:0.55} And He told them this story.",
  r=-2)
H("r04", 3.8, sfx=[("e10_parchment", 0.1), ("e10_quill", 1.2)])
# within the window a second art style unfolds: ink and parchment, like an illuminated manuscript coming to life; a
# quill draws three sacks of silver in a row, a big one, a middle one and a small one, and an ink road running off
# the edge of the page to a far country (at most a brief ink silhouette of the master at the page's edge, his back
# to us, setting out)
L("r05", "GRANDPA", "\"For the kingdom of heaven is as a man travelling into a far country, who called his own servants, and delivered unto them his goods. And unto one he gave five talents, to another two, and to another one; to every man according to his several ability.\"",
  say="For the kingdom of heaven is as a man travelling into a far country, {beat:0.25} who called his own servants, and delivered unto them his goods. {beat:0.55} And unto one he gave five talents, {beat:0.35} to another two, {beat:0.35} and to another one; {beat:0.45} to every man according to his several ability.",
  sfx=[("clinks5", 11.0), ("clinks2", 13.0), ("clink", 15.0)]) # each sack glows as it is named
L("r06", "SAMMY", "Five, two, one! That's US!", say="Five, two, one! {beat:0.3} That's US!",
  fx="whisper", r=2, p=4, gap=0.4) # whispering, thrilled; Benny, Hazel and Sammy look at each other (five, two, one)
L("r07", "GRANDPA", "The first two went right to work, and each doubled what he'd been given.",
  say="The first two went right to work, and each doubled what he'd been given.")
H("r08", 3.8, sfx=[("e10_sparkle_coins", 0.4), ("e10_sparkle_coins", 1.9)])
# on the parchment, the big sack's silver flows out along ink lines into the world (a vineyard row, a loom, a market
# stall) and comes back as two sacks: five becomes ten; the middle sack does the same: two becomes four (tally marks)
L("r09", "GRANDPA", "\"But he that had received one went and digged in the earth, and hid his lord's money.\"",
  say="But he that had received one went and digged in the earth, {beat:0.3} and hid his lord's money.",
  sfx=[("e10_dig", 2.4)])
H("r10", 3.6, sfx=[("e10_dig", 0.3), ("e10_dig", 0.9), ("e10_soil", 2.0)])
# an open field at dusk, all ink and parchment; a spade stroke opens a hole in the earth; the small sack is lowered in;
# earth covers it, and the page is still
H("r11", 2.4) # back on the blankets: Hazel's paws tighten around her two muddy coins
L("r12", "GRANDPA", "\"After a long time the lord of those servants cometh, and reckoneth with them.\"",
  say="After a long time the lord of those servants cometh, {beat:0.25} and reckoneth with them.",
  sfx=[("e10_road", 0.2)]) # the far road: a warm light comes back along it, and the sacks wait at the end
L("r13", "GRANDPA", "To the first, he said: \"Well done, thou good and faithful servant: thou hast been faithful over a few things, I will make thee ruler over many things: enter thou into the joy of thy lord.\"",
  say="To the first, he said: {beat:0.35} Well done, thou good and faithful servant: {beat:0.35} thou hast been faithful over a few things, I will make thee ruler over many things: {beat:0.35} enter thou into the joy of thy lord.",
  sfx=[("e10_lightdoor", 11.0)]) # golden light floods the parchment; the ten coins glow; a doorway of light opens
L("r14", "GRANDPA", "And to the servant with two, he said the very same words: \"Well done, good and faithful servant.\"",
  say="And to the servant with two, he said the very same words. {beat:0.4} Well done, good and faithful servant.",
  sfx=[("shimmer", 4.6)])
L("r15", "BENNY", "The same words! Even with fewer talents!", say="The same words! {beat:0.3} Even with fewer talents!",
  r=-4, v=-1, gap=0.5) # amazed, hushed
H("r16", 2.4, sfx=[("e10_soil", 0.3)])
# the open field again: a small ink silhouette kneels at the hole for a moment and lifts out the earthy sack (brief)
L("r17", "GRANDPA", "Then came the third. He said,", say="Then came the third. {beat:0.45} He said,", gap=0.3)
L("r17b", "GRANDPA", "\"Lord, I knew thee that thou art an hard man... And I was afraid, and went and hid thy talent in the earth: lo, there thou hast that is thine.\"",
  say="Lord, I knew thee that thou art an hard man... {beat:0.45} And I was afraid, {beat:0.25} and went and hid thy talent in the earth: {beat:0.35} lo, there thou hast that is thine.")
# (the excuse is read tight and defensive; the light on the page dims to gray)
L("r18", "HAZEL", "I was afraid, too.", fx="whisper", r=-10, p=-4, pre=0.3, gap=0.9) # a whisper
L("r19", "GRANDPA", "The master called him \"wicked and slothful,\" which means lazy. He said, \"Thou oughtest therefore to have put my money to the exchangers,\" the bankers, so at least it would have earned interest.",
  say="The master called him wicked and slothful, {beat:0.25} which means lazy. {beat:0.45} He said, Thou oughtest therefore to have put my money to the exchangers, {beat:0.25} the bankers, so at least it would have earned interest.")
# (slowly, seriously; on the parchment, a banker's little table with its scales, then the empty field)
H("r20", 2.6, sfx=[("ting", 0.8)]) # the one dull coin lifts out of the earthy sack and floats across the page to join the ten
L("r21", "GRANDPA", "Then the talent was taken from him and given to the servant who had ten. And the unprofitable servant was cast out into outer darkness, far from his master's joy.",
  say="Then the talent was taken from him and given to the servant who had ten. {beat:0.6} And the unprofitable servant was cast out into outer darkness, {beat:0.4} far from his master's joy.",
  gap=0.2)
H("r22", 6.4, sfx=[("e10_inkfade", 0.6)])
# the parchment servant walks away into shadow; the ink fades from his edges until the page is blank; hold on the
# quiet (the longest Ring Window hold; serious, not frightening)
L("r23", "GRANDPA", "Jesus told this story so we would take His gifts seriously, every one of them: our money, our time, our abilities. And so we would know what our Master is really like.",
  say="Jesus told this story so we would take His gifts seriously, every one of them: our money, our time, our abilities. {beat:0.55} And so we would know what our Master is really like.", gap=0.6)
L("r23b", "GRANDPA", "Not hard. Good. Trustworthy. Joyful.", say="Not hard. {beat:0.5} Good. {beat:0.4} Trustworthy. {beat:0.4} Joyful.",
  sfx=[("glow", 0.0)]) # the blank page warms from gray to gold as he says the last four words
H("r24", 4.0, sfx=[("glow", 0.2), ("shimmer", 0.6)])
# the memory verse glows in golden script: "His lord said unto him, Well done, thou good and faithful servant: thou hast
# been faithful over a few things, I will make thee ruler over many things: enter thou into the joy of thy lord." Matthew 25:21
L("r25", "GRANDPA", "That means: \"Great job! You were trustworthy with a little, so I'll trust you with much more. Come and celebrate with me!\"",
  say="That means: {beat:0.25} Great job! {beat:0.3} You were trustworthy with a little, so I'll trust you with much more. {beat:0.35} Come and celebrate with me!",
  gap=0.4)
H("r26", 2.6, sfx=[("badge", 0.3)]) # VIRTUE SPOTLIGHT: FAITHFULNESS
L("r27", "GRANDPA", "Faithfulness.", gap=0.5) # Grandpa names the Virtue Spotlight, so the youngest viewers hear it
H("r28", 2.2, sfx=[("close_bloom", 0.1)]) # the Ring Window closes; the rings settle back into the bark

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 3.2, seg="Act Two: The Accounts", sfx=[("e10_evening", 0.0)])
# the Old Oak at sunset; Grandpa Moss sits on a root; Benny, Sammy and Hazel stand before him; the town watches, hushed
L("b01", "GRANDPA", "And now, my stewards. Forty-two days ago I entrusted you with some seed money. Let's see what you did with it.",
  say="And now, my stewards. {beat:0.55} Forty-two days ago I entrusted you with some seed money. {beat:0.55} Let's see what you did with it.")
L("b02", "BENNY", "You gave me five coins. I started Benny's Berry-ade. Mrs. Turnip's honey, Ada's berries, Hazel's syrup idea, and Sammy's singing all helped.",
  say="You gave me five coins. {beat:0.3} I started Benny's Berry aid. {beat:0.4} Mrs. Turnip's honey, Aydas berries, Hazel's syrup idea, and Sammy's singing all helped.",
  r=-2) # stepping forward, holding his pouch
H("b03", 2.4, sfx=[("clinks5", 0.3), ("clinks5", 0.75)]) # he pours out the coins onto the root: ten
L("b04", "BENNY", "Five became ten.", say="Five became ten.", r=-6, p=2, gap=0.5)
L("b05", "GRANDPA", "Well done, good and faithful steward.", say="Well done, {beat:0.25} good and faithful steward.", r=-4, gap=0.5)
L("b06", "BENNY", "I didn't even cry. Much.", say="I didn't even cry. {beat:0.8} Much.", r=-4, p=2,
  sfx=[("e10_sniff", 1.15)], gap=0.5) # eyes shining; a sniff before "Much."
L("b07", "SAMMY", "You gave me one coin. I almost spent it on a swing. Twice.",
  say="You gave me one coin. {beat:0.35} I almost spent it on a swing. {beat:0.55} Twice.", r=2, gap=0.1) # hopping forward
H("b08", 1.5, sfx=[("e10_chuckle", 0.0)]) # the crowd chuckles
L("b09", "SAMMY", "Then I partnered it with Benny, and it made two! And I learned to sing for my supper: I gave one coin, I saved one, and I still have one to spend.",
  say="Then I partnered it with Benny, and it made two! {beat:0.4} And I learned to sing for my supper: {beat:0.25} I gave one coin, I saved one, and I still have one to spend.",
  sfx=[("clinks2", 2.4)])
L("b10", "GRANDPA", "Well done, good and faithful steward.", say="Well done, {beat:0.25} good and faithful steward.", r=-4, gap=0.5)
L("b11", "SAMMY", "The same words? With only one coin?", say="The same words? {beat:0.35} With only one coin?", gap=0.4) # astonished
L("b12", "GRANDPA", "The same words.", say="The same words!", gap=0.6)
L("b13", "FELIX", "I could've turned Benny's five into five hundred.", fx="offscreen", r=2, p=-2, v=-3, gap=0.3) # muttering from the back
L("b14", "TURNIP", "On paper, Felix.", r=-4, gap=0.8)
H("b15", 3.4, sfx=[("e10_evening", 0.0)]) # Hazel steps forward; she holds out two muddy coins; the crowd goes quiet (the music drops away)
L("b16", "HAZEL", "Okay, so, technically there were a lot of factors: scarcity, the magpies, the pinecone disappeared, which wasn't my...",
  say="Okay, so, technically there were a lot of factors: scarcity, the magpies, the pinecone disappeared, which wasn't my...",
  r=4, gap=0.05) # speaking fast; she stops mid-word
H("b17", 2.2, sfx=[("e10_longbreath", 0.4)]) # she stops; a long breath; she looks down at the coins
L("b18", "HAZEL", "No.", gap=1.1) # one unhurried confession (b18-b18c): quiet, smaller as it goes; her voice breaks on "Here they are."
L("b18b", "HAZEL", "Grandpa, I buried them. I was afraid. Afraid of choosing wrong, afraid of losing them, afraid of letting you down.",
  say="Grandpa, {beat:0.35} I buried them. {beat:0.65} I was afraid. {beat:0.65} Afraid of choosing wrong, afraid of losing them, {beat:0.3} afraid of letting you down.", gap=0.8)
L("b18c", "HAZEL", "So I hid them. And then I lost them. Here they are. Just two.",
  say="So I hid them. {beat:0.45} And then I lost them. {beat:0.9} Here they are. {beat:0.6} Just two.", gap=0.4)
H("b19", 5.6, sfx=[("e10_creak", 0.6), ("e10_creak", 2.6), ("e10_creak", 4.3)])
# Grandpa Moss lowers himself, slowly, until his eyes are level with hers; it takes a long time, and for once nobody
# minds (no music here; strings come in when he speaks)
L("b20", "GRANDPA", "Hazel, the servant in the story blamed his master. You told the truth. That's where a faithful steward starts. Tell me. Am I a hard man?",
  say="Hazel, {beat:0.4} the servant in the story blamed his master. {beat:0.55} You told the truth. {beat:0.6} That's where a faithful steward starts. {beat:1.0} Tell me. {beat:0.4} Am I a hard man?",
  r=-4)
L("b21", "HAZEL", "No, Grandpa. You're the kindest person in all of Little Oak.",
  say="No, Grandpa. {beat:0.55} You're the kindest person in all of Little Oak.", r=-10, p=-4, gap=0.5) # tearfully
L("b22", "GRANDPA", "Then you never had to be afraid of me. \"There is no fear in love; but perfect love casteth out fear.\"",
  say="Then you never had to be afraid of me. {beat:0.6} There is no fear in love; {beat:0.3} but perfect love casteth out fear.",
  r=-4)
H("b23", 2.2) # he folds her paws around the coins
L("b24", "GRANDPA", "These are still yours to steward. Next time: plant, don't bury.",
  say="These are still yours to stoo-erd. {beat:0.55} Next time: {beat:0.25} plant, don't bury.", r=-4, gap=0.5)
L("b25", "HAZEL", "Can I start right now?", say="Can I start... {beat:0.3} right now?", r=-4, p=2, gap=0.3) # wiping her eyes
H("b26", 2.8, sfx=[("whoosh", 0.1), ("clink", 1.2), ("clink", 1.35), ("e10_seedpacket", 1.8), ("whoosh", 2.3)])
# Hazel dashes to the seed wagon, trades two coins for a packet of wildflower seeds, and runs back
H("b27", 4.8, sfx=[("e10_seeds", 0.3), ("e10_seeds", 1.6), ("e10_seeds", 2.9)])
# with the whole town helping (even Felix, grudgingly, one seed at a time) she scatters the seeds in a ring around the
# Old Oak as the last light fades
L("b28", "GRANDPA", "Father, thank You for trusting us with Your gifts. Thank You for Benny's work, Sammy's song, and Hazel's honesty. Cast out our fears with Your love, and help us plant everything You give us. In Jesus' name.",
  say="Father, {beat:0.3} thank You for trusting us with Your gifts. {beat:0.5} Thank You for Benny's work, Sammy's song, and Hazel's honesty. {beat:0.5} Cast out our fears with Your love, and help us plant everything You give us. {beat:0.45} In Jesus' name.",
  r=-6, p=-2, v=-1)
L("b29", "ALL", "Amen.", gap=0.6)
H("b30", 2.4, sfx=[("crickets", 0.0)]) # the ring of sown earth around the Old Oak in the dusk; the first fireflies

# ───────────────────────── THE OWL'S DEEP DIVE ─────────────────────────
H("o00", 2.6, seg="The Owl's Deep Dive: How Much Is a Talent?", sfx=[("swoop", 0.3), ("pages", 1.2)])
# Little Oak College Library, decorated with a little Harvest Fair bunting; Professor Hoot stands beside a balance
# scale holding a massive block labeled "1 TALENT"
L("o01", "OWL", "Finale facts, my friends! Let's put a talent on the scale. Big kids and grown-ups first. Sprouts, a squirrel secret is coming at the end.",
  say="Finale facts, my friends! {beat:0.3} Let's put a talent on the scale. {beat:0.4} Big kids and grown-ups first. {beat:0.35} Sprouts, a squirrel secret is coming at the end.",
  sfx=[("e10_scale", 2.6)])
L("o02", "OWL", "In Jesus' day, a talent was a very large weight of silver, often reckoned at about six thousand denarii. And a denarius was a common day's wage for a laborer.",
  say="In Jesus' day, a talent was a very large weight of silver, often reckoned at about six thousand dih-nair-ee-eye. {beat:0.45} And a dih-nair-ee-us was a common day's wage for a laborer.")
L("o03", "OWL", "Your King James Bible calls it \"a penny a day\" in Matthew 20:2. Six thousand days' wages, with time off for Sabbaths and feasts, is roughly twenty years of work.",
  say="Your King James Bible calls it a penny a day, in Matthew twenty, verse two. {beat:0.45} Six thousand days' wages, with time off for Sabbaths and feasts, is roughly twenty years of work.",
  sfx=[("pages", 0.2)])
H("o04", 3.4, sfx=[("pop", 0.2), ("pop", 1.0), ("pop", 1.8), ("pop", 2.6)])
# ON-SCREEN: 1 talent ≈ 6,000 denarii ≈ 6,000 days' wages ≈ about 20 years of work (each step pops in); SOURCE CARD:
# R. T. France, The Gospel of Matthew, New International Commentary on the New Testament, Eerdmans, 2007
L("o05", "OWL", "So even the one-talent servant held a fortune. Nobody in this story was given \"too little.\"",
  say="So even the one-talent servant held a fortune. {beat:0.45} Nobody in this story was given too little.", gap=0.45)
L("o06", "OWL", "Now, a word lovers' treat. Long ago, \"talent\" meant that weight of money. But for centuries, Christian teachers read this parable as being about the gifts and abilities God gives each person, and so \"talent\" came to mean \"a natural ability.\"",
  say="Now, a word lovers' treat. {beat:0.4} Long ago, talent meant that weight of money. {beat:0.45} But for centuries, Christian teachers read this parable as being about the gifts and abilities God gives each person, {beat:0.3} and so talent came to mean a natural ability.",
  sfx=[("pages", 0.2)])
L("o07", "OWL", "Every time someone says, \"She has a talent for music,\" they're echoing Jesus' story without knowing it.",
  say="Every time someone says, She has a talent for music, they're echoing Jesus' story without knowing it.")
H("o08", 2.6, sfx=[("pages", 0.2)]) # SOURCE CARD: Oxford English Dictionary, "talent, n."; a music note floats up from the word TALENT
L("o09", "OWL", "And the master's point about \"the exchangers\"? Even a bank paying a little interest beats a hole in the ground. Today, many countries protect ordinary savings deposits up to a set limit.",
  say="And the master's point about the exchangers? {beat:0.4} Even a bank paying a little interest beats a hole in the ground. {beat:0.45} Today, many countries protect ordinary savings deposits up to a set limit.")
# [VERIFY AT PRODUCTION] [LOCALIZE] (the on-screen card under this line names no country's scheme or limit)
L("o10", "OWL", "Oaks, cash hidden at home earns nothing and can be lost, stolen, or burned. And later in this series, you'll learn why money left idle can actually shrink.",
  say="Oaks, cash hidden at home earns nothing and can be lost, stolen, or burned. {beat:0.45} And later in this series, you'll learn why money left idle can actually shrink.")
L("o11", "OWL", "And now, Sprouts! Squirrels bury thousands of nuts every fall, and they don't dig them all back up. Many forgotten acorns sprout into new trees. Squirrels plant forests by accident! A buried seed can grow. A buried coin can't.",
  say="And now, Sprouts! {beat:0.4} Squirrels bury thousands of nuts every fall, and they don't dig them all back up. {beat:0.4} Many forgotten acorns sprout into new trees. {beat:0.35} Squirrels plant forests by accident! {beat:0.7} A buried seed can grow. {beat:0.4} A buried coin can't.",
  sfx=[("e10_dig", 2.0), ("pop", 7.6), ("pop", 8.0), ("pop", 8.4)])
H("o12", 2.6, sfx=[("e10_grow", 0.2), ("sparkle", 1.6)]) # an animated squirrel buries acorns, forgets them, and little oaks pop up behind her
L("o13", "HAZEL", "I PLANTED mine!", say="I planted mine!", fx="offscreen", r=4, p=10, gap=0.6) # off-screen

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.4, seg="Steward Challenge", sfx=[("badge", 0.4)])
# Hazel, still a little muddy, kneels beside the ring of freshly sown seeds around the Old Oak, Sammy at her side
L("k01", "HAZEL", "Steward Challenge! Plant It, Don't Bury It!",
  say="Steward Challenge! {beat:0.3} Plant it, don't bury it!", r=2)
L("k02", "SAMMY", "When I'm afraid to try, I will tell God and someone I trust, and then take one small step.",
  say="When I'm afraid to try, I will tell God and someone I trust, and then take one small step.")
H("k03", 3.0) # WHEN I'm afraid to try, I WILL tell God and someone I trust, then take one small step.
L("k04", "HAZEL", "On page ten of your Steward's Seed Journal, draw three talents God gave you, like singing, building, or counting, and one way to plant each one this week.",
  say="On page ten of your Steward's Seed Journal, draw three talents God gave you, like singing, building, or counting, {beat:0.25} and one way to plant each one this week.",
  sfx=[("flip", 0.3)])
L("k05", "SAMMY", "Mine is singing. And breathing. For other people.",
  say="Mine is singing. {beat:0.45} And breathing. {beat:0.55} For other people.", gap=0.6)

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.2, seg="Seed Recap", sfx=[("ding", 0.3)])
# the acorn board, now framed by the season's mementos: Sammy's scarf, the Squeeze-o-Matic, Hazel's clipboard, three
# little jars; Benny, Sammy and Hazel host together
L("q01", "HAZEL", "Season Finale Recap! Question one: What did the one-talent servant do with his master's money?",
  say="Season Finale Recap! {beat:0.3} Question one: What did the one-talent servant do with his master's money?",
  sfx=[("tap_pencil", 1.6)])
P("q02", 2.0, "What did he do?")
L("q03", "HAZEL", "He dug a hole and hid it, because he was afraid.",
  say="He dug a hole and hid it, because he was afraid.", sfx=[("correct", 0.0)], gap=0.5)
L("q04", "BENNY", "Question two: What did the master say to BOTH faithful servants?",
  say="Question two: What did the master say to both faithful servants?", sfx=[("tap_pencil", 0.2)])
P("q05", 2.0, "What did he say?")
L("q06", "BENNY", "\"Well done, good and faithful servant!\" The same words!",
  say="Well done, good and faithful servant! {beat:0.35} The same words!", sfx=[("correct", 0.0)], gap=0.5)
L("q07", "SAMMY", "And now, our Steward Principles! Say them with us! Number one...",
  say="And now, our Steward Principles! {beat:0.3} Say them with us! {beat:0.35} Number one...")
P("q08", 2.0, "Principle one: say it!") # the first principle's acorn glows; the words wait for the viewer
L("q09", "ALL", "God owns it; I manage it!", say="God owns it; I manage it!", gap=0.4, sfx=[("acorn_pop", 0.0)])
L("q10", "BENNY", "Number two...", gap=0.2)
L("q11", "ALL", "Money is a tool, not my master!", say="Money is a tool, not my master!", gap=0.4, sfx=[("acorn_pop", 0.0)])
L("q12", "HAZEL", "Number four...", gap=0.2)
L("q13", "ALL", "Give first, save next, spend wisely!", say="Give first, save next, spend wisely!", gap=0.4,
  sfx=[("acorn_pop", 0.0)])
L("q14", "SAMMY", "Wait, what about number three?", say="Wait, what about number three?", r=2, p=6, gap=0.4)
L("q15", "GRANDPA", "Number three waits for next season. It has to do with work.",
  say="Number three waits for next season. {beat:0.45} It has to do with work.", fx="offscreen", gap=0.6) # off-screen

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 70.5, seg="Memory Verse Song")
# the whole town sings at the Old Oak, gospel-choir style, clapping (audio built by songs.py): 4/4, 96 BPM, in F, then a
# key change up to G for the climax; karaoke lyrics on screen

# ───────────────────────── OPEN LOOP, NEXT TIME & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 7.2, seg="Next Time & Grown-Ups' Moment", sfx=[("e10_snow", 0.2), ("e10_spring", 3.0), ("sparkle", 5.6)])
# a seasons montage: snow blankets the ring of seeds around the Old Oak; then spring: green shoots, and finally a
# glorious ring of wildflowers blooming around the tree; Hazel squeals and hugs Grandpa
H("e01", 3.4, sfx=[("e10_thunder", 0.2), ("e10_rain", 0.6)]) # the sky darkens: thunder; rain; days of rain (calendar pages flutter by)
H("e02", 6.0, sfx=[("e10_creek", 0.0), ("e10_bridge_creak", 1.6), ("e10_bridge_groan", 3.0), ("crack", 4.6), ("e10_splash", 4.75)])
# Willow Creek rises, brown and fast; the little wooden footbridge creaks... groans... and with a CRACK, washes away
# downstream (the music cuts to silence on the crack); the townsfolk stand at the bank in the drizzle (no one is ever
# in danger)
L("e03", "MAYOR", "Well... let's put it to the town!", say="Well... {beat:0.6} let's put it to the town!", r=-6, pre=0.4, gap=0.4,
  sfx=[("e10_drizzle", 0.0)]) # stunned
L("e04", "SAMMY", "How are we going to pay for a whole new BRIDGE?",
  say="How are we going to pay for a whole new bridge?", r=-2, gap=0.4)
L("e05", "GRANDPA", "Little by little. And with a whole lot of work.",
  say="Little by little. {beat:0.55} And with a whole lot of work.", r=-4, gap=0.3) # straightening his visor
H("e06", 2.6, sfx=[("badge", 0.2)]) # ON-SCREEN TEXT: NEXT SEASON: WORK IS WORSHIP
# NEXT TIME teaser (about 13 s): glimpses of Episode 11, "Work Was God's Idea" (Season 2 premiere)
H("e07", 0.8, sfx=[("pop", 0.1)]) # the NEXT TIME on LITTLE OAK banner swoops in, with a SEASON 2 PREMIERE ribbon
L("n01", "SAMMY", "Next time on Little Oak... Season Two! A bridge to build, and one very muddy mop!",
  say="Next time on Little Oak: Season Two! A bridge to build, and one very muddy {beat:0.25} mop!",
  r=6, gap=0.2)
# glimpses: Sammy wrestles a mop three times his size and lands in the bucket, splash; at Town Hall (a giant hollowed
# pumpkin) the Bridge-o-Meter's little acorn clunks down to 0; Benny hauls a plank with Barnaby's crew
L("n02", "FELIX", "Why WORK... when you can WIN?", say="Why work... {beat:0.35} when you can win?", r=-2, gap=0.3)
# glimpse: Felix lounging in the Lazy-Daisy Hammock on his rickety ferry raft, FELIX'S FAST FERRY
L("n03", "SAMMY", "Is work a curse... or a gift?", say="Is work a curse... {beat:0.35} or a gift?", gap=0.3)
# glimpse: the Ring Window, objects only: a young tree in rich soil, a pruning hook, thistles creeping through cracked
# ground; then Sammy to camera, the mop still stuck to his wing
H("n04", 2.4, sfx=[("sparkle", 0.2)]) # TITLE: Work Was God's Idea · SEASON 2 PREMIERE
H("e08", 1.8, sfx=[("e10_bookclose", 0.7)]) # the library at night; Professor Hoot closes a book embossed with the words SEASON ONE
L("e09", "OWL", "Grown-ups, if a child in your life has buried something out of fear, may they meet the same grace Hazel did.",
  say="Grown-ups, if a child in your life has buried something out of fear, {beat:0.3} may they meet the same grace Hazel did.",
  r=-2, gap=0.45)
L("e10", "OWL", "Thank you for walking through Season One with us. If it has blessed your family, please share it with one family who would love it too. Little by little, faithful and true...",
  say="Thank you for walking through Season One with us. {beat:0.4} If it has blessed your family, please share it with one family who would love it too. {beat:0.55} Little by little, faithful and true...",
  r=-2, gap=0.25)
L("e11", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── END ─────────────────────────
H("z00", 13.0, seg="End", sfx=[("e10_bees", 0.4)])
# summer: the ring of wildflowers around the Old Oak, buzzing with bees; beside it, Grandpa Moss's Pot B: a towering
# sunflower, its head heavy with seeds; fade to the Little Oak oak-leaf logo; text: SEASON 1 · THE END · SEASON 2
# COMING SOON (the full orchestral finale plays under it)
