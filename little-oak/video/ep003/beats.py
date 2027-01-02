"""Episode 3 beat sheet: "Good Servant, Terrible Master" (Money Is a Tool). Every spoken line, pause and visual hold,
in order. The hold comments are the animators' picture notes.

Each entry is one of:
  L(id, who, text, **opts)   a spoken line (text is the caption, verbatim from the script)
  H(id, secs, **opts)        a visual-only hold (action, transition, music moment)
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

Voice direction for this episode
  - The dream: the Coin Crows (three pompous crows wearing giant gold coins like medallions) are stuffy bank managers,
    never monsters. They boom in a big hall (fx 'thought' = hall reverb) and speak slowly and low; tiny Benny answers
    dry, fast and small. The unison lines are three crow voices together (the Head Crow leads, the other two sit behind).
  - Little Oak's characters are only animals, birds, fruits and vegetables. No human or Biblical person appears or
    speaks: in the Ring Window, Grandpa tells the Bible story and reads the Scripture, and the picture shows it in
    symbols (the road, footprints, a warm golden light, a money bag, open doors, shared bread), never figures or faces.
  - Benny's arc is in his voice: clipped and distracted in Act One ("Can't. Busy."), small and shaky with the fist,
    slow and wondering when it dawns on him, warm and unhurried in the apology and the prayer.
  - Sammy: bright and quick, then genuinely hurt (small, slower, lower) when Benny snaps; the hurt is played straight.
  - Scripture is read a touch slower and lower than the narration around it; the most tender words ("Then Jesus
    beholding him loved him") are the slowest in the episode. Comic beats get a pause before the punchline.
  - Additions to the script, for young viewers (all from the episode card's own words): the host reads the TOOL and
    MASTER word cards aloud (s13, s22); Grandpa names the Virtue Spotlight (r21); Sammy and Benny invite the viewer to
    open a hand and say the challenge words with them (k05-k06: the production and enactment effects, saying and doing
    something aloud makes it stick); a 2 s pause after Sammy's open-loop question (e07).

Fun pass (January 2027, STANDARDS.md §0; see the FUN FORMULA block in the script). Unchanged beats keep their ids (the
animation exists); new beats have letter suffixes (c00a, a20a, b08a...), and the new tag is x00-x05. The story now:
  - SHOCK OPEN (c00-c00c): frame one, tiny Benny is a window-washer scrubbing a coin as big as a barn door; the coin is
    the Head Crow's medallion. The dream then plays as before.
  - THE SMUDGE, told three times, the third flipped: "This one has a smudge" (a04); "It's BACK! It follows me
    EVERYWHERE!" (a17a, the fair clue); THE TWIST (b08a-b08g): Felix's thousand-percent cloth turns the coin into a
    mirror, and the smudge is Benny's own grumpy face. Payoff: Sammy's sticky wing leaves a print on Benny's cheek,
    "my favorite smudge" (b19d).
  - PARADOX: shiny coins, dull bean (the shinier his coins got, the grumpier he got). Fort Bean's security net catches
    its own guard (a20a); Felix's getaway sails round and round the ring moat, going nowhere (b13a-b13e).
  - Series gags: Grandpa's "Shortcut." up out of the moat (a21a-a21c) and, silently, out of a root at sunset (b25);
    Felix's Fast EXIT, by sea (b13a); Professor Hoot heckled by Benny's off-screen question (o02a-o02b); Benny's
    BEAN-iant engineering (Fort Bean, a20a).
  - Joyful laughter: the hammer in time-out (s18c-s18d); the sticky hug (b19e-b19f). Tag: the Coin Crows now work for
    Benny (x00-x05), the cold open turned round.
  - Laughter and "Uh-oh" are voiced lines; overlapping laughs use pre=-0.6. Deadpan lines (a20b, b13c, x04) sit
    in a music-free pocket (see score.py); the twist (b08e) is the episode's one dead-silent hold.

The beat ids are referenced by the score (score.py), the songs (songdefs.py) and the shot list (shots_*.js).
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz)   returning voices exactly as in Episodes 1-2
    "SAMMY": ("en-US-AnaNeural", 0, 0),
    "HAZEL": ("en-US-EmmaNeural", -6, 16),
    "BENNY": ("en-US-BrianNeural", -12, 14),
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),
    "FELIX": ("en-US-RogerNeural", 6, -2),
    "OWL": ("en-GB-HollieNeural", -4, -4),
    "BARNABY": ("en-CA-LiamNeural", -6, -10),      # Episode 2's beaver builder
    "GLITZ": ("en-US-AriaNeural", 12, 24),          # Episode 1's magpie (no longer heard here since the fun pass; kept in the voice table)
    # new in Episode 3: the COIN CROWS of Benny's dream. Three pompous, coin-hoarding CROWS (birds, not people, not coins)
    # who each wear a giant gold coin on a ribbon like a mayor's medallion and perch over tiny Benny like stuffy bank
    # managers, bossing him around: they are what his five coins have become in the dream (money acting as the boss).
    # Glossy blue-black feathers, puffed chests, half-closed haughty eyes. Comic, never scary. Voices: slow, low, booming.
    "CROW": ("en-US-ChristopherNeural", -10, -8),          # the HEAD CROW: biggest, most pompous, the largest medallion; a deep announcer's boom
    "CROW2": ("en-US-EricNeural", -4, -4),          # a fussy, persnickety crow with a monocle (dry and precise)
    "CROW3": ("en-AU-WilliamMultilingualNeural", -8, -8),     # the deepest, a heavy-set crow; heard only in the unison lines
}
ALL = ["SAMMY", "HAZEL", "BENNY", "GRANDPA"]
CROWS = "CROW+CROW2+CROW3"
# caption labels (timeline.py)
LABELS = {"OWL": "PROFESSOR HOOT", "GRANDPA": "GRANDPA MOSS", "CROW": "HEAD CROW", "CROW2": "COIN CROW",
          CROWS: "COIN CROWS", "SAMMY+BENNY": "SAMMY & BENNY"}

BEATS = []


def L(id, who, text, **o):
    BEATS.append(dict(kind="line", id=id, who=who, text=text, **o))


def H(id, secs, **o):
    BEATS.append(dict(kind="hold", id=id, dur=secs, **o))


def P(id, secs, prompt, **o):
    BEATS.append(dict(kind="pause", id=id, dur=secs, prompt=prompt, **o))


# ───────────────────────── COLD OPEN: the bossy-coin dream ─────────────────────────
# SHOCK OPEN: frame one is already mid-swing. No fade-in, no establishing shot.
H("c00", 0.8, seg="Cold Open", sfx=[("e3_squeegee", 0.0), ("e3_squeegee", 0.4)])
#   CHANGED (was the 3.6 s fade-in on the dream workshop). FRAME ONE: a gold coin as big as a barn door fills the screen,
#   gleaming in purple dream light, an oak leaf embossed on it. SQUEEEAK! Tiny BENNY swings across its face on a
#   window-washer's plank hung from two ropes, scrubbing in a blur with a big sponge; a bucket of suds swings under the
#   plank. (Second-watch clue: wherever his sponge goes, a little dark "smudge" in the gleam follows it. It is his own
#   reflection, frowning.)
L("c00a", "BENNY", "Scrub-a-dub-dub! Shine, shine, SHIIINE!", say="Scrub a dub dub! Shine, shine, shiiine!", r=12, p=6,
  sfx=[("e3_squeegee", 0.9), ("e3_squeegee", 1.4)], gap=0.1)  # NEW: the line lands at 0.8 s, singing while he scrubs
H("c00b", 2.5, sfx=[("e3_rope_spin", 0.1), ("e3_bucket_clonk", 0.9)])
#   NEW. WHOOSH: the plank swings out too far and spins Benny round its ropes like a propeller; he ends upside down with
#   the bucket on his head (hollow clonk, suds dripping), still scrubbing the air. Then the camera eases back... and
#   back: the giant coin is the MEDALLION on the puffed-out chest of the HEAD COIN CROW, perched high on the shelf of the
#   purple, crooked dream-workshop; tiny Benny dangles from its ribbon like a window-washer on a skyscraper. The other
#   two Coin Crows peer down, unimpressed. (Crows: stuffy bank managers, comic, never scary.)
H("c00c", 1.4, sfx=[("zip", 0.1), ("plop", 0.9)])
#   NEW. The Head Crow gives his ribbon a flick: the plank zips down it like a zip line and Benny lands, PLOP, on a soft
#   heap of polishing cloths in his lamp pool on the floor beside his five coins... and goes straight on scrubbing a coin
#   without missing a beat. (Ends on the existing wide of c01.)
L("c01", CROWS, "POLISH THE COINS! COUNT THEM AGAIN!", say="Polish the coins! {beat:0.35} Count them again!", fx="thought", r=-2, gap=0.25)
L("c02", "BENNY", "Yes, sir! Right away, sir! One... two...",
  say="Yes, sir! {beat:0.08} Right away, sir! {beat:0.25} {r:+4 p:+2}One... {beat:0.15} two...", r=10, p=4,
  sfx=[("e3_scrub", 0.1)], gap=0.2)
L("c03", "CROW2", "You missed a spot!", say="You missed {beat:0.05} a spot!", fx="thought", r=2, p=2, gap=0.15)  # the fussy crow at the back leans in, monocle glinting (second-watch clue: the "spot" his wing points at is Benny's reflection in the coin)
L("c04", "BENNY", "Sorry, sir!", r=14, p=8, sfx=[("e3_scrub", 0.5)], gap=0.3)
L("c05", "CROW", "And polish the edges! Coins have EDGES, you know!",
  say="And polish the edges! {beat:0.4} Coins have {beat:0.1} {r:-10 p:-4}edges, {beat:0.12} {=}you know!", fx="thought")
L("c06", "BENNY", "Edges! Yes, sir!", say="Edges! {beat:0.05} Yes, sir!", r=14, p=6, sfx=[("e3_scrub", 0.2)], gap=0.3)  # scrubbing the rim like a pencil sharpener
L("c07", "CROW", "And no more playing with that sparrow. Friends don't SHINE.",
  say="And no more playing with that sparrow. {beat:0.6} {r:-12 p:-4}Friends don't shine.", fx="thought", gap=0.35)
L("c08", "BENNY", "But Sammy's my best— ...yes, sir.",
  say="But Sammy's my best, {beat:1.0} {r:-16 p:-8 v:-5}yes, sir.", r=4, sfx=[("e3_loom", 0.95)], gap=0.4)  # the crows lean in closer on the pause, medallions swinging; Benny shrinks
H("c09", 3.4, sfx=[("e3_cloth_drop", 1.0)])
#   The march grinds to a halt. Benny stops scrubbing. He looks at the cloth in his hand... then slowly up at the crows.
L("c10", "BENNY", "Wait a second. Aren't YOU supposed to work for ME?",
  say="Wait a second. {beat:0.6} {r:-6 p:+2}Aren't YOU supposed to work... {beat:0.3} {r:+2 p:+10}for ME?", r=-6)
H("c11", 2.0, sfx=[("ting", 0.3), ("ting", 0.7)])  # the crows glance at each other (their medallions ting as they turn)
L("c12", CROWS, "HO HO HO!", say="Ho, ho, ho!", fx="thought", r=-6, p=-2, sfx=[("e3_rattle_shelves", 0.0)], gap=0.6)
#   a deep, rolling crow laugh, chests puffing, that rattles the shelves (jars jump, a screw spins off a shelf)
L("c13", "BENNY", "Okay. How did I get here? And how do I get OUT?!",
  say="{r:-6 p:-2}Okay. {beat:0.5} {=}How did I get here? {beat:0.4} {r:+8 p:+12}And how do I get OUT?!", gap=0.3)  # to camera, squashed under a crow's shadow
H("c14", 3.4, sfx=[("pop", 0.1)])  # ON-SCREEN: When did the coins become the BOSS?

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title")  # chant + swoop through Little Oak (audio built by songs.py)
H("t01", 3.2, sfx=[("e3_coin_roll", 0.0), ("e3_tap_stop", 2.0)])
#   episode title card: a coin rolls through the title letters with Benny chasing it; at the end Grandpa Moss's slow,
#   wrinkled tortoise foot gently stops it (a soft tap). TITLE: Good Servant, Terrible Master

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 4.6, seg="Act One: Benny's Big Polish", sfx=[("e3_birds", 0.0), ("e3_acorn_bounce", 1.4), ("e3_polish", 2.5)])
#   "THREE DAYS EARLIER." Bright daylight meadow; Little Oak kids play acorn-ball by the Old Oak. Off to one side, Benny
#   hunches on a stump over his five coins, polishing.
L("a01", "SAMMY", "Benny! We need one more for acorn-ball! You can be captain!",
  say="Benny! {beat:0.15} We need one more for acorn-ball! {beat:0.25} {r:+4 p:+8}You can be captain!", r=6, p=4, pre=0.4,
  sfx=[("flutter", -0.4)])  # swooping up with an acorn ball
L("a02", "BENNY", "Can't. Busy.", say="Can't. {beat:0.35} Busy.", r=-6, p=-6, sfx=[("e3_polish", 0.5)], gap=0.4)  # not looking up
L("a03", "SAMMY", "Busy doing what?", p=4, gap=0.25)
L("a04", "BENNY", "Polishing. This one has a smudge. Right... there.",
  say="Polishing. {beat:0.4} This one has a smudge. {beat:0.35} {r:-12 p:-2}Right... {beat:0.5} there.", r=-6,
  sfx=[("e3_polish", 3.3)], gap=0.45)
L("a05", "SAMMY", "I don't see anything.", say="{r:-6}I don't see... {beat:0.2} anything.", gap=0.35)  # squinting, beak almost touching
L("a06", "BENNY", "Exactly. Because I polished it.", say="Exactly. {beat:0.45} {r:-4 p:+4}Because I polished it.",
  sfx=[("glint", 0.4)], gap=0.6)
L("a07", "HAZEL", "Benny, you've counted those coins forty-seven times today.",
  say="Benny, {beat:0.2} you've counted those coins {beat:0.1} forty-seven times today.", r=-2,
  sfx=[("tap_pencil", 0.0)])  # walking up with her clipboard
L("a08", "BENNY", "Forty-eight. And now I have to start over. One...",
  say="Forty-eight. {beat:0.5} {r:-6 p:-2}And now I have to start over. {beat:0.45} {r:-10 p:-2}One...",
  sfx=[("ting", 3.6)], gap=0.4)
L("a09", "HAZEL", "What happened to your fourteen BEAN-iant ideas for making them grow?",
  say="What happened to your fourteen {beat:0.05} {p:+6}Beanyant ideas {beat:0.08} {=}for making them grow?")
L("a10", "BENNY", "No time! If I build something, I'd have to take my eyes off them!",
  say="No time! {beat:0.25} If I build something, {beat:0.1} {r:+6 p:+6}I'd have to take my eyes off them!", r=4)
H("a11", 3.2, sfx=[("glint", 1.4)])  # Sammy reaches a curious wingtip toward the shiniest coin... slowly...
L("a12", "BENNY", "DON'T TOUCH THEM! Your wings are sticky!", say="DON'T, touch them! {beat:0.15} Your wings are sticky!",
  r=6, p=-4, v=2, gap=0.0)
H("a13", 2.2, sfx=[("scratch", 0.0), ("e3_hush", 0.35)])  # record scratch; the music stops dead; everyone freezes. Sammy pulls his wing back; his feathers droop
L("a14", "SAMMY", "I just wanted to see. Never mind.", say="I just wanted to see. {beat:1.0} {r:-6 p:-4 v:-2}Never mind.",
  r=-12, p=-8, v=-1, gap=0.6)  # small; he means it
H("a15", 3.4, sfx=[("flutter", 0.3)])  # Sammy flutters away, low and slow. Benny barely notices; he is already polishing
L("a16", "HAZEL", "Benny, money's a go-between, remember? It's meant to go somewhere. Yours isn't going anywhere. Except around and around your stump.",
  say="Benny, {beat:0.2} money's a go-between, remember? {beat:0.45} It's meant to go somewhere. {beat:0.45} Yours isn't going anywhere. {beat:0.5} {r:-4 p:-2}Except around... {beat:0.1} and around... {beat:0.1} your stump.",
  r=-6, p=-2)  # gently; her paw traces a circle in the air
L("a17", "BENNY", "I'm not obsessed. I'm... diligent.", say="I'm not obsessed. {beat:0.55} I'm... {beat:0.5} {r:-8 p:+4}diligent.",
  sfx=[("e3_polish", 3.0)], gap=0.7)  # a dainty little polish on the last word
L("a17a", "BENNY", "The smudge is BACK! It follows me EVERYWHERE!",
  say="The smudge is back! {beat:0.3} {r:+6 p:+6}It follows me everywhere!", r=4,
  sfx=[("e3_polish", 0.2), ("swish", 1.9)], gap=0.5)
#   NEW (the smudge, second time: the fair clue). Nose to the coin, he scrubs; then he whips the coin behind his back and
#   peeks round at it: still there. In the gleam, the little dark shape is exactly where his face reflects, and it scowls
#   when he scowls. (Only Benny ever sees it: from anywhere else the coin just shines.)
H("a18", 3.4, sfx=[("e3_paddle", 0.6)])  # Hazel notices a thin ring of dew-water dug all the way round the stump; a beetle paddles across it on a leaf
L("a19", "HAZEL", "Benny. Did you dig a moat around your stump?", say="Benny. {beat:0.5} Did you dig a moat... {beat:0.25} around your stump?", r=-6, gap=0.5)
L("a20", "BENNY", "It's a vault. A vault needs a moat. INTRUDER!",
  say="It's a vault. {beat:0.3} A vault needs a moat. {beat:0.65} {r:+10 p:+14 v:+2}Intruder!", sfx=[("e3_alarm", 2.9)], gap=0.4)  # he spots the beetle
# ACT ONE SET-PIECE: Fort Bean's security system, and the guard it catches is Benny
H("a20a", 4.4, sfx=[("e3_vine", 0.0), ("e3_clang", 0.45), ("e3_chute", 0.9), ("sign_flip", 1.9), ("clack", 2.5),
                    ("e3_net", 3.4)])
#   NEW. ONE HELD WIDE SHOT of the stump, the camera easing along the chain (no cutting). Benny yanks a vine and his
#   security system goes off, link by link: CLANG, a tin-cap bell on a twig post; an acorn rolls down a bark-gutter chute,
#   tok-tok-tok, and knocks a lever; SPROING, a flag pops up: FORT BEAN, KEEP OUT; CLACK, a ruler drawbridge on the moat flips up
#   (the beetle glides calmly underneath it on his leaf). The last link: a leaf net hung in the branches drops, WHUMP...
#   right on top of Benny, who is scooped up and left dangling from a branch over his own stump, still hugging his coins.
L("a20b", "BENNY", "Nobody gets past Fort Bean.", say="Nobody gets past... {beat:0.2} Fort Bean.", r=-8, p=-4,
  sfx=[("e3_creak", 0.0)], gap=0.5)  # NEW: deadpan, from inside the net, swinging gently (the branch creaks)
L("a21", "HAZEL", "This is fine. Everything is fine.", say="{r:-6 p:-4}This is fine. {beat:0.5} Everything... {beat:0.2} is fine.",
  r=-6, p=-2, gap=0.8)  # to camera, deadpan, one eyelid twitching (if the net is in frame behind her, Benny swings in it)
H("a21a", 2.4, sfx=[("e3_bubbles", 0.0), ("e3_surface", 1.1)])
#   NEW (series gag: Grandpa's "Shortcut." Episode 1 showed his root-slide; today he comes up where no tortoise could
#   possibly fit). Blub... blub... bubbles rise in the thin little moat, and GRANDPA MOSS rises out of it like a
#   submarine: his head, his dripping spectacles, then his whole shell garden, a teacup balanced on his visor. He takes
#   the cup down, calm as Sunday.
L("a21b", "BENNY", "INTRUDER! ...Oh. Hi, Grandpa.", say="Intruder! {beat:0.6} {r:-8 p:-4}Oh. {beat:0.2} Hi, Grandpa.", r=6, p=8,
  gap=0.35)  # NEW: from the net, pointing; then sheepish
L("a21c", "GRANDPA", "Shortcut.", r=-4, sfx=[("e3_sip", 0.9)], gap=0.6)  # NEW: a slow sip of tea
H("a22", 3.8, sfx=[("e3_drip", 0.0), ("e3_shuffle", 0.4), ("plop", 1.5)])
#   CHANGED picture (was: Grandpa shuffles up). Grandpa wades up onto the island, dripping, and with one claw unhooks the
#   net: Benny plops gently back onto his stump. Then Grandpa takes a long, slow look at Benny... at the coins... and at
#   the empty spot where Sammy was.
L("a23", "GRANDPA", "Benny, son... whose coins are those?", say="Benny, son... {beat:0.55} whose coins are those?", r=-6, gap=0.55)
L("a24", "BENNY", "God's! Entrusted to me. That's why I have to guard them every second!",
  say="God's! {beat:0.15} Entrusted to me. {beat:0.5} {r:+6 p:+6}That's why I have to guard them every second!", r=2)
L("a25", "GRANDPA", "Mm-hmm. And tell me: are you looking after the coins... or are the coins looking after you?",
  say="Mm hmm. {beat:0.4} And tell me: {beat:0.3} are you looking after the coins... {beat:0.5} {r:-4 p:-2}or are the coins looking after you?",
  gap=0.4)
L("a26", "BENNY", "What's the difference?", r=-2, p=2, gap=0.7)
H("a27", 3.2, sfx=[("e3_yawn", 0.1), ("e3_dream_in", 1.6)])
#   Benny yawns hugely (he was up all night counting). His eyes droop. For a moment the purple dream flickers back:
#   the Coin Crows loom over him, medallions swinging...
L("a28", CROWS, "COUNT THEM AGAIN!", say="Count them again!", fx="thought", r=-2, gap=0.0)
H("a29", 1.1, sfx=[("e3_jolt", 0.05)])  # Benny jolts awake, goggles askew
L("a30", "BENNY", "AAH! Grandpa! I just had the worst dream! My coins were bossing me around!",
  say="Aah! {beat:0.3} Grandpa! {beat:0.1} I just had the worst dream! {beat:0.3} {r:+4 p:+6}My coins were bossing me around!", r=6, p=4)
L("a31", "GRANDPA", "Were they, now?", say="Were they now?", r=-8, p=-2, gap=0.4)
L("a32", "BENNY", "Are coins BAD? Should I throw them in the creek?!",
  say="Are coins bad? {beat:0.3} {r:+8 p:+8}Should I throw them in the creek?!", r=6, gap=0.1)
L("a33", "HAZEL", "NO!", r=6, p=10, v=1, gap=0.7)  # the saver, horrified, clutching her clipboard
L("a34", "GRANDPA", "Easy, now. Nobody's throwing anything in any creek. Sammy? Would you host the Seed Lab today?",
  say="Easy, now. {beat:0.35} Nobody's throwing anything in any creek. {beat:0.7} {r:+4 p:+6 v:+2}Sammy? {beat:0.35} {=}Would you host the Seed Lab today?",
  r=-4)  # chuckling; then calling up into the branches
L("a35", "SAMMY", "ME?! I'm the HOST?!", say="Me?! {beat:0.2} {r:+6 p:+10}I am the host?!", r=8, p=8,
  sfx=[("e3_leaves", 0.0)], gap=0.5)  # peeking down from a branch, instantly perky
H("a36", 1.6, sfx=[("e3_zoom", 0.1)])  # Sammy zooms down off the branch toward the Seed Lab (a leafy wipe)

# ───────────────────────── THE SEED LAB ─────────────────────────
H("s00", 2.6, seg="The Seed Lab: Hammer Time", sfx=[("lab_bubble", 0.2), ("bulbs", 1.0)])
#   (the grown-ups' Like/Subscribe/Share reminder starts here, s00 + 1.2 s) The Seed Lab. Sammy stands on an upturned acorn
#   cap behind the bench, wearing Hazel's spare safety goggles, which slide down over his whole face. BARNABY BEAVER has
#   brought his toolbox.
L("s01", "SAMMY", "Welcome to the Seed Lab! I'm your host, Sammy Sparrow! Today's experiment is...",
  say="{r:-4}Welcome to the Seed Lab! {beat:0.25} {=}I'm your host, {beat:0.1} {r:+4 p:+6}Sammy Sparrow! {beat:0.4} {=}Today's experiment is...",
  sfx=[("e3_goggles", 0.0)], gap=0.6)  # pushing the goggles up; they slide down again on the pause
L("s02", "SAMMY", "Grandpa, what's today's experiment?", say="Grandpa, {beat:0.1} what's today's experiment?",
  fx="whisper", r=-4, p=-2, gap=0.3)  # leaning sideways, out of the corner of his beak
L("s03", "GRANDPA", "Hammer.", fx="whisper", r=-10, gap=0.35)
L("s04", "SAMMY", "HAMMER!", r=6, p=10, v=1, sfx=[("ding", 0.1)], gap=0.4)
H("s05", 4.6, sfx=[("e3_boards", 0.15), ("hammer", 1.0), ("hammer", 1.5), ("hammer", 2.0), ("hammer", 2.5), ("e3_hop", 3.6)])
#   Barnaby sets a sturdy hammer on the bench beside a stack of cut boards and a small pane of window glass. A quick,
#   satisfying build (the four hammer taps land on the music's beats): a cozy birdhouse with a round door. Sammy gasps
#   and immediately hops inside.
L("s06", "SAMMY", "I live here now.", r=-10, p=-2, fx="offscreen", gap=0.65)  # from inside the birdhouse, one eye at the round door
L("s07", "GRANDPA", "Same hammer, Sammy. Now imagine somebody swinging it at that window.",
  say="Same hammer, Sammy. {beat:0.5} Now imagine {beat:0.1} somebody swinging it {beat:0.1} at that window.")
H("s08", 2.6, sfx=[("e3_imagine_crack", 0.9)])
#   The glass shimmers (dreamy ripple, soft-focus). Sammy covers his eyes. A tiny IMAGINED "crack": nothing actually breaks.
L("s09", "SAMMY", "So here's my question for YOU. Is the hammer good... or bad?",
  say="So here's my question {beat:0.08} {r:+4 p:+6}for YOU. {beat:0.45} {=}Is the hammer good... {beat:0.5} {r:-4 p:-2}or bad?")  # to camera
P("s10", 3.0, "Is the hammer good... or bad?")
L("s11", "SAMMY", "Lots of people think tools are either good or bad. But the hammer didn't decide anything! The person holding it decided!",
  say="Lots of people think tools are either good, {beat:0.05} or bad. {beat:0.45} {r:+4 p:+4}But the hammer didn't decide anything! {beat:0.35} {=}The person holding it... {beat:0.2} {r:-4 p:+4}decided!")
L("s12", "GRANDPA", "Money's the same. It's a tool. It can build a home, feed a family, help a neighbor... or it can be used to hurt. The hands and the heart decide.",
  say="Money's the same. {beat:0.3} It's a tool. {beat:0.5} It can build a home, {beat:0.1} feed a family, {beat:0.1} help a neighbor... {beat:0.45} {r:-6 p:-3}or it can be used to hurt. {beat:0.6} {=}{r:-6}The hands {beat:0.1} and the heart... {beat:0.2} decide.")
L("s13", "SAMMY", "TOOL: something that helps you do a job!", say="Tool! {beat:0.35} {r:-6}Something that helps you do a job!",
  sfx=[("badge", 0.0)], gap=0.3)  # VOCAB card: TOOL = something that helps you do a job (a hammer icon)
H("s14", 1.6)  # the TOOL card holds
L("s15", "SAMMY", "But Benny's dream... can a tool turn into a boss?",
  say="But Benny's dream... {beat:0.5} {r:-6 p:-2}can a tool turn into a boss?", gap=0.4)
L("s16", "GRANDPA", "Barnaby, what if your hammer started giving YOU orders?",
  say="Barnaby, {beat:0.2} what if your hammer {beat:0.1} started giving {r:+2 p:+4}YOU orders?")
L("s17", "BARNABY", "\"Hit everything! The table! The door! Your THUMB!\"",
  say="Hit everything! {beat:0.2} The table! {beat:0.12} The door! {beat:0.4} {r:+6 p:-2}Your thumb!", r=4, p=-14,
  sfx=[("e3_knock", 1.25), ("e3_knock", 1.95)], gap=0.4)  # as the hammer: he makes it hop on the bench like a puppet, in a gruff voice
L("s18", "BARNABY", "I'd put it in the toolbox and shut the lid, that's what.",
  say="I'd put it in the toolbox {beat:0.1} and shut the lid, {beat:0.3} {r:-6 p:-2}that's what.", sfx=[("e3_lid", 2.15)], gap=0.45)
H("s18a", 1.4, sfx=[("e3_knock", 0.15), ("e3_knock", 0.45), ("e3_knock", 0.75)])
#   NEW (the Seed Lab's chuckle). The shut toolbox rattles and hops on the bench: knock-knock-knock! from inside (the bossy
#   hammer wants out). Everyone stares at it.
L("s18b", "BARNABY", "Time-out, mister.", say="Time out, {beat:0.1} mister.", r=-6, p=-2, sfx=[("e3_pat", 0.2), ("e3_knock_small", 1.3)],
  gap=0.15)  # NEW: he pats the lid firmly, like a dad; one small, sulky knock from inside, then the box goes still
# JOYFUL LAUGHTER 1: the whole bench cracks up (Grandpa's shell garden shakes with his silent chuckle)
L("s18c", "SAMMY", "Ha ha ha ha!", say="Ha ha ha ha ha!", gap=0.0)  # NEW: laughing so hard he tips backwards off his acorn cap onto the soft bench mat, goggles over his face
L("s18d", "HAZEL", "Hee hee hee!", pre=-0.6, gap=0.5)  # NEW: behind her clipboard; Barnaby chuckles silently, slapping his tail on the floor
H("s19", 3.0, sfx=[("flip", 0.1), ("chalk", 0.8), ("chalk", 1.8)])
#   The chalkboard flips to two arrow diagrams (chalk doodles of Benny the bean, no people). TOP: a smiling Benny -> coin ->
#   little hearts (GOD & NEIGHBORS), label SERVANT. BOTTOM: a coin wearing a crown -> a tiny, tired Benny, label MASTER. (Top/bottom and shape carry the meaning, not colour.)
L("s20", "GRANDPA", "When money is a servant, it works for you, and you use it for God and for people. When money becomes a master, you start working for it.",
  say="When money is a servant, {beat:0.15} it works for you, {beat:0.15} and you use it for God {beat:0.05} and for people. {beat:0.6} {r:-6 p:-3}When money becomes a master, {beat:0.2} you start working for it.")
L("s21", "SAMMY", "MASTER: the boss who gives the orders!", say="Master! {beat:0.35} {r:-6}The boss who gives the orders!",
  sfx=[("badge", 0.0)], gap=0.3)  # VOCAB card: MASTER = the boss who gives the orders (a crown icon)
H("s22", 1.6)  # the MASTER card holds
L("s23", "SAMMY", "Like Benny's day! Hazel made a chart!", say="Like Benny's day! {beat:0.2} Hazel made a chart!", r=4, p=4,
  sfx=[("flip", 1.8)])
H("s24", 3.0, sfx=[("chalk", 0.2), ("pop", 1.0), ("pop", 1.5), ("pop", 2.0), ("pop", 2.5)])
#   Pie chart BENNY'S TUESDAY draws itself (24 hours): a huge gold slice "Counting & polishing: 6 hours"; "Worrying about
#   coins: 4 hours"; "Sleeping: 6 hours"; "Eating & chores: 8 hours"; two empty, dashed labels: "Friends: 0", "Building: 0".
L("s25", "SAMMY", "Six hours counting! Four hours worrying! Zero hours with friends! He's working for the coins!",
  say="Six hours counting! {beat:0.25} Four hours worrying! {beat:0.4} {r:-10 p:-4}Zero hours with friends! {beat:0.65} {=}{r:+4 p:+6}He's working for the coins!",
  sfx=[("e3_empty", 3.6)])
L("s26", "GRANDPA", "Mm-hmm. Those coins were supposed to serve Benny. Now let's count the rings.",
  say="Mm hmm. {beat:0.35} Those coins were supposed to serve Benny. {beat:0.6} Now... {beat:0.2} let's count the rings.", gap=0.4)

# ───────────────────────── THE RING WINDOW ─────────────────────────
H("r00", 3.4, seg="The Ring Window: The Young Man Who Walked Away", sfx=[("ripple", 0.4), ("ripple", 1.6), ("glow", 2.2)])
#   Grandpa touches the bark. Rings ripple outward. The knothole glows gold.
L("r01", "GRANDPA", "Some rings are wide, from good rainy years. Some are thin, from hard ones. Let's count back nearly two thousand years... to a dusty road in Judea.",
  say="Some rings are wide... {beat:0.1} from good rainy years. {beat:0.4} Some are thin, {beat:0.15} from hard ones. {beat:0.6} Let's count back {beat:0.1} nearly two thousand years... {beat:0.55} {r:-6 p:-2}to a dusty road in Judea.",
  r=-4, sfx=[("timesweep", 6.6)])
H("r02", 5.0, sfx=[("wind", 0.0), ("e3_run_sandals", 1.4), ("e3_kneel", 3.6)])
#   Told in symbols, no people or faces (watercolor and stained-glass light): a dusty road through olive trees in Judea,
#   morning. A warm golden light rests on the road. Quick running footprints appear in the dust, racing up the road toward
#   the light, and stop in a little puff of dust: two small hollows, as if someone knelt there.
L("r03", "GRANDPA", "A young man came running and knelt before Jesus. He asked, \"Good Master, what shall I do that I may inherit eternal life?\"",
  say="A young man came running, {beat:0.1} and knelt before Jesus. {beat:0.5} He asked, {beat:0.3} {r:-8 p:-2}Good Master, {beat:0.2} what shall I do {beat:0.1} that I may inherit eternal life?")
L("r04", "HAZEL", "He ran. He really wanted to know.", say="He ran. {beat:0.5} He really wanted to know.", fx="whisper",
  r=-10, p=-4, gap=0.45)
L("r05", "GRANDPA", "He did. He'd kept God's commandments since he was a boy. And then the Bible says something beautiful: \"Then Jesus beholding him loved him.\"",
  say="He did. {beat:0.4} He'd kept God's commandments since he was a boy. {beat:0.65} And then the Bible says something beautiful: {beat:0.6} {r:-16 p:-4}Then Jesus, {beat:0.2} beholding him, {beat:0.45} loved him.",
  gap=0.2)
H("r06", 5.0)  # the golden light on the road glows warmer and softer around the kneeling hollows, like a loving gaze; olive leaves still (no figures; hold at least 3 s; the strings bloom)
L("r07", "GRANDPA", "And Jesus said, \"One thing thou lackest: go thy way, sell whatsoever thou hast, and give to the poor, and thou shalt have treasure in heaven: and come, take up the cross, and follow me.\"",
  say="And Jesus said, {beat:0.4} {r:-8 p:-2}One thing thou lackest: {beat:0.45} go thy way, {beat:0.1} sell whatsoever thou hast, {beat:0.1} and give to the poor, {beat:0.35} and thou shalt have treasure in heaven: {beat:0.5} and come, {beat:0.2} take up the cross, {beat:0.25} and follow me.",
  gap=0.2)
H("r08", 6.0, sfx=[("e3_walk_away", 2.2)])
#   Beside the kneeling hollows sits a heavy, bulging money bag. Slowly, footprints walk AWAY down the road, the money bag
#   dragging a line in the dust beside them. Halfway, the prints turn and pause (one backward look: sad, not villainous),
#   then go on. The golden light stays on the road where it was, still shining, still waiting. No figures.
L("r09", "GRANDPA", "\"And he was sad at that saying, and went away grieved: for he had great possessions.\"",
  say="And he was sad at that saying, {beat:0.35} and went away grieved: {beat:0.5} {r:-6 p:-2}for he had great possessions.",
  r=-8, p=-2, gap=0.5)
L("r10", "SAMMY", "He had everything... and he walked away sad?", say="He had everything... {beat:0.55} and he walked away sad?",
  r=-12, p=-6, v=-1, gap=0.45)  # softly, almost to himself
L("r11", "GRANDPA", "Jesus wasn't taking away his joy, Sammy. He was offering the greatest treasure of all: Himself. But the young man's riches had become his master, and he couldn't let go.",
  say="Jesus wasn't taking away his joy, Sammy. {beat:0.45} He was offering the greatest treasure of all: {beat:0.5} {r:-6 p:-2}Himself. {beat:0.65} {=}But the young man's riches had become his master, {beat:0.25} {r:-6 p:-2}and he couldn't let go.",
  gap=0.45)
L("r12", "BENNY", "Does Jesus want everybody to sell everything?", r=-6, p=-2, pre=0.5,
  sfx=[("e3_leaves", -0.5)], gap=0.4)  # stepping out from behind a root; he's been listening all along
L("r13", "GRANDPA", "The Bible shows plenty of faithful people who owned things. But Jesus asks each of us the same question: who sits on the throne of your heart?",
  say="The Bible shows plenty of faithful people who owned things. {beat:0.5} But Jesus asks each of us the same question: {beat:0.55} {r:-6 p:-2}who sits on the throne {beat:0.1} of your heart?",
  gap=0.5)
L("r14", "GRANDPA", "Years later, a man named Barnabas, \"having land, sold it, and brought the money, and laid it at the apostles' feet.\"",
  say="Years later, {beat:0.15} a man named Barnabas, {beat:0.35} {r:-8 p:-2}having land, {beat:0.15} sold it, {beat:0.15} and brought the money, {beat:0.2} and laid it at the apostles' feet.",
  sfx=[("e3_coinbag", 7.4)])
H("r15", 5.0, sfx=[("clinks2", 0.3)])
#   Told in symbols, no people: a small field fades into a bag of money set down on a doorstep; the doors swing wide open
#   onto a long table under warm lamplight, loaves broken and shared, many cups, the bag's coins spilling out to every
#   place at the table.
L("r16", "GRANDPA", "Same kind of money. Different master. Barnabas held his money with open hands.",
  say="Same kind of money. {beat:0.45} Different master. {beat:0.65} {r:-4 p:-1}Barnabas held his money {beat:0.1} with open hands.",
  gap=0.4)
H("r17", 3.0, sfx=[("glow", 0.2), ("shimmer", 0.6)])
#   the memory verse glows in golden script: "No man can serve two masters: for either he will hate the one, and love the
#   other; or else he will hold to the one, and despise the other. Ye cannot serve God and mammon." Matthew 6:24
L("r18", "GRANDPA", "Jesus said, \"No man can serve two masters... Ye cannot serve God and mammon.\" Mammon means money and riches.",
  say="Jesus said, {beat:0.35} {r:-10 p:-3}No man can serve two masters... {beat:0.55} Ye cannot serve God {beat:0.1} and mammon. {beat:0.65} {=}Mammon means money and riches.",
  sfx=[("badge", 8.2)])  # VOCAB card on the last sentence: MAMMON = an old Bible word for money and riches
L("r19", "GRANDPA", "That means you can't have two bosses. Either God is in charge of your heart, or money is. And only God is a good Boss.",
  say="That means {beat:0.1} you can't have two bosses. {beat:0.45} Either God is in charge of your heart, {beat:0.2} or money is. {beat:0.65} {r:-6 p:-2}And only God {beat:0.1} is a good Boss.",
  gap=0.45)
H("r20", 2.2, sfx=[("badge", 0.3)])  # VIRTUE SPOTLIGHT: SELF-CONTROL (Benny's open hand with a small coin resting in the palm)
L("r21", "GRANDPA", "Self-control means holding money with open hands, so it never holds you.",
  say="Self-control {beat:0.15} means holding money with open hands, {beat:0.25} {r:-4 p:-2}so it never holds you.", r=-4, gap=0.6)

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 3.2, seg="Act Two: Open Hands", sfx=[("ripple", -0.7), ("e3_grip", 1.4)])
#   The Ring Window ripples closed. Benny's stump, late afternoon. He sits with all five coins squeezed in his fist. He looks at the fist. It trembles a
#   little from gripping so hard (close-up: knuckles, a glint between the fingers).
L("b01", "BENNY", "Open hands. Come on...", say="Open hands. {beat:1.0} {r:-6 p:-2}Come on...", r=-10, p=-4, v=-1,
  sfx=[("e3_grip", 1.3)], gap=0.5)  # to himself; his fingers won't budge
L("b02", "FELIX", "Psst! Bean! I couldn't help noticing a young bean of FINE taste and SHINY coins.",
  say="{v:-3}Pssst! {beat:0.1} Bean! {beat:0.35} {=}I couldn't help noticing {beat:0.1} a young bean of {r:-6 p:+4}fine taste... {beat:0.15} {=}and {r:-6 p:+6}shiny coins.",
  r=-2, sfx=[("e3_popup", -0.15)], pre=0.2)  # popping up beside the stump like a jack-in-the-box
L("b03", "FELIX", "May I present... the Golden Polishing Cloth! Makes coins one thousand percent shinier! Only two coins!",
  say="May I present... {beat:0.55} {r:-6 p:+6}the Golden Polishing Cloth. {beat:0.3} {=}{r:+4 p:+2}Makes coins one thousand percent shinier! {beat:0.35} {r:+8 p:+4}Only two coins!",
  sfx=[("sparkle", 1.3)])  # whips it out with a flourish; it glitters absurdly
L("b04", "BENNY", "One thousand percent...", say="One thousand... {beat:0.35} percent...", r=-16, p=-2, v=-1, gap=0.4)  # hypnotized
L("b05", "FELIX", "You'll polish faster! Count faster! You'll never have to leave your coins' side again!",
  say="You'll polish faster! {beat:0.15} Count faster! {beat:0.3} {r:-4 p:+4}You'll never have to leave your coins' side again!", r=4)
H("b06", 2.4)  # Benny's free hand drifts toward his pouch... closer... then freezes in mid-air
L("b07", "BENNY", "Wait. I'd spend two coins... so I could spend MORE time serving the other three?",
  say="Wait. {beat:0.55} I'd spend two coins... {beat:0.3} so I could spend MORE time... {beat:0.25} {r:-6 p:+2}serving the other three?", r=-4)
L("b08", "FELIX", "...When you say it like that, it sounds bad.", say="When you say it like that... {beat:0.35} {r:-6 p:-4}it sounds bad.",
  r=-4, p=-2, pre=0.8, gap=0.4)  # a long beat first; caught
# THE TWIST: Felix's thousand-percent cloth turns the coin into a mirror, and the smudge is Benny himself
H("b08a", 1.6, sfx=[("e3_zing", 0.1), ("e3_zing", 0.4), ("e3_zing", 0.7), ("glint", 1.1)])
#   NEW. Felix recovers in a flash: ZING-ZING-ZING! He buffs the coin peeking out of Benny's fist with the Golden Polishing
#   Cloth (absurd glitter flies) until it flashes like a mirror, then tilts Benny's fist up in front of Benny's face like a
#   hand mirror.
L("b08b", "FELIX", "Ta-da! You can see your FACE in it!", say="Ta-da! {beat:0.1} {r:-4 p:+4}You can see your face in it!", r=4, gap=0.3)  # NEW
L("b08c", "BENNY", "The smudge! It's still there! Right... there!",
  say="The smudge! {beat:0.2} It's still there! {beat:0.35} {r:-10}Right... {beat:0.4} there!", r=2,
  sfx=[("e3_polish", 2.5)], gap=1.0)
#   NEW. Nose to the coin, squinting; he rubs at it with his thumb, and in the mirror-bright coin a little grumpy face rubs
#   back. In the long gap: he frowns at it, it frowns back; he squints, it squints; he pulls a face, it pulls the same face.
L("b08d", "FELIX", "Kid... that's not a smudge. That's YOU.",
  say="Kid... {beat:0.3} that's not a smudge. {beat:0.4} {r:-6 p:-2}That's you.", r=-4, p=-2, gap=0.3)
#   NEW. Peering over Benny's shoulder; gently, for once (even Felix is a little sorry to say it)
H("b08e", 1.6, sfx=[("e3_twist", 0.0)])
#   NEW: THE TWIST. The music stops dead. Close on the mirror-bright coin: a tired, droopy-eyed, baggy, scowling little
#   bean face stares back, goggles askew. Benny blinks. It blinks.
L("b08f", "BENNY", "The smudge... is ME?", say="The smudge... {beat:0.5} {r:-8 p:-4}is me?", r=-10, p=-4, v=-1, gap=0.5)  # NEW: very small
L("b08g", "BENNY", "The shinier my coins got... the grumpier I got!",
  say="The shinier my coins got... {beat:0.35} {r:+4 p:+4}the grumpier I got!", r=-2, gap=0.35)  # NEW: the paradox, dawning
L("b09", "BENNY", "That's the dream! That's the bossy-coin dream!", say="That's the dream! {beat:0.2} {r:+6 p:+6}That's the bossy-coin dream!", r=4, p=2)
L("b10", "BENNY", "Nope. Coins, you work for ME.", say="Nope. {beat:0.45} Coins, {beat:0.2} {r:-4 p:-4}you work for ME.", r=-4, p=-2,
  sfx=[("e3_stand", 0.0)])  # standing up on the stump, chin up
L("b11", "BENNY", "Well, for God. And then me. You know what I mean.",
  say="{r:-4 p:+2}Well, {beat:0.1} for God. {beat:0.4} And then me. {beat:0.5} {r:+4 p:+4}You know what I mean.", gap=0.5)
H("b12", 4.8, sfx=[("e3_exhale", 2.0), ("glint", 3.6)])
#   THE KEY IMAGE. Slowly, Benny opens his fist, one finger at a time. The coins rest in his open palm, glinting. He breathes
#   out, as if he's set down a heavy backpack (shoulders drop, eyes close for a moment, a small smile).
L("b13", "FELIX", "Fine! But don't come crying to me when your coins are only nine hundred percent as shiny as they could be!",
  say="Fine! {beat:0.3} But don't come crying to me {beat:0.1} when your coins are only {beat:0.1} {r:+4 p:+4}nine hundred percent {beat:0.1} {=}as shiny as they could be!",
  r=4)  # backing away, still talking (CHANGED: sfx only; the whoosh is gone, because he no longer vanishes here: see b13a)
# FELIX'S FAST EXIT (series gag; Episode 1's was a wobbling unicycle): by sea, round and round the ring moat, going nowhere
L("b13a", "FELIX", "Felix's Fast EXIT... by SEA!", say="Felix's Fast Exit... {beat:0.3} {r:+6 p:+6}by sea!", r=4, sfx=[("sign_flip", 0.1)],
  gap=0.2)  # NEW: he flips the little sign on his cart from OPEN to CLOSED
H("b13b", 3.2, sfx=[("e3_splash", 0.2), ("e3_sail", 0.9), ("e3_toot", 1.4)])
#   NEW. SPLOOSH: he tips his cart upside down into the moat; it bobs up the right way as a little boat. Up goes the Golden
#   Polishing Cloth on his cane for a sail, a toot on a tiny brass horn, and he glides away, majestic, round the curve of
#   the moat and out of sight behind the stump... and straight back into view from the OTHER side, still waving grandly.
#   Round he goes again, slower; the beetle on its leaf overtakes him. Benny watches, his open hand still out.
L("b13c", "BENNY", "Mr. Fox? It's a circle.", say="Mr. Fox? {beat:0.3} It's a circle.", r=-4, gap=0.4)
#   NEW: kindly, not mocking, pointing the way out down the moat's little runoff stream. (Felix's getaway only goes round
#   and round, like Hazel's "around and around your stump": money that only goes in circles gets nowhere.)
L("b13d", "FELIX", "...I knew that. Thanks, kid.", say="I knew that. {beat:0.6} {r:-6 p:-2}Thanks, kid.", r=-4, p=-2, pre=0.3, gap=0.2)  # NEW
H("b13e", 1.8, sfx=[("e3_paddle", 0.1), ("wind", 0.7)])
#   NEW. Felix paddles off down the runoff stream with a sheepish wave. A gust snatches the Golden Polishing Cloth off his
#   cane and it flutters away over the trees (it lands in Benny's workshop: the mouse's blanket in z00).
H("b14", 3.6, sfx=[("e3_button", 0.4), ("e3_box", 1.2), ("whoosh", 1.9), ("e3_acorn_nudge", 3.0)])
#   Benny tucks the coins into his pouch, buttons it, and stores it in his workshop box. Then he runs for the meadow.
#   Sammy sits alone on the sideline, nudging an acorn with his foot.
L("b15", "BENNY", "Sammy.", r=-8, p=-2, v=-1, gap=0.7)  # out of breath; Sammy looks up
L("b16", "BENNY", "I'm sorry I snapped at you. You're not sticky. Okay, you're a little sticky. But you're my best friend, and that's worth way more than five coins.",
  say="I'm sorry I snapped at you. {beat:0.5} You're not sticky. {beat:0.7} {r:-4 p:+2}Okay, {beat:0.1} you're a little sticky. {beat:0.55} {=}{r:-6 p:-2}But you're my best friend, {beat:0.2} and that's worth way more than five coins.",
  r=-8, gap=0.45)  # sincere, unhurried
L("b17", "SAMMY", "More than FIVE coins?!", say="More than {r:+6 p:+10}five coins?!", r=4, p=6, gap=0.3)  # lighting up
L("b18", "BENNY", "More than five HUNDRED.", say="More than five... {beat:0.25} {r:+4 p:+6}hundred.", r=-4, gap=0.3)
L("b19", "SAMMY", "Hip-hip-HOORAY!", say="Hip hip, hooray!", r=6, sfx=[("e3_hug", 1.1)], gap=0.5)  # flinging himself into a hug
# JOYFUL LAUGHTER 2, and the smudge's payoff: the "sticky" wing leaves Benny a smudge he keeps
H("b19a", 1.6, sfx=[("e3_stretch", 0.3)])
#   NEW. They let go... and don't. Sammy's wing is stuck fast to Benny's cheek. They lean apart; the wing-tip stretches
#   like taffy...
L("b19b", "SAMMY", "Uh-oh.", pre=-0.7, r=-6, p=-2, gap=0.2)  # NEW
H("b19c", 1.4, sfx=[("e3_shloop", 0.1), ("e3_flop", 0.35)])
#   NEW. SHLOOP! They pop apart and tumble onto their backs in the soft grass. On Benny's cheek: a perfect, golden, sticky
#   sparrow-wing print. Sammy gasps and scrambles over to wipe it off. (The print stays on Benny's cheek for the rest of
#   Act Two and in the tag.)
L("b19d", "BENNY", "Leave it. It's my favorite smudge.", say="Leave it. {beat:0.4} {r:-4 p:+2}It's my favorite smudge.", r=-6,
  gap=0.3)  # NEW: stopping Sammy's wing, touching the wingprint, grinning (the boy who scrubbed every smudge now keeps one)
L("b19e", "BENNY", "Ha ha ha ha!", say="Ha ha ha ha ha!", gap=0.0)  # NEW: they look at each other... and burst out laughing, rolling in the grass
L("b19f", "SAMMY", "Hee hee hee hee!", pre=-0.6, gap=0.5)  # NEW
L("b20", "HAZEL", "Captain Bean! Your team's down by three!", say="Captain Bean! {beat:0.2} Your team's down by three!", r=4, p=4,
  pre=0.6, sfx=[("whistle", -0.55)])  # blowing a whistle
L("b21", "BENNY", "Then let's go!", r=8, p=6, gap=0.3)
H("b22", 7.0, sfx=[("e3_leafpile", 1.4), ("swoop", 3.4), ("tap_pencil", 5.2)])
#   Joyful montage (cuts every 1.5-2 s): Benny dives for the acorn ball, misses, lands in a leaf pile and comes up
#   laughing; Sammy zooms; Hazel keeps score in color-coded tallies.
H("b23", 3.0, sfx=[("e3_flop", 0.4)])  # sunset; the kids flop onto the grass, out of breath, looking up at the sky
L("b24", "BENNY", "My coins are still five. Same as this morning. But I feel lighter. Like I got something back.",
  say="My coins are still five. {beat:0.3} Same as this morning. {beat:0.65} {r:-4 p:+2}But I feel lighter. {beat:0.5} {r:-8 p:-2}Like I got something back.",
  r=-8, p=-2, gap=0.5)
L("b25", "GRANDPA", "Your heart, son. The coins never should've had it.", say="Your heart, son. {beat:0.55} {r:-6 p:-2}The coins never should've had it.",
  r=-8, pre=1.1, sfx=[("e3_root_pop", -0.9)], gap=0.5)
#   CHANGED picture and sfx (was: strolling up, eventually). POP: Grandpa's head rises out of a knothole in an Old Oak root
#   right beside the flopped kids' heads, teacup and all (a silent "shortcut": no word needed). A beat; the kids jump;
#   then he speaks, tender and unhurried.
L("b26", "BENNY", "And I'm done just guarding them. Money's a tool, right? Tools are for building. I'm gonna build something that helps people.",
  say="And I'm done just guarding them. {beat:0.4} Money's a tool, right? {beat:0.3} Tools are for building. {beat:0.5} {r:+4 p:+6}I'm gonna build something that helps people.")
L("b27", "GRANDPA", "Mm-hmm. Now that sounds like a servant at work. Shall we thank the Master?",
  say="Mm hmm. {beat:0.35} Now that sounds like a servant at work. {beat:0.55} {r:-4 p:-1}Shall we thank the Master?", gap=0.4)
L("b28", "BENNY", "Can I?", r=2, p=6, gap=0.6)  # sitting up; then he bows his head
L("b29", "BENNY", "God, You're my Master, not the coins. Help me keep my hands open. And thanks for Sammy. Even the sticky parts. Amen.",
  say="God, {beat:0.3} You're my Master, {beat:0.15} not the coins. {beat:0.55} Help me keep my hands open. {beat:0.65} And thanks for Sammy. {beat:0.5} {r:+2 p:+2}Even the sticky parts. {beat:0.45} Amen.",
  r=-10, p=-2, v=-1, gap=0.3)
L("b30", "SAMMY", "Amen!", r=4, p=4, gap=0.6)  # from the grass
H("b31", 3.2, sfx=[("e3_unfold", 0.3), ("sparkle", 1.6)])
#   Benny pulls a crumpled blueprint from inside his cap. We glimpse a sketch labeled "IDEA #9": a cup, some berries, and a
#   lot of question marks.

# ───────────────────────── THE OWL'S DEEP DIVE ─────────────────────────
H("o00", 2.8, seg="The Owl's Deep Dive: Good Servant, Bad Master", sfx=[("swoop", 0.2), ("e3_ladder", 0.9), ("pages", 1.9)])
#   Little Oak College Library. Professor Hoot lands on a ladder that rolls her along the shelves. Two journals fly to her wing.
L("o01", "OWL", "Hoo-hoo! Big kids and grown-ups, pull up a branch. Sprouts, don't wander off, because I've got an animal that uses tools.",
  say="Hoo hoo! {beat:0.3} Big kids and grown-ups, {beat:0.1} pull up a branch. {beat:0.4} {r:+4 p:+4}Sprouts, don't wander off, {beat:0.1} because I've got an animal {beat:0.05} that uses tools.")
L("o02", "OWL", "There's an old proverb, so old that nobody is sure who said it first: \"Money is a good servant but a bad master.\" Modern research suggests the proverb has a point.",
  say="There's an old proverb, {beat:0.1} so old that nobody is sure who said it first: {beat:0.35} {r:-6 p:-2}Money is a good servant, {beat:0.1} but a bad master. {beat:0.5} {=}Modern research suggests the proverb has a point.",
  sfx=[("pages", 0.1)])
L("o02a", "BENNY", "Ooh! Can my money make my BED?", say="Ooh! {beat:0.2} Can my money make my bed?", fx="offscreen", r=4,
  gap=0.3)  # NEW (the Deep Dive's chuckle; series gag: Benny heckles from off-screen, as in Episode 1's "I can't swim!")
L("o02b", "OWL", "Not that kind of servant, Benny.", say="Not that kind of servant, {beat:0.1} Benny.", r=-4, gap=0.45)
#   NEW: over her spectacles toward the voice, amused; a book she was holding gives a tiny shrug of its covers
L("o03", "OWL", "Psychologists Tim Kasser and Richard Ryan found that people who put financial success at the very center of their life goals tended to report lower well-being than people who prized relationships, personal growth, and community.",
  say="Psychologists Tim Kasser and Richard Ryan found {beat:0.15} that people who put financial success at the very center of their life goals {beat:0.2} tended to report lower well-being {beat:0.15} than people who prized relationships, {beat:0.08} personal growth, {beat:0.08} and community.")
H("o04", 2.0)  # SOURCE CARD: Kasser & Ryan, "A Dark Side of the American Dream," Journal of Personality and Social Psychology, 1993
L("o05", "OWL", "Two decades later, Helga Dittmar and colleagues pooled hundreds of samples in a meta-analysis, a study of studies.",
  say="Two decades later, {beat:0.1} Helga Dittmar and colleagues pooled hundreds of samples {beat:0.1} in a meta-analysis, {beat:0.2} {r:-4 p:+2}a study of studies.",
  sfx=[("pages", 0.1)])
L("o06", "OWL", "On average, the more materialistic people's values, the lower their well-being. The effect was modest, and correlation is not causation, but it was remarkably consistent.",
  say="On average, {beat:0.1} the more materialistic people's values, {beat:0.1} the lower their well-being. {beat:0.45} The effect was modest, {beat:0.15} and correlation is not causation, {beat:0.2} {r:-2 p:+2}but it was remarkably consistent.")
H("o07", 2.0)  # SOURCE CARD: Dittmar, Bond, Hurst & Kasser, "The Relationship Between Materialism and Personal Well-Being: A Meta-Analysis," JPSP, 2014
L("o08", "OWL", "Which brings us to a verse people often misquote. It doesn't say \"money is the root of all evil.\" It says, \"the love of money is the root of all evil,\" and the Greek can also be read \"a root of all kinds of evil.\"",
  say="Which brings us to a verse people often misquote. {beat:0.4} It doesn't say, {beat:0.1} money is the root of all evil. {beat:0.5} It says, {beat:0.2} {r:-6 p:-2}the love of money {beat:0.1} is the root of all evil, {beat:0.35} {=}and the Greek can also be read, {beat:0.15} a root of all kinds of evil.",
  sfx=[("e3_nope", 4.9), ("correct", 7.4)])  # the misquote appears and gets a gentle cross; "the LOVE of" is inserted with a caret
L("o09", "OWL", "Money is a tool. Loving it is the trap.", say="Money is a tool. {beat:0.45} {r:-6 p:-2}Loving it is the trap.",
  sfx=[("stamp", 2.4)], gap=0.5)
L("o10", "OWL", "Oaks, try this: look at your wallet or banking app and ask, \"If this vanished tomorrow, would my sense of who I am vanish with it?\" If that question frightens you, the servant may be becoming the master.",
  say="Oaks, {beat:0.15} try this: {beat:0.2} look at your wallet or banking app, {beat:0.15} and ask, {beat:0.25} {r:-6 p:-2}If this vanished tomorrow, {beat:0.15} would my sense of who I am {beat:0.1} vanish with it? {beat:0.5} {=}If that question frightens you, {beat:0.15} {r:-4 p:-2}the servant may be becoming the master.",
  gap=0.5)
L("o11", "OWL", "And now, Sprouts! Sea otters use rocks as tools to crack open shellfish.",
  say="And now, Sprouts! {beat:0.35} {=}Sea otters use rocks as tools {beat:0.1} to crack open shellfish.", r=-2, p=4)
H("o12", 3.4, sfx=[("e3_water", 0.0), ("e3_shell_tap", 1.0), ("e3_shell_tap", 1.6), ("e3_shell_tap", 2.2)])
#   An animated sea otter floats on its back in a kelp bed and taps a shell on its tummy with a rock: tap, tap, crack!
L("o13", "OWL", "Many even keep a favorite rock in a little pocket of loose skin under their arm!",
  say="Many even keep a favorite rock {beat:0.1} in a little pocket of loose skin {beat:0.1} {r:+2 p:+4}under their arm!")
L("o14", "OWL", "The otter uses the rock. The rock never, ever bosses the otter.",
  say="The otter uses the rock. {beat:0.45} {r:-4 p:+2}The rock never, {beat:0.1} ever {beat:0.1} bosses the otter.", gap=0.3)
H("o15", 2.4, sfx=[("e3_pat", 0.5), ("sparkle", 1.2)])  # the otter tucks the rock under its arm and gives it a pat

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.4, seg="Steward Challenge", sfx=[("badge", 0.4)])  # Sammy holds both wings out flat; Benny holds out an open hand
L("k01", "SAMMY", "Steward Challenge! This one's called \"Open Hands!\"", say="Steward Challenge! {beat:0.3} This one's called... {beat:0.25} {r:-4 p:+6}Open Hands!", r=2)
L("k02", "BENNY", "When you hold money this week, like an allowance, a gift, or a coin you find, open your hand flat and say, \"You're my tool, not my boss!\"",
  say="When you hold money this week, {beat:0.15} like an allowance, {beat:0.08} a gift, {beat:0.08} or a coin you find, {beat:0.3} open your hand flat, {beat:0.15} and say, {beat:0.2} {r:-4 p:+4}You're my tool, {beat:0.1} not my boss!")
L("k03", "BENNY", "Then think of one good thing it could do for God or for someone else.",
  say="Then think of one good thing it could do {beat:0.1} for God, {beat:0.08} or for someone else.", gap=0.3)
H("k04", 2.8)  # WHEN I hold money, I WILL open my hand and say, "You're my tool, not my boss!" (fist -> open hand icon)
L("k05", "SAMMY", "Let's try it right now! Open your hand flat, and say it with me!",
  say="Let's try it right now! {beat:0.3} Open your hand flat, {beat:0.2} and say it with me!", r=-2, p=4, gap=0.35)
L("k06", "SAMMY+BENNY", "You're my tool, not my boss!", say="You're my tool, {beat:0.25} not my boss!", r=-8, gap=0.5)  # both open their hands to camera, slow enough to join in
L("k07", "SAMMY", "Trace your open hand on page three of your Steward's Seed Journal, and with a grown-up, write your good idea inside it!",
  say="Trace your open hand on page three of your Steward's Seed Journal, {beat:0.2} and with a grown-up, {beat:0.1} write your good idea inside it!",
  sfx=[("e3_pencil", 0.6)])
L("k08", "BENNY", "And if you ever catch me polishing anything... stage an intervention.",
  say="And if you ever catch me polishing anything... {beat:0.5} {r:-6 p:-4}stage an intervention.", gap=0.5)

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.0, seg="Seed Recap", sfx=[("ding", 0.3)])  # the acorn board; Benny taps each acorn with a wrench
L("q01", "BENNY", "Seed Recap! Question one: Is money good or bad?", say="Seed Recap! {beat:0.3} Question one: {beat:0.15} Is money good, {beat:0.05} or bad?",
  sfx=[("e3_wrench", 1.2)])
P("q02", 2.0, "Good or bad?")
L("q03", "BENNY", "Trick question! It's a tool. The heart decides how it's used.",
  say="Trick question! {beat:0.3} It's a tool. {beat:0.3} The heart decides how it's used.", sfx=[("correct", 0.9)], gap=0.5)
L("q04", "BENNY", "Question two: Why did the young man walk away from Jesus so sad?",
  say="Question two: {beat:0.15} Why did the young man walk away from Jesus so sad?", sfx=[("e3_wrench", 0.2)])
P("q05", 2.0, "Why was he so sad?")
L("q06", "BENNY", "He had great possessions, and they'd become his master.", say="He had great possessions, {beat:0.15} and they'd become his master.",
  r=-4, sfx=[("correct", 0.0)], gap=0.5)
L("q07", "BENNY", "Question three: Finish Jesus' words. \"No man can serve two...\"",
  say="Question three: {beat:0.15} Finish Jesus' words. {beat:0.35} {r:-6}No man can serve two...", sfx=[("e3_wrench", 0.2)])
P("q08", 2.0, "No man can serve two...")
L("q09", "BENNY", "Masters!", r=-6, p=6, sfx=[("correct", 0.0)], gap=0.5)
L("q10", "BENNY", "And a Seed from the Past: Why wouldn't anyone trade with me for my Back Scratchers?",
  say="And a Seed from the Past: {beat:0.3} Why wouldn't anyone trade with me {beat:0.1} for my Back Scratchers?", sfx=[("e3_wrench", 0.2)])
P("q11", 2.0, "Why not?")
L("q12", "BENNY", "Barter only works when we BOTH want each other's stuff. Coins fixed it. Still a great product, though.",
  say="Barter only works when we BOTH want each other's stuff. {beat:0.3} Coins fixed it. {beat:0.65} {r:-6 p:-2}Still a great product, though.",
  sfx=[("correct", 0.0)], gap=0.6)

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 52.0, seg="Memory Verse Song")  # gospel-folk two-step in F, 108 BPM, 4/4, 92 beats (audio built by songs.py; see songdefs.py)

# ───────────────────────── OPEN LOOP & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 3.0, seg="Next Time & Grown-Ups' Moment", sfx=[("e3_frost", 0.2), ("e3_gust", 1.8)])
#   Dawn, a week later. Frost silvers every leaf in Little Oak. Sammy pops out of his nest and shivers. His red scarf has a
#   hole in it the size of an acorn.
L("e01", "SAMMY", "B-b-b-brrr! When did it get so COLD?", say="Bub-bub-bub, burr! {beat:0.35} When did it get so {r:-4 p:+6}cold?",
  r=-4, sfx=[("e3_chatter", 0.0)])
H("e02", 2.6, sfx=[("cart_squeal", 0.0), ("sparkle", 1.6)])
#   Down in the square, Felix's cart rolls in, draped in tinsel. On top glitters a new swing: SPARKLE SWING 2.0.
L("e03", "FELIX", "Sparkle Swing 2.0! New and improved! Still just ONE coin!",
  say="Sparkle Swing two point oh! {beat:0.2} New and improved! {beat:0.3} {r:-4 p:+4}Still just ONE coin!", r=2)
L("e04", "SAMMY", "Ooh! Shiny! ...Ooh. Cold.", say="{r:-20 p:+12}Ooh. {beat:0.1} {=}{p:+6}Shiny! {beat:1.4} {r:-20 p:-4}Ooh. {beat:0.4} {r:-10 p:-4}Cold.",
  sfx=[("sparkle", 0.1), ("e3_gust", 1.2), ("e3_chatter", 1.9)], gap=0.4)  # eyes sparkling; then a gust of wind, teeth chattering
H("e05", 2.6, sfx=[("glint", 0.3)])  # Sammy looks at his one coin... then at his holey scarf... then at the swing
L("e06", "SAMMY", "Cozy... or shiny?", say="Cozy... {beat:0.55} {r:+2 p:+6}or shiny?", r=-4, gap=0.1)  # to camera
P("e07", 2.0, "Cozy... or shiny?")
# NEXT TIME teaser (about 12 s): glimpses of Episode 4, "Needs vs. Wants: Cozy or Shiny?"
H("e08", 1.1, sfx=[("pop", 0.1)])  # the NEXT TIME on LITTLE OAK banner swoops in
L("n01", "SAMMY", "Next time on Little Oak... my scarf comes undone, and I've got one coin and two choices!",
  say="{r:-8 p:-2}Next time on Little Oak... {beat:0.25} {=}my scarf comes undone, {beat:0.1} {r:+4 p:+6}and I've got one coin {beat:0.05} and two choices!",
  gap=0.2)
#   CHANGED picture only (line unchanged). The glimpses show Episode 4's SITUATION, not its set-pieces (its cold open may
#   change in its own fun pass): glimpse 1 becomes Sammy shivering in the frost as a loose thread of his red scarf
#   unravels behind him (instead of the giant red yarn web); glimpse 2 (leaf shawl, one coin, scarf-or-swing chips) stays.
L("n02", "HAZEL", "Need... or want?", say="Need... {beat:0.35} Or... want?", r=-8, p=2, gap=0.25)  # glimpse: Hazel sorting baskets (house = NEED, star = WANT), holding up a scarf
L("n03a", "SAMMY", "Will I spend my ONLY coin?!", say="Will I spend my only coin?!", r=2, p=4, pre=0.3, gap=0.3)
#   NEW: the cliffhanger question (replaces Glitz's "Where's the SEAT?!", an Episode 4 gag). Glimpse: Sammy's wing hovers
#   over his one coin, a cozy red scarf on one side, the glittering Sparkle Swing 2.0 on the other; freeze on his wide eyes.
H("n04", 2.3, sfx=[("sparkle", 0.2)])  # TITLE: Needs vs. Wants: Cozy or Shiny?  (Episode 4)
H("e09", 1.8, sfx=[("e3_gust", 0.0)])  # Grandpa Moss on his bench beneath the Old Oak, frost on his shell garden
L("e10", "GRANDPA", "Grown-ups, our children are always watching how we hold our money: with clenched fists or open hands. These three certainly watch me.",
  say="Grown-ups, {beat:0.2} our children are always watching how we hold our money: {beat:0.3} with clenched fists, {beat:0.15} or open hands. {beat:0.55} {r:-2 p:+2}These three certainly watch me.",
  gap=0.45)  # Sammy, Hazel and Benny peek over the back of the bench
L("e11", "GRANDPA", "If this episode sparked a good conversation at your table, would you pass it along to a friend or your church family? That's how seeds get scattered. Little by little, faithful and true...",
  say="If this episode sparked a good conversation at your table, {beat:0.15} would you pass it along {beat:0.1} to a friend, {beat:0.08} or your church family? {beat:0.45} That's how seeds get scattered. {beat:0.55} {r:-6 p:-2}Little by little, {beat:0.15} faithful and true...",
  gap=0.25)
L("e12", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── SWEET DREAMS (the tag, after the Grown-Ups' Moment) ─────────────────────────
# The button gag: the cold open turned round. Same dream, same crows; this time the money works for Benny.
H("x00", 2.8, seg="Sweet Dreams", sfx=[("snore", 0.1), ("e3_dream_in", 0.8), ("hammer", 2.1)])
#   NEW. Dusk, Benny's workshop: Benny snoozes in a hammock, smiling, the golden wingprint still on his cheek. A shimmer
#   ripples in: his dream again, but warm and GOLD this time, not purple. The three Coin Crows, in acorn-cap hard hats and
#   tool belts, are hammering together a big wooden cup on stilts (IDEA #9, question marks chalked all over it), while
#   Benny, his normal size now, directs them from a blueprint.
L("x01", "BENNY", "A little to the left... Perfect!", say="A little to the left... {beat:0.3} {r:+4 p:+4}Perfect!", gap=0.3)  # NEW
L("x02", "CROW", "Yes, sir. Right away, sir.", say="Yes, sir. {beat:0.2} Right away, sir.", fx="thought", r=-6, p=-2,
  sfx=[("hammer", 0.3), ("hammer", 1.6)], gap=0.3)  # NEW: the Head Crow, hammering, grumbling (the cold open's "Yes, sir! Right away, sir!" turned round)
H("x03", 1.2, sfx=[("e3_polish", 0.35)])
#   NEW. Behind them, the fussy crow (monocle) sneaks a tiny cloth out from under his wing and gives his own medallion a
#   secret little polish...
L("x04", "BENNY", "I saw that.", r=-8, p=-2, gap=0.2)  # NEW: without even looking up from the blueprint
H("x05", 1.5, sfx=[("freeze", 0.0), ("e3_innocent", 0.3)])
#   NEW. The fussy crow freezes mid-polish, whips the cloth behind his back and whistles innocently at the ceiling; the
#   other two crows snicker into their wings. The gold dream dissolves back into the dusk workshop (z00).

# ───────────────────────── END ─────────────────────────
H("z00", 9.0, seg="End", sfx=[("e3_mouse_snore", 1.6)])
#   Benny's workshop at dusk (after the tag the dream dissolves back to it). The Golden Polishing Cloth that blew off
#   Felix's boat lies forgotten in a corner; a mouse is using it as a blanket (tiny snore). Fade to the Little Oak
#   oak-leaf logo. (Comment only: the picture is unchanged.)
