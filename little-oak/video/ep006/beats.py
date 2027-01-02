"""Episode 6 beat sheet: "Opportunity Cost: The Hidden Price Tag". Every spoken line, pause and visual hold, in order.

Each entry is one of:
  L(id, who, text, **opts)   a spoken line (text is the caption, verbatim from the script)
  H(id, secs, **opts)        a visual-only hold (action, transition, music moment); the comment says what is on screen
  P(id, secs, prompt)        a viewer-response pause (Blue's Clues style), shown on screen

Line options (see lib/tts.py):
  say    text sent to the voice engine when it must differ from the caption
         {beat} or {beat:1.2} inserts a silent beat; {r:+8 p:-4 v:-3} changes rate (%), pitch (Hz) and level (dB)
         for the words that follow, relative to the line's own settings; {=} goes back. Changes sit at phrase breaks.
  r, p   rate (%) and pitch (Hz) offsets added to the character's base voice
  v      volume offset in dB at mix time
  fx     voice processing: distant | whisper | thought | offscreen | muffled
  gap    silence after the line (seconds); default 0.32
  pre    silence before the line (seconds)
  seg    starts a new segment (chapter)
  sfx    [(name, offset_seconds_from_line_start), ...]

CAST RULE (the creator's, non-negotiable): the characters are only animals, birds, fruits and vegetables, and every
plot belongs to them. No human being appears as a character or speaks. The Ring Window tells the story of Moses with
places, objects, animals and light only (the palace by the Nile, the golden cup, the brickyard, footprints in the
sand), with the Scripture on screen and Grandpa Moss telling it. Bastiat, Hazlitt, Sowell and Friedman appear only as
books, quills, dates and quotations; Bastiat's broken window is shown as a stray ball and a cracked pane, no figures.

Voice direction: each line is cast for a feeling first (deadpan, dreamy, torn, delighted, tender, sheepish), then
shaped with rate/pitch and in-line prosody at phrase breaks. Scripture is read a touch slower and lower.
The beat ids are used by the score (score.py), the songs (songdefs.py) and the shot list.

Fun pass (January 2027, STANDARDS.md §0; see the FUN FORMULA block in the script). Unchanged beats keep their ids (the
animation exists); new beats have letter suffixes (a20c, b24a...) or new numbers (the Shock Open is c10-c14, before
c00; the tag is x00-x11). No beat is removed (shots_b.js reads every old id). The story now:
  - SHOCK OPEN (c10-c14): frame one, mid-tug, TWO Benny Beans fight over ONE pouch: "MY five coins!" "No, MY five
    coins!" "Wait. Why am I fighting... ME?" SPROING: they snap back into one Benny, who spins through the whole day
    and wobbles to a stop in the afternoon, pouch empty (c00). It is a flash of the Act One set-piece.
  - ACT ONE SET-PIECE, "Two Bennys" (a20c-a20j): Felix and the friends each pull a hand; POP, there are two Bennys:
    "Now I can do BOTH!" ...with one pouch: "Aw, beans. Still only five coins." (the lesson of scarcity, played as a
    gag). SPROING: he spins across the square until one wrinkly finger stops him dead (a20j): Grandpa, arrived unseen
    as always: "Somewhere between the first Benny and the second." Felix: "Does he ALWAYS do that?" All three:
    "Always." (a21a-a21d)
  - FELIX'S GETAWAY (b12-b12b): a pogo ride on his cart's coil spring, so weighed down by the gilded kit that he
    bounces one inch at a time; a snail overtakes him ("...This is the QUICK part."). He is still boinging in the
    background of the build montage and the opening-day silence (b16-b21, clues).
  - THE TWIST (b24a-b24q, about two-thirds through the story): Felix boings back at the slowest moment with his best
    offer ever, the kit for FREE. "Then it's got no ghost tag!" Benny pulls his goggles down: the biggest ghost tag
    yet, YOUR TWO BEST FRIENDS (the guidebook's only step). Felix can't see it. PARADOX: FREE can cost the MOST.
    Fair clues: the shimmer behind the kit's tag (c07, a22b), "Step 1: sell this kit to two friends" (a07-a08),
    Grandpa's "Even free things have ghost tags" (s21), Felix going nowhere (b16-b21). Felix's "pebble with a FACE"
    is the third, flipped (a03, b08). JOYFUL LAUGHTER 1 (b24k-b24n): a group hug that makes Sammy squeak like a toy.
    IRONY: Felix can't get away quick while he holds on to get-rich-quick; he tosses the kit ("Felix's Fast
    EXIT!"), and the spring launches him over the willow ("NOW it's quick!").
  - RULE OF THREE: "pebble with a face" (Sammy, Sammy, Felix); Felix's sweeteners (half price, a second visor, then
    FREE, the one that costs the most); "percent sure" (90... 70; 70... 60; flipped to 100... 99, b38a-b38d); the
    moth (c00, b14, and out of the empty kit in the tag).
  - GREAT ENDING: Benny's "I looked at both price tags. Even the ghost ones." and his prayer; then "A hundred
    percent! ...Ninety-nine. I've still got nine cups to sell." and JOYFUL LAUGHTER 2 (b38e-b38g); then the tag
    "Step Two" (x00-x11), starring Glitz and Glam: they find the kit, follow its one step by selling it to each
    other ("Sold it! Bought it!") until sunset, still holding the same five coins: "There's no step two!"
  - Chuckles in the teaching segments: Benny leaps into Hazel's arms at the ghost tag ("A SPOOKY price tag.", s07-
    s08b); in the Deep Dive the free lunch's little ghost tag wags at Professor Hoot's sandwich (o10, beside the card),
    then photobombs her Recap ("Yes, dear. We know.", q03a-q03b). (The Deep Dive also keeps Bea's book fall, o13;
    the Challenge keeps Sammy's sheet, k06-k07.)
  - Laughter is voiced ("Ha ha ha!"); overlapping laughs use pre=-0.6. Two Bennys speaking at once are one BENNY line
    (one voice, two mouths on screen).
"""

