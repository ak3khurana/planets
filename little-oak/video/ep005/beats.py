"""Episode 5 beat sheet: "Scarcity: Why We Can't Have Everything". Every spoken line, pause and visual hold, in order.

Each entry is one of:
  L(id, who, text, **opts)   a spoken line (text is the caption, verbatim from the script)
  H(id, secs, **opts)        a visual-only hold (action, transition, music moment); the comment says what is on screen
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
  sfx    [(name, offset_seconds_from_line_start), ...]   (e5_* sounds are this episode's own: ep005/sfxdefs.py)

The beat ids are referenced by the score (score.py), the songs (songdefs.py) and the shot list (shots_*.js).

Voice direction. The episode is Hazel's: her lines carry the arc from brisk, proud planning, through a panic spiral
that speeds up and climbs until it cracks on "never enough", to a small, honest whisper ("Help me with the
'mostly'") and a too-bright cover-up the next morning. Grandpa is slower and lower than anyone, and slower and lower
still for Scripture (the widow's words, "Fear not", "the barrel of meal wasted not", Philippians 4:19). Mrs. Turnip
is warm and twinkly; Benny dry and kind; Sammy earnest and funny without knowing it; Felix oily and building;
Glitz and Glam breezy and offended. Comic beats get a held breath before the punchline ({beat}); reveals get a
beat before them; questions to the viewer are followed by a 2-3 s pause with the prompt on screen.

Continuity for the animators (Episodes 9 and 10 pay this off): the weeping willow, the big flat stone at the water's
edge, SEVEN hops counted with small on-screen numerals, the pinecone on top. The pinecone rolls into the creek
where only the audience sees it (b25-b26), and drifts past a sleeping frog in the End tag (z00).

Fun pass (January 2027, STANDARDS.md §0; see the FUN FORMULA block in the script). Unchanged beats keep their ids (the
animation exists); new beats have letter suffixes (a25a, b19a...) or new numbers (the Cold Open is now c10-c27, the
tag x00-x07). The old hushed burial flash-forward (c00-c09) and Felix's slink-off (b20) are removed. The story now:
  - SHOCK OPEN (c10-c27): frame one, SPLOOSH: Sammy wakes up planted in a flowerpot, nest and all, under Mrs.
    Turnip's watering can ("Who PLANTED me?!"). Benny's blueprint and Grandpa's teacup have vanished too. "It's a...
    VANISHER!" Grandpa: "Mm. Or a funny wind." Nobody listens.
  - ACT ONE SET-PIECE (a25a-a25e): Hazel's worry bubbles lift her off the ground like balloons, with Sammy and Benny
    dangling below ("You're worrying us UP!"), until Grandpa says "Pop one, Sammy." JOYFUL LAUGHTER 1 (a28a-a28c):
    "I'm a really good breather" finally makes Hazel giggle, and the three laugh together.
  - THE TWIST (b19a-b19j, about two-thirds through the story): the Vanisher is the WIND. A gust steals Felix's hat
    seconds after he warns Hazel about the Vanisher; the hat chase ends at a heap of leaves holding every lost thing.
    Clues: dry leaves in Sammy's nest (c12), the blueprint gone but the heavy wrench left (c16), Grandpa's "Or a funny
    wind" (c21), the leaf on Hazel's clipboard (a01a). JOYFUL LAUGHTER 2 (b19k-b19m): "We got robbed... by the WEATHER."
    The hat chase (b19d) is the Act Two set-piece: three grabs, and the third catches a butterfly instead.
  - RULE OF THREE: Felix's Fort-in-a-Box: "Unbreakable! Unpickable!" (b16), then "Unbreakable! Unpickable! And...
    WIND-PROOF!" and the wind takes it at once (b19p-b19q). Also the hat chase's three grabs (b19d) and the walk-home
    startles (b21).
  - IRONY / PARADOX: the one who hides it loses it. Hazel learns the wind carries off whatever sits ON the ground, so
    she hides her coins UNDER it (b19t-b19u)... and marks the spot with a pinecone, the wind's favourite kind of
    thing. The audience now knows exactly what the wind will do (b26). Felix's "wind-proof" box is the first thing the
    wind takes, and becomes his Fast EXIT (b19r).
  - Series gags, fresh punch: Grandpa's shortcut (down the Trading Post's drainpipe, then a sip from a teacup that
    isn't there, c17-c18); Episode 1's "Funny wind we've been having" comes back, and this time it's true (b19o);
    Felix's getaway vehicle (his own "wind-proof" box, lid up like a sail, b19q-b19r); Professor Hoot's notes blow
    away ("scarcity... of paperweights", o08a-o08b); Grandpa's late laugh, now a whole day late (x04).
  - GREAT ENDING: Hazel's honest prayer and the burial (her whisper "Nobody can see...", heard in the Episode 4
    teaser, now plays on the flat stone, b23a; "Pinecone... you're in charge.", b25a); next morning the
    friends dive for cover from a breeze ("It was a leaf.", b33a-b33d); Grandpa's long look. TAG "Better Late Than
    Never" (x00-x07), starring Grandpa and Sammy: Grandpa's slow laugh finally arrives, a whole day late.
  - Laughter is voiced ("Ha ha ha!"); overlapping laughs use pre=-0.6.
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz) -- the returning cast, exactly as in Episodes 1 and 2
    "SAMMY": ("en-US-AnaNeural", 0, 0),
    "HAZEL": ("en-US-EmmaNeural", -6, 16),
    "BENNY": ("en-US-BrianNeural", -12, 14),
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),
    "FELIX": ("en-US-RogerNeural", 6, -2),
    "OWL": ("en-GB-HollieNeural", -4, -4),
    "TURNIP": ("en-IE-EmilyNeural", -6, -6),
    "GLITZ": ("en-US-AriaNeural", 12, 24),     # the magpie vloggers, as in Episode 1
    "GLAM": ("en-US-JennyNeural", 12, 30),
    # No human beings and no Biblical people appear or speak (series rule: the cast is only animals, birds, fruits
    # and vegetables). Grandpa tells the story of Elijah and the widow of Zarephath with Scripture readings, and the
    # Ring Window shows only places, objects, animals and light: the dry brook, the ravens, the town gate, the bundle
    # of sticks, the flour barrel that never runs out, the little oil jar, the small loaf.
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
# Fun pass: the SHOCK OPEN replaces the old hushed burial flash-forward (c00-c09, removed). Frame one is already
# mid-SPLOOSH: no establishing shot. Set: outside the Trading Post (shop door and window, a window box, a drainpipe).
H("c10", 0.8, seg="Cold Open", sfx=[("e5_water", 0.0)])  # NEW: FRAME ONE, tight: Sammy fast asleep in his nest... and the nest is sitting in a clay flowerpot between two petunias; a watering can's spout is ALREADY pouring on his head, SPLOOSH; his eyes snap open
L("c11", "SAMMY", "GAAAH! Who PLANTED me?!", say="Gaaaah! {beat:0.2} {r:+6 p:+10}Who planted me?!",
  r=8, p=10, gap=0.2)  # NEW: bolt upright, dripping, a petunia flopped over his head like a sun hat (the line lands inside the first two seconds)
H("c12", 2.0, sfx=[("e5_shake", 0.3)])  # NEW: pull back: the flowerpot sits in the window box outside the Trading Post; Mrs. Turnip, watering can still tilted, mouth a perfect O; Sammy shakes himself dry like a puppy and sprinkles her spectacles; CLUE: crinkly brown leaves are tangled all through his nest
L("c13", "TURNIP", "Oh my stars! Sammy! I thought you were a petunia!",
  say="Oh my stars! {beat:0.3} Sammy! {beat:0.3} {r:-2 p:+4}I thought you were a petunia!", r=4, p=2)  # NEW: flustered, polishing her spectacles on her apron
L("c14", "SAMMY", "How did my whole NEST get into a FLOWERPOT?!",
  say="How did my whole nest {beat:0.1} get into a flowerpot?!", r=6, p=8, gap=0.3)  # NEW: hugging the pot's rim, baffled; the petunia still on his head
H("c15", 1.2, sfx=[("skid", 0.5)])  # NEW: Benny hurries up the lane and skids to a stop, holding up a big iron wrench
L("c16", "BENNY", "My blueprint's gone! I weighed it down with my wrench... and the wrench is still here!",
  say="My blueprint's gone! {beat:0.35} I weighed it down with my wrench... {beat:0.45} {r:+4 p:+8}and the wrench is still here!",
  r=-2)  # NEW: baffled, waggling the heavy wrench; CLUE: the heavy thing stayed, the paper flew
H("c17", 2.2, sfx=[("rattle", 0.05), ("e5_slide", 0.45), ("pop", 1.15), ("e5_airsip", 1.6)])  # NEW: GRANDPA'S SHORTCUT: something rattles down the Trading Post's drainpipe and Grandpa Moss pops out of the narrow spout like a cork (a giant tortoise from a tiny pipe), POP, lands neatly on the doormat, raises his hand to sip his tea... there is no teacup in it; he sips air
L("c18", "GRANDPA", "Shortcut. ...Hm. Has anyone seen my teacup?",
  say="Shortcut. {beat:0.9} {r:-4 p:-2}Hm. {beat:0.4} {=}Has anyone seen my teacup?", r=-10, p=-3, gap=0.4)  # NEW: pleased with himself; then he looks down at his empty hand
L("c19", "SAMMY", "Things are vanishing all over Little Oak! It's a... VANISHER!",
  say="Things are vanishing all over Little Oak! {beat:0.35} It's a... {beat:0.5} {r:+6 p:+10}Vanisher!", r=6, p=6, gap=0.1)  # NEW: eyes huge; the petunia slides down over one eye
H("c20", 1.4, sfx=[("gasp_swoosh", 0.05)])  # NEW: DUN-DUN-DUNNN (music sting): Sammy and Benny clutch each other; Mrs. Turnip hugs her watering can; quick push in on their faces
L("c21", "GRANDPA", "Mm. Or a funny wind.", say="Mm. {beat:0.35} Or a funny wind.", r=-12, p=-3, pre=0.1, gap=0.15)  # NEW: mild and reasonable, to nobody in particular; CLUE: nobody listens
L("c22", "SAMMY+BENNY", "A VANISHER!", say="A Vanisher!", r=4, p=6, gap=0.2)  # NEW: together, ignoring him completely; Grandpa shrugs
H("c23", 1.0, sfx=[("skid", 0.3)])  # NEW: Hazel skids in, dark circles under her eyes, clipboard under one arm
L("c24", "HAZEL", "A Vanisher?! My COINS!", say="A Vanisher?! {beat:0.3} {r:+8 p:+10}My coins!", r=6, p=8, gap=0.2)  # NEW: panic; she tears open her little pouch
H("c25", 1.3, sfx=[("clinks2", 0.35)])  # NEW: two coins tumble into her paw; she counts them with one finger
L("c26", "HAZEL", "Phew. Still two. ONLY two... but still two.",
  say="Phew. {beat:0.35} Still two. {beat:0.5} {r:-8 p:-4}Only two... {beat:0.35} {=}but still two.", r=-2, gap=0.4)  # NEW: relief; then the old sinking feeling; then brave
H("c27", 3.0, sfx=[("pop", 0.2)])  # NEW: ON-SCREEN TEXT: Who is the VANISHER... and how will Hazel keep her coins safe? (a dry leaf tumbles along the bottom of the frame; nobody notices)

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title")  # chant + swoop through Little Oak (audio built by songs.py 'title')
H("t01", 3.2, sfx=[("e5_scribble", 0.1), ("e5_letterfall", 1.6)])  # episode title card SCARCITY: Why We Can't Have Everything; Hazel crams every letter onto one clipboard, and the "W" falls off the edge

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 4.2, seg="Act One: Six Coins of Plans", sfx=[("e5_birds", 0.0)])  # morning beneath the Old Oak; Sammy flutters down and Benny strolls up; they lean in over Hazel's shoulder
H("a01", 2.6, sfx=[("tap_pencil", 1.2)])  # close on Hazel: dark circles under her eyes, pencil smudges on her nose, a clipboard with three columns; she taps it, ready to present
H("a01a", 1.4, sfx=[("e5_rustle", 0.1), ("e5_leaf", 0.55)])  # NEW: CLUE: a breeze ruffles her pages and a dry leaf lands right on column two; Hazel flicks it off without looking
L("a02", "HAZEL", "Twenty-eight days until the Harvest Fair, and I have a plan. Three plans.",
  say="Twenty-eight days until the Harvest Fair, {beat:0.2} and I have a plan. {beat:0.5} {r:+4 p:+6}Three plans.", gap=0.57)  # brisk and proud, a little over-tired
L("a03", "HAZEL", "Column one: fabric for a costume in the Harvest Parade. Two coins.",
  say="Column one: {beat:0.2} fabric for a costume in the Harvest Parade. {beat:0.4} {r:-6 p:-2}Two coins.", sfx=[("pop", 0.1)], gap=0.52)  # each "Two coins." lands like a tally mark
L("a04", "HAZEL", "Column two: a thank-you gift for Grandpa. Two coins.",
  say="Column two: {beat:0.2} a thank-you gift for Grandpa. {beat:0.4} {r:-6 p:-2}Two coins.", sfx=[("pop", 0.1)], gap=0.52)
L("a05", "HAZEL", "Column three: wildflower seeds to plant all around the Old Oak. Two coins.",
  say="Column three: {beat:0.2} wild flower seeds to plant all around the Old Oak. {beat:0.4} {r:-6 p:-2}Two coins.", sfx=[("pop", 0.1)], gap=0.32)
H("a06", 2.6, sfx=[("ting", 0.3)])  # the whole clipboard: three columns, 2 + 2 + 2 = 6 COINS (costume, gift, seeds, each with a little coin icon)
L("a07", "SAMMY", "Wait. You want to buy Grandpa a present... with Grandpa's money?",
  say="Wait. {beat:0.45} You want to buy Grandpa a present... {beat:0.5} {r:-4 p:+8}with Grandpa's money?", gap=0.47)  # puzzled, head tilted
L("a08", "HAZEL", "It's the thought that counts!", r=8, p=8, gap=0.52)  # quick, chirpy, defensive
L("a09", "SAMMY", "That's like the library book checking itself out... to the library.",
  say="That's like the library book checking itself out... {beat:0.55} {r:-6 p:-2}to the library.", gap=0.42)  # innocent and earnest: he means it
L("a10", "HAZEL", "...Okay, that one's awkward.", say="Okay. {beat:0.4} That one's awkward.", r=-6, p=-4, pre=1.0, gap=0.42)  # a beat; deflated
L("a11", "GRANDPA", "(chuckles)", say="Heh heh heh.", r=-16, p=-4, pre=1.4, gap=0.8)  # the camera finds Grandpa Moss on his bench, where he's been listening the whole time; he chuckles
L("a12", "GRANDPA", "Hazel, those coins are yours to steward. Use them the way a wise steward would. I'm just curious what you'll choose.",
  say="Hazel, {beat:0.3} those coins are yours to steward. {beat:0.5} Use them the way a wise steward would. {beat:0.6} {r:-4 p:+2}I'm just curious what you'll choose.",
  gap=0.42)  # warm, amused, unhurried
H("a13", 1.4)  # Hazel looks down at the two coins in her paw, then back at the clipboard
L("a14", "BENNY", "Are any of them needs? Like Sammy's scarf?", say="Are any of them needs? {beat:0.35} Like Sammy's scarf?", r=-2, pre=0.3, gap=0.47)  # helpful, thinking it through
L("a15", "HAZEL", "No! They're all GOOD wants. That's what makes it so hard!",
  say="No! {beat:0.2} They're all good wants. {beat:0.35} {r:+6 p:+8}That's what makes it so hard!", gap=0.52)  # exasperated, close to a wail
L("a16", "SAMMY", "So... how many coins do you have?", say="So... {beat:0.35} how many coins do you have?", r=-4, gap=0.57)  # gently
L("a17", "HAZEL", "Two. Six coins of plans... and two coins of coins.",
  say="{r:-8 p:-4}Two. {beat:0.7} {=}Six coins of plans... {beat:0.5} {r:-8 p:-4}and two coins of coins.",
  sfx=[("clinks2", 0.05)], gap=0.32)  # she holds up two coins; flat, rueful
H("a18", 2.6, sfx=[("glint", 0.3)])  # the two coins glint in her paw beside the clipboard: 6 COINS OF PLANS next to 2 COINS
L("a19", "SAMMY", "Can't you just get more?", r=4, p=6, gap=0.47)  # bright idea!
L("a20", "BENNY", "Like Felix's Fox Bucks?", r=-2, p=2, gap=0.17)
H("a21", 1.6, sfx=[("e5_shudder", 0.15)])  # Sammy shudders, every feather on end
L("a22", "BENNY", "Yeah. No.", say="Yeah. {beat:0.35} No.", r=-8, p=-4, gap=0.5)  # deadpan
H("a23", 2.8, sfx=[("e5_scribble", 0.0), ("pop", 1.3), ("pop", 1.9), ("pop", 2.3)])  # Hazel's pencil starts moving faster; tiny thought bubbles pop up around her head
L("a24", "HAZEL", "If I pick the costume, I won't have a gift. If I pick the gift, I won't have the seeds. If I pick the seeds, everyone in the parade will have a costume except me. What if I pick WRONG? What if I need the coins later? What if there's just... never enough?",
  say="If I pick the costume, {beat:0.08} I won't have a gift. {beat:0.2} {r:+6 p:+3}If I pick the gift, {beat:0.05} I won't have the seeds. {beat:0.15} {r:+12 p:+6}If I pick the seeds, {beat:0.05} everyone in the parade will have a costume except me. {beat:0.12} {r:+20 p:+11}What if I pick wrong? {beat:0.08} {r:+28 p:+15}What if I need the coins later? {beat:0.08} {r:+32 p:+18}What if there's just... {beat:0.85} {r:-14 p:-4}never enough?",
  sfx=[("e5_bubbles", 0.4)], gap=0.22)  # faster and faster, higher and higher, the bubbles crowding in; then the last two words small and scared
H("a25", 2.2)  # the bubbles jam together around her head; she freezes, eyes wide
H("a25a", 3.6, sfx=[("e5_float", 0.2)])  # NEW: ACT ONE SET-PIECE: the worry bubbles keep multiplying... and LIFT: Hazel rises off the grass like a bunch of balloons; Sammy grabs her tail and floats up too; Benny grabs Sammy's feet; all three drift up past Grandpa's bench, legs dangling
L("a25b", "SAMMY", "Hazel! You're worrying us UP!", say="Hazel! {beat:0.3} {r:+6 p:+10}You're worrying us up!", r=6, p=8, gap=0.2)  # NEW: dangling, feet kicking, looking down at the ground getting smaller
L("a25c", "GRANDPA", "Pop one, Sammy.", r=-14, p=-3, pre=0.3, gap=0.2)  # NEW: calm as a pond, from his bench, not even getting up
H("a25d", 3.0, sfx=[("pop", 0.2), ("pop", 0.9), ("pop", 1.2), ("pop", 1.45), ("pop", 1.65), ("e5_flump", 2.3)])  # NEW: Sammy pecks one bubble: POP; the rest go pop-pop-pop-pop in a chain; all three drop softly back onto the clover, FLUMP: a heap of tail and feathers, Benny at the bottom, nobody hurt
L("a25e", "BENNY", "...Okay. New plan.", say="Okay. {beat:0.4} New plan.", fx="muffled", r=-10, p=-4, pre=0.3, gap=0.5)  # NEW: deadpan, from the bottom of the heap (only his feet stick out); Hazel rolls off, sits up and reaches for her paper bag (a26)
H("a26", 4.4, sfx=[("e5_bag", 0.2)])  # she breathes into a paper bag: it inflates and deflates, twice
L("a27", "HAZEL", "Okay, okay, okay, okay. Deep breath, Hazel.",
  say="Okay, okay, okay, okay. {beat:0.6} Deep breath, Hazel.",
  r=-2, sfx=[("e5_breath", 4.3)], gap=1.8)  # talking herself down; then the breath, in and out
L("a28", "SAMMY", "Want me to breathe for you? I'm a really good breather.",
  say="Want me to breathe for you? {beat:0.45} {r:+4 p:+6}I'm a really good breather.", gap=0.7)  # sincere, generous
L("a28a", "HAZEL", "Pfff... hee hee hee!", say="Pfff... {beat:0.3} hee hee hee hee!", r=4, p=8, pre=0.3, gap=0.0)  # NEW: JOYFUL LAUGHTER 1: she tries to keep a straight face behind the paper bag, and can't; the first giggle of her whole week
L("a28b", "SAMMY", "Ha ha ha ha!", say="Ha ha ha ha ha!", pre=-0.6, gap=0.0)  # NEW: so pleased he made her laugh that he laughs too, toppling backwards into the clover
L("a28c", "BENNY", "Heh heh heh! Ha ha!", say="Heh heh heh! {beat:0.2} Ha ha ha!", pre=-0.8, gap=0.7)  # NEW: Benny joins in; the three of them laughing together on the grass; Grandpa smiles on his bench
L("a29", "GRANDPA", "Hazel. What you're feeling has a name. And the wisest person I know about \"not enough\" runs the Trading Post. Let's go see Tilly.",
  say="Hazel. {beat:0.6} What you're feeling has a name. {beat:0.55} And the wisest person I know about not enough... {beat:0.25} runs the Trading Post. {beat:0.5} {r:+2 p:+2}Let's go see Tilly.",
  r=-6, p=-2, gap=0.42)  # gently, a hand on her shoulder
H("a30", 6.4, sfx=[("e5_creak", 0.3), ("e5_creak", 1.9), ("e5_steps", 4.0)])  # Grandpa rises from his bench... very... slowly, while the kids wait (and wait); then off they all go down the lane to the Trading Post

# ───────────────────────── THE SEED LAB ─────────────────────────
H("s00", 2.6, seg="The Seed Lab: Ten Acorns, Fifteen Wants", sfx=[("lab_bubble", 0.2), ("bulbs", 0.9)])  # the Seed Lab (grown-ups' reminder pill appears now, 7 s): Mrs. Tilly Turnip behind the bench in her apron, beaming, a small shop shelf beside her; Benny assists; on the table a neat row of 10 acorns and a fan of 15 picture cards (kite, book, seed cake, drum, paint set...)
L("s01", "TURNIP", "Welcome to the Seed Lab, dears! I've run a store for thirty years, so I know a thing or two about \"not enough.\"",
  say="Welcome to the Seed Lab, dears! {beat:0.4} I've run a store for thirty years, so I know a thing or two about... {beat:0.3} not enough.", r=2)  # warm and twinkly
L("s02", "BENNY", "Our experiment: here are ten acorns. That's Hazel's money. And here are fifteen wants. Every want costs one acorn.",
  say="Our experiment: {beat:0.3} here are ten acorns. {beat:0.2} That's Hazel's money. {beat:0.45} And here are fifteen wants. {beat:0.35} {r:-4 p:+2}Every want costs one acorn.",
  sfx=[("acorn_pop", 1.5), ("e5_cards", 4.4)])
L("s03", "TURNIP", "So, before we start: can Hazel buy all fifteen?",
  say="So, {beat:0.15} before we start: {beat:0.35} {r:+2 p:+4}can Hazel buy all fifteen?", gap=0.2)  # leaning to camera
P("s04", 3.0, "Can she buy all fifteen?")
L("s05", "TURNIP", "Lots of folks think, \"If I just plan hard enough, I can fit everything in.\" Watch.",
  say="Lots of folks think, {beat:0.15} {r:+6 p:+6}If I just plan hard enough, {beat:0.1} I can fit everything in. {beat:0.45} {=}{r:-6 p:-2}Watch.", gap=0.2)
H("s06", 4.8, sfx=[("acorn_pop", 0.2 + .34 * k) for k in range(10)] + [("e5_runout", 3.85)])  # Hazel slides an acorn onto each card: kite, book, seed cake, drum... the acorns run out at ten; five cards left
L("s07", "HAZEL", "Five left over. What if I stack the cards? Or squish them?",
  say="{r:-8 p:-4}Five left over. {beat:0.55} {=}{r:+4 p:+4}What if I stack the cards? {beat:0.25} {r:+8 p:+8}Or squish them?",
  sfx=[("e5_cards", 2.4), ("squish", 3.55)])  # staring; then trying everything
L("s08", "BENNY", "Hazel, you can't out-organize scarcity.", say="Hazel, {beat:0.25} you can't out-organize scarcity.", r=-4, gap=0.2)  # kindly
L("s09", "HAZEL", "I can try.", r=-8, p=-2, pre=0.6, gap=0.5)  # beat; small and stubborn, still squishing
H("s09a", 2.2, sfx=[("squish", 0.2), ("boing", 1.0), ("e5_cards", 1.1)])  # NEW: she squishes the five leftover cards into one tight wad... BOING: they spring open and flutter everywhere; one lands on Grandpa's nose; he doesn't move
L("s10", "TURNIP", "That's scarcity, dear. There isn't enough of everything for everyone to have everything they want.",
  say="That's scarcity, dear. {beat:0.5} There isn't enough of everything {beat:0.1} for everyone {beat:0.1} to have everything they want.",
  sfx=[("badge", 0.3)])
H("s11", 3.0)  # VOCAB: SCARCITY = not enough of everything for everyone to have all they want
L("s12", "TURNIP", "And it isn't just you. My shelf only holds so much. Every spot I give to honey is a spot I can't give to acorn flour. Even a king has scarcity.",
  say="And it isn't just you. {beat:0.4} My shelf only holds so much. {beat:0.4} Every spot I give to honey {beat:0.1} is a spot I can't give to acorn flour. {beat:0.5} {r:-4 p:+2}Even a king has scarcity.")  # pats her shelf: honey jars crowding the flour
L("s13", "BENNY", "Even Grandpa has scarcity. Of speed.", say="Even Grandpa has scarcity. {beat:0.55} {r:-6 p:-4}Of speed.", gap=0.1)  # deadpan
H("s14", 2.4, sfx=[("e5_cricket", 0.5)])  # a long pause: Grandpa turns his head toward Benny... very... slowly
L("s15", "GRANDPA", "...I heard that. Eventually.", say="I heard that. {beat:0.75} {r:-8 p:-2}Eventually.", r=-14, p=-2, gap=0.55)
L("s16", "TURNIP", "So when you can't have everything, you choose. You give up one thing to get another. That's a trade-off.",
  say="So when you can't have everything, {beat:0.15} you choose. {beat:0.45} You give up one thing {beat:0.1} to get another. {beat:0.45} {r:-6 p:-2}That's a trade-off.",
  sfx=[("badge", 6.9)])
H("s17", 3.0)  # VOCAB: TRADE-OFF = giving up one thing to get another
H("s18", 2.6, sfx=[("sign_flip", 0.2), ("chalk", 0.9)])  # the chalkboard flips to a pie with only so many slices; labels around it: MONEY, TIME, STUFF, ENERGY
L("s19", "BENNY", "And these are your resources: the things you have to use. Money, time, stuff, energy. All of them run out!",
  say="And these are your resources: {beat:0.2} the things you have to use. {beat:0.4} Money, {beat:0.12} time, {beat:0.12} stuff, {beat:0.12} energy. {beat:0.4} {r:+6 p:+6}All of them run out!",
  sfx=[("badge", 0.9), ("pop", 3.2), ("pop", 3.76), ("pop", 4.46), ("pop", 5.01)])
H("s20", 3.0)  # VOCAB: RESOURCES = what we have to use: money, time, stuff, energy
H("s21", 3.6, sfx=[("chalk", 0.2), ("tap_pencil", 2.4)])  # Hazel's own numbers: 3 WANTS x 2 COINS = 6 COINS NEEDED. COINS I HAVE: 2.
L("s22", "TURNIP", "So, Hazel. Can you get all three?", say="So, Hazel. {beat:0.4} Can you get all three?", r=-4, p=-2, gap=0.45)  # gently
L("s23", "HAZEL", "No. I can only get one. But how do I choose when I'm this scared of choosing wrong?",
  say="{r:-10 p:-6}No. {beat:0.5} I can only get one. {beat:0.8} {=}{r:-4 p:-2}But how do I choose... {beat:0.2} when I'm this scared of choosing wrong?",
  r=-6, p=-2, v=-1, gap=0.6)  # quietly; the real question
L("s24", "GRANDPA", "Mm-hmm. Now that's the real question. Let's count the rings.",
  say="Mm hmm. {beat:0.45} Now that's the real question. {beat:0.55} Let's count the rings.", gap=0.4)

# ───────────────────────── THE RING WINDOW ─────────────────────────
H("r00", 3.4, seg="The Ring Window: A Handful of Flour", sfx=[("ripple", 0.4), ("ripple", 1.6), ("glow", 2.2)])  # Grandpa lays his hand on the bark; the rings ripple; the knothole glows
L("r01", "GRANDPA", "Some rings are so thin you can hardly see them. Those were the drought years. Let's count back... to one of the thinnest rings of all.",
  say="Some rings are so thin {beat:0.1} you can hardly see them. {beat:0.5} Those were the drought years. {beat:0.6} {r:-4 p:-2}Let's count back... {beat:0.45} to one of the thinnest rings of all.",
  r=-4, sfx=[("timesweep", 5.4)])  # his finger traces a hair-thin ring
H("r02", 5.2, sfx=[("wind", 0.0)])  # watercolor and stained-glass light (no people are ever shown): cracked ochre earth, a dry brook bed, two ravens wheeling over it; a dusty road winds to the gate of a small town by the sea
L("r03", "GRANDPA", "God's prophet Elijah had told the king there would be no rain. And there wasn't, for a long, long time. Then God sent Elijah to a little town called Zarephath. And there at the gate, he found a poor widow gathering sticks.",
  say="God's prophet Elijah had told the king there would be no rain. {beat:0.45} And there wasn't, for a long, long time. {beat:0.6} Then God sent Elijah to a little town called Zarephath. {beat:0.5} And there at the gate, he found a poor widow gathering sticks.")
H("r04", 5.0, sfx=[("e5_sticks", 0.6), ("e5_sticks", 2.6)])  # at the town gate, a little bundle of dry sticks lies tied with twine; beyond it a humble open doorway, warm light inside, a small sparrow on the sill
L("r05", "GRANDPA", "Elijah asked her for some water, and a little bread. And she said, \"I have not a cake, but an handful of meal in a barrel, and a little oil in a cruse.\"",
  say="Elijah asked her for some water, {beat:0.15} and a little bread. {beat:0.55} And she said, {beat:0.35} {r:-10 p:-3}I have not a cake, {beat:0.25} but an handful of meal in a barrel, {beat:0.25} and a little oil in a cruse.",
  gap=0.45)  # her words: slower, lower, almost a whisper of a quote
L("r06", "SAMMY", "What's meal?", say="Whats, meal?", r=-4, p=10, gap=0.3)  # small, curious
L("r07", "GRANDPA", "Flour. Just a handful. She was going to make one last little meal for herself and her son.",
  say="Flour. {beat:0.4} Just a handful. {beat:0.6} {r:-6 p:-2}She was going to make one last little meal {beat:0.1} for herself and her son.", gap=0.5)
L("r08", "HAZEL", "That's real scarcity.", say="That's... {beat:0.25} real scarcity.", r=-12, p=-6, v=-2, gap=0.5)  # very quietly
L("r09", "GRANDPA", "It is. And Elijah said, \"Fear not.\" He asked her to make him a little cake first. God had promised, through Elijah, that her flour and oil would not run out until the rain came back.",
  say="It is. {beat:0.55} And Elijah said, {beat:0.3} {r:-12 p:-3}Fear not. {beat:0.55} {=}He asked her to make him a little cake first. {beat:0.5} God had promised, {beat:0.1} through Elijah, {beat:0.15} that her flour and oil would not run out {beat:0.1} until the rain came back.",
  gap=0.3)
H("r10", 6.4, sfx=[("e5_flour", 4.9)])  # HOLD the emotional beat (objects and light only): inside, a clay barrel with just a handful of flour at the bottom and a tiny oil jar beside it; the lamplight trembles; a long breath of stillness... then the flour sifts into a bowl, a drop of oil falls, and a small round cake takes shape on the hearth
L("r11", "GRANDPA", "She was scared, Hazel. But she chose. She put God first and trusted Him with the rest. And the Bible says, \"the barrel of meal wasted not, neither did the cruse of oil fail.\"",
  say="She was scared, Hazel. {beat:0.5} But she chose. {beat:0.55} She put God first, {beat:0.1} and trusted Him with the rest. {beat:0.6} And the Bible says, {beat:0.3} {r:-10 p:-3}the barrel of meal wasted not, {beat:0.25} neither did the cruse of oil fail.",
  gap=0.3)
H("r12", 6.4, sfx=[("e5_flour", 0.6), ("e5_flour", 2.7), ("glow", 4.4)])  # morning after morning (sunrise after sunrise through the window): the barrel lid lifts and there is always a handful more; the oil jar is never dry; three little loaves steam on a table set for three; the sparrow on the sill gets crumbs
L("r13", "BENNY", "So she got a giant warehouse full of flour?", say="So she got a giant warehouse {beat:0.1} full of flour?", r=2, p=4)  # wide-eyed
L("r14", "GRANDPA", "No. God gave her enough. Every single day. Scarcity was still real. But she didn't have to choose out of fear.",
  say="No. {beat:0.45} God gave her enough. {beat:0.4} {r:-6 p:-2}Every single day. {beat:0.6} {=}Scarcity was still real. {beat:0.45} But she didn't have to choose out of fear.", gap=0.5)
H("r15", 2.6, sfx=[("glow", 0.2), ("shimmer", 0.6)])  # the memory verse glows in golden script
L("r16", "GRANDPA", "\"But my God shall supply all your need according to his riches in glory by Christ Jesus.\"",
  say="But my God shall supply all your need {beat:0.3} according to his riches in glory {beat:0.2} by Christ Jesus.",
  r=-10, p=-3, gap=0.6)  # Scripture: slower, lower, every word placed
L("r17", "GRANDPA", "That means God will give you everything you truly need, from His never-ending riches. You can't have everything, Hazel. So choose. But choose with open hands, not a clenched fist.",
  say="That means God will give you everything you truly need, {beat:0.15} from His never-ending riches. {beat:0.6} You can't have everything, Hazel. {beat:0.4} So choose. {beat:0.5} {r:-4 p:-2}But choose with open hands, {beat:0.25} not a clenched fist.",
  gap=0.3)  # he opens his own hand, palm up
H("r18", 3.0, sfx=[("badge", 0.3)])  # VIRTUE SPOTLIGHT: COURAGE

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 2.8, seg="Act Two: The Willow", sfx=[("e5_breath", 0.1), ("e5_scribble", 1.5)])  # the Old Oak; Hazel sits with her clipboard, takes a deep breath, and draws a ladder with three rungs
L("b01", "HAZEL", "Okay. Time for a ranking. Number one: the wildflower seeds. They'll grow, and bloom, and make everybody happy.",
  say="Okay. Time for a ranking. {beat:0.5} Number one: {beat:0.15} the wildflower seeds. {beat:0.3} They'll grow, and bloom, and make everybody happy.",
  r=-2, sfx=[("pop", 2.1)])  # steadier now, deciding as she goes
L("b02", "HAZEL", "And Grandpa, they can be your gift! A ring of wildflowers around your Oak!",
  say="And Grandpa, {beat:0.1} they can be your gift! {beat:0.3} A ring of wild flowers around your Oak!", r=4, p=8, pre=0.3)  # she looks up: the idea lands, delighted
L("b03", "GRANDPA", "Hazel... I'd like that very much.", say="Hazel... {beat:0.55} {r:-4 p:-2}I'd like that very much.", r=-10, p=-3, gap=0.5)  # touched
L("b04", "HAZEL", "Number two: the gift is solved. Number three: the costume. I'll go to the parade as... a squirrel.",
  say="Number two: {beat:0.15} the gift is solved. {beat:0.45} Number three: {beat:0.15} the costume. {beat:0.6} {r:-4 p:-2}I'll go to the parade as... {beat:0.5} {r:+2 p:+6}a squirrel.",
  sfx=[("pop", 0.1), ("pop", 2.5), ("e5_crossout", 4.3)])  # she crosses the costume out; then a brave little shrug
L("b05", "BENNY", "Bold choice.", r=-10, p=-4, gap=0.15)  # deadpan
L("b06", "SAMMY", "Very realistic!", r=6, p=8, gap=0.4)  # sincerely impressed
L("b07", "GRANDPA", "That's a wise ranking, Hazel. You gave up something good to get something better. That's exactly what a steward does.",
  say="That's a wise ranking, Hazel. {beat:0.45} You gave up something good {beat:0.1} to get something better. {beat:0.5} That's exactly what a steward does.", gap=0.4)
H("b08", 2.4, sfx=[("e5_steps", 0.1), ("shop_bell", 1.3)])  # the Trading Post: Hazel marches to the counter
L("b09", "HAZEL", "Mrs. Turnip, two coins' worth of wildflower seeds, please!", say="Mrs. Turnip, two coins' worth of wild flower seeds, please!", r=4, p=4, sfx=[("clinks2", 2.6)])  # bright and decided; coins down on the counter
L("b10", "TURNIP", "Oh dear, oh dear. The seed wagon doesn't come until the week of the Fair. Wildflowers get sown after the first hard frost, so they can sleep through the winter and bloom in the spring. Hold on to your coins until then, dear.",
  say="Oh dear, oh dear. {beat:0.45} The seed wagon doesn't come until the week of the Fair. {beat:0.45} Wildflowers get sown after the first hard frost, so they can sleep through the winter and bloom in the spring. {beat:0.5} Hold on to your coins until then, dear.")
L("b11", "HAZEL", "Hold on to them. For three whole weeks.",
  say="{r:-6 p:-2}Hold on to them. {beat:0.55} {r:-10 p:-4}For three whole weeks.", pre=0.6, sfx=[("e5_gulp", -0.5)], gap=0.45)  # gulping
L("b12", "FELIX", "Three weeks? With holes in pockets? Coin-gobbling weevils? And MAGPIES, who everybody knows steal shiny things?",
  say="Three weeks? {beat:0.35} {r:-4 p:-2}With holes in pockets? {beat:0.25} {=}{r:+4 p:+2}Coin-gobbling weevils? {beat:0.35} {r:+8 p:+5}And magpies, {beat:0.15} {r:-6 p:-2}who everybody knows {beat:0.1} steal shiny things?",
  pre=0.25, sfx=[("shop_bell", -0.2)], gap=0.2)  # appearing in the doorway (the bell rings before he speaks): sly, every worry bigger than the last
H("b13", 1.0, sfx=[("swoop", 0.0)])  # Glitz and Glam swoop past the window
L("b14", "GLITZ", "Rude! That's a total myth, actually.", say="Rude! {beat:0.2} That's a total myth, {beat:0.1} actually.", r=-4, fx="offscreen", gap=0.1)  # offended, through the window
L("b15", "GLAM", "We're only into ring lights.", say="We're only into ring lights!", r=-6, fx="offscreen", sfx=[("swoop", 1.4)], gap=0.5)  # breezy; and they're gone
L("b16", "FELIX", "Ahem. What you need, young lady, is Felix's Fort-in-a-Box! Unbreakable! Unpickable! Only two coins!",
  say="Ahem. {beat:0.4} What you need, {beat:0.1} young lady, {beat:0.25} is {beat:0.15} {r:-4 p:+6}Felix's Fort-in-a-Box! {beat:0.35} {=}{r:+6 p:+3}Unbreakable! {beat:0.12} Unpickable! {beat:0.35} {r:-2 p:-2}Only two coins!",
  sfx=[("sparkle", 3.0), ("e5_lock", 5.6)])  # the showman: a velvet-lined strongbox whipped out from behind his back
L("b17", "HAZEL", "You want me to spend my two coins... to protect my two coins?",
  say="You want me to spend my two coins... {beat:0.4} {r:-4 p:+6}to protect my two coins?")  # incredulous
L("b18", "FELIX", "It's called peace of mind, sweetheart. Peace of mind costs extra.",
  say="It's called peace of mind, {beat:0.1} sweetheart. {beat:0.55} {r:-8 p:-3}Peace of mind costs extra.", gap=0.3)  # oily, leaning in
L("b19", "HAZEL", "No, thank you!", r=4, p=6, gap=0.3)  # firm
L("b19a", "FELIX", "Suit yourself. But don't come crying to me when the VANISHER strikes!",
  say="Suit yourself. {beat:0.35} {r:+4 p:+4}But don't come crying to me when the Vanisher strikes!",
  gap=0.1)  # NEW (replaces b20, Felix slinking off): a grand tip of his straw hat, and he flings the shop door open to leave
H("b19b", 2.6, sfx=[("door_bang", 0.15), ("e5_swirl", 0.3), ("swoop", 1.3)])  # NEW: WHOOSH: a gust bursts in through the open door, rattling the honey jars and flipping Mrs. Turnip's price tags; it plucks the hat right off Felix's head and sails it out into the town square; his ears stand straight up
L("b19c", "FELIX", "My HAT! The VANISHER!", say="My hat! {beat:0.3} {r:+8 p:+10}The Vanisher!", r=6, p=8, gap=0.1)  # NEW: the irony lands on him first; he bolts out after it, Hazel right behind him
H("b19d", 5.2, sfx=[("skid", 0.2), ("boing", 0.9), ("e5_swirl", 1.6), ("e5_flump", 2.4), ("swish", 3.7), ("ting", 4.2)])  # NEW: ACT TWO SET-PIECE, THE HAT CHASE, one wide held shot across the town square: the hat skips on the breeze like a stone on a pond. Grab one: Felix dives, the hat hops, he lands softly on his tummy in the clover (boing). Grab two: Hazel leaps, the hat lifts, she lands in a leaf pile (flump), only her tail sticking out. Grab three: Sammy (a spare flowerpot from the window box on his head as a helmet) and Benny (a butterfly net) on "Vanisher patrol" swing the net... and catch a butterfly, who looks at Benny politely; he lets her go; the hat floats on
H("b19e", 2.0, sfx=[("skid", 0.2), ("skid", 0.45), ("skid", 0.7)])  # NEW: the hat settles on top of a big heap of leaves piled against the hedge in the corner of the square; everyone skids to a stop behind it, one, two, three, in a row
L("b19f", "SAMMY", "Grandpa's teacup! Benny's blueprint! And... a RING LIGHT?",
  say="Grandpa's teacup! {beat:0.2} Benny's blueprint! {beat:0.4} And... {beat:0.3} {r:-4 p:+8}a ring light?", r=6, p=6, gap=0.3)  # NEW: pointing at what pokes out of the heap: the teacup, the blueprint, a kite, one mitten, Mrs. Turnip's price tags... and the magpies' ring light
H("b19g", 2.6, sfx=[("e5_swirl", 0.2), ("ting", 1.5)])  # NEW: silence; a tiny gust puffs in and drops one more leaf on top of the heap... then a dandelion puff, like the cherry on a sundae; the friends look at the heap... at the sky... at each other
L("b19h", "SAMMY", "The Vanisher... is the WIND?!", say="The Vanisher... {beat:0.5} {r:+8 p:+12}is the wind?!", pre=0.2, gap=0.2)  # NEW: THE TWIST: the penny drops; feathers up
H("b19i", 3.6, sfx=[("ripple", 0.0), ("snore", 0.5), ("e5_swirl", 0.9), ("snore", 1.9), ("plop", 2.9), ("ripple", 3.3)])  # NEW: a soft dream-ripple, back to last night: Sammy snores in his nest on the Old Oak; a breeze lifts the whole nest like a little boat and floats it over the moonlit rooftops (he snores on, one wing over his eyes) and sets it down, softly, in Mrs. Turnip's flowerpot; ripple back
L("b19j", "BENNY", "We got robbed... by the WEATHER.", say="We got robbed... {beat:0.6} {r:-6 p:-4}by the weather.", r=-8, p=-3, gap=0.2)  # NEW: deadpan, the butterfly net over his shoulder
L("b19k", "HAZEL", "Pfff! Ha ha ha ha!", say="Pfff! {beat:0.2} Ha ha ha ha ha!", r=4, p=6, gap=0.0)  # NEW: JOYFUL LAUGHTER 2: no thief after all! Hazel snorts first, and the relief bubbles out of her
L("b19l", "SAMMY", "Ha ha ha ha ha!", say="Ha ha ha ha ha ha!", pre=-0.6, gap=0.0)  # NEW: the flowerpot helmet slides down over his eyes
L("b19m", "BENNY", "Heh heh! Ha ha ha!", say="Heh heh! {beat:0.2} Ha ha ha ha!", pre=-0.8, gap=0.6)  # NEW: all three flop backwards into the soft heap, laughing together; leaves puff up around them like confetti
H("b19n", 1.6, sfx=[("e5_steps", 0.1), ("e5_leaf", 1.0)])  # NEW: Grandpa Moss arrives at last, at his own pace (the chase is long over), plucks his teacup out of the heap and blows a leaf out of it
L("b19o", "GRANDPA", "Mm. Funny wind we've been having.", say="Mm. {beat:0.35} Funny wind we've been having.", r=-10, p=-3, gap=0.4)  # NEW: mild as ever (the Episode 1 line, and this time it's true); the kids look at him: he DID say so
L("b19p", "FELIX", "Then you NEED a Fort-in-a-Box! Unbreakable! Unpickable! And... WIND-PROOF!",
  say="Then you need a Fort-in-a-Box! {beat:0.35} {=}{r:+6 p:+3}Unbreakable! {beat:0.35} Unpickable! {beat:0.35} And... {beat:0.4} {r:+8 p:+8}wind-proof!",
  sfx=[("e5_knock", 2.2), ("e5_lock", 3.5)])  # NEW: RULE OF THREE: Felix pops up out of the heap, his hat dropping neatly onto his head, the Fort-in-a-Box held high: "Unbreakable!" (knock-knock), "Unpickable!" (click), "...WIND-PROOF!" (a proud pat)
H("b19q", 1.6, sfx=[("e5_swirl", 0.0), ("whoosh", 0.5)])  # NEW: the flip: WHOOSH: a gust catches the lid, it flips up like a sail, and the box takes off across the square with Felix hanging on to the handle, feet skimming the clover; Benny holds out the butterfly net to help, a moment too late
L("b19r", "FELIX", "Felix's Fast Deals is now... Felix's Fast EXIT! I meant to do thiiis!",
  say="Felix's Fast Deals is now... {beat:0.4} {r:+6 p:+6}Felix's Fast Exit! {beat:0.3} {r:+10 p:+10}I meant to do thiiis!",
  sfx=[("e5_boxride", 0.0)], gap=0.3)  # NEW: FELIX'S GETAWAY VEHICLE: the Fort-in-a-Box, lid up like a sail, bounces him away over the hill like a rodeo pony, one paw waving his hat; nobody laughs AT him; Sammy waves goodbye
H("b19s", 2.4)  # NEW: the friends gather up the lost things: Benny hugs his blueprint, Mrs. Turnip collects her price tags, Glitz and Glam swoop down and carry off their ring light between them; Hazel stands a little apart, both paws around her pouch, watching the last leaves skitter across the ground; the music hushes; the camera eases in on her
L("b19t", "HAZEL", "If the wind can carry off a whole nest... nothing on top of the ground is safe.",
  say="If the wind can carry off a whole nest... {beat:0.45} {r:-6 p:-2}nothing on top of the ground is safe.", fx="whisper", r=-8, p=-2, gap=0.3)  # NEW: to herself, thinking hard
L("b19u", "HAZEL", "...Underground.", say="Underground.", fx="whisper", r=-12, p=-4, pre=0.4, gap=0.8)  # NEW: her eyes go wide; an idea (the audience can guess exactly what it is); she clamps the pouch shut
H("b21", 4.4, sfx=[("e5_rustle", 0.3), ("e5_startle", 0.6), ("e5_leaf", 1.6), ("e5_startle", 2.0), ("e5_beetle", 2.9), ("e5_startle", 3.3)])  # Hazel's paw is clamped over her coin pouch; on the walk home every rustle makes her jump: a falling leaf; a beetle; her own shadow
L("b22", "HAZEL", "God, I believe You'll supply what I need. I do. Mostly. Help me with the \"mostly.\"",
  say="God, {beat:0.35} I believe You'll supply what I need. {beat:0.45} I do. {beat:0.9} {r:-6 p:-4}Mostly. {beat:0.65} {=}Help me with the mostly.",
  fx="whisper", r=-10, p=-2, gap=0.6)  # whispering a prayer, honest
H("b23", 5.0, sfx=[("e5_creek", 0.0), ("crickets", 1.0)])  # dusk at the willow (no more breeze, for now); we see Hazel's whole face, anxious and determined; she stands on the big flat stone at the creek's edge
L("b23a", "HAZEL", "Nobody can see. Nobody can know...", say="Nobody can see. {beat:0.5} Nobody can know...",
  fx="whisper", r=-10, p=-2, pre=0.2, gap=0.5)  # NEW: on the flat stone, a quick glance left, a glance right (the whisper heard in the Episode 4 teaser)
L("b24", "HAZEL", "One, two, three, four, five, six... seven hops from the flat stone. Just until the seed wagon comes. Just to be safe.",
  say="One, {beat:0.4} two, {beat:0.4} three, {beat:0.4} four, {beat:0.4} five, {beat:0.4} six... {beat:0.55} {r:-4 p:-2}seven hops from the flat stone. {beat:0.55} {=}Just until the seed wagon comes. {beat:0.5} {r:-8 p:-4}Just to be safe.",
  r=-4, p=-2, v=-1, gap=0.5, sfx=[("e5_hop", t) for t in (0.0, 0.74, 1.6, 2.72, 3.54, 4.35, 5.5)])  # counting each hop out loud (small numerals 1-7 on screen, one per hop); a soft hop lands on each number
H("b25", 5.2, sfx=[("e5_dig", 0.2), ("e5_plink", 1.7), ("e5_plink", 2.1), ("e5_pat", 2.9), ("e5_pinecone", 3.9), ("e5_scurry", 4.5)])  # she digs; the coins go in: plink, plink; she pats the soil flat and sets the pinecone on top; then she scurries home
L("b25a", "HAZEL", "Pinecone... you're in charge.", say="Pinecone... {beat:0.4} you're in charge.", fx="whisper", r=-8, p=-2, pre=0.2, gap=0.4)  # NEW: her head pops back around the willow trunk; a tiny, serious salute to the pinecone; and she's gone (the audience knows what the wind likes to carry)
H("b26", 5.4, sfx=[("e5_gust", 0.0), ("e5_roll", 2.4), ("e5_splash", 4.2)])  # the wind rises; the breeze tips the pinecone; it rolls down the bank... and plops into Willow Creek
H("b27", 4.6, sfx=[("e5_creek", 0.2)])  # it bobs away downstream, out of sight; the spot under the willow now looks exactly like every other spot under the willow (a single low cello note)
H("b28", 2.2, sfx=[("e5_birds", 0.0), ("e5_land", 1.2)])  # the next morning: Sammy lands beside Hazel at the Old Oak
L("b29", "SAMMY", "Hazel! Where are your coins?", say="Hazel! {beat:0.15} Where are your coins?", r=4, p=6)  # cheerful
L("b30", "HAZEL", "Somewhere very, very safe.", say="Somewhere very, {beat:0.1} very safe.", r=6, p=14, gap=0.25)  # smiling a little too brightly
L("b31", "SAMMY", "Good thinking!", r=4, p=6, gap=0.4)
L("b32", "BENNY", "You look tired, Hazel.", r=-6, p=-2, gap=0.3)  # concerned
L("b33", "HAZEL", "Me? I slept great. I definitely didn't lie awake all night worrying about... nothing. Nothing at all.",
  say="{r:+6 p:+12}Me? {beat:0.2} I slept great. {beat:0.25} {=}{r:+10 p:+8}I definitely didn't lie awake all night worrying about... {beat:0.65} {r:-2 p:+4}nothing. {beat:0.45} {r:-8 p:-2}Nothing at all.",
  gap=0.5)  # far too fast, then it trails off
H("b33a", 1.6, sfx=[("e5_rustle", 0.1), ("e5_startle", 0.35)])  # NEW: a breeze riffles through the Old Oak: Sammy and Benny leap and hug the trunk, eyes squeezed shut; Hazel clamps both paws over her (empty) pouch and glances off toward the willow
L("b33b", "SAMMY", "Hold on to something!", r=8, p=10, gap=0.2)  # NEW: clinging on for dear life
H("b33c", 1.8, sfx=[("e5_leaf", 0.6)])  # NEW: the breeze passes... and one single leaf floats down and lands on Benny's nose; nothing else happens at all
L("b33d", "BENNY", "...It was a leaf.", say="It was a leaf.", r=-10, p=-4, pre=0.2, gap=0.5)  # NEW: deadpan, still hugging the trunk; the leaf flutters on his nose as he talks; they let go, sheepish
H("b34", 3.6)  # Grandpa Moss, on his bench, looks at Hazel for a long moment: a small, thoughtful look; he says nothing yet

# ───────────────────────── THE OWL'S DEEP DIVE ─────────────────────────
H("o00", 2.6, seg="The Owl's Deep Dive: The First Lesson of Economics", sfx=[("swoop", 0.3), ("pages", 1.2)])  # Little Oak College Library; Professor Hoot at a chalkboard, a stick of chalk in one talon
L("o01", "OWL", "Let's check the sources, starting with a definition! Grown-ups and big kids, this one's for you. Sprouts, wait for a squirrel secret at the end.",
  say="Let's check the sources, {beat:0.1} starting with a definition! {beat:0.4} Grown-ups and big kids, {beat:0.1} this one's for you. {beat:0.45} {r:+4 p:+4}Sprouts, {beat:0.1} wait for a squirrel secret at the end.")
L("o02", "OWL", "In 1932, the British economist Lionel Robbins gave a famous definition.",
  say="In nineteen thirty-two, {beat:0.15} the British economist Lionel Robbins {beat:0.1} gave a famous definition.", sfx=[("pages", 0.2)], gap=0.25)
L("o03", "OWL", "Economics, he wrote, is \"the science which studies human behaviour as a relationship between ends and scarce means which have alternative uses.\"",
  say="Economics, {beat:0.1} he wrote, {beat:0.1} is {beat:0.2} {r:-8 p:-2}the science which studies human behaviour {beat:0.15} as a relationship between ends {beat:0.1} and scarce means {beat:0.1} which have alternative uses.",
  sfx=[("chalk", 5.3), ("chalk", 7.6)])  # the quotation read with care, as she writes ENDS and SCARCE MEANS
H("o04", 2.4)  # SOURCE CARD: Lionel Robbins, An Essay on the Nature and Significance of Economic Science, 1932
L("o05", "OWL", "\"Ends\" are the goals we want. \"Scarce means\" are our limited resources. Hazel had three ends and only enough means for one. That's economics in a squirrel-sized nutshell.",
  say="Ends {beat:0.1} are the goals we want. {beat:0.35} Scarce means {beat:0.1} are our limited resources. {beat:0.5} Hazel had three ends {beat:0.1} and only enough means for one. {beat:0.45} {r:+2 p:+4}That's economics {beat:0.1} in a squirrel-sized nutshell.",
  sfx=[("acorn_pop", 11.9)])
L("o06", "OWL", "Thomas Sowell put it with his usual bite: \"The first lesson of economics is scarcity... The first lesson of politics is to disregard the first lesson of economics.\" That jab lands on promise-makers of every stripe, by the way.",
  say="Thomas Sowell put it with his usual bite: {beat:0.35} {r:-6 p:-2}The first lesson of economics is scarcity. {beat:0.55} The first lesson of politics {beat:0.15} is to disregard the first lesson of economics. {beat:0.6} {=}{r:+4 p:+2}That jab lands on promise-makers of every stripe, {beat:0.1} by the way.",
  sfx=[("pages", 0.2)])
H("o07", 2.4)  # SOURCE CARD: Thomas Sowell, Is Reality Optional?, 1993
L("o08", "OWL", "Important distinction: scarcity is not the same as poverty. Billionaires face scarcity too: of time, of attention, of years. Scarcity just means every \"yes\" costs something.",
  say="Important distinction: {beat:0.2} scarcity is not the same as poverty. {beat:0.5} Billionaires face scarcity too: {beat:0.2} of time, {beat:0.12} of attention, {beat:0.12} of years. {beat:0.5} Scarcity just means {beat:0.1} every yes {beat:0.1} costs something.")
H("o08a", 1.8, sfx=[("e5_swirl", 0.0), ("pages", 0.4), ("pages", 1.0)])  # NEW: a gust through the open library window: Professor Hoot's notes lift off the lectern and flutter around her like doves; she pins the last one with one talon, spectacles knocked sideways
L("o08b", "OWL", "Ahem. Even an owl faces scarcity... of paperweights.",
  say="Ahem. {beat:0.35} Even an owl faces scarcity... {beat:0.5} {r:-6 p:-2}of paperweights.", gap=0.4)  # NEW: straightening her spectacles with great dignity
L("o09", "OWL", "Oaks, try this: write your goals for this month at the top of a page, and your resources (money, hours, energy) at the bottom. Then rank the goals. You've just done what Robbins described.",
  say="Oaks, {beat:0.15} try this: {beat:0.2} write your goals for this month at the top of a page, {beat:0.15} and your resources, {beat:0.1} money, hours, energy, {beat:0.1} at the bottom. {beat:0.4} Then rank the goals. {beat:0.4} You've just done what Robbins described.",
  sfx=[("pages", 0.1)])
L("o10", "OWL", "And notice: a good choice is made with a plan. A fearful one is made by freezing.",
  say="And notice: {beat:0.25} a good choice is made with a plan. {beat:0.35} {r:-6 p:-2}A fearful one is made by freezing.", gap=0.5)
L("o11", "OWL", "And now, Sprouts! Squirrels face scarcity every autumn. Scientists found gray squirrels often eat white-oak acorns right away, because those sprout quickly, and bury red oak acorns for later! Squirrels are master choosers.",
  say="And now, {beat:0.1} {r:+6 p:+6}Sprouts! {beat:0.4} {=}Squirrels face scarcity every autumn. {beat:0.4} Scientists found gray squirrels often eat white oak acorns right away, {beat:0.1} because those sprout quickly, {beat:0.2} and bury red oak acorns for later! {beat:0.45} {r:+4 p:+4}Squirrels are master choosers.",
  sfx=[("sparkle", 0.2)])
L("o12", "OWL", "Though, ahem, they don't always remember where they put things.",
  say="Though, {beat:0.25} ahem, {beat:0.35} {r:-6 p:-2}they don't always remember where they put things.", pre=0.45, gap=0.3)  # a sidelong look
L("o13", "HAZEL", "Why is everybody looking at me?", r=4, p=8, fx="offscreen", gap=0.3)  # off-screen, a little too quick
H("o14", 2.0, sfx=[("sparkle", 0.3)])  # Professor Hoot innocently adjusts her spectacles; in the library window a gray squirrel pops an acorn into a flowerpot and pats it down

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.4, seg="Steward Challenge", sfx=[("badge", 0.4)])  # Benny holds up a three-rung ladder drawn on a card
L("k01", "BENNY", "Steward Challenge! It's the Ranking Ladder!", say="Steward Challenge! {beat:0.3} It's the... {beat:0.15} {r:-4 p:+6}Ranking Ladder!", r=4)
L("k02", "SAMMY", "When I want more things than I can have, I will rank them: one, two, three. Then I'll choose number one, and thank God for it.",
  say="When I want more things than I can have, {beat:0.15} I will rank them: {beat:0.2} one, {beat:0.15} two, {beat:0.15} three. {beat:0.4} Then I'll choose number one, {beat:0.15} and thank God for it.",
  sfx=[("pop", 3.69), ("pop", 4.23), ("pop", 4.74)])
H("k03", 3.2)  # ON-SCREEN: WHEN I want more than I can have, I WILL rank my wants 1-2-3 and choose.
L("k04", "BENNY", "With a grown-up, list three things your family would like to do this month, and rank them together. Ladder's on page five of your Steward's Seed Journal.",
  say="With a grown-up, {beat:0.1} list three things your family would like to do this month, {beat:0.15} and rank them together. {beat:0.45} Ladder's on page five of your Steward's Seed Journal!",
  sfx=[("flip", 5.6)])
L("k04a", "BENNY", "Number one: snacks. Number two: snacks. Number three...",
  say="Number one: {beat:0.15} snacks. {beat:0.35} Number two: {beat:0.15} snacks. {beat:0.35} {r:-4 p:+4}Number three...",
  sfx=[("chalk", 0.5), ("chalk", 2.0)], gap=0.1)  # NEW: proudly chalking SNACKS on rung one, SNACKS on rung two, chalk hovering over rung three
L("k04b", "SAMMY", "Benny! They're all the SAME!", say="Benny! {beat:0.3} They're all the same!", r=6, p=8, gap=0.3)  # NEW
L("k04c", "BENNY", "I'm very decided.", r=-10, p=-4, pre=0.2, gap=0.5)  # NEW: deadpan, chalking SNACKS on rung three
L("k05", "SAMMY", "And remember: you're not choosing because you're scared. You're choosing because God's got you!",
  say="And remember: {beat:0.2} you're not choosing because you're scared. {beat:0.4} {r:+4 p:+6}You're choosing because God's got you!", gap=0.5)

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.0, seg="Seed Recap", sfx=[("ding", 0.3)])  # the acorn board; Sammy hops from acorn to acorn like stepping stones
L("q01", "SAMMY", "Seed Recap! Question one: What's it called when there isn't enough of everything for everyone to have all they want?",
  say="Seed Recap! {beat:0.3} Question one: {beat:0.15} What's it called when there isn't enough of everything {beat:0.1} for everyone to have all they want?",
  sfx=[("e5_hop", 1.2)])
P("q02", 2.0, "What's it called?")
L("q03", "SAMMY", "Scarcity!", r=-8, p=6, sfx=[("correct", 0.0)], gap=0.5)
L("q04", "SAMMY", "Question two: Could Hazel get all three of her wants with two coins?",
  say="Question two: {beat:0.15} Could Hazel get all three of her wants with two coins?", sfx=[("e5_hop", 0.1)])
P("q05", 2.0, "Could she?")
L("q06", "SAMMY", "Nope! Six coins of plans, two coins of coins. She had to choose one.",
  say="Nope! {beat:0.25} Six coins of plans, {beat:0.1} two coins of coins. {beat:0.35} She had to choose one.", sfx=[("correct", 0.0)], gap=0.5)
L("q07", "SAMMY", "Question three: What happened to the widow's flour and oil?",
  say="Question three: {beat:0.15} What happened to the widow's flour and oil?", sfx=[("e5_hop", 0.1)])
P("q08", 2.0, "What happened?")
L("q09", "SAMMY", "They never ran out! God gave her enough every day.",
  say="They never ran out! {beat:0.3} God gave her enough every day.", sfx=[("correct", 0.0)], gap=0.5)
L("q10", "SAMMY", "And a Seed from the Past: Can you name one of the six traits of good money?",
  say="And a Seed from the Past: {beat:0.3} Can you name one of the six traits of good money?", sfx=[("e5_hop", 0.1)])
P("q11", 2.0, "Name one!")
L("q12", "SAMMY", "Durable, portable, divisible, uniform, limited, or accepted! I said all six. Show-off.",
  say="Durable, {beat:0.05} portable, {beat:0.05} divisible, {beat:0.05} uniform, {beat:0.05} limited, {beat:0.05} or accepted! {beat:0.55} {r:-6 p:-2}I said all six. {beat:0.45} {r:-10 p:-4}Show-off.",
  r=6, sfx=[("pop", 0.05), ("pop", 0.68), ("pop", 1.35), ("pop", 2.12), ("pop", 2.89), ("pop", 3.45), ("correct", 4.0)], gap=0.6)  # rattled off at top speed; then pleased with himself, then mock-scolding himself
H("q12a", 1.4, sfx=[("e5_rustle", 0.2), ("boing", 0.6)])  # NEW: Sammy takes a bow; a breeze flips his tail feathers up like a fan; he freezes, then tiptoes off the board

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 42.0, seg="Memory Verse Song")  # march in C major, 104 BPM, 4/4, 72 beats, leader (Sammy) and chorus (audio built by songs.py; see songdefs.py); karaoke lyrics on screen

# ───────────────────────── OPEN LOOP & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 3.0, seg="Next Time & Grown-Ups' Moment", sfx=[("e5_velvet", 0.6), ("e5_fireworks", 1.0), ("sparkle", 1.2)])  # the town square, next morning: Felix's cart in gold bunting; he whips a velvet cloth off a glittering box, GET RICH QUICK KIT; small fireworks pop behind it; Benny freezes mid-step
L("e01", "FELIX", "Benny, my boy! The opportunity of a LIFETIME! Five coins in... five HUNDRED out!",
  say="Benny, my boy! {beat:0.3} The opportunity {beat:0.1} {r:-2 p:+6}of a lifetime! {beat:0.5} {=}Five coins in... {beat:0.5} {r:+4 p:+8}five hundred out!", r=4)
L("e02", "BENNY", "Five... HUNDRED?", say="Five... {beat:0.5} {r:+4 p:+12}hundred?", r=-8, gap=0.3)  # eyes huge
L("e03", "FELIX", "But only if you act FAST!", say="But only if you act... {beat:0.15} {r:+8 p:+6}fast!", gap=0.4)
H("e04", 3.2, sfx=[("clinks1", 1.3)])  # Benny's hand drifts to his pouch; he looks at the camera, torn
# NEXT TIME teaser (about 12 s): glimpses of Episode 6, "Opportunity Cost: The Hidden Price Tag"
H("e05", 1.3, sfx=[("pop", 0.1)])  # the NEXT TIME on LITTLE OAK banner swoops in
L("n01", "SAMMY", "Next time on Little Oak... every choice has a ghost price tag!",
  say="{r:-8 p:-2}Next time on Little Oak... {beat:0.35} {=}{r:+2 p:+6}every choice has a ghost price tag!", gap=0.25)  # glimpse: in the Seed Lab a glowing ghost price tag floats up from the tiny Get Rich Quick Kit, wobbling "Ooooo"
L("n02", "BENNY", "I just spent all five coins. ALL of them.", say="I just spent all five coins. {beat:0.35} {r:+4 p:+8}All of them.", r=-4, gap=0.3)  # glimpse: Benny shakes his pouch upside down; one tiny moth flutters out
L("n03", "SAMMY", "Did he choose... right?", say="{r:-6}Did he choose... {beat:0.3} {r:-8 p:-4}right?", gap=0.3)  # glimpse: two chalk paths split at a fork on the Seed Lab bench, the kit at one end and a little berry-ade stand at the other, Benny's wooden figure standing between them
H("n04", 2.6, sfx=[("sparkle", 0.2)])  # TITLE: Opportunity Cost: The Hidden Price Tag
H("e06", 2.0, sfx=[("crickets", 0.0)])  # golden evening; Grandpa Moss beneath the Old Oak; behind him, far off, the willow sways by the creek
L("e07", "GRANDPA", "Grown-ups, every child feels \"never enough\" sometimes, and so do we. What helps them most is watching us choose calmly and trust God out loud.",
  say="Grown-ups, {beat:0.2} every child feels never enough sometimes, {beat:0.15} and so do we. {beat:0.55} What helps them most {beat:0.1} is watching us choose calmly, {beat:0.15} and trust God out loud.")
L("e08", "GRANDPA", "If this series is helping your family have those conversations, would you tell another family about it? A word from a friend is the best kind of seed. Little by little, faithful and true...",
  say="If this series is helping your family have those conversations, {beat:0.15} would you tell another family about it? {beat:0.5} A word from a friend {beat:0.1} is the best kind of seed. {beat:0.6} {r:-6 p:-2}Little by little, {beat:0.15} faithful and true...",
  gap=0.25)
L("e09", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── TAG: BETTER LATE THAN NEVER ─────────────────────────
# Fun pass: the after-story button, starring Grandpa and Sammy. Grandpa's slow laugh arrives a whole day late.
H("x00", 3.6, seg="Better Late Than Never", sfx=[("crickets", 0.0), ("e5_rustle", 1.8)])  # NEW: that night, the Old Oak under the stars: Sammy's nest is back on its branch, tied down with a criss-cross of Hazel's string and a neat bow; Sammy dozes in it. Below, Grandpa Moss sits with his teacup (rescued from the heap); a little breeze comes by, and he lays one hand over the top of the cup
L("x01", "GRANDPA", "Not this time.", r=-12, p=-3, pre=0.1, gap=0.3)  # NEW: quiet, very pleased with himself
H("x02", 2.0, sfx=[("e5_sip", 0.3)])  # NEW: the breeze moves on; he sips; then, very slowly, a smile spreads across his face
L("x03", "GRANDPA", "Sammy... in a flowerpot.", say="Sammy... {beat:0.5} in a flowerpot.", r=-12, p=-3, gap=0.4)  # NEW: to himself, remembering; his shoulders begin to shake
L("x04", "GRANDPA", "Ho. Ho. Ho.", say="Ho. {beat:0.5} Ho. {beat:0.5} Ho.", r=-8, gap=0.5)  # NEW: his slow, famous laugh, at long last
L("x05", "SAMMY", "Grandpa... that was YESTERDAY.", say="Grandpa... {beat:0.4} that was yesterday.", r=-6, p=2, gap=0.3)  # NEW: one sleepy eye peeking over the rim of his nest
L("x06", "GRANDPA", "I know. It just got to me.", say="I know. {beat:0.5} {r:-4 p:-2}It just got to me.", r=-12, p=-3, gap=0.3)  # NEW: twinkling
H("x07", 2.4, sfx=[("e5_leaf", 0.9), ("ting", 1.7)])  # NEW: Sammy flops back into his nest, grinning; a single leaf drifts down, and Grandpa catches it in his saucer without even looking; he sips

# ───────────────────────── END ─────────────────────────
H("z00", 9.0, seg="End", sfx=[("e5_creek", 0.0), ("crickets", 0.4), ("e5_frog", 3.4)])  # night; moonlight on Willow Creek; far downstream a lone pinecone drifts lazily past a sleeping frog; fade to the Little Oak oak-leaf logo (the music ends on an unresolved note)
