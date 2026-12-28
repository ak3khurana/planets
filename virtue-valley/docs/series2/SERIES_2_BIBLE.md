# Virtue Valley — Series 2: *The Fruit of the Spirit*

> "But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faith, gentleness, and self-control. Against such things there is no law." — Galatians 5:22-23 (WEB)

Ten episodes, 12½–14½ minutes each, for children 4–10 **and** the parents watching with them. Same cast, same warm valley, same engagement engine as Series 1 (cold-open hook, open loops, "What would YOU do?" pauses, predictions, retrieval quiz, mission, Grown-Ups' Corner) — now rooted openly in God's Word, with four new segments: the **memory verse** game, the **shadow-puppet Bible story**, the **diagram** and the **prayer**. Format details: `docs/SCRIPT_FORMAT.md` §10.

---

## 1. Premise & series loop

The morning after the Golden Blossom bloomed (Series 1 finale), Grandpa Bo plants a young grapevine on the old wooden arbor at the top of the valley: **the Spirit Vine**. He opens his well-worn Bible — the friends call it "the Good Book" and "God's Word" — and reads Galatians 5:22-23.

> **Bo:** "Hmm-hmm. The Virtue Tree taught us to *practise* good things. But the Good Book tells of a different kind of fruit — fruit that God's own Spirit grows inside us when we stay close to Him. Nine fruits. We can't glue them on from the outside. They grow from the inside."

Each episode, a friend meets a real test. When they turn to God (often after a mistake, a prayer and a brave choice) and live the fruit, a new glowing **Spirit Fruit** appears on the vine in its colour. The counter reads **"Spirit Fruits: N / 9."** The finale (Ep 10) is Jesus' own picture: *"I am the vine. You are the branches."* The whole vine bursts into golden light.

The glow is a **picture**, not magic. Bo says so in Ep 1: "The glow is God's way of showing us, in our story, what He is growing in a heart." Never use the words magic, luck, wish, spell or fairy.

## 2. Faith guardrails (read before writing)

1. **Grace first.** God loves the friends *before* they are good; the fruit grows *because* He loves them and His Spirit helps them — never "be good so God will love you." Mistakes are forgiven and repaired, never shamed (see Series 1 bible §5, *guilt not shame*).
2. **Simple, mainstream, non-denominational.** God the Father, Jesus (God's Son, who loves us and gave His life for us), the Holy Spirit (God's helper living in us). Prayer in a child's own words. No denominational practices, no end-times speculation, no politics.
3. **Bible stories told faithfully.** Retell what the text says, simply. Don't invent miracles, names or speeches. Gentle on violence: the robbers "hurt him and took his things", lions' mouths are shut, David cuts "a corner of Saul's robe". Jesus is shown only as a robed silhouette with a soft glow — never a face — and His words are quoted by Bo ("Jesus said, '…'").
4. **Scripture is exact.** The VERSE `TEXT:` must match the World English Bible (the validator checks). When a character quotes a verse inside dialogue, paraphrase lightly ("The Good Book says love is patient") unless quoting exactly.
5. **Respect for everyone.** A global audience: no jokes about any group; elders, parents and teachers are honoured; correction is gentle.
6. **Conservative family values** shine naturally: honouring parents, gratitude, modest humble hearts, keeping promises, hard work, prayer at home, forgiveness, faithfulness — shown, not preached.

## 3. Episode anatomy (Series 2)

| # | Segment | Length | Purpose |
|---|---|---|---|
| 1 | `COLD_OPEN` | 0:45–1:00 | Drop into the most dramatic moment (open loop). |
| — | *(auto CTA + intro jingle)* | 0:25 | |
| 2 | `STORY` recap at `vine_arbor` | 0:40 | Bo at the Spirit Vine: which fruit today? The Big Question. Counter shows N-1/9. |
| 3 | `STORY` chapters (2–3) + 2 × `QUESTION` | 4:00–5:00 | The test, the wrong turn, the feeling. |
| 4 | `PARABLE` (inside or right after the mentor chapter) | 1:30–2:00 | Bo's shadow-puppet Bible story. A friend connects it to their own problem. |
| 5 | `STORY` resolution | 1:00–1:30 | The brave choice, the repair, joy. |
| 6 | `VERSE` | 1:15–1:40 (auto) | Memory verse game. |
| 7 | `DIAGRAM` (1–2) | 0:40–1:00 each | The idea drawn: cause→effect path, three seeds, or is / is-not chart. |
| 8 | `SEED` at `vine_arbor` | 0:35 | The new Spirit Fruit glows (`@fx seed_glow`). |
| 9 | `QUIZ` | 1:15 | Retrieval practice (3 questions, one about the Bible story). |
| 10 | `PRAYER` | 0:25–0:40 | A child's prayer + "Amen!" |
| 11 | `MISSION` | 0:25 | One concrete "when… then I will…" action for this week. |
| 12 | `GROWNUPS` | 0:40 | 2–3 POINTs, 1–2 TALK questions, HOST lines. |
| 13 | `TEASER` + *(auto CTA, outro jingle)* | 0:45 | Open loop into the next episode. |

Target ~1,300–1,500 spoken words; `python3 tools/validate.py` estimate between 12:30 and 14:30.

## 4. Engagement & learning principles to use on purpose

- **Open loops** (cold open, "keep this question in your pocket", teaser) — curiosity carries the child forward.
- **Prediction & choice pauses** (`QUESTION`s) — active minds remember.
- **Story-within-a-story mapping** — after the PARABLE, a friend names the link: "I was like the priest who walked past!"
- **Dual coding** — the DIAGRAM says the idea with pictures *and* words.
- **Retrieval & spacing** — vanishing-word verse game, quiz, mission, the teaser recalling last week's fruit.
- **Implementation intentions** — missions phrased "When ___ happens, I will ___."
- **Identity language** — "You are God's child; peacemakers are what God's children look like."
- **Emotional arc** — every episode lands on warmth: a hug, a laugh, a prayer, the glow. No episode ends in fear.
- **Humour** — catchphrases, Benny's snacks, Bo's spectacles on his head. One good laugh per chapter.

## 5. The ten episodes

Colour = the Spirit Fruit's colour on the vine (set by the engine).

### Ep 1 · LOVE — *The Muddy Hollow Race* (rose red)
- **Verse:** John 13:34 — "A new commandment I give to you, that you love one another. Just as I have loved you, you also love one another."
- **Parable:** The Good Samaritan (Luke 10:30-37).
- **Focus:** Brij (helper), Benny (hurt), Ruby & Cody (rush past).
- **Story:** Bo invites everyone to race to the brand-new Spirit Vine at the top of the valley; the first to arrive hangs the first ribbon on the arbor. That morning Benny teased Brij for being "slow and careful". On the way Benny slips into Muddy Hollow and twists his ankle. Ruby races past ("No time! I'm winning!"), Cody hesitates and runs on ("Someone else will help him"). Brij — the one Benny teased — stops, splints the ankle with his ruler and scarf, and helps him hobble up the hill. They arrive last. Ruby won the ribbon but feels hollow. At the vine Bo reads Galatians 5:22-23 for the first time, explains the Spirit Fruits, then tells the Good Samaritan. "Which one was a neighbour?" Ruby and Cody realise they were like the ones who walked past; they apologise. Benny says sorry to Brij for the teasing. Ruby gives Brij the ribbon to hang. **Love = choosing to help, even when it costs you — because Jesus loved us first.**
- **Questions:** (choice) You're winning a race and a friend falls — what do you do? (predict) Will Brij help Benny — the one who teased him?
- **Diagram:** chart — *Love is…* stopping to help / sharing what I have / kind to someone who wasn't kind; *Love is not…* "not my problem" / winning at any cost / only loving people who love me.
- **Mantra (outro reminder):** "Love stops to help!"
- **Teaser:** the Kite Festival — Ruby's kite *Sky Dancer* and a terrible gust…

### Ep 2 · JOY — *The Kite That Couldn't Fly* (sunshine gold)
- **Verse:** Philippians 4:4 — "Rejoice in the Lord always! Again I will say, “Rejoice!”"
- **Parable:** The Lost Sheep (Luke 15:3-7) — the shepherd's joy; heaven's joy over one.
- **Focus:** Ruby (grumbling), Shelly (lost toy lamb).
- **Story:** Kite Festival. Ruby's prize kite snaps in a gust and tangles in a tree. Ruby grumbles all day: "This is the worst day ever. Nothing will be fun again." Meanwhile Shelly has lost Woolly, the toy lamb her grandma knitted. Ruby, sulking, is pulled into the search. Bo tells the Lost Sheep: happiness depends on what *happens*; joy depends on God, who never stops loving and looking for us. They find Woolly in the reeds by the pond — everyone celebrates, and Ruby discovers she is laughing. Joy came back while she was helping someone else and thanking God. Together they patch the kite (crooked, funny-looking) and it flies.
- **Diagram:** seeds — *Three seeds of joy:* Thank God (count 3 gifts) · Look up (God is with me) · Share it (help someone smile).
- **Mantra:** "Joy is deeper than happy!"
- **Teaser:** a quarrel about the tree-house… and a thunder night.

### Ep 3 · PEACE — *The Thunder Night* (sky blue)
- **Verse:** Matthew 5:9 — "Blessed are the peacemakers, for they shall be called children of God."
- **Parable:** Jesus calms the storm (Mark 4:35-41).
- **Focus:** Cody vs Gigi (quarrel), Brij (peacemaker), everyone (fear in the storm).
- **Story:** Building a tree-house in the forest, Cody and Gigi argue over whose plan is better; it turns into "You always…!" and they split the friends into two teams who won't speak. That night a storm rumbles over the valley sleepover at Mama Clover's cottage; Cody is terrified of thunder (and won't admit it). Bo tells how Jesus slept in the boat and said "Peace! Be still!" — peace inside comes from trusting the One who is with us in the storm. Brij asks: "If Jesus can calm a storm, can He help calm a quarrel?" Brij becomes the peacemaker: listens to both, helps them say sorry. Cody admits he was scared; Gigi holds his hoof. Morning: one tree-house, built with both plans.
- **Diagram:** seeds — *Peacemaker seeds:* Stop & breathe · Listen first · Say sorry first.
- **Mantra:** "Peace inside, peace beside!"
- **Teaser:** Gigi's very slow sunflower seed.

### Ep 4 · PATIENCE — *Gigi's Impatient Seed* (violet)
- **Verse:** Psalm 27:14 — "Wait for the LORD. Be strong, and let your heart take courage. Yes, wait for the LORD."
- **Parable:** Noah waits (Genesis 6–8): building, rain, the long wait, the dove and the olive leaf, the rainbow promise.
- **Focus:** Gigi; Benny & Shelly help.
- **Story:** Gigi plants a giant-sunflower seed for the Summer Fair (in three weeks). Day one she digs it up to check. Day two too. She's impatient everywhere: interrupts, pushes in the swing queue, rushes Mama Clover's bread so it's raw in the middle. Her seed won't grow. Bo tells Noah's long wait. Gigi learns "waiting tools": pray, help someone while you wait, sing, trust God's timing. She replants, waters, waits — with a waiting chart. On fair day it's a small sunflower, not a giant — and Gigi is proud and grateful, because she grew too.
- **Diagram:** path — *Can't wait:* dig it up → seed can't grow → frowns; *Wait with God:* water & pray → it grows → joy.
- **Mantra:** "Wait with a happy heart!"
- **Teaser:** the Harvest Feast and an empty seat.

### Ep 5 · KINDNESS — *A Seat at the Table* (leaf green)
- **Verse:** Ephesians 4:32 — "And be kind to one another, tender hearted, forgiving each other, just as God also in Christ forgave you."
- **Parable:** King David's kindness to Mephibosheth (2 Samuel 9) — a lame young man, afraid, invited to eat at the king's table always.
- **Focus:** Shelly (kind), Ruby (was unkind, then needs kindness).
- **Story:** Ruby laughs at Shelly's drawing for the Harvest Feast banner ("A baby could draw better!"). Shelly is hurt. Then Ruby trips on the orchard steps, bruises badly and can't go to the feast; she sits alone at home thinking nobody wants her there. Shelly has a choice. Bo tells of David and Mephibosheth. Shelly fills a plate, brings the banner, and with the friends carries the feast to Ruby's door so she has a seat at the table. Ruby says sorry; Shelly forgives — "tender hearted". Kindness is love with its sleeves rolled up, even to someone who wasn't kind.
- **Diagram:** chart — *Kindness is…* / *Kindness is not…*
- **Mantra:** "Be kind, tender heart!"
- **Teaser:** the Great Apple Harvest and a trampled garden.

### Ep 6 · GOODNESS — *The Extra Apples* (orange)
- **Verse:** Galatians 6:9 — "Let’s not be weary in doing good, for we will reap in due season, if we don’t give up."
- **Parable:** Ruth and Boaz (Ruth 2) — Boaz tells his workers to leave extra grain on purpose for Ruth to gather.
- **Focus:** Gigi (leader), Brij, Cody; Benny (in need).
- **Story:** Apple-picking day in Applewood's orchard: the team with the fullest baskets wins the Harvest Medal. A runaway wagon has flattened Benny's garden; he has nothing to bring to the fair and is too embarrassed to ask. Gigi's team is winning — and tired. Do good, or win? Bo tells Ruth and Boaz. Gigi's team "leaves extra apples" on purpose by Benny's basket, then keeps helping him replant even when they're tired ("not weary in doing good"). They don't win the medal; Benny's harvest-pie wins a ribbon, and Applewood says the orchard has never looked so good.
- **Diagram:** seeds — *Goodness seeds:* See the need · Do good on purpose · Don't give up.
- **Mantra:** "Do good, don't give up!"
- **Teaser:** Mama Clover goes away… and Benny makes a promise.

### Ep 7 · FAITHFULNESS — *Benny's Promise* (royal blue)
- **Verse:** Luke 16:10 — "He who is faithful in a very little is faithful also in much."
- **Parable:** Daniel in the lions' den (Daniel 6) — Daniel kept praying three times a day; God shut the lions' mouths.
- **Focus:** Benny; Cody & Ruby tempt; Clover returns.
- **Story:** Mama Clover visits her sister for a week and trusts Benny to water the bakery's seedlings every evening. Day 1 easy. Day 3 the friends beg him to come to the big rope-swing day ("Just skip once!"). Day 5 a storm — he goes out with an umbrella. He's tempted, nearly quits, prays, keeps going. Bo tells Daniel: faithful in a small daily habit, faithful when it was hard. Clover returns to a window full of flowers. God is faithful to us every morning; we can be faithful too.
- **Diagram:** path — *Skip "just once":* flowers droop → promise broken → trust gets thin; *Keep my promise:* flowers bloom → people trust me → faithful in much.
- **Mantra:** "Faithful in little, faithful in much!"
- **Teaser:** a baby bird falls from its nest.

### Ep 8 · GENTLENESS — *Cody and the Baby Bird* (soft pink)
- **Verse:** Proverbs 15:1 — "A gentle answer turns away wrath, but a harsh word stirs up anger."
- **Parable:** Jesus welcomes the little children (Mark 10:13-16) — the disciples shoo them away; Jesus gently welcomes and blesses them.
- **Focus:** Cody (rough hands, harsh words), Shelly (gentle), Benny.
- **Story:** Cody plays too rough — squashes Shelly's sandcastle by the pond, snaps at Benny ("Get out of my way!"), and Benny snaps back; a shouting match grows. Then a baby bird tumbles from its nest. Cody rushes in and nearly hurts it. Shelly shows him gentle hands; with Bo's help they lift the nest back. Bo tells how Jesus was strong *and* gentle with little children. Cody answers Benny gently — and the anger melts. Gentleness is strength under control.
- **Diagram:** path — *Harsh word:* anger grows → friends get hurt; *Gentle answer:* anger melts → friends again.
- **Mantra:** "Gentle hands, gentle words!"
- **Teaser:** Ruby's painting for the art show… and a spill.

### Ep 9 · SELF-CONTROL — *The Spilled Paint* (teal)
- **Verse:** Proverbs 16:32 — "One who is slow to anger is better than the mighty; one who rules his spirit, than he who takes a city."
- **Parable:** David spares King Saul in the cave (1 Samuel 24) — David could have harmed Saul but only cut a corner of his robe, and chose self-control.
- **Focus:** Ruby (wants revenge), Brij (accident), Benny (comic subplot: guarding the art-show cake).
- **Story:** Ruby's painting for the Valley Art Show is ruined when Brij trips with a jar of paint water. Ruby is furious and plots revenge on Brij's prize invention ("He deserves it!"). Comic subplot: Benny is guarding Mama Clover's show cake and fighting the urge to "just taste the frosting". Bo tells of David in the cave. Ruby stops, breathes, chooses; she forgives Brij; together they turn the splash into a new painting ("After the Storm"). Benny keeps his hands off the cake — and gets the first slice. Self-control is the Spirit helping us say "no" to the wrong thing and "yes" to the right thing.
- **Diagram:** seeds — *Stop* (freeze) · *Breathe* (count to five) · *Choose* (what would please God?).
- **Mantra:** "Stop, breathe, choose!"
- **Teaser:** a storm breaks a branch off the Spirit Vine…

### Ep 10 · ABIDE IN THE VINE — *The Broken Branch* (finale, gold)
- **Verse:** John 15:5 — "I am the vine. You are the branches. He who remains in me and I in him bears much fruit, for apart from me you can do nothing."
- **Parable:** Jesus teaches the vine and the branches (John 15:1-8) — the gardener (God the Father) cares for the vine; a branch that stays joined bears fruit.
- **Focus:** Gigi and everyone; Bo.
- **Story:** A storm snaps a branch off the Spirit Vine — a branch with fruit buds. The friends carry it home, put it in water, decorate it, sing to it — and it wilts. "We took such good care of it!" At the arbor, Bo shows the vine already pushing a new green shoot where the branch broke, and tells Jesus' words about the vine and branches: fruit grows only when the branch stays joined. We stay close to Jesus by praying, listening to God's Word, obeying and loving each other. A fruit parade: each friend remembers their Spirit Fruit (Galatians 5:22-23 recap). The SEED scene uses `@fx seed_glow` and then `@fx vine_glory`: all nine fruits blaze gold.
- **Diagram:** seeds — *How a branch stays joined:* Pray · Read God's Word · Love & obey.
- **Mantra:** "Stay close to the Vine!"
- **Teaser:** Series 3 is coming — *Love One Another* (no episode title yet; a gentle "new adventures are growing").