CAST = {
    # who: (voice, base rate %, base pitch Hz) -- the returning cast, exactly as in Episodes 1-5
    "SAMMY": ("en-US-AnaNeural", 0, 0),             # Sammy Sparrow
    "HAZEL": ("en-US-EmmaNeural", -6, 16),          # Hazel the squirrel
    "BENNY": ("en-US-BrianNeural", -12, 14),        # Benny Bean
    "GRANDPA": ("en-GB-OliverNeural", -10, -3),     # Grandpa Moss, the tortoise
    "FELIX": ("en-US-RogerNeural", 6, -2),          # Felix Fox
    "OWL": ("en-GB-HollieNeural", -4, -4),          # Professor Hoot
    "TURNIP": ("en-IE-EmilyNeural", -6, -6),        # Mrs. Tilly Turnip
    "BARNABY": ("en-CA-LiamNeural", -6, -10),       # Barnaby the beaver (Episode 2), one call from afar
    "GLITZ": ("en-US-AriaNeural", 12, 24),          # the magpie vloggers, as in Episode 1 (the tag, fun pass)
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
# SHOCK OPEN (fun pass, c10-c14, NEW): a flash of the Act One set-piece (a20c-a20j), seen out of context. No fade-in.
H("c10", 1.0, seg="Cold Open", sfx=[("strain", 0.0), ("skid", 0.3)])  # NEW. FRAME ONE, no fade-in, the music already mid-heave: TWO identical Benny Beans nose to nose in the morning square, each hauling on the drawstring of ONE coin pouch stretched taut between them, heels skidding; Felix's glittering kit on the left, a berry bush and the crumpled blueprint on the right
L("c11", "BENNY", "MY five coins!", say="My five coins!", r=6, p=4, gap=0.05)  # NEW. the LEFT Benny (the kit side), through gritted teeth
L("c12", "BENNY", "No, MY five coins!", say="No! {beat:0.1} My five coins!", r=6, p=12, gap=0.1)  # NEW. the RIGHT Benny (the stand side), a touch higher
L("c13", "BENNY", "Wait. Why am I fighting... ME?", say="Wait. {beat:0.25} Why am I fighting... {beat:0.2} me?", r=-4, p=6)  # NEW. both Bennys at once (one voice, two mouths): they stop tugging, look at each other, then at us
H("c14", 3.2, sfx=[("e6_sproing", 0.15), ("spin", 0.6), ("timesweep", 0.8), ("e6_wobble", 2.3)])  # NEW. SPROING: the drawstring snaps back and yanks the two Bennys together into one, in a puff of green leaves; he spins like a top while the square whirls round him and the sun races across the sky from morning to afternoon; he wobbles to a stop, dizzy, the pouch upside down in his hand (straight into c00's framing; the old dip-in at c00 goes)
H("c00", 3.0, sfx=[("e6_pouch", 0.3), ("e6_pouch", 1.05), ("e6_moth", 1.75)])  # CHANGED (seg label moved to c10; picture as before): close on Benny Bean holding his coin pouch upside down; he shakes it once, twice: nothing falls; one tiny moth flutters out and away (a single comic bassoon note in the score)
L("c01", "BENNY", "I just spent all five coins. ALL of them. And I'm pretty sure I chose right.",
  say="I just spent all five coins. {beat:0.45} {r:-10 p:-4}All of them. {beat:0.55} {=}{r:+2 p:+6}And I'm pretty sure... {beat:0.15} I chose right.",
  r=-2)  # to camera: deadpan, then a brave little smile
L("c02", "BENNY", "Ninety percent sure. Seventy. Okay, let me back up.",
  say="{r:-4 p:-2}Ninety percent sure. {beat:0.55} {r:-10 p:-6}Seventy. {beat:0.6} {=}{r:+8 p:+4}Okay, {beat:0.1} let me back up.",
  gap=0.1)  # each number smaller and lower, the confidence draining; then brisk, hands up
H("c03", 3.8, sfx=[("e6_rewind", 0.0), ("e6_moth", 1.2), ("whoosh", 3.2)])  # REWIND gag: the picture spools backwards with a wobble; the moth flies back INTO the pouch, five coins hop back out of the market stalls into it, Benny walks backwards across the square to his front door; ON-SCREEN: THIS MORNING
H("c03b", 5.6, sfx=[("e6_birds", 0.0), ("e6_cart", 0.6), ("e6_velvet", 3.0), ("e6_fireworks", 3.3), ("sparkle", 3.6)])  # the town square in bright morning light, critters bustling; Felix's cart rolls in, gold bunting; Felix Fox whips a velvet cloth off a glittering box, GET RICH QUICK KIT, a big tag dangling from it: 5 COINS; small fireworks pop (soft puffs, never flashes); Benny stops mid-step
L("c04", "FELIX", "Benny, my boy! The opportunity of a LIFETIME! Five coins in... five HUNDRED out! By Friday!",
  say="Benny, my boy! {beat:0.3} The opportunity {beat:0.08} {r:-4 p:+6}of a lifetime! {beat:0.45} {=}Five coins in... {beat:0.45} {r:+4 p:+8}five hundred out! {beat:0.25} {r:+8 p:+4}By Friday!",
  r=2)  # showman, arms wide; savours "lifetime"
L("c05", "BENNY", "Five hundred? By FRIDAY?",
  say="Five... {beat:0.3} hundred? {beat:0.35} {r:+6 p:+14}By Friday?", r=-6, gap=0.2)  # eyes huge; voice climbing
H("c05b", 1.6, sfx=[("e6_bling", 0.2)])  # Benny's eyes turn into two shining coins; Felix polishes the price tag with his tail
L("c06", "FELIX", "Act FAST, my friend! Supplies are limited! By which I mean I only made one.",
  say="Act fast, my friend! {beat:0.15} {r:+6 p:+4}Supplies are limited! {beat:0.6} {=}{r:-8 p:-4 v:-3}By which I mean... {beat:0.15} I only made one.",
  gap=0.4)  # big salesman push, then an aside to camera, behind his paw
H("c07", 4.6, sfx=[("tag", 0.3)])  # ON-SCREEN: Is the price on the tag the REAL price? (the 5-COINS tag swings; a faint shimmer behind it, for those who look closely)

# ───────────────────────── TITLE STING ─────────────────────────
H("t00", 11.0, seg="Title")  # chant + swoop through Little Oak (audio built by songs.py 'title')
H("t01", 3.4, sfx=[("tag", 0.6), ("flip", 1.9), ("sparkle", 2.2)])  # episode title card; a tiny price tag dangles off its last letter; Sammy flutters by and flips it over: PRICELESS

# ───────────────────────── ACT ONE ─────────────────────────
H("a00", 4.6, seg="Act One: Two Roads, Five Coins", sfx=[("flutter", 0.4), ("e6_velvet", 2.0), ("sparkle", 2.9)])  # Felix's cart in the square; Sammy flutters down and Hazel scampers up beside Benny; Felix smooths a velvet cloth and lays out the kit's contents like a jeweller
L("a01", "FELIX", "Inside: one genuine Money Tree seed!",
  say="Inside: {beat:0.3} {r:-6 p:+2}one genuine {beat:0.1} {r:-4 p:+6}Money Tree... {beat:0.1} seed!", sfx=[("sparkle", 1.9)])  # reverent, a jeweller's whisper growing to a reveal
H("a02", 2.8, sfx=[("glint", 0.4), ("clack", 1.6)])  # he holds up a gray pebble with a smiley face painted on it; it catches the light; everyone stares
L("a03", "SAMMY", "That's a pebble with a face drawn on it.", say="That's a pebble {beat:0.1} with a face drawn on it.", r=-6, p=-2, gap=0.25)  # flat, deadpan
L("a04", "FELIX", "It's a SEED.", say="It's a seed.", r=4, p=-2, gap=0.3)  # clipped, insistent
L("a05", "SAMMY", "Mr. Fox, I know a pebble when I see one. I'm kind of an expert.",
  say="Mister Fox, {beat:0.2} I know a pebble when I see one. {beat:0.45} {r:-4 p:+4}I'm kind of an expert.")  # Episode 2 callback; proud, chest out
L("a06", "FELIX", "One golden Lucky Visor! And the famous guidebook, How to Get Rich Quick!",
  say="{r:+10 p:+2}One golden Lucky Visor! {beat:0.3} {=}And the famous guidebook, {beat:0.2} {r:-4 p:+6}How to Get Rich Quick!",
  sfx=[("ting", 0.9), ("sparkle", 3.3)])  # moving on quickly, then grand
H("a07", 3.8, sfx=[("e6_page", 0.8)])  # Benny opens the guidebook. It has exactly one page: STEP 1: SELL THIS KIT TO TWO FRIENDS.
L("a08", "BENNY", "Step one: sell this kit to two friends. There's no step two.",
  say="Step one: {beat:0.15} sell this kit to two friends. {beat:0.9} {r:-6 p:-4}There's no step two.",
  sfx=[("e6_page", 2.55)])  # reading aloud; flips the page; nothing; flat bafflement
L("a09", "FELIX", "That's the advanced edition.", say="That's the... {beat:0.1} advanced edition.", r=6, gap=0.6, sfx=[("e6_snatch", 0.0)])  # snatching it back, airy; tucks it away, whistling innocently
L("a10", "HAZEL", "Benny, didn't you have your own idea?", say="Benny, {beat:0.15} didn't you have your own idea?", r=-2, p=2)  # gentle, encouraging
H("a11", 5.2, sfx=[("e6_crumple", 0.4), ("e6_crumple", 1.3), ("sparkle", 3.4)])  # Benny pulls the crumpled IDEA #9 blueprint from his cap and smooths it out: BENNY'S BERRY-ADE, a wooden stand, and a lever contraption labeled SQUEEZE-O-MATIC
L("a12", "BENNY", "Benny's Berry-ade! I build the stand and the Squeeze-o-Matic from scrap wood.",
  say="{r:+4 p:+4}Benny's {beat:0.15} Berry ade! {beat:0.3} {=}I build the stand {beat:0.05} and the Squeeze-o-Matic {beat:0.08} from scrap wood.",
  r=2)  # lit up, an inventor sharing his favourite idea
L("a13", "BENNY", "Five coins buys a basket of berries from Ada's co-op, a jar of Mrs. Turnip's honey, and ten acorn cups.",
  say="Five coins buys a basket of berries from Ada's co-op, {beat:0.15} a jar of Missus Turnip's honey, {beat:0.15} and ten acorn cups.",
  sfx=[("acorn_pop", 1.9), ("acorn_pop", 3.8), ("acorn_pop", 5.4)])  # counting on his fingers; each item pops up on the blueprint
L("a14", "BENNY", "That's ten cups of berry-ade. I sell each cup for one coin, and if every cup sells... ten coins!",
  say="That's ten cups of berry ade. {beat:0.3} I sell each cup for one coin, {beat:0.15} {r:-6 p:-2}and if every cup sells... {beat:0.4} {r:+6 p:+8}ten coins!",
  gap=0.2, sfx=[("ting", 6.4)])  # a careful "if", then proud
H("a14b", 2.8, sfx=[("chalk", 0.2), ("chalk", 0.9), ("ting", 1.6)])  # the sums write themselves across the blueprint in Benny's handwriting: 10 CUPS x 1 COIN = 10 COINS (if every cup sells)
L("a15", "FELIX", "Ten? Ten is a rounding error! My kit says five HUNDRED! And your stand means... work.",
  say="Ten? {beat:0.2} Ten is a rounding error! {beat:0.25} {r:+4 p:+6}My kit, says five hundred! {beat:0.35} {=}And your stand means... {beat:0.75} {r:-10 p:-6}work.",
  gap=0.2, sfx=[("e6_shudder", 5.5)])  # scoffing; then he shudders at the word
H("a15b", 1.2)  # Felix shudders all the way to the tip of his tail
L("a16", "BENNY", "Five hundred coins... I could build a GOLDEN Squeeze-o-Matic. With a cup holder. For the cups.",
  say="{r:-10 p:+2}Five hundred coins... {beat:0.45} I could build a golden Squeeze-o-Matic. {beat:0.4} {r:-6}With a cup holder. {beat:0.4} {r:-8 p:-2}For the cups.",
  sfx=[("glitter_fall", 0.4)], gap=0.1)  # dreamily, gazing up; a golden thought bubble blooms over his head
H("a16b", 3.6, sfx=[("sparkle", 0.3), ("e6_bling", 1.6)])  # inside the bubble: a GOLDEN Squeeze-o-Matic on a velvet stage, one tiny cup holder, one tiny cup in it; Benny sighs happily
L("a17", "HAZEL", "Benny.", r=-8, p=-4, gap=0.5, sfx=[("pop", 0.5)])  # flat, a nudge; the bubble pops
L("a18", "BENNY", "Right. Five hundred... or ten. Easy money... or hard work. And I've only got five coins. I can't do both.",
  say="{r:+6}Right. {beat:0.3} {=}Five hundred... {beat:0.2} or ten. {beat:0.35} Easy money... {beat:0.2} or hard work. {beat:0.5} {r:-4 p:-2}And I've only got five coins. {beat:0.3} {r:-8 p:-4}I can't do both.",
  gap=0.2)  # snapping back; torn, looking from one hand to the other
H("a18b", 3.2, sfx=[("e6_bling", 0.3), ("e6_crumple", 1.5)])  # TWO ROADS: the glittering kit on one side, the crumpled blueprint on the other; Benny's eyes ping-pong between them
L("a19", "HAZEL", "That's a trade-off! Like my seeds and my costume.",
  say="That's a trade-off! {beat:0.25} Like my seeds and my costume.", r=2, p=4, gap=0.2)  # Episode 5 callback; bright recognition
H("a19b", 2.4, sfx=[("e6_bling", 0.2)])  # a quick memory insert (Episode 5): Hazel's clipboard, her seed packet on one pan of a little balance and her costume on the other; the balance tips
L("a20", "SAMMY", "And it's not even really your money. It's Grandpa's, entrusted!",
  say="And it's not even really your money. {beat:0.25} {r:+4 p:+6}It's Grandpa's, {beat:0.2} entrusted!", gap=0.2)  # helpful, a little too loud
H("a20b", 1.8, sfx=[("glint", 0.3)])  # Benny looks down at his pouch; a soft golden memory of Grandpa's old hands placing five coins in his (Episode 1)
# ACT ONE SET-PIECE (fun pass, a20c-a20j, NEW): "Two Bennys". Pulled both ways, Benny pops into two: now he can do BOTH!
# ...with one pouch. The Cold Open's flash (c10-c14) is the tug at a20i. SPROING: he spins across the square until one
# wrinkly finger stops him: Grandpa, who arrived unseen, as always ("Does he ALWAYS do that?" "Always.").
L("a20c", "FELIX", "Entrusted, schmentrusted! This way, my boy!",
  say="Entrusted, {beat:0.05} shmentrusted! {beat:0.25} {r:+6 p:+6}This way, my boy!", r=6, sfx=[("swish", 1.9)])  # NEW. barging in; he grabs Benny's right hand and hauls him toward the kit
L("a20d", "SAMMY+HAZEL", "No, THIS way, Benny!", say="No, {beat:0.05} this way, Benny!", r=4, sfx=[("swish", 0.1)])  # NEW. they grab his left hand and haul toward the blueprint
H("a20e", 2.4, sfx=[("strain", 0.0), ("skid", 0.6), ("skid", 1.3), ("e6_split", 1.9)])  # NEW. tug-of-war: Benny sways left... right... left, heels skidding, his backward cap spinning round on his head; POP! a puff of green leaves, and there are TWO Benny Beans; Felix tumbles back holding one, Sammy and Hazel tumble back holding the other
L("a20f", "BENNY", "Whoa! There's TWO of me! Now I can do BOTH!",
  say="Whoa! {beat:0.2} There's two of me! {beat:0.3} {r:+6 p:+8}Now I can do both!", r=4, p=6, sfx=[("clack", 2.6)])  # NEW. both Bennys at once (one voice, two mouths), thrilled; they high-five
H("a20g", 1.8, sfx=[("whoosh", 0.1), ("boing", 1.1)])  # NEW. kit-Benny dashes for the kit and stand-Benny for the blueprint... BOING, both jerk to a stop: ONE pouch, its drawstring pulled tight between them; they peek inside: five coins, not ten
L("a20h", "BENNY", "...Aw, beans. Still only five coins.", say="Aw, beans. {beat:0.35} {r:-6 p:-4}Still only five coins.", r=-6, p=-2)  # NEW. both Bennys, flat, in unison, to camera
H("a20i", 2.8, sfx=[("strain", 0.0), ("e6_sproing", 0.9), ("spin", 1.2)])  # NEW. they narrow their eyes and tug (the Cold Open's tug, glimpsed again without words); SPROING: the drawstring yanks them back together into one Benny, who spins like a top across the square, faster and faster, toward the left of frame
H("a20j", 1.2, sfx=[("catch", 0.3)])  # NEW. one wrinkly finger reaches into frame and stops him dead, mid-spin, by the button of his cap, the way you stop a spinning top
H("a21", 3.0, sfx=[("e6_rustle", 0.3), ("gasp_swoosh", 1.3)])  # CHANGED (picture only, fun pass): GRANDPA MOSS is simply there beside them, still stopping the dizzy Benny with one finger on his cap, teacup in his other hand, not a drop spilled; nobody saw him come; nobody ever does; the friends jump
L("a21a", "HAZEL", "Grandpa?! When did you get here?", say="Grandpa?! {beat:0.2} When did you get here?", r=4, p=6)  # NEW. astonished
L("a21b", "GRANDPA", "Oh... somewhere between the first Benny and the second.",
  say="Oh... {beat:0.3} somewhere between the first Benny {beat:0.1} and the second.", r=-4, sfx=[("e6_sip", 3.9)])  # NEW. perfectly calm; a sip of tea; Benny wobbles, dizzy, still held up by one finger
L("a21c", "FELIX", "Does he ALWAYS do that?", say="Does he always do that?", r=-2, p=2, gap=0.3)  # NEW. ears flat, to the friends
L("a21d", "SAMMY+HAZEL+BENNY", "Always.", r=-6, p=-4, gap=0.45)  # NEW. flat, in unison, without looking round (the series gag, said out loud at last)
L("a22", "GRANDPA", "Mm-hmm. And every trade-off has a hidden price tag.",
  say="Mm hmm. {beat:0.4} And every trade-off {beat:0.1} has a hidden price tag.", r=-2, gap=0.2)  # unhurried, a twinkle
H("a22b", 1.4, sfx=[("e6_ghost_turn", 0.2)])  # the camera drifts to the kit's 5-COINS tag; for a blink, a faint second tag shimmers behind it, then is gone
L("a23", "BENNY", "A HIDDEN price tag? Where?",
  say="A hidden price tag? {beat:0.3} {r:+6 p:+8}Where?", r=4, p=4, gap=0.3, sfx=[("e6_rummage", 1.2)])  # peering under the kit, behind the cart
L("a24", "GRANDPA", "Sammy. Seed Lab. And bring a sheet.",
  say="Sammy. {beat:0.35} Seed Lab. {beat:0.45} {r:-4 p:-2}And bring a sheet.")  # brisk, pleased
L("a25", "SAMMY", "A sheet?", r=-4, p=10, gap=0.3)  # head tilted
L("a26", "GRANDPA", "You'll see.", say="You'll see.", r=-8, p=-2, gap=0.4)  # a slow smile
H("a27", 3.0, sfx=[("whoosh", 0.3), ("swish", 1.6)])  # Sammy zips off and zips back trailing a bedsheet like a cape; a leaf wipe carries us into the Seed Lab

# ───────────────────────── THE SEED LAB ─────────────────────────
H("s00", 2.8, seg="The Seed Lab: The Ghost Tag", sfx=[("lab_bubble", 0.2), ("bulbs", 0.9), ("chalk", 1.6)])  # the Seed Lab (grown-ups' reminder pill appears now, 7 s): two chalk paths split at a fork across the bench; a little wooden Benny figure at the fork; Path A ends at a tiny model GET RICH QUICK KIT, Path B at a tiny model berry-ade stand; each wears a paper tag: 5 COINS
L("s01", "SAMMY", "Welcome to the Seed Lab! Two paths! Same price! Five coins each!",
  say="Welcome to the Seed Lab! {beat:0.3} {r:+4 p:+4}Two paths! {beat:0.15} Same price! {beat:0.15} {r:+6 p:+6}Five coins each!",
  sfx=[("pop", 1.75), ("pop", 2.55), ("ding", 3.4)])  # game-show host, hopping along the chalk
L("s02", "SAMMY", "So it doesn't matter which one Benny picks, right? Same price!",
  say="So it doesn't matter which one Benny picks, {beat:0.1} right? {beat:0.3} {r:+4 p:+6}Same price!")  # breezy, sure of himself (the misconception)
L("s03", "HAZEL", "Hmm. Is it, really?", say="Hmm. {beat:0.45} Is it, really?", r=-4, gap=0.4)  # one eyebrow up
L("s04", "SAMMY", "What do YOU think? What's the REAL cost of buying the kit?",
  say="{r:-4 p:+4}What do you think? {beat:0.4} {=}What's the real cost {beat:0.1} of buying the kit?", r=-2)  # to camera, leaning in
P("s05", 3.0, "What's the REAL cost?")
L("s06", "SAMMY", "Most people think the cost is just the number on the tag. Five coins. Done. But watch this...",
  say="Most people think the cost is just the number on the tag. {beat:0.3} Five coins. {beat:0.2} Done. {beat:0.55} {r:-12 p:-4 v:-4}But watch this...",
  gap=0.2)  # brisk, then a stage whisper
H("s07", 4.0, sfx=[("e6_dim", 0.1), ("e6_ghost", 1.0), ("whoosh", 2.0), ("stagger", 2.3)])  # CHANGED (picture + sfx, fun pass): the lab lights dim; a ghostly, softly glowing second price tag floats up from the kit path, wobbling: "Ooooooo" (CAPTION as a sound effect: [ghostly Ooooooo]); silly, never scary; at the "Ooooo" Benny leaps straight into little Hazel's arms, and she staggers under a bean three times her height
L("s08", "SAMMY", "A GHOST TAG! I love it!",
  say="{r:-6 p:+12}A ghost tag! {beat:0.3} {r:+6 p:+8}I love it!", r=4, gap=0.3)  # delighted, wings up
L("s08a", "HAZEL", "Benny. It's a price tag.", say="Benny. {beat:0.3} It's a price tag.", r=-6, p=-4, gap=0.25)  # NEW. flat, straining, Benny still in her arms
L("s08b", "BENNY", "A SPOOKY price tag.", say="A spooky {beat:0.05} price tag.", r=-4, p=8, gap=0.4)  # NEW. not getting down; hugging his knees
H("s09", 3.0, sfx=[("e6_ghost_turn", 0.3)])  # the ghost tag turns; it reads: THE BERRY-ADE STAND YOU'LL NEVER BUILD
L("s10", "GRANDPA", "When you choose something, you give up the next-best thing you could have had. That's called opportunity cost. It's the ghost tag on every choice.",
  say="When you choose something, {beat:0.15} you give up the next-best thing you could have had. {beat:0.5} That's called {beat:0.1} {r:-8 p:-2}opportunity cost. {beat:0.45} {=}It's the ghost tag {beat:0.1} on every choice.",
  sfx=[("badge", 4.9)])  # warm teacher; savours the new word
H("s11", 3.6)  # VOCAB card: OPPORTUNITY COST = the next-best thing you give up when you choose (held long enough to read twice)
H("s12", 3.0, sfx=[("e6_ghost2", 0.3)])  # a second ghost tag rises over the berry-ade stand: THE KIT... AND YOUR SATURDAY AFTERNOONS
L("s13", "BENNY", "So the kit's REAL price isn't five coins. It's five coins plus my whole stand.",
  say="So the kit's {beat:0.1} real price {beat:0.15} isn't five coins. {beat:0.45} {r:-6 p:-2}It's five coins... {beat:0.2} plus my whole stand.",
  r=-6)  # slowly, the penny dropping
L("s14", "HAZEL", "And the stand has a ghost tag too. It costs five coins, plus time and work.",
  say="And the stand has a ghost tag too. {beat:0.3} It costs five coins, {beat:0.1} plus time {beat:0.05} and work.")  # fair-minded, tapping her clipboard
L("s15", "GRANDPA", "Every choice has a cost and a benefit. The cost is what you give. The benefit is the good you get.",
  say="Every choice has a cost {beat:0.1} and a benefit. {beat:0.45} The cost is what you give. {beat:0.35} The benefit {beat:0.1} is the good you get.",
  sfx=[("badge", 3.0)])
H("s16", 3.2)  # ON-SCREEN: COST = what you give · BENEFIT = the good you get
H("s17", 5.0, sfx=[("chalk", 0.2), ("chalk", 1.2), ("chalk", 2.4), ("chalk", 3.4)])  # the chalkboard fills, side by side: PATH A: Pay 5 coins -> "500 coins!" (Evidence: ???) | PATH B: Pay 5 coins -> 10 cups x 1 coin = 10 coins (if every cup sells) + new skills + happy neighbors
L("s18", "SAMMY", "Ooh! I've had ghost tags! When I picked my scarf, the ghost tag was the swing! And when I nap all afternoon, the ghost tag is flying practice!",
  say="{r:-8 p:+8}Ooh! {beat:0.2} {=}I've had ghost tags! {beat:0.3} When I picked my scarf, {beat:0.1} the ghost tag was the swing! {beat:0.35} And when I nap all afternoon, {beat:0.1} {r:-4 p:-2}the ghost tag is flying practice!",
  r=4)  # Episode 4 callback; tumbling out in excitement; the last bit sheepish
L("s19", "HAZEL", "And when I bur— when I put my coins somewhere safe, the ghost tag was... nothing! Nothing at all.",
  say="And when I bur, {beat:0.3} {r:-4 p:-2}when I put my coins somewhere safe, {beat:0.1} the ghost tag was... {beat:0.6} {r:+6 p:+6}nothing! {beat:0.15} Nothing at all.",
  gap=0.2)  # catches herself mid-word; covers too brightly
H("s20", 2.4)  # Grandpa Moss looks at Hazel over his spectacles a moment longer than the others. He says nothing.
L("s21", "GRANDPA", "Even \"free\" things have ghost tags. A free afternoon costs the afternoon.",
  say="Even free things have ghost tags. {beat:0.45} {r:-4 p:-2}A free afternoon {beat:0.1} costs the afternoon.")  # gently, turning back to everyone
L("s22", "GRANDPA", "Want to see someone who looked at both price tags, even the ghost one? Let's count the rings.",
  say="Want to see someone who looked at both price tags, {beat:0.15} even the ghost one? {beat:0.5} Let's count the rings.",
  gap=0.4)  # turning to the bark

# ───────────────────────── THE RING WINDOW ─────────────────────────
H("r00", 3.4, seg="The Ring Window: The Prince Who Walked Away", sfx=[("ripple", 0.4), ("ripple", 1.6), ("glow", 2.2)])  # Grandpa lays his hand on the bark; the rings ripple; the knothole glows
L("r01", "GRANDPA", "Some rings show a sudden change: a lightning scar, a fire mark. Let's count back to a choice that changed the story of a whole nation... to a palace by the Nile.",
  say="Some rings show a sudden change: {beat:0.25} a lightning scar, {beat:0.1} a fire mark. {beat:0.55} Let's count back {beat:0.1} to a choice that changed the story of a whole nation... {beat:0.45} {r:-6 p:-2}to a palace by the Nile.",
  r=-4, sfx=[("timesweep", 5.6)])  # his finger finds a dark scar in the rings
H("r02", 5.6, sfx=[("e6_nile", 0.0), ("glint", 2.6)])  # watercolor and stained-glass light, objects only: a glittering palace by the Nile; gold and lapis halls, fine linen curtains lifting in the breeze, banquet tables heaped with figs and grapes, a royal cat asleep on a silk cushion, a golden cup on a marble ledge; papyrus and reeds along the river
L("r03", "GRANDPA", "Moses was born a Hebrew, a son of slaves. But he was raised in Pharaoh's palace as the son of Pharaoh's daughter. Gold. Feasts. Servants. All the treasures of Egypt.",
  say="Moses was born a Hebrew, {beat:0.1} a son of slaves. {beat:0.5} But he was raised in Pharaoh's palace {beat:0.1} as the son of Pharaoh's daughter. {beat:0.55} Gold. {beat:0.35} Feasts. {beat:0.35} Servants. {beat:0.45} {r:-6 p:-2}All the treasures of Egypt.",
  sfx=[("glint", 9.4), ("e6_platter", 10.4)])  # the camera glides over the gold, the platters, the empty silk thrones
L("r04", "BENNY", "Okay, that's way better than five hundred coins.",
  say="Okay, {beat:0.2} that's way better than five hundred coins.", r=-4, p=2, gap=0.45)  # impressed, a low whistle in his voice
L("r05", "GRANDPA", "And then the Bible says that when Moses was grown, \"he went out unto his brethren, and looked on their burdens.\"",
  say="And then the Bible says that when Moses was grown, {beat:0.4} {r:-10 p:-3}he went out unto his brethren, {beat:0.25} and looked on their burdens.",
  gap=0.2)
H("r06", 6.0, sfx=[("e6_brickyard", 0.0)])  # dusty ochre, objects only: a brickyard under a hard sun; rows of mud bricks drying, straw, heavy brick baskets with worn rope handles, a donkey bowed under its load; at the edge of the yard a single line of footprints stops in the sand, as if someone stood there a long while, watching
L("r07", "GRANDPA", "Many years later, the book of Hebrews explained Moses' choice: \"By faith Moses, when he was come to years, refused to be called the son of Pharaoh's daughter; Choosing rather to suffer affliction with the people of God, than to enjoy the pleasures of sin for a season.\"",
  say="Many years later, {beat:0.1} the book of Hebrews explained Moses' choice: {beat:0.5} {r:-10 p:-3}By faith Moses, {beat:0.15} when he was come to years, {beat:0.2} refused to be called the son of Pharaoh's daughter; {beat:0.45} choosing rather to suffer affliction with the people of God, {beat:0.3} than to enjoy the pleasures of sin {beat:0.1} for a season.",
  gap=0.4)  # Scripture: slower, lower, every word placed
L("r08", "SAMMY", "He gave up the PALACE?", say="He gave up {beat:0.1} {r:-4 p:+10}the palace?", r=-4, p=6, gap=0.4)  # astonished, small
L("r09", "GRANDPA", "He looked at both price tags. Egypt's treasure was real, but only \"for a season.\" Hebrews says he was \"Esteeming the reproach of Christ greater riches than the treasures in Egypt.\" His choice pointed ahead to Jesus, and to a reward that lasts forever.",
  say="He looked at both price tags. {beat:0.45} Egypt's treasure was real, {beat:0.15} but only {r:-8 p:-2}for a season. {beat:0.5} {=}Hebrews says he was {beat:0.2} {r:-10 p:-3}esteeming the reproach of Christ {beat:0.1} greater riches than the treasures in Egypt. {beat:0.55} {=}His choice pointed ahead to Jesus, {beat:0.15} {r:-4 p:-1}and to a reward that lasts forever.",
  gap=0.3)
H("r10", 6.6, sfx=[("e6_cup_down", 1.0), ("e6_sand_steps", 2.8)])  # HOLD the turning point (objects and light only): the golden cup is set down on the marble ledge with a soft clink, a royal ring beside it; then a line of footprints leads out through the palace gate, across the sand, toward the brickyard and the humble tents; the gold glows behind, but the light ahead is warmer
L("r11", "BENNY", "So he picked the harder road on purpose?",
  say="So he picked the harder road... {beat:0.15} on purpose?", r=-8, p=-2, v=-1)  # wondering, quiet
L("r12", "GRANDPA", "Because he could see the ghost tag on the palace: everything that really mattered.",
  say="Because he could see the ghost tag on the palace: {beat:0.4} {r:-6 p:-2}everything that really mattered.", gap=0.5)
H("r13", 2.6, sfx=[("glow", 0.2), ("shimmer", 0.6)])  # the memory verse glows in golden script: "...choose you this day whom ye will serve; ...but as for me and my house, we will serve the LORD." Joshua 24:15
L("r14", "GRANDPA", "Years later, Moses' helper Joshua told the people, \"choose you this day whom ye will serve... but as for me and my house, we will serve the LORD.\"",
  say="Years later, {beat:0.1} Moses' helper Joshua told the people, {beat:0.4} {r:-10 p:-3}choose you this day {beat:0.15} whom ye will serve... {beat:0.45} but as for me and my house, {beat:0.2} we will serve the Lord.",
  gap=0.5)  # Scripture: slower, lower; the golden words light up as he reads them
L("r15", "GRANDPA", "That means every day we choose who we'll follow. And my family and I choose God.",
  say="That means every day {beat:0.1} we choose who we'll follow. {beat:0.5} {r:-4 p:-1}And my family and I {beat:0.15} choose God.",
  gap=0.3)  # simple and sure
H("r16", 3.0, sfx=[("badge", 0.3)])  # VIRTUE SPOTLIGHT: WISDOM

# ───────────────────────── ACT TWO ─────────────────────────
H("b00", 2.4, seg="Act Two: Benny's Berry-ade", sfx=[("e6_cart", 0.2)])  # back at Felix's cart; Benny stands taller now, the blueprint in hand
L("b01", "BENNY", "Mr. Fox, one question. Who has actually gotten five hundred coins from this kit?",
  say="Mister Fox, {beat:0.2} one question. {beat:0.45} Who has actually gotten five hundred coins {beat:0.1} from this kit?",
  r=-4)  # calm and polite, the way Grandpa asks things
L("b02", "FELIX", "Oh, loads and loads of people!", r=4, gap=0.25)  # breezy, waving a paw
L("b03", "BENNY", "Name one.", r=-10, p=-4, gap=0.3)  # flat, firm
L("b04", "FELIX", "...Me. Every time somebody buys one.",
  say="Me. {beat:0.55} {r:-6 p:-4}Every time somebody buys one.", r=-4, p=-2, pre=0.9)  # a long beat; then a tiny, sheepish answer
L("b05", "BENNY", "So the kit makes money... for you.",
  say="So the kit makes money... {beat:0.4} {r:-6 p:-2}for you.", r=-6, gap=0.35)  # dry, the penny dropping
L("b06", "FELIX", "Okay! Okay! Half price! Two and a half coins!",
  say="Okay! {beat:0.05} Okay! {beat:0.15} {r:+6 p:+4}Half price! {beat:0.15} {r:+10 p:+6}Two and a half coins!",
  r=8, p=2, pre=0.2, sfx=[("e6_gulp", -0.15)])  # sweating, gabbling
L("b07", "BENNY", "Still the same ghost tag. If I buy the kit, I give up a real stand, real customers, and everything I'd learn. If I build the stand, I give up... a pebble and a visor.",
  say="Still the same ghost tag. {beat:0.45} If I buy the kit, {beat:0.1} I give up a real stand, {beat:0.08} real customers, {beat:0.08} and everything I'd learn. {beat:0.5} If I build the stand, {beat:0.1} I give up... {beat:0.45} {r:-4 p:+4}a pebble and a visor.",
  r=-4)  # steady, counting it out; a wry finish
L("b08", "SAMMY", "A pebble with a FACE.", say="A pebble {beat:0.1} with a face.", r=-8, p=-4, gap=0.3)  # deadpan correction
L("b09", "BENNY", "I'll take the stand.", say="I'll take the stand.", r=-6, p=4, gap=0.3)  # grinning
L("b10", "FELIX", "Wait, wait! I'll throw in a second Lucky Visor! You'll be twice as lucky!",
  say="Wait, {beat:0.05} wait! {beat:0.15} I'll throw in a second Lucky Visor! {beat:0.25} {r:+6 p:+6}You'll be twice as lucky!",
  r=6, sfx=[("ting", 2.9)])  # desperate cheer, holding up two visors
L("b11", "BENNY", "Mr. Fox, if those visors were lucky, you'd be wearing both of them.",
  say="Mister Fox, {beat:0.2} if those visors were lucky... {beat:0.35} {r:-4 p:-2}you'd be wearing both of them.", gap=0.6)  # kind but unanswerable
L("b12", "FELIX", "Fine! Enjoy your WORK! Kids these days. Thinking.",
  say="Fine! {beat:0.15} {r:+4 p:+4}Enjoy your work! {beat:0.6} {=}{r:-8 p:-5 v:-5}Kids these days. {beat:0.45} {r:-12 p:-6 v:-6}Thinking.",
  sfx=[("e6_pack", 0.3), ("clank", 2.0), ("e6_pogo", 3.3)])  # CHANGED (sfx + picture, fun pass): packing up in a huff, the heavy gilded kit under his arm; on "Kids these days" he yanks the big coil spring off his cart's axle, stands it on end and hops on like a pogo stick; muttering "Thinking." he boings away (no wheeling off)
# FELIX'S GETAWAY, PART ONE (series gag, fun pass, b12a-b12b, NEW): the pogo spring is so weighed down by the gilded kit
# that he bounces one weary inch at a time. Part two, the Fast EXIT itself, is at the end of the twist (b24o-b24q).
H("b12a", 2.4, sfx=[("e6_pogo", 0.2), ("e6_pogo", 1.2), ("e6_pogo", 2.2)])  # NEW. boing... boing... boing: one weary inch at a time; a snail slides past him, and out of frame
L("b12b", "FELIX", "...This is the QUICK part.", say="This is the... {beat:0.15} quick part.", r=-8, p=-4, v=-2, gap=0.5, sfx=[("e6_pogo", 1.5)])  # NEW. deadpan, to camera, mid-boing
H("b13", 4.8, sfx=[("clink", 0.5), ("clink", 1.9), ("clink", 3.1), ("e6_cups", 3.4)])  # montage: Benny pays Ada the ant for a basket of berries (clink), Mrs. Turnip for a jar of honey (clink), and buys a stack of ten acorn cups (clink, clink, clink)
H("b14", 2.6, sfx=[("e6_pouch", 0.25), ("e6_pouch", 0.95), ("e6_moth", 1.55)])  # he shakes his pouch: empty; a moth flies out (matching the cold open exactly, same framing, same bassoon note)
L("b15", "BENNY", "And THAT'S how I got here.", say="And that's {beat:0.1} how I got here.", r=-4, p=2, gap=0.6)  # to camera, a shrug and a grin
H("b16", 6.0, sfx=[("e6_saw", 0.3), ("hammer", 3.4), ("hammer", 3.9), ("hammer", 4.4)])  # CHANGED (picture, fun pass): montage to the main theme on banjo: Benny, Sammy and Hazel build the stand from scrap wood; Benny saws, then hammers; far in the background, tiny, Felix is still boinging slowly across the square on his spring (a clue for the twist; he stays in the distance through b21)
L("b17", "BARNABY", "Measure twice!", fx="distant", r=-2, gap=0.3)  # Barnaby the beaver, calling from far across the square
H("b18", 5.4, sfx=[("e6_ratchet", 0.4), ("e6_ratchet", 1.2), ("e6_paint", 2.2), ("e6_paint", 2.7), ("e6_squirt", 4.3)])  # the Squeeze-o-Matic goes up: a lever, a wheel, a funnel; Hazel paints the sign: BENNY'S BERRY-ADE, 1 COIN; Sammy tests the lever and gets squirted in the face; he licks his beak happily
L("b19", "SAMMY", "Mmm! That's a ten out of ten!", say="Mmm! {beat:0.2} That's a ten out of ten!", r=4, gap=0.5)  # dripping purple, blissful
H("b20", 2.4, sfx=[("sign_flip", 0.4), ("sparkle", 1.0)])  # opening day: the OPEN sign flips; Benny stands behind the counter, beaming
H("b21", 4.4, sfx=[("e6_leaf", 0.4), ("e6_cricket", 2.2), ("e6_pogo", 3.6)])  # CHANGED (sfx + picture, fun pass): nobody comes. A leaf blows past. A cricket chirps. Benny's smile slowly wilts (no music: a full 4 seconds of quiet); far behind him, one faint boing: Felix, only as far as the creek, bounces one weary inch
L("b22", "BENNY", "Seventy percent sure. Sixty...",
  say="Seventy percent sure. {beat:0.7} {r:-8 p:-4}Sixty...", r=-10, p=-4, v=-1.5, gap=0.4)  # quietly, to himself
L("b23", "SAMMY", "Benny, it's only been four minutes.",
  say="Benny, {beat:0.2} it's only been four minutes.", r=-6, p=-2)  # patting his arm, gently
L("b24", "HAZEL", "Good things take time to grow. Even berry-ade.",
  say="Good things take time to grow. {beat:0.35} {r:+2 p:+4}Even berry ade.", r=-4, gap=0.5)  # warm, wise
# THE TWIST (fun pass, b24a-b24q, NEW; about two-thirds through the story): at the slowest moment Felix boings back with
# his best offer ever, the kit for FREE. "Then it's got no ghost tag!" Benny pulls his goggles down: the biggest ghost
# tag yet, YOUR TWO BEST FRIENDS. Paradox: FREE can cost the MOST. Clues: c07, a22b, a07-a08, s21, b16-b21.
H("b24a", 1.8, sfx=[("e6_pogo", 0.3), ("e6_pogo", 1.1)])  # NEW. boing... boing: Felix bounces into frame beside the stand on his coil spring, the kit under his arm, puffing; he has got exactly as far as the creek
L("b24b", "SAMMY", "Mr. Fox? You only got as far as the CREEK?", say="Mister Fox? {beat:0.2} You only got as far as the creek?", r=-2, p=4)  # NEW. genuinely puzzled
L("b24c", "FELIX", "I'm pacing myself. Slow day? Then here's my best offer EVER: the kit... FREE!",
  say="I'm pacing myself. {beat:0.35} {r:+4 p:+4}Slow day? {beat:0.15} Then here's my best offer ever: {beat:0.2} the kit... {beat:0.3} {r:+8 p:+8}free!",
  r=4, sfx=[("sparkle", 5.0)])  # NEW. puffing; then the showman again, hopping off and holding the kit out over the counter
L("b24d", "SAMMY", "FREE? Then it's got no ghost tag!", say="Free? {beat:0.2} {r:+6 p:+8}Then it's got no ghost tag!", r=4, p=6)  # NEW. delighted; he thinks he has solved it (he has forgotten Grandpa's "Even free things have ghost tags")
H("b24e", 3.6, sfx=[("e6_goggles", 0.3), ("e6_ghost", 0.8)])  # NEW. Benny pulls his goggles down over his eyes (snap); through them the faint shimmer behind the kit's tag grows into a ghost tag, the biggest yet, wobbling "Ooooo"; Sammy and Hazel stare; Felix looks over his shoulder, baffled, and waves a paw right through it: he can't see it
H("b24f", 1.6, sfx=[("e6_ghost_turn", 0.2)])  # NEW. the ghost tag turns: YOUR TWO BEST FRIENDS (held long enough to read twice; it drifts between Sammy and Hazel)
L("b24g", "BENNY", "Step one: sell this kit to two friends. So FREE costs the most of all: my two best friends.",
  say="Step one: {beat:0.15} sell this kit to two friends. {beat:0.55} {r:-4 p:-2}So free costs the most of all: {beat:0.3} my two best friends.",
  r=-6)  # NEW. the penny drops; quiet and sure; he pushes his goggles back up
L("b24h", "BENNY", "And I'm not selling my friends a pebble.", say="And I'm not selling my friends... {beat:0.15} a pebble.", r=-4, p=2)  # NEW. a wry little smile
L("b24i", "FELIX", "It's not a pebble! It's a pebble with a FACE! ...I mean, a seed.",
  say="It's not a pebble! {beat:0.15} {r:+6 p:+6}It's a pebble with a face! {beat:0.7} {=}{r:-8 p:-6 v:-3}I mean... {beat:0.1} a seed.",
  r=6, gap=0.5)  # NEW. the third "pebble with a face", flipped: it comes from Felix himself; then the slow, sheepish correction (music out)
L("b24j", "HAZEL", "Besides, friends are worth more than five hundred coins. Not that I'm counting... For once, I'm really not.",
  say="Besides, {beat:0.1} friends are worth more than five hundred coins. {beat:0.35} Not that I'm counting... {beat:0.55} {r:-4 p:+4}For once, {beat:0.1} I'm really not.",
  r=-2, p=2)  # NEW. Hazel's running gag, flipped: the one thing she won't count; she tucks her clipboard behind her back
# JOYFUL LAUGHTER 1 (NEW)
H("b24k", 1.8, sfx=[("squish", 0.2), ("e6_squeak", 0.6), ("e6_squeak", 1.3)])  # NEW. the friends pile into a hug over the counter; squeezed in the middle, Sammy squeaks like a squeeze toy; Benny squeezes again, just to check: squeak!
L("b24l", "BENNY", "Ha ha ha!", say="Ha ha ha ha!", gap=0.0)  # NEW
L("b24m", "SAMMY", "Ha ha ha ha!", pre=-0.6, gap=0.0)  # NEW. giggling, and squeaking once more
L("b24n", "HAZEL", "Hee hee hee!", pre=-0.8, gap=0.5)  # NEW
L("b24o", "FELIX", "Nobody wants FREE? Fine! Felix's Fast EXIT!",
  say="Nobody wants free? {beat:0.2} {r:+4 p:+2}Fine! {beat:0.2} {r:+6 p:+6}Felix's Fast Exit!", r=6)  # NEW. the series line; back on his spring, he tosses the kit over his shoulder (who needs it?)
H("b24p", 2.2, sfx=[("e6_rustle", 0.3), ("thud", 0.5), ("e6_launch", 1.0)])  # NEW. the kit thumps into a bush behind the stand; the coil spring, suddenly light, goes BOOOING and launches Felix sky-high over the willow
L("b24q", "FELIX", "Whoa-oa-oa! NOW it's quick!", say="Whoa oa oa oa! {beat:0.2} {r:+6 p:+8}Now it's quick!", fx="distant", r=4, gap=0.7)  # NEW. the irony: he couldn't get away quick while he held on to get-rich-quick; a twinkle in the sky where he vanishes
H("b25", 2.0, sfx=[("e6_bell", 0.8)])  # a breath of quiet; then the bell on the stand dings: MRS. TURNIP stands there, holding out a coin
L("b26", "TURNIP", "One cup of your finest, please.", say="One cup of your finest, {beat:0.1} please.", r=-2, gap=0.4)  # grand and kind
H("b27", 4.6, sfx=[("e6_ratchet", 0.2), ("e6_squeeze", 0.6), ("e6_pour", 2.4), ("e6_sip", 3.8)])  # Benny pulls the lever; the Squeeze-o-Matic whirs; a perfect cup of purple berry-ade; Mrs. Turnip sips
L("b28", "TURNIP", "Mmm. That, young man, is the most honest berry-ade I've ever tasted. Not a drop of water snuck in.",
  say="Mmm. {beat:0.45} That, {beat:0.15} young man, {beat:0.15} is the most honest berry ade I've ever tasted. {beat:0.45} {r:-4 p:-2}Not a drop of water snuck in.")  # savouring; a twinkle on "honest"
L("b29", "BENNY", "My first coin. I EARNED it!",
  say="{r:-8 p:-2}My first coin. {beat:0.5} {r:+4 p:+26}I earned it!", r=-6, gap=0.25, sfx=[("chaching", 0.1)])  # holding up the coin; his voice cracks high with joy
H("b30", 4.2, sfx=[("e6_coinflip", 0.2), ("gasp_swoosh", 1.8), ("catch", 3.0)])  # Benny flips the coin in celebration; it sails high, wobbles toward the creek... Hazel gasps... Benny catches it at the last second
L("b31", "BENNY", "Relax, Hazel. It's not like I'm gonna bury it.",
  say="Relax, Hazel. {beat:0.3} It's not like I'm gonna bury it.", r=-2, p=2, gap=0.25)  # breezy, no idea what he's said
L("b32", "HAZEL", "Ha ha ha! Of course not!", r=6, p=2, gap=0.2)  # a laugh a little too loud
H("b33", 2.4, sfx=[("e6_willow", 0.3)])  # her smile fades as she glances toward the willow by the creek
L("b34", "GRANDPA", "Benny, what made you so sure?", say="Benny, {beat:0.15} what made you so sure?", r=-2)  # curious, warm
L("b35", "BENNY", "I'm not totally sure. But I looked at both price tags. Even the ghost ones.",
  say="I'm not totally sure. {beat:0.4} But I looked at both price tags. {beat:0.35} {r:-4 p:+2}Even the ghost ones.", r=-6)  # honest, settled
H("b36", 1.4)  # Benny bows his head; the others do too
L("b37", "BENNY", "Lord, this stand is Yours. Help me run it honest and serve folks well. Amen.",
  say="Lord, {beat:0.2} this stand is Yours. {beat:0.45} Help me run it honest {beat:0.1} and serve folks well. {beat:0.4} Amen.",
  r=-10, p=-2, v=-1)  # a quiet prayer
L("b38", "ALL", "Amen!", gap=0.7)
# ENDING LAUGH (fun pass, b38a-b38g, NEW): "percent sure", the third time, flipped (90... 70 in the Cold Open; 70... 60
# on opening day; now 100... 99)
L("b38a", "SAMMY", "So, Benny, how sure are you NOW?", say="So, Benny, {beat:0.15} how sure are you now?", r=2, p=4)  # NEW. nudging him, grinning
L("b38b", "BENNY", "A hundred percent!", say="{r:+4 p:+10}A hundred percent!", r=2, gap=0.2)  # NEW. arms up
H("b38c", 1.4, sfx=[("clink", 0.6)])  # NEW. he peeks into the till jar: one coin (clink); then at the stack of nine clean acorn cups
L("b38d", "BENNY", "...Ninety-nine. I've still got nine cups to sell.", say="Ninety-nine. {beat:0.4} {r:-4 p:-2}I've still got nine cups to sell.", r=-6, p=-2, gap=0.1)  # NEW. honest, with a lopsided grin
# JOYFUL LAUGHTER 2 (NEW): all four laugh together, Grandpa last and slowest
L("b38e", "SAMMY+HAZEL", "Ha ha ha ha!", say="Ha ha ha ha!", gap=0.0)  # NEW
L("b38f", "BENNY", "Ha ha ha!", say="Ha ha ha ha!", pre=-0.6, gap=0.0)  # NEW
L("b38g", "GRANDPA", "Heh heh heh.", say="Heh, heh, heh.", pre=-0.6, r=-8, gap=0.8)  # NEW. a slow, warm chuckle, his shell shaking

# ───────────────────────── THE OWL'S DEEP DIVE ─────────────────────────
H("o00", 2.8, seg="The Owl's Deep Dive: That Which Is Not Seen", sfx=[("pages", 0.3), ("swish", 1.7)])  # Little Oak College Library; Professor Hoot wears a ghost sheet with two eyeholes; she pulls it off with a flourish
L("o01", "OWL", "What did that choice REALLY cost? Whooo wants to find out? Grown-ups and big kids, this is your segment. Sprouts, stay tuned for a dancing bee.",
  say="What did that choice really cost? {beat:0.3} {r:-12 p:+4}Whoo {r:0 p:+2}wants to find out? {beat:0.4} {=}Grown-ups and big kids, {beat:0.1} this is your segment. {beat:0.35} {r:+4 p:+4}Sprouts, {beat:0.1} stay tuned for a dancing bee.")
L("o02", "OWL", "In 1850, the French economist Frédéric Bastiat wrote a famous essay, \"That Which Is Seen, and That Which Is Not Seen.\"",
  say="In eighteen fifty, {beat:0.1} the French economist {beat:0.05} Fray-deh-reek Bass-tee-ah {beat:0.1} wrote a famous essay, {beat:0.25} That Which Is Seen, {beat:0.15} and That Which Is Not Seen.",
  sfx=[("pages", 0.2)])
H("o03", 2.4, sfx=[("e6_quill", 0.3)])  # SOURCE CARD: Frédéric Bastiat, "That Which Is Seen, and That Which Is Not Seen," 1850 (an old book and a quill, no portrait)
L("o04", "OWL", "Picture a boy who breaks a shopkeeper's window. The onlookers shrug: \"Well, at least the glazier gets work!\" That's what is seen.",
  say="Picture a boy who breaks a shopkeeper's window. {beat:0.45} The onlookers shrug: {beat:0.2} {r:+4 p:+4}Well, at least the glazier gets work! {beat:0.45} {=}That's what is seen.",
  sfx=[("e6_glass", 1.9)])  # illustration, no figures: a stray ball cracks a shop window; a shiny new pane goes in; the coins drop into the glazier's tin
L("o05", "OWL", "But Bastiat asks: what is not seen? The shoes, or the book, the shopkeeper would have bought with that money. The town isn't richer. It's lost a window. Good economists, Bastiat said, look for the unseen.",
  say="But Bass-tee-ah asks: {beat:0.2} what is not seen? {beat:0.45} The shoes, {beat:0.1} or the book, {beat:0.1} the shopkeeper would have bought with that money. {beat:0.45} The town isn't richer. {beat:0.25} {r:-4 p:-2}It's lost a window. {beat:0.45} {=}Good economists, {beat:0.1} Bass-tee-ah said, {beat:0.1} look for the unseen.",
  sfx=[("e6_ghost_turn", 3.4)])  # the unbought shoes and book float up as two little ghost tags
L("o06", "OWL", "A century later, Henry Hazlitt made this the heart of his little classic, Economics in One Lesson: look at the long-run effects on everyone, not just the short-run effects on some.",
  say="A century later, {beat:0.1} Henry Hazlitt made this the heart of his little classic, {beat:0.15} Economics in One Lesson: {beat:0.3} look at the long-run effects on everyone, {beat:0.15} not just the short-run effects on some.",
  sfx=[("pages", 0.2)])  # Hazlitt's slim book on the desk
L("o07", "OWL", "Thomas Sowell summed it up in eight words: \"There are no solutions. There are only trade-offs.\"",
  say="Thomas So-well summed it up in eight words: {beat:0.35} {r:-6 p:-2}There are no solutions. {beat:0.35} There are only trade-offs.",
  sfx=[("e6_quill", 0.2)])  # the quotation writes itself, word by word
H("o08", 2.4)  # SOURCE CARD: Thomas Sowell, A Conflict of Visions, 1987
L("o09", "OWL", "And Milton Friedman popularized a phrase that became the title of his 1975 book: \"There's no such thing as a free lunch.\"",
  say="And Milton Friedman popularized a phrase {beat:0.1} that became the title of his nineteen seventy-five book: {beat:0.35} {r:-4 p:+2}There's no such thing as a free lunch.",
  sfx=[("pages", 0.2)])  # a lunch tray slides in with a ghost tag on the sandwich
H("o10", 2.4, sfx=[("e6_ghost2", 0.4)])  # CHANGED (picture + sfx, fun pass): SOURCE CARD: Milton Friedman, There's No Such Thing as a Free Lunch, 1975 (kept clear and readable); beside it, Professor Hoot reaches for the sandwich on the lunch tray, and its little ghost tag pops up and wobbles "Ooooo" at her; she draws her wing back, dignified
L("o11", "OWL", "Oaks, here's your application. That \"free\" app on your phone? It has a ghost tag. You pay with your time, your attention, and often your data. Before you click \"free,\" ask: what am I giving up that I can't see?",
  say="Oaks, {beat:0.1} here's your application. {beat:0.35} That free app on your phone? {beat:0.3} It has a ghost tag. {beat:0.35} You pay with your time, {beat:0.1} your attention, {beat:0.1} and often your data. {beat:0.45} Before you click free, {beat:0.1} ask: {beat:0.2} {r:-4 p:-2}what am I giving up that I can't see?",
  sfx=[("phone_ping", 1.9)])
L("o12", "OWL", "And now, Sprouts! A honeybee can't visit every flower. So scout bees come home and do a waggle dance! The direction of the dance points the way, and the length of the waggle tells how far. Then the whole hive spends its time on the very best flowers!",
  say="{r:+6 p:+6}And now, Sprouts! {beat:0.35} {=}A honeybee can't visit every flower. {beat:0.3} So scout bees come home {beat:0.1} {r:+4 p:+4}and do a waggle dance! {beat:0.35} {=}The direction of the dance points the way, {beat:0.15} and the length of the waggle tells how far. {beat:0.35} {r:+2 p:+4}Then the whole hive spends its time on the very best flowers!",
  sfx=[("buzz", 3.6)])
H("o13", 4.8, sfx=[("e6_waggle", 0.2), ("e6_bookfall", 3.1), ("e6_mmhm", 3.9)])  # Bea Honeycutt does an enthusiastic waggle dance across the library desk; a book falls on her; she gives a muffled thumbs-up from underneath

# ───────────────────────── STEWARD CHALLENGE ─────────────────────────
H("k00", 2.4, seg="Steward Challenge", sfx=[("badge", 0.4)])  # Sammy, wearing a small white sheet with eyeholes, floats in front of Hazel
L("k01", "SAMMY", "Boo! I'm a ghost tag! It's the Steward Challenge!",
  say="{r:-10 p:-6}Boo! {beat:0.3} {=}{r:+2 p:+4}I'm a ghost tag! {beat:0.3} {r:+6 p:+6}It's the Steward Challenge!")  # a "spooky" boo that cracks into a giggle
L("k02", "HAZEL", "When you choose something this week, like a snack, a game, or how to spend a Saturday, say out loud what your ghost tag is: the thing you're giving up.",
  say="When you choose something this week, {beat:0.15} like a snack, {beat:0.05} a game, {beat:0.05} or how to spend a Saturday, {beat:0.3} say out loud what your ghost tag is: {beat:0.2} the thing you're giving up.")
H("k03", 3.2)  # ON-SCREEN: WHEN I make a choice, I WILL name my ghost tag out loud.
L("k04", "HAZEL", "Then ask: was it worth it? Sometimes the answer is yes! A ghost tag isn't bad. It just helps you choose with your eyes open.",
  say="Then ask: {beat:0.2} was it worth it? {beat:0.35} {r:+4 p:+4}Sometimes the answer is yes! {beat:0.35} {=}A ghost tag isn't bad. {beat:0.25} It just helps you choose {beat:0.1} with your eyes open.")
L("k05", "SAMMY", "Draw your ghost tags with a grown-up on page six of your Steward's Seed Journal.",
  say="Draw your ghost tags with a grown-up {beat:0.1} on page six of your Steward's Seed Journal.", gap=0.15)
H("k06", 1.3, sfx=[("swish", 0.2)])  # the sheet slips down over his eyes
L("k07", "SAMMY", "I can't see anything. Is this the unseen?",
  say="I can't see anything. {beat:0.45} {r:-4 p:+6}Is this the unseen?", r=-4, gap=0.5)  # muffled-cheerful, bumping gently into Hazel

# ───────────────────────── SEED RECAP ─────────────────────────
H("q00", 2.2, seg="Seed Recap", sfx=[("ding", 0.3)])  # the acorn board, tiny reading glasses on each acorn; Professor Hoot perches on top as guest host
L("q01", "OWL", "A guest Seed Recap! Question one: What do we call the next-best thing you give up when you choose?",
  say="{r:+4 p:+4}A guest Seed Recap! {beat:0.35} {=}Question one: {beat:0.15} What do we call the next-best thing {beat:0.05} you give up when you choose?",
  sfx=[("tap_pencil", 2.4)])
P("q02", 2.0, "What's it called?")
L("q03", "OWL", "Opportunity cost! The ghost tag.", say="Opportunity cost! {beat:0.25} The ghost tag.", sfx=[("correct", 0.0)], gap=0.5)
H("q03a", 1.8, sfx=[("e6_ghost2", 0.1)])  # NEW (fun pass). the sandwich's little ghost tag (o10) is back: it pops up beside Professor Hoot's shoulder and wobbles "Ooooo" at her, very pleased with itself
L("q03b", "OWL", "Yes, dear. We know.", say="Yes, dear. {beat:0.3} We know.", r=-6, p=-2, gap=0.5)  # NEW. without looking; the ghost tag sinks sheepishly out of frame
L("q04", "OWL", "Question two: What was the ghost tag on Felix's kit?",
  say="Question two: {beat:0.15} What was the ghost tag on Felix's kit?", sfx=[("tap_pencil", 0.2)])
P("q05", 2.0, "What was it?")
L("q06", "OWL", "The berry-ade stand Benny would never build!", say="The berry ade stand Benny would never build!", sfx=[("correct", 0.0)], gap=0.5)
L("q07", "OWL", "Question three: What treasure did Moses give up to stand with God's people?",
  say="Question three: {beat:0.15} What treasure did Moses give up {beat:0.05} to stand with God's people?", sfx=[("tap_pencil", 0.2)])
P("q08", 2.0, "What did he give up?")
L("q09", "OWL", "The treasures of Egypt and the palace!", sfx=[("correct", 0.0)], gap=0.5)
L("q10", "OWL", "And a Seed from the Past: Money is a good blank, but a terrible blank?",
  say="And a Seed from the Past: {beat:0.3} Money is a good... {beat:0.2} blank, {beat:0.15} but a terrible... {beat:0.2} blank?",
  sfx=[("tap_pencil", 0.2)])
P("q11", 2.0, "Fill in the blanks!")
L("q12", "OWL", "A good servant, but a terrible master! Splendid.",
  say="A good servant, {beat:0.1} but a terrible master! {beat:0.4} {r:-4 p:+2}Splendid.", sfx=[("correct", 0.0)], gap=0.6)

# ───────────────────────── MEMORY VERSE SONG ─────────────────────────
H("m00", 51.0, seg="Memory Verse Song")  # stomp-and-clap anthem in D major, 96 BPM, 4/4, 80 beats (audio built by songs.py; see songdefs.py); karaoke lyrics on screen; the friends stomp and clap where the song does

# ───────────────────────── OPEN LOOP & GROWN-UPS' MOMENT ─────────────────────────
H("e00", 7.6, seg="Next Time & Grown-Ups' Moment", sfx=[("e6_wipe", 0.4), ("e6_wipe", 2.6)])  # late afternoon at Benny's Berry-ade; Sammy wipes the counter, singing softly to himself, "La, la la la..." to the memory-verse tune (songs.py 'hum'); the melody drifts across the square; Mrs. Turnip, walking past with a basket, stops
L("e01", "TURNIP", "Sammy, dear, I haven't stopped thinking about that voice since the day we mended your scarf. Would you come and sing at the Trading Post on market day?",
  say="Sammy, dear, {beat:0.3} I haven't stopped thinking about that voice {beat:0.1} since the day we mended your scarf. {beat:0.5} Would you come and sing at the Trading Post {beat:0.1} on market day?",
  r=-4)  # gentle, sincere
L("e02", "SAMMY", "Sing? At the STORE? Why would anybody want THAT?",
  say="{r:-4 p:+6}Sing? {beat:0.3} {r:+2 p:+10}At the store? {beat:0.6} {=}{r:-4 p:-2}Why would anybody want that?", gap=0.3)  # baffled, genuinely
H("e03", 2.4)  # Mrs. Turnip just smiles; Sammy turns to the camera, completely puzzled
# NEXT TIME teaser (about 12 s): glimpses of Episode 7, "The Three Jars: Give, Save, Spend"
H("e04", 1.3, sfx=[("pop", 0.1)])  # the NEXT TIME on LITTLE OAK banner swoops in
L("n01", "SAMMY", "Next time on Little Oak... I get paid... to SING?!",
  say="{r:-8 p:-2}Next time on Little Oak... {beat:0.35} {=}I get paid... {beat:0.25} {r:+6 p:+12}to sing?!", gap=0.25,
  sfx=[("clink", 2.0), ("clink", 2.5), ("clink", 3.0)])  # glimpse: market day; Sammy sings on an upturned barrel, eyes closed; clink, clink, clink: three coins land in his upturned acorn cap
L("n02", "FELIX", "Psst! Kid! Give me one coin, and I'll give you TWO back!",
  say="Psst! {beat:0.1} Kid! {beat:0.2} Give me one coin, {beat:0.1} {r:+4 p:+6}and I'll give you two back!", r=4, gap=0.3)  # glimpse: Felix peeks around the Old Oak's trunk, a FELIX'S GIVE-TO-GET FUND sign on a stick
L("n03", "SAMMY", "Three jars... which one comes FIRST?",
  say="{r:-6}Three jars... {beat:0.3} {r:-2 p:+6}which one comes first?", gap=0.3)  # glimpse: three glowing glass jars, GIVE, SAVE, SPEND; Sammy hovers above them with one coin, straining
H("n04", 2.6, sfx=[("sparkle", 0.2)])  # TITLE: The Three Jars: Give, Save, Spend
H("e05", 1.8, sfx=[("pages", 0.6)])  # the library at dusk; Professor Hoot sets down her ghost sheet and looks into the camera
L("e06", "OWL", "Grown-ups, teaching children to see the \"unseen\" cost of a choice is one of the most valuable gifts we can give them, and it guards them against a lifetime of \"get rich quick.\"",
  say="Grown-ups, {beat:0.2} teaching children to see the unseen cost of a choice {beat:0.1} is one of the most valuable gifts we can give them, {beat:0.3} and it guards them against a lifetime of {beat:0.1} get rich quick.",
  r=-4)
L("e07", "OWL", "If Little Oak is helping, a kind word to another parent, or a subscription so you don't miss an episode, would be a lovely way to keep the seeds growing. Little by little, faithful and true...",
  say="If Little Oak is helping, {beat:0.15} a kind word to another parent, {beat:0.1} or a subscription so you don't miss an episode, {beat:0.1} would be a lovely way to keep the seeds growing. {beat:0.55} {r:-6 p:-2}Little by little, {beat:0.15} faithful and true...",
  r=-4, gap=0.25)
L("e08", "ALL", "...that's how a mustard seed grows!", say="that's how a mustard seed grows!", fx="offscreen", gap=0.6)

# ───────────────────────── STEP TWO (the tag) ─────────────────────────
# fun pass (x00-x11, NEW), starring Glitz and Glam. That afternoon the magpies find Felix's kit in the bush, read its
# only step and do exactly what it says, selling it back and forth to each other with the same five coins until
# sunset (which carries straight into z00). Their catchphrase, flipped twice; the third moth; the button.
H("x00", 2.4, seg="Step Two", sfx=[("swoop", 0.2), ("e6_rustle", 1.4)])  # NEW. mid-afternoon, the bush behind Benny's stand where Felix tossed the kit; Glitz and Glam swoop down, phone first, and tug the glittering kit out of the leaves
L("x01", "GLITZ", "Hey MagPics fam! Look what we FOUND!", say="Hey Mag Pics fam! {beat:0.2} Look what we found!", fx="phone_bright", sfx=[("phone_ping", 0.0)])  # NEW. to her phone, selfie angle
L("x02", "GLAM", "Like it! Want it!", gap=0.12)  # NEW
L("x03", "GLITZ+GLAM", "GOT it!", say="Got it!", r=4, sfx=[("shutter", 0.2)], gap=0.4)  # NEW
L("x04", "GLAM", "Step one: sell this kit to two friends.", say="Step one: {beat:0.15} sell this kit to two friends.", r=-2, sfx=[("e6_page", 0.0)])  # NEW. she flips open the one-page guidebook and reads aloud, slowly; Glitz reads over her shoulder
L("x05", "GLITZ+GLAM", "...SELL it!", say="Sell it!", r=4, pre=0.4, gap=0.3)  # NEW. they look at each other for a beat; then, brightly (the catchphrase, flipped)
H("x06", 3.6, sfx=[("e6_swap", 0.0)])  # NEW. they sell the kit back and forth across the stand's counter, five coins one way, the kit the other: clink-swap, clink-swap, faster and faster, until they are a glittering blur; behind them the sun sinks toward the hills
L("x07", "GLITZ+GLAM", "Sold it! Bought it! Sold it! Bought it!", r=14, p=4, gap=0.2)  # NEW. gabbling, inside the blur
H("x08", 1.4, sfx=[("freeze", 0.1)])  # NEW. sunset; the blur stops dead; panting, they look down: Glitz holds the kit and Glam holds the same five coins, exactly as they started
L("x09", "GLITZ", "Are we rich yet?", say="Are we rich... {beat:0.1} yet?", r=-6, p=-2, gap=0.4)  # NEW. hopeful, out of breath
H("x10", 1.6, sfx=[("e6_page", 0.2), ("e6_moth", 0.8)])  # NEW. Glam flips the guidebook to the next page: blank; Glitz lifts the kit's lid: empty; one tiny moth flutters out (the third moth) and away into the sunset
L("x11", "GLITZ+GLAM", "There's no step two!", r=-4, p=-4, gap=0.8)  # NEW. the button: flat, in unison, to camera

# ───────────────────────── END ─────────────────────────
H("z00", 9.0, seg="End", sfx=[("e6_sign_creak", 0.4), ("e6_till", 3.2), ("crickets", 4.6)])  # sunset over Benny's Berry-ade; the sign swings; Benny drops his first coin into a little jar labeled TILL: 1; fade to the Little Oak oak-leaf logo

# The story's opening breathes a little more than the default between lines (comic timing, and the Seed Lab, with the
# grown-ups' reminder, starts just after 3:00 as the series standard asks).
for _b in BEATS:
    if _b["kind"] == "line" and _b["id"][0] in "ca" and "gap" not in _b:
        _b["gap"] = 0.45
