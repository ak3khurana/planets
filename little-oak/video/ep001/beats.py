"""Episode 1 beat sheet: every spoken line, pause and visual hold, in order.

Each entry is one of:
  L(id, who, text, **opts)   a spoken line (text is the caption, verbatim from the script)
  H(id, secs, **opts)        a visual-only hold (action, transition, music moment)
  P(id, secs, prompt)        a viewer-response pause (Blue's Clues style), shown on screen

Line options:
  say    text sent to the voice engine when it must differ from the caption
         ({beat} or {beat:1.2} inserts a silent beat; *asterisks* are stripped)
  r, p   rate (%) and pitch (Hz) offsets added to the character's base voice
  v      volume offset in dB at mix time
  fx     voice processing: distant | whisper | thought | phone | offscreen
  gap    silence after the line (seconds); default 0.32
  pre    silence before the line (seconds)
  seg    starts a new segment (chapter)
  sfx    [(name, offset_seconds_from_line_start), ...]

The beat ids are referenced by music cues and by the shot list (shots.js).
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz)
    "SAMMY": ("en-US-AnaNeural", 0, 0),
    "HAZEL": ("en-US-EmmaNeural", -6, 16),
    "BENNY": ("en-US-BrianNeural", -12, 14),
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),
    "FELIX": ("en-US-RogerNeural", 6, -2),
    "GLITZ": ("en-US-AriaNeural", 12, 24),
    "GLAM": ("en-US-JennyNeural", 12, 30),
    "OWL": ("en-GB-HollieNeural", -4, -4),
    "TURNIP": ("en-IE-EmilyNeural", -6, -6),
    "GOOSE": ("en-US-ChristopherNeural", -8, -12),   # Sheriff Gideon Goose (Episode 2), heard in the NEXT TIME teaser
}
ALL = ["SAMMY", "HAZEL", "BENNY", "GRANDPA"]
LABELS = {"GOOSE": "SHERIFF GOOSE"}   # caption label (timeline.py)

BEATS = []


def L(id, who, text, **o):
    BEATS.append(dict(kind="line", id=id, who=who, text=text, **o))


def H(id, secs, **o):
    BEATS.append(dict(kind="hold", id=id, dur=secs, **o))


def P(id, secs, prompt, **o):
    BEATS.append(dict(kind="pause", id=id, dur=secs, prompt=prompt, **o))


# ───────────────────────── COLD OPEN ─────────────────────────
# SHOCK OPEN: frame one is the crash. Sammy bursts out of the Old Oak's crown upside down, spinning like a rocket.
H("c00", 0.9, seg="Cold Open", sfx=[("burst", 0.0), ("whoosh", 0.1)])  # leaves and feathers explode; Sammy rockets out, upside down, coin glinting
L("c01", "SAMMY", "WHOA-OA-OA! It's MINE! ALL MIIINE!", say="Whoa-oa-oa! It's mine! All mine!", r=10, p=8, gap=0.1)
H("c02", 3.8, sfx=[("e1_bong", 0.3), ("boing", 1.2), ("swish", 1.8), ("e1_slide_down", 2.4), ("plop", 3.2), ("sparkle", 3.4)])  # BONG off the clock-tower bell, BOING off Mrs. Turnip's clothesline, through the laundry, SPLOOSH into Felix's glitter barrel
H("c03", 1.5, sfx=[("pop", 0.6), ("sparkle", 0.8)])  # the barrel wobbles... Sammy pops up glittering head to tail, a polka-dot sock on his head
L("c04", "SAMMY", "Ta-daaa! Nailed the landing.", say="Ta-daaa! {beat:0.4} Nailed the landing.", r=-4, gap=0.3)
H("c05", 1.1, sfx=[("e1_shake", 0.1), ("glitter_fall", 0.3)])  # he shakes like a wet puppy: glitter all over Felix's face
L("c05a", "FELIX", "Ah... ah... ah-CHOO!", say="Ah... ah... ah-choo!", gap=0.4)  # he sneezes it away in a sparkly cloud
L("c06", "FELIX", "Well, well, WELL! A customer who arrives BY AIR! Feast your eyes, my sparkly friend, on the one, the only... SPARKLE SWING!",
  say="Well, well, well! A customer who arrives by air! {beat:0.2} Feast your eyes, my sparkly friend, on the one, the only... {beat:0.2} Sparkle Swing!",
  sfx=[("slide", 0.0), ("sparkle", 6.6)])
L("c07", "SAMMY", "Wow! Shiny!", p=10, sfx=[("sparkle", 0.0)])
L("c08", "FELIX", "Today only, it can be yours for just... one... coin.", say="Today only, it can be yours for just... one... {beat:0.3} coin.", r=-4)
L("c09", "SAMMY", "I HAVE one coin! Look!", sfx=[("glint", 0.9)], gap=0.1)
H("c10", 2.6, sfx=[("e1_slide_up", 0.0), ("glint", 0.9), ("spin", 1.3), ("e1_tumbleweed", 1.6)])  # the coin slips from his glittery wing, flips in slow motion, lands spinning on its edge on the counter; wing and paw freeze an inch away; a tumbleweed rolls by
L("c11", "FELIX", "Possession is nine-tenths of the law, kid. Whoever grabs it first...", say="Possession is nine tenths of the law, kid. {beat:0.3} Whoever grabs it first...", fx="whisper", r=-6, sfx=[("e1_harmonica", 0.2)], gap=0.3)
H("c12", 1.6, sfx=[("thud", 0.2), ("thud", 1.2)])  # far-off THUD. ...THUD. Both slowly turn their eyes.
L("c13", "GRANDPA", "Sammy... wait for me...", say="Sammy... {beat:0.25} wait for me...", r=-30, fx="distant", gap=0.4)
H("c14", 0.9, sfx=[("freeze", 0.05)])  # freeze-frame on the standoff
L("c15", "SAMMY", "Okay, so... that's Grandpa Moss. He's a tortoise. He'll be here in about... twenty minutes.",
  say="Okay, so... that's Grandpa Moss. {beat:0.25} He's a tortoise. {beat:0.3} He'll be here in about... {beat:0.2} twenty minutes.", gap=0.55)
L("c16", "SAMMY", "Which gives me just enough time to tell you how I got this coin... and why Grandpa says it was never mine in the first place!",
  say="Which gives me just enough time to tell you how I got this coin... {beat:0.2} and why Grandpa says it was never mine in the first place!", gap=0.3)
H("c17", 2.4, sfx=[("pop", 0.1)])  # ON-SCREEN: Whose coin is it... REALLY?

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title")  # chant + swoop through Little Oak (audio built by songs.py)
H("t01", 2.6)  # episode title card

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 2.4, seg="Act One: Three Little Pouches", sfx=[("chime", 0.2)])  # EARLIER THIS MORNING
L("a01", "GRANDPA", "Good morning, my little sprouts. Do you know what today is?", gap=0.35)
L("a02", "HAZEL", "The first day of harvest season! Forty-two days until the Harvest Fair. Not that I'm counting. I'm counting.",
  say="The first day of harvest season! Forty-two days until the Harvest Fair. Not that I'm counting. {beat:0.7} I'm counting.")
L("a03", "BENNY", "Ooh, ooh! Is it \"Give Benny a Giant Pile of Gold\" Day?", r=4)
L("a04", "GRANDPA", "...Close.", say="Close.", pre=1.3, r=-6, gap=0.5)
H("a05", 5.4, sfx=[("drum_fingers", 1.2), ("tap_pencil", 1.6), ("snore", 3.0)])  # the 5-second reach
L("a06", "GRANDPA", "Here we are. Three little pouches.")
L("a07", "GRANDPA", "I'm going to entrust each of you with some seed money. Look after it until the Harvest Fair. Then we'll see what you did with it.", gap=0.2)
L("a08", "SAMMY", "MONEY?!", r=6, p=14, gap=0.35)
L("a09", "GRANDPA", "Benny... five coins.", sfx=[("clinks5", 1.6)], gap=1.0)
L("a10", "BENNY", "Five?! BEAN-iant! I'll turn this into a FORTUNE!", say="Five?! Bean-yunt! I'll turn this into a fortune!", r=4)
H("a10a", 3.2, sfx=[("e1_dig", 0.1), ("e1_dig", 0.6), ("plop", 1.0), ("plop", 1.3), ("plop", 1.6), ("e1_pour", 2.1)])  # Benny digs five little holes, plants a coin in each, waters them from his cap
L("a10b", "HAZEL", "Benny... money doesn't grow in the ground.", say="Benny... {beat:0.3} money doesn't grow in the ground.", gap=0.25)
L("a10c", "BENNY", "Not with THAT attitude!", say="Not with that attitude!", r=4, gap=0.5)
L("a10d", "GRANDPA", "Dig them up, son. Coins don't sprout... but you're closer to the truth than you know.",
  say="Dig them up, son. {beat:0.3} Coins don't sprout... {beat:0.4} but you're closer to the truth than you know.", gap=0.6)
L("a11", "GRANDPA", "Hazel... two coins.", sfx=[("clinks2", 1.5)], gap=0.7)
L("a12", "HAZEL", "Two! Okay, okay, okay, okay. Deep breath, Hazel. I will be very, very careful.", say="Two! {beat:0.3} Okay, okay, okay, okay. {beat:0.2} Deep breath, Hazel. {beat:0.4} I will be very, very careful.")
H("a12a", 3.6, sfx=[("swish", 0.1), ("swish", 0.6), ("e1_rustle", 1.1), ("e1_rustle", 1.6), ("clank", 2.3), ("stamp", 2.9)])  # Hazel wraps her two coins in a leaf, another leaf, a sock, string, a walnut shell, a tiny lockbox... and sits on it
L("a12b", "BENNY", "Hazel, you can't even SEE them anymore.", say="Hazel, you can't even see them anymore.", gap=0.25)
L("a12c", "HAZEL", "Exactly! Nobody can. Safe!", say="Exactly! {beat:0.2} Nobody can. {beat:0.3} Safe!", gap=0.5)
L("a13", "GRANDPA", "And Sammy... one coin.", sfx=[("clinks1", 1.5)], gap=0.8)
L("a14", "SAMMY", "Only... one?", say="Only... {beat:0.3} one?", r=-8, p=-4, gap=0.5)
L("a15", "GRANDPA", "Each according to what you're ready for, little one. And never forget: a mustard seed is one of the smallest seeds in the garden. You'd be surprised what a small seed can become.",
  say="Each according to what you're ready for, little one. {beat:0.6} And never forget: a mustard seed is one of the smallest seeds in the garden. {beat:0.2} You'd be surprised what a small seed can become.", gap=0.45)
L("a16", "HAZEL", "Let me check my numbers. Five plus two plus one... that's eight coins. Grandpa, that's a lot of trust.")
L("a17", "GRANDPA", "Mm-hmm. Trust is exactly the word, Hazel.", say="Mm hmm. {beat:0.2} Trust is exactly the word, Hazel.", gap=0.5)
H("a18", 1.6, sfx=[("sparkle", 0.2)])  # coin catches the light; eyes become tiny swings
L("a19", "SAMMY", "One coin... that's exactly the price of a Sparkle Swing...", fx="whisper", r=-6)
L("a20", "GRANDPA", "Now, before you go, I want to ask you one very important question...", gap=0.0)
L("a21", "SAMMY", "THANKS, GRANDPA! IT'S MINE! ALL MINE!", pre=-0.5, r=10, p=8, sfx=[("whoosh", 0.3)], gap=0.4)
H("a22", 3.2, sfx=[("sigh", 0.6), ("thud", 2.0)])  # slow blink, sigh, begins to walk. Very. Slowly.
L("a23", "BENNY", "Should we... carry you?")
L("a24", "GRANDPA", "No, no. I know a shortcut.", gap=0.6)
H("a24a", 1.8, sfx=[("thud", 0.4), ("thud", 1.4)])  # Grandpa shuffles past his garden fence: sticks missing like gaps in a smile
L("a24b", "HAZEL", "Grandpa, your garden fence is missing sticks again!", gap=0.3)
L("a24c", "GRANDPA", "Mm. Funny wind we've been having.", say="Mm. {beat:0.3} Funny wind we've been having.", gap=0.6)
H("a25", 3.0, sfx=[("swish", 0.0), ("skid", 0.9), ("skid", 1.2)])  # back to the present: Benny and Hazel skid in, gasping; Grandpa is ALREADY at the cart sipping tea; Sammy and Felix are still frozen in the standoff over the spinning coin, sweating
L("a25a", "HAZEL", "How... did you... get here FIRST?!", say="How... {beat:0.2} did you... {beat:0.2} get here first?!", r=-4, gap=0.3)
L("a25b", "GRANDPA", "Shortcut.", r=-4, sfx=[("e1_sip", 0.9)], gap=0.6)
H("a25c", 2.2, sfx=[("ting", 0.3), ("deflate", 0.9)])  # Grandpa stops the spinning coin with one claw and hands it to Sammy; Sammy and Felix flop out of the standoff, gasping
L("a26", "FELIX", "Well, if it isn't Mr. Moss. The original slow-and-steady. How's that working out for ya, old-timer?")
L("a27", "GRANDPA", "Eighty years of compound interest, son. Pretty well.", say="Eighty years of compound interest, son. {beat:0.45} Pretty well.", gap=0.45, sfx=[("ting", 2.9)])
L("a28", "HAZEL", "Ooh. He got him.", fx="whisper", gap=0.5)
L("a29", "GRANDPA", "Sammy. Before you buy that swing, I still have my one question. Whose coin is that?",
  say="Sammy. {beat:0.3} Before you buy that swing, I still have my one question. {beat:0.7} Whose coin is that?", gap=0.4)
L("a30", "SAMMY", "Mine! You GAVE it to me!", r=4)
L("a31", "GRANDPA", "Did I *give* it to you? Or did I *give it to you to look after*?", say="Did I give it to you? {beat:0.35} Or did I give it to you to look after?", gap=0.5)
L("a32", "SAMMY", "...Is there a difference?", say="Is there a difference?", pre=0.9, r=-4)
L("a33", "FELIX", "Kid, possession is nine-tenths of the law. It's in your wing. It's yours. Easy-peasy.")
L("a34", "GRANDPA", "Hmm. Let's find out. To the Seed Lab!", say="Hmm. {beat:0.3} Let's find out. {beat:0.2} To the Seed Lab!", gap=0.4)
L("a35", "BENNY", "Don't worry, it's right around the corner. It'll still take him a while.", say="Don't worry, it's right around the corner. {beat:0.6} It'll still take him a while.", gap=0.5)

# ───────────────────────── SEED LAB ─────────────────────────
H("s00", 2.2, seg="The Seed Lab: Owner or Steward?", sfx=[("lab_bubble", 0.2)])
H("s00a", 1.8, sfx=[("skid", 0.3), ("skid", 0.5)])  # Benny and Hazel race into the Seed Lab, panting... Grandpa is already at the workbench with his tea
L("s00b", "BENNY", "How does he DO that?!", say="How does he do that?!", r=4, gap=0.25)
L("s00c", "GRANDPA", "Shortcut.", r=-4, sfx=[("e1_sip", 0.9)], gap=0.6)
L("s01", "HAZEL", "Welcome to the Seed Lab! Today's experiment: Owner... or Steward?", say="Welcome to the Seed Lab! Today's experiment: {beat:0.2} Owner... {beat:0.2} or Steward?", sfx=[("chalk", 3.0)])
L("s02", "BENNY", "I brought two things. Thing one: my wooden whistle. I carved it myself. Totally mine.", gap=0.2)
H("s03", 3.0, sfx=[("toss", 0.1), ("catch", 0.7), ("spin", 1.0), ("toss", 1.6), ("splat", 2.4)])
L("s04", "BENNY", "Eh. My whistle, my mud.", say="Eh. {beat:0.3} My whistle, my mud.")
L("s04a", "BENNY", "Heh heh heh! HA!", say="Heh heh heh! Ha ha!", gap=0.0)
L("s04b", "SAMMY", "Ha ha ha ha!", pre=-0.5, gap=0.0)
L("s04c", "HAZEL", "Hee hee hee!", pre=-0.7, gap=0.5)
L("s05", "HAZEL", "Thing two: a book from the Little Oak Library. It's called *Squirrels Through the Ages*. Highly recommended.",
  say="Thing two: a book from the Little Oak Library. {beat:0.2} It's called, Squirrels Through the Ages. {beat:0.2} Highly recommended.", gap=0.2)
H("s06", 1.6, sfx=[("gasp_swoosh", 0.7)])
L("s07", "HAZEL", "BENNY! That is a LIBRARY book!", r=6, p=6, gap=0.5)
L("s08", "GRANDPA", "So here's a question for YOU. If Benny drops his own whistle in the mud, whose problem is that? And if he drops a library book in the mud... whose book did he ruin?",
  say="So here's a question for you. {beat:0.3} If Benny drops his own whistle in the mud, whose problem is that? {beat:0.6} And if he drops a library book in the mud... {beat:0.2} whose book did he ruin?", gap=0.2)
P("s09", 3.0, "Whose problem?\nWhose book?")
L("s10", "GRANDPA", "That's right. The whistle is Benny's. But the library book belongs to the library. Benny is just borrowing it, so he has to take extra-good care of it.",
  say="That's right. {beat:0.3} The whistle is Benny's. But the library book belongs to the library. {beat:0.2} Benny is just borrowing it, so he has to take extra good care of it.")
L("s11", "SAMMY", "Sooo... the library is the owner?", say="Sooo... {beat:0.2} the library is the owner?", r=-4)
L("s12", "HAZEL", "Exactly! Vocabulary time!", sfx=[("flip", 1.3)], gap=0.3)
H("s13", 5.5, sfx=[("chalk", 0.5), ("chalk", 2.6)])  # board flips: OWNER (crown) / STEWARD (gloves), definitions held to read twice
L("s14", "GRANDPA", "A lot of folks think, \"If it's in my hands, it must be mine.\" But being in your hands doesn't make you the owner. It might just make you the *steward*.",
  say="A lot of folks think, {beat:0.15} if it's in my hands, it must be mine. {beat:0.4} But being in your hands doesn't make you the owner. {beat:0.2} It might just make you the steward.")
L("s15", "BENNY", "Like a goalie! The ball's in his hands, but it belongs to the game!", r=4, sfx=[("boing", 0.2)])
L("s16", "HAZEL", "...That actually works.", say="That actually works.", pre=0.8, gap=0.45)
L("s17", "GRANDPA", "Now here comes the big question. What if *everything* is like the library book?", say="Now here comes the big question. {beat:0.5} What if everything is like the library book?", gap=0.3)
H("s18", 6.0, sfx=[("shimmer", 0.0), ("tag", 1.4), ("tag", 2.2), ("tag", 2.9), ("tag", 3.6), ("tag", 4.4), ("tag", 5.4)])  # BELONGS TO GOD tags fall everywhere
L("s19", "SAMMY", "Wait... WHAT?! Even... me?", say="Wait... {beat:0.15} what?! {beat:0.5} Even... {beat:0.2} me?", p=8, gap=0.5)
L("s20", "GRANDPA", "Mm-hmm. Let's count the rings.", say="Mm hmm. {beat:0.3} Let's count the rings.", gap=0.6)

# ───────────────────────── RING WINDOW ─────────────────────────
H("r00", 3.4, seg="The Ring Window: The First Gardener", sfx=[("ripple", 0.4), ("ripple", 1.6), ("glow", 2.2)])
L("r01", "GRANDPA", "Every ring in this old tree is a year. And if we count back far enough... past the Harvest Fairs... past the kings and the kingdoms... all the way back... to the very first garden.",
  say="Every ring in this old tree is a year. {beat:0.5} And if we count back far enough... {beat:0.3} past the Harvest Fairs... {beat:0.3} past the kings and the kingdoms... {beat:0.3} all the way back... {beat:0.5} to the very first garden.", r=-4, gap=0.4)
H("r02", 3.6, sfx=[("window_open", 0.0)])  # the knothole becomes a window: Eden in watercolor
L("r03", "GRANDPA", "When God made the world, He planted a garden in Eden. Then the Bible says, \"the LORD God took the man, and put him into the garden of Eden to dress it and to keep it.\"",
  say="When God made the world, He planted a garden in Eden. {beat:0.5} Then the Bible says, {beat:0.3} the Lord God took the man, and put him into the garden of Eden {beat:0.15} to dress it {beat:0.1} and to keep it.", r=-4, gap=1.6)
L("r04", "HAZEL", "So God didn't give Adam the garden?", fx="whisper", gap=0.4)
L("r05", "GRANDPA", "He gave Adam a *job*, Hazel. God kept the deed. Adam got the gardening gloves. The very first job in history... was being a steward.",
  say="He gave Adam a job, Hazel. {beat:0.5} God kept the deed. {beat:0.3} Adam got the gardening gloves. {beat:0.6} The very first job in history... {beat:0.3} was being a steward.", gap=0.5)
L("r06", "BENNY", "Huh. The first job wasn't banker or inventor. It was... gardener.", say="Huh. {beat:0.3} The first job wasn't banker or inventor. {beat:0.2} It was... {beat:0.2} gardener.", r=-4, gap=0.6)
H("r07", 3.2, sfx=[("ripple", 0.2), ("timesweep", 0.6)])  # rings sweep forward to Jerusalem
L("r08", "GRANDPA", "Thousands of years later, King David was old. He and his people gave a mountain of gold and silver to build God's temple. And when it was all piled up, David didn't brag. He prayed. He said, \"all things come of thee, and of thine own have we given thee.\"",
  say="Thousands of years later, King David was old. {beat:0.3} He and his people gave a mountain of gold and silver to build God's temple. {beat:0.4} And when it was all piled up, {beat:0.2} David didn't brag. {beat:0.4} He prayed. {beat:0.4} He said, {beat:0.3} all things come of thee, {beat:0.15} and of thine own have we given thee.", r=-4, gap=1.6)
L("r09", "SAMMY", "But... it was HIS gold. He was the KING!", say="But... {beat:0.2} it was his gold. He was the king!")
L("r10", "GRANDPA", "And even the king knew he was only the steward, Sammy. Everything he gave back to God had come from God first.",
  say="And even the king knew he was only the steward, Sammy. {beat:0.4} Everything he gave back to God {beat:0.15} had come from God first.", gap=0.8)
H("r11", 2.0, sfx=[("glow", 0.1)])  # the window glows brighter; the verse appears in golden script
L("r12", "GRANDPA", "\"The earth is the LORD's, and the fulness thereof; the world, and they that dwell therein.\" That means everything in the whole world belongs to God, even you and me.",
  say="The earth is the Lord's, {beat:0.15} and the fulness thereof; {beat:0.3} the world, {beat:0.15} and they that dwell therein. {beat:0.8} That means everything in the whole world belongs to God, {beat:0.2} even you and me.", r=-6, gap=0.8)
L("r13", "GRANDPA", "And here's what God asks of His stewards. \"Moreover it is required in stewards, that a man be found faithful.\" A steward's number-one job? Be trustworthy. Be faithful.",
  say="And here's what God asks of His stewards. {beat:0.7} Moreover it is required in stewards, {beat:0.15} that a man be found faithful. {beat:0.7} A steward's number one job? {beat:0.3} Be trustworthy. {beat:0.3} Be faithful.", r=-4, gap=0.4)
H("r14", 3.4, sfx=[("badge", 0.2)])  # VIRTUE SPOTLIGHT: FAITHFULNESS
H("r15", 2.4, sfx=[("close_bloom", 0.2)])  # the window closes like a flower in reverse

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 1.6, seg="Act Two: The Sparkle Swing", sfx=[("flutter", 0.4)])  # back at the cart; Sammy lands; faint tag on the coin
L("b01", "FELIX", "So! Did the old turtle finish his little history lesson? Ready to buy?", gap=0.35)
L("b02", "GRANDPA", "Tortoise.", r=-4, gap=0.45)
L("b03", "FELIX", "Whatever. AND, because I like you, kid, today only, I'll throw in a FREE Glitter Perch! But you gotta act FAST!",
  say="Whatever. {beat:0.5} And, because I like you, kid, today only, I'll throw in a free Glitter Perch! {beat:0.15} But you gotta act fast!", sfx=[("spin_swing", 0.6)], gap=0.3)
H("b04", 1.3, sfx=[("swoop", 0.0)])  # Glitz and Glam swoop overhead
L("b05", "GLITZ", "Hey MagPics fam! Look at our new swings!", say="Hey Mag Pics fam! Look at our new swings!", fx="phone_bright", sfx=[("phone_ping", 0.0)])
L("b06", "GLAM", "Like it! Want it!", gap=0.12)
L("b07", "GLITZ+GLAM", "GOT it!", say="Got it!", r=4, sfx=[("shutter", 0.2)], gap=0.6)
L("b08", "SAMMY", "Everybody has one...", r=-10, p=-4, gap=0.6)
H("b09", 1.4, sfx=[("thought_in", 0.1)])  # background fades to soft gold
L("b10", "SAMMY", "Okay, Sammy, think. If this coin belongs to God... and Grandpa gave it to me to take care of... ...would a faithful steward really spend it on the very first shiny thing he sees?",
  say="Okay, Sammy, think. {beat:0.6} If this coin belongs to God... {beat:0.3} and Grandpa gave it to me to take care of... {beat:0.8} would a faithful steward really spend it on the very first shiny thing he sees?", fx="thought", gap=0.6)
L("b11", "SAMMY", "What do YOU think I should do?", say="What do you think I should do?", gap=0.2)
P("b12", 3.0, "What would a faithful steward do?")
L("b13", "SAMMY", "Yeah. I think so too.", say="Yeah. {beat:0.25} I think so too.", gap=0.5)
L("b14", "SAMMY", "Mr. Fox... no, thank you.", say="Mister Fox... {beat:0.3} no, thank you.", r=-4, gap=0.5)
# Felix's pitch, told three times and flipped: swing + perch + bell, + mirror, + a song (the song does it)
L("b15", "FELIX", "No?! Okay, okay, okay. The swing, the Glitter Perch... AND a bell!", say="No?! {beat:0.2} Okay, okay, okay. {beat:0.2} The swing, the Glitter Perch... {beat:0.2} and a bell!", r=6, sfx=[("ding", 3.9)], gap=0.3)
L("b15a", "SAMMY", "No, thank you.", gap=0.3)
L("b15b", "FELIX", "The swing, the perch, the bell... AND a mirror! Look at that handsome bird!", say="The swing, the perch, the bell... {beat:0.2} and a mirror! {beat:0.2} Look at that handsome bird!", r=6, sfx=[("glint", 2.6)], gap=0.2)
H("b15c", 1.6, sfx=[("sparkle", 0.2)])  # Sammy admires himself in the mirror... fluffs his crest... catches himself, shakes his head
L("b15d", "SAMMY", "...No, thank you.", say="No, thank you.", gap=0.3)
L("b15e", "FELIX", "Swing! Perch! Bell! Mirror! And... I'll SING for you!", say="Swing! Perch! Bell! Mirror! {beat:0.3} And... {beat:0.3} I'll sing for you!", r=6, gap=0.3)
L("b15f", "FELIX", "Sparkle, sparkle, little swiiing... how I wonder what you briiing...",
  say="Spaaarkle, spaaarkle, little swiiing! {beat:0.1} How I wonder what you briiing!", sfx=[("e1_kazoo", 0.1)], gap=0.1)
H("b15g", 1.2, sfx=[("flutter", 0.1), ("crack", 0.6)])  # birds flee the tree; Hazel covers her ears; Benny's goggles crack
L("b15h", "SAMMY+HAZEL+BENNY", "NO, THANK YOU!", say="No, thank you!", gap=0.2)
# THE TWIST: the swing snaps, and the sticks under the glitter are Grandpa's missing fence
H("b16", 2.6, sfx=[("crack", 0.0), ("glitter_fall", 0.3), ("hay", 1.7)])  # CRACK! Glam's swing snaps overhead; glitter flakes off; Glam tumbles into a hay bale
L("b17", "GLAM", "It's... it's just painted STICKS!", say="It's... {beat:0.15} it's just painted sticks!", r=-2, gap=0.4)
H("b17a", 2.2, sfx=[("clack", 0.2), ("e1_squint", 1.3)])  # a bare stick clatters at Hazel's feet; she lifts her goggles and squints: a tiny oak-leaf brand burned in the wood, "M.G."
L("b17b", "HAZEL", "M.G.... Moss Garden! These are the sticks from Grandpa's fence! I counted them on Tuesday. Not that I was counting. I was counting.",
  say="M. G.... {beat:0.3} Moss Garden! {beat:0.2} These are the sticks from Grandpa's fence! {beat:0.3} I counted them on Tuesday. {beat:0.2} Not that I was counting. {beat:0.6} I was counting.", gap=0.3)
H("b17c", 1.8, sfx=[("e1_gulp", 1.1)])  # everyone slowly turns to look at Felix; he tugs his collar, grinning too wide
L("b17d", "FELIX", "Uh... finders keepers?", say="Uh... {beat:0.3} finders keepers?", r=-4, gap=0.5)
L("b17e", "GRANDPA", "I thought possession was nine-tenths of the law, son.", say="I thought possession was nine tenths of the law, {beat:0.2} son.", gap=0.4)
H("b17f", 1.4, sfx=[("e1_boomerang", 0.1)])  # Felix opens his mouth... closes it. His own words boomerang back and bonk him (a cartoon speech-ribbon)
L("b17g", "BENNY", "Ohhh, he got him AGAIN.", say="Ohhh. {beat:0.2} He got him again.", fx="whisper", gap=0.4)
L("b18", "FELIX", "Would you look at the time! Felix's Fast Deals is now Felix's Fast EXIT!", sfx=[("sign_flip", 0.0)], r=8, gap=0.1)
H("b19", 3.0, sfx=[("cart_squeal", 0.0), ("boing", 1.2), ("e1_bike_bell", 2.0)])  # the cart squeals off, a wheel pops loose and rolls back; Felix wobbles away pedalling the last wheel like a unicycle
L("b19a", "GRANDPA", "Felix! Bring my fence back by Friday... and you can keep the glitter!", say="Felix! {beat:0.2} Bring my fence back by Friday... {beat:0.3} and you can keep the glitter!", v=2, gap=0.3)
L("b19b", "FELIX", "...Deal!", say="Deal!", fx="distant", gap=0.6)
H("b20", 1.4, sfx=[("flutter", 0.2)])  # Sammy flutters down to Grandpa
L("b21", "SAMMY", "Grandpa... I don't know yet what the best thing to do with this coin is. But I know it isn't that. Will you help me learn how to take care of it?",
  say="Grandpa... {beat:0.3} I don't know yet what the best thing to do with this coin is. {beat:0.2} But I know it isn't that. {beat:0.8} Will you help me learn how to take care of it?", r=-6, gap=0.7)
L("b22", "GRANDPA", "Sammy... that is the very best question a steward can ask.", say="Sammy... {beat:0.4} that is the very best question a steward can ask.", r=-4, gap=0.5)
L("b23", "BENNY", "I'm gonna make mine GROW! And NOT in the dirt this time. I've got fourteen BEAN-iant ideas already!", say="I'm gonna make mine grow! {beat:0.2} And not in the dirt this time. {beat:0.2} I've got fourteen bean-yunt ideas already!", r=4, sfx=[("bulbs", 3.2)])
L("b24", "HAZEL", "And I'm going to keep mine safe. Very, very, VERY safe.", say="And I'm going to keep mine safe. {beat:0.3} Very, very, very safe.", gap=0.4)
H("b25", 2.2)  # Grandpa's thoughtful glance at Hazel (patting her wrapped bundle), then a smile
# THE GREAT ENDING: one borrowed stick, Hazel's string, and the best swing in Little Oak, for free
L("b25a", "SAMMY", "Grandpa? Could I borrow ONE stick? I'll bring it back. Steward's honor!", say="Grandpa? {beat:0.2} Could I borrow one stick? {beat:0.2} I'll bring it back. {beat:0.3} Steward's honor!", gap=0.3)
L("b25b", "GRANDPA", "Steward's honor.", r=-4, gap=0.4)
H("b25c", 5.0, sfx=[("e1_rustle", 0.4), ("e1_knot", 1.6), ("e1_knot", 2.2), ("spin_swing", 3.2)])  # Sammy ties Hazel's string to the stick, hangs it from a low oak branch: a plain, perfect swing. He hops on. Swings. Pure joy.
L("b25d", "GLITZ", "Hey MagPics fam! Look at THIS swing!", say="Hey Mag Pics fam! {beat:0.2} Look at this swing!", fx="phone_bright", sfx=[("phone_ping", 0.0)])
L("b25e", "GLAM", "Like it! Want it!", gap=0.12)
L("b25f", "GLITZ+GLAM", "...Can't BUY it!", say="Can't buy it!", r=4, sfx=[("shutter", 0.2)], gap=0.4)
H("b25g", 2.4, sfx=[("e1_slide_up", 0.2), ("boing", 1.2), ("bonk", 1.6)])  # Benny squeezes onto the swing beside Sammy, swings too high, flips over backwards into a leaf pile
L("b25h", "BENNY", "I'm okay! Ha ha ha!", say="I'm okay! {beat:0.2} Ha ha ha ha!", gap=0.0)
L("b25i", "SAMMY", "Ha ha ha ha!", pre=-0.6, gap=0.0)
L("b25j", "HAZEL", "Hee hee hee hee!", pre=-0.8, gap=1.1)
L("b25k", "GRANDPA", "Ho. Ho. Ho.", say="Ho. {beat:0.5} Ho. {beat:0.5} Ho.", gap=0.5)
H("b25l", 1.4, sfx=[("e1_snort", 0.3)])  # everyone had stopped laughing; Grandpa's slow laugh arrives late; they look at him, and burst out laughing all over again
L("b25m", "SAMMY+HAZEL+BENNY", "Ha ha ha ha ha!", pre=-0.9, gap=0.9)
L("b26", "GRANDPA", "Why don't we stop and thank the Owner?", gap=0.9)
L("b27", "GRANDPA", "Heavenly Father, everything we have is Yours. Thank You for trusting us with Your good gifts. Help us be faithful stewards, little by little. In Jesus' name, amen.",
  say="Heavenly Father, {beat:0.3} everything we have is Yours. {beat:0.4} Thank You for trusting us with Your good gifts. {beat:0.4} Help us be faithful stewards, {beat:0.15} little by little. {beat:0.4} In Jesus' name, amen.", r=-8, gap=0.2)
L("b28", "ALL", "Amen.", gap=0.6)
H("b29", 6.0)  # Sammy sings a few clear notes; birds stop to listen (audio: songs.py)
L("b30", "GRANDPA", "That voice, Sammy... that's on loan, too, you know.", say="That voice, Sammy... {beat:0.3} that's on loan, too, you know.", fx="whisper", v=2, gap=0.4)
L("b31", "SAMMY", "Then I'd better take good care of it!", gap=1.0)

# ───────────────────────── OWL'S DEEP DIVE ─────────────────────────
H("o00", 2.6, seg="The Owl's Deep Dive: Where \"Economy\" Comes From", sfx=[("swoop", 0.3), ("pages", 1.2)])
L("o01", "OWL", "Whooo's ready to go deeper?", say="Whooo's ready to go deeper?", gap=0.3)
L("o01a", "BENNY", "Me! Wait. How deep? I can't swim!", say="Me! {beat:0.3} Wait. {beat:0.2} How deep? {beat:0.2} I can't swim!", fx="offscreen", gap=0.3)
L("o01b", "OWL", "Not that kind of deep, Benny. Sprouts, this part is for your big brothers, sisters, and grown-ups... but stick around, because there's a surprise at the end just for you!",
  say="Not that kind of deep, Benny. {beat:0.4} Sprouts, this part is for your big brothers, sisters, and grown-ups... {beat:0.2} but stick around, because there's a surprise at the end just for you!")
L("o02", "OWL", "When the New Testament talks about a \"steward,\" it uses the Greek word *oikonomos*: *oikos* means \"house,\" and *nomos* means \"law\" or \"management.\" A steward was the household manager, the one who ran an estate for its owner. From *oikonomos* comes *oikonomia*, \"household management,\" and that word comes into English as... *economy.*",
  say="When the New Testament talks about a steward, it uses the Greek word, oy-KON-oh-moss. {beat:0.4} Oy-koss means house, {beat:0.2} and noh-moss means law, or management. {beat:0.4} A steward was the household manager, the one who ran an estate for its owner. {beat:0.3} From oy-KON-oh-moss comes oy-koh-noh-MEE-ah, household management, {beat:0.2} and that word comes into English as... {beat:0.4} economy.", gap=0.6)
L("o03", "OWL", "So every time you hear about \"the economy,\" remember: the word began as stewardship. And our English word \"steward\" comes from the Old English *stigweard*, the keeper of the hall.",
  say="So every time you hear about the economy, remember: {beat:0.2} the word began as stewardship. {beat:0.4} And our English word steward comes from the Old English, stee-way-ard, {beat:0.15} the keeper of the hall.", gap=0.6)
L("o04", "OWL", "Now, a fascinating finding. Economists Daniel Kahneman, Jack Knetsch, and Richard Thaler found that the moment people feel something is *theirs*, even a simple coffee mug, they value it more and grip it tighter. It's called the \"endowment effect.\"",
  say="Now, a fascinating finding. {beat:0.3} Economists Daniel Kahneman, Jack Knetsch, and Richard Thaler found that the moment people feel something is theirs, {beat:0.15} even a simple coffee mug, {beat:0.15} they value it more and grip it tighter. {beat:0.3} It's called the endowment effect.", gap=0.6)
L("o05", "OWL", "Stewardship turns that instinct inside out. When you see your paycheck, your phone, your car, even your time, as *entrusted* rather than *owned*, you hold it with open hands: careful, but not clutching. The Dutch theologian and prime minister Abraham Kuyper put it unforgettably in 1880:",
  say="Stewardship turns that instinct inside out. {beat:0.4} When you see your paycheck, your phone, your car, even your time, as entrusted rather than owned, {beat:0.2} you hold it with open hands: {beat:0.2} careful, but not clutching. {beat:0.5} The Dutch theologian and prime minister Abraham Kyper put it unforgettably in eighteen eighty:", gap=0.6)
L("o06", "OWL", "\"There is not a square inch in the whole domain of our human existence over which Christ, who is Sovereign over all, does not cry: 'Mine!'\"",
  say="There is not a square inch in the whole domain of our human existence {beat:0.2} over which Christ, who is Sovereign over all, {beat:0.2} does not cry: {beat:0.3} Mine!", r=-8, gap=0.9)
L("o07", "OWL", "Oaks, try this: for one week, mentally relabel your bank account, your phone, and your calendar: \"Entrusted to me.\" Then notice what changes.",
  say="Oaks, try this: {beat:0.2} for one week, mentally relabel your bank account, your phone, and your calendar: {beat:0.2} Entrusted to me. {beat:0.4} Then notice what changes.", gap=0.8)
L("o08", "OWL", "And now... Sprouts! Here's your surprise! In Jesus' day, two little sparrows sold for one tiny coin. That's not much! But Jesus said not one sparrow falls to the ground without our Father knowing. So, Sammy... God's got His eye on you.",
  say="And now... {beat:0.3} Sprouts! Here's your surprise! {beat:0.3} In Jesus' day, two little sparrows sold for one tiny coin. {beat:0.2} That's not much! {beat:0.3} But Jesus said not one sparrow falls to the ground without our Father knowing. {beat:0.8} So, Sammy... {beat:0.3} God's got His eye on you.", r=2, gap=0.3)
H("o09", 2.6, sfx=[("blush_poof", 0.4)])  # Sammy blushes into a perfect ball

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.4, seg="Steward Challenge")  # fanfare + badge
L("k01", "HAZEL", "It's time for this week's Steward Challenge!", r=4, gap=0.4)
L("k02", "BENNY", "Here's the plan. When you pick up a toy, a book, or a coin this week, you'll ask: \"Who does this really belong to? And how would God want me to take care of it?\"",
  say="Here's the plan. {beat:0.3} When you pick up a toy, a book, or a coin this week, you'll ask: {beat:0.3} Who does this really belong to? {beat:0.3} And how would God want me to take care of it?", r=-4, gap=0.5)
L("k03", "HAZEL", "Then make your own \"Entrusted to Me\" labels with a grown-up and stick them on your piggy bank, your bookshelf, even your bedroom door. You'll find the label page in your Steward's Seed Journal, page one!",
  say="Then make your own, Entrusted to Me, labels with a grown-up, and stick them on your piggy bank, {beat:0.15} your bookshelf, {beat:0.15} even your bedroom door. {beat:0.3} You'll find the label page in your Steward's Seed Journal, page one!", gap=0.4)
L("k04", "SAMMY", "And I'm putting one on my scarf! And my beak.", say="And I'm putting one on my scarf! {beat:0.6} And my beak.", gap=0.7, sfx=[("tag", 2.2)])
H("k05", 1.8, sfx=[("tag", 0.6)])  # Benny slaps an ENTRUSTED TO ME label on Grandpa's shell; Grandpa slowly turns his head to read it
L("k06", "BENNY", "There! Now you're entrusted to me, Grandpa!", r=4, gap=0.3)
L("k07", "GRANDPA", "Well then, son... you'd better carry me home.", say="Well then, son... {beat:0.3} you'd better carry me home.", gap=0.3)
H("k08", 2.2, sfx=[("strain", 0.2), ("strain", 1.1)])  # Benny pushes, heaves, goggles fogging; Grandpa doesn't budge an inch
L("k09", "BENNY", "...I'll get a wagon.", say="I'll get a wagon.", r=-4, gap=0.7)

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.0, seg="Seed Recap", sfx=[("ding", 0.3)])
L("q01", "SAMMY", "Seed Recap! Let's see what you remember! Question one: Who owns everything in the whole world?",
  say="Seed Recap! Let's see what you remember! {beat:0.4} Question one: {beat:0.2} Who owns everything in the whole world?", sfx=[("acorn_pop", 2.6)], gap=0.2)
P("q02", 2.0, "Who owns everything?")
L("q03", "SAMMY", "God does! \"The earth is the LORD's!\"", say="God does! {beat:0.2} The earth is the Lord's!", sfx=[("correct", 0.0)], gap=0.6)
L("q04", "HAZEL", "Question two: What's a steward?", say="Question two: {beat:0.2} What's a steward?", sfx=[("acorn_pop", 0.0)], gap=0.2)
P("q05", 2.0, "What's a steward?")
L("q06", "HAZEL", "Someone trusted to take care of what belongs to someone else!", sfx=[("correct", 0.0)], gap=0.6)
L("q07", "BENNY", "Question three: What's a steward's number-one job?", say="Question three: {beat:0.2} What's a steward's number one job?", sfx=[("acorn_pop", 0.0)], gap=0.2)
P("q08", 2.0, "A steward's #1 job?")
L("q09", "BENNY", "Be FAITHFUL! Be trustworthy!", say="Be faithful! {beat:0.1} Be trustworthy!", sfx=[("correct", 0.0)], gap=0.7)
L("q10", "GRANDPA", "And here's a Seed for the Future: Tomorrow, Sammy tries to buy a seed cake with his favorite pebble. Will it work? Think about it... and we'll find out next time.",
  say="And here's a Seed for the Future: {beat:0.3} Tomorrow, Sammy tries to buy a seed cake with his favorite pebble. {beat:0.4} Will it work? {beat:0.4} Think about it... {beat:0.2} and we'll find out next time.", gap=0.6)

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 26.4, seg="Memory Verse Song")  # 11 bars at 100 BPM (audio built by songs.py)

# ───────────────────────── OPEN LOOP & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 1.8, seg="Next Time & Grown-Ups' Moment", sfx=[("shop_bell", 0.3), ("clack", 1.3)])
L("e01", "SAMMY", "One seed cake, please!", gap=0.5)
L("e02", "TURNIP", "Oh, Sammy dear... that's a rock.", say="Oh, Sammy dear... {beat:0.4} that's a rock.", gap=0.4)
L("e03", "SAMMY", "But it's my FAVORITE rock!", r=4, gap=0.9)
L("e04", "SAMMY", "Okay... so what IS money, anyway?!", say="Okay... {beat:0.3} so what is money, anyway?!", gap=0.3)
# NEXT TIME teaser (about 11 s): glimpses of Episode 2, "What Is Money, Anyway?"
H("e05", 1.3, sfx=[("pop", 0.1)])  # the NEXT TIME on LITTLE OAK banner swoops in
L("n01", "SAMMY", "Next time on Little Oak: Back Scratchers! Fox Bucks! And a very serious goose!",
  say="{r:-8 p:-2}Next time on Little Oak: {beat:0.3} {=}Back Scratchers! {beat:0.2} Fox Bucks! {beat:0.3} {r:-4 p:-4}And a very serious goose!", gap=0.2)  # glimpses: Benny's armful of scratchers; Felix cranking the press
L("n02", "GOOSE", "HONK! If it smells like a scam, it IS a scam!",
  say="{beat:0.35} If it smells like a scam, {beat:0.25} {r:-6 p:-2}it IS a scam!", sfx=[("honk", 0.0)], gap=0.4)  # glimpse: the Sheriff, a Fox Buck stuck on his beak
L("n02a", "SAMMY", "Will Little Oak fall for Felix's Fox Bucks?!", say="Will Little Oak fall for Felix's Fox Bucks?!", gap=0.3)
H("n03", 2.6, sfx=[("sparkle", 0.2)])  # TITLE: What Is Money, Anyway?  (Episode 2)
H("e06", 1.4)  # golden evening
L("e07", "GRANDPA", "Grown-ups, welcome to Little Oak. Over the episodes ahead, we hope to help your children learn to work, give, save, spend, invest, and build, all as faithful stewards of what belongs to God. If this has been a blessing to your family, subscribing and sharing it with a family from your church or school is a wonderful way to plant a seed. Little by little, faithful and true...",
  say="Grown-ups, welcome to Little Oak. {beat:0.4} Over the episodes ahead, we hope to help your children learn to work, give, save, spend, invest, and build, {beat:0.2} all as faithful stewards of what belongs to God. {beat:0.5} If this has been a blessing to your family, subscribing and sharing it with a family from your church or school is a wonderful way to plant a seed. {beat:0.6} Little by little, {beat:0.2} faithful and true...", gap=0.15)
L("e08", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── END ─────────────────────────
# ───────────────────────── SUNSET TAG ─────────────────────────
H("x00", 3.2, seg="Sunset Surprise", sfx=[("e1_tiptoe", 0.2), ("clack", 1.4), ("clack", 2.4)])  # sunset: Felix tiptoes in with an armful of fence sticks and plants them back, one by one
L("x01", "FELIX", "Bring it back by Friday... keep the glitter... Who SAYS that?", say="Bring it back by Friday... {beat:0.3} keep the glitter... {beat:0.4} Who says that?", fx="whisper", gap=0.4)
H("x02", 2.8, sfx=[("spin_swing", 1.4)])  # he spots Sammy's homemade swing. Looks left. Looks right. Sits. Swings. A tiny smile.
L("x03", "FELIX", "Hmm hm hmm... the earth is the Lord's...", say="Hmm hm hmm, hm hmm... {beat:0.2} the earth is the Lord's...", r=-6, gap=0.3)
H("x04", 1.0, sfx=[("freeze", 0.1)])  # he notices the camera. Freezes mid-swing.
L("x05", "FELIX", "What? ...It's on loan.", say="What? {beat:0.6} It's on loan.", gap=0.5)
H("x06", 1.6, sfx=[("thud", 0.3)])  # at the foot of the Old Oak, Grandpa steps into a knothole...
L("x07", "GRANDPA", "Wheeeee!", say="Wheeeeeee!", sfx=[("e1_slide_down", 0.0)], gap=0.1)
H("x08", 1.6, sfx=[("pop", 0.2), ("e1_rustle", 0.7)])  # ...whizzes down a spiral root-slide and pops out beside the swing, perfectly calm; Felix tumbles off into the leaves
L("x09", "GRANDPA", "Evening, Felix. Shortcut.", say="Evening, Felix. {beat:0.5} Shortcut.", r=-4, gap=1.0)

H("z00", 9.0, seg="End")  # pull back at sunset, mustard plant sways, oak-leaf logo
