#!/usr/bin/env python3
"""Write YouTube upload metadata (title, description with chapters, tags) per episode,
plus a series Parent & Teacher Guide, from the episode scripts + compiled timelines."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(ROOT, "engine"))
sys.path.insert(0, HERE)

from script import parse  # noqa: E402
from timeline import compile_episode  # noqa: E402
from build_episode import chapters, fmt_chapter  # noqa: E402

EMOJI = {"Honesty": "🍯", "Integrity": "💎", "Compassion": "💗", "Kindness": "🌿", "Hard Work": "🌻",
         "Punctuality": "⏰", "Meticulousness": "🔍", "Courage": "🦁", "Honoring Parents": "🍎", "Respecting Elders": "🌳",
         "Love": "❤️", "Joy": "😊", "Peace": "🕊️", "Patience": "🌱", "Goodness": "🍎", "Faithfulness": "🤝",
         "Gentleness": "🐣", "Self-Control": "🎨", "Abide in the Vine": "🍇",
         "Gratitude": "🙏", "Humility": "🌾", "Forgiveness": "🕊️", "Responsibility": "🧺", "Generosity": "🎁",
         "Obedience": "👂", "Self-Discipline": "🎯", "Contentment": "☀️", "Diligence": "🐜", "Perseverance": "⛰️"}
S2_TAGS = ["Fruit of the Spirit", "Fruit of the Spirit for kids", "Galatians 5:22-23", "Bible stories for kids",
           "Christian cartoons", "Christian kids videos", "memory verse for kids", "Sunday school", "kids prayer",
           "faith for kids", "Bible lessons for kids", "homeschool Bible"]
BASE_TAGS = ["Virtue Valley", "kids cartoon", "moral stories for kids", "character education", "values for kids",
             "social emotional learning", "SEL", "bedtime stories", "animated stories", "preschool", "kindergarten",
             "good manners", "family values", "stories with morals", "cartoon for kids"]


CHAR_TAG = {"bo": "Grandpa Bo the buffalo", "clover": "Mama Clover the cow", "gigi": "Gigi the goat", "shelly": "Shelly the sheep",
            "ruby": "Ruby the apple", "benny": "Benny the banana", "cody": "Cody the carrot", "brij": "Brij the brinjal",
            "applewood": "Mother Applewood"}
# The five-season cast (SEASON: header); script ids are the new names, which the engine maps onto the drawings.
CHAR_TAG_V4 = {"barnaby": "Grandpa Barnaby the water buffalo", "maple": "Mama Maple the cow", "gracie": "Gracie the goat",
               "lily": "Lily the lamb", "ruby": "Ruby the apple", "sunny": "Sunny the banana", "dash": "Dash the carrot",
               "ezra": "Ezra the eggplant", "pip": "Pip the chick", "olive": "Miss Olive the owl",
               "applewood": "Mother Applewood"}
CAST_V4 = ("Grandpa Barnaby the water buffalo, Mama Maple the cow, Miss Olive the owl, Gracie the goat, Lily the lamb, "
           "Ruby the apple, Sunny the banana, Dash the carrot, Ezra the eggplant and little Pip the chick")
S_TAGS = ["Bible stories for kids", "Christian cartoons", "Christian kids videos", "memory verse for kids",
          "Sunday school", "kids prayer", "faith for kids", "Bible lessons for kids", "homeschool Bible",
          "character building for kids", "calm cartoons for kids", "slow TV for kids"]


def describe(ep, plan):
    h = ep.header
    if h.get("SEASON"):
        return describe_season(ep, plan)
    if int(h.get("SERIES", 1) or 1) > 1:
        return describe_s2(ep, plan)
    num = int(h["EPISODE"])
    v = h["VIRTUE"]
    title = h["TITLE"]
    mission = next((s.fields.get("TEXT", "") for s in ep.segments if s.type == "MISSION"), "")
    points = next((s.points for s in ep.segments if s.type == "GROWNUPS"), [])
    questions = [s.fields for s in ep.segments if s.type == "QUESTION"]
    quiz = next((s.quiz for s in ep.segments if s.type == "QUIZ"), [])
    yt_title = f"{h['THUMB_TEXT'].title().replace('?!', '?!')} {EMOJI.get(v, '')} {title} | {v} for Kids | Virtue Valley Ep {num}"
    if len(yt_title) > 100:
        yt_title = f"{title} {EMOJI.get(v, '')} | {v} for Kids | Virtue Valley Ep {num}"
    ch = chapters(plan)
    lines = []
    lines.append(f"# Virtue Valley — Episode {num}: {title}\n")
    lines.append("## YouTube title\n")
    lines.append(f"{yt_title}\n")
    lines.append("## Description\n")
    lines.append("```")
    lines.append(f"{h['LOGLINE']}\n")
    lines.append(f"In this {int(plan.duration // 60)}-minute animated story, children (and grown-ups!) learn {v.upper()} with "
                 "the friends of Virtue Valley: Grandpa Bo the buffalo, Mama Clover the cow, Gigi the goat, Shelly the sheep, "
                 "Ruby the apple, Benny the banana, Cody the carrot and Brij the brinjal.\n")
    lines.append(f"✨ Today's chant: \"{h['MANTRA']}\"")
    lines.append(f"🎯 Mission: {mission}")
    lines.append("🧠 Pause-and-think questions, a 3-question quiz, and a Grown-Ups' Corner with research-based tips.\n")
    lines.append("CHAPTERS")
    for t, name in ch:
        lines.append(f"{fmt_chapter(t)} {name}")
    lines.append("")
    lines.append("FOR PARENTS & TEACHERS")
    for p in points:
        lines.append(f"• {p}")
    lines.append("")
    if num == 10:
        lines.append("The series finale: all ten Virtue Fruits glow and the Golden Blossom blooms! "
                     "New Virtue Valley adventures are coming in Series 2: The Fruit of the Spirit.")
    else:
        lines.append(f"Collect all ten Virtue Fruits! This is episode {num} of 10. Watch in order to see the Golden Blossom bloom.")
    lines.append(f"#VirtueValley #{v.replace(' ', '')} #KidsStories #MoralStories #CharacterEducation")
    lines.append("```\n")
    star = CHAR_TAG.get(h.get("THUMB_CHAR", "").split(",")[0].strip().lower(), "Gigi the goat")
    tags = BASE_TAGS + [v.lower(), f"{v.lower()} for kids", f"{v.lower()} story", "Grandpa Bo", star]
    lines.append("## Tags\n")
    lines.append(", ".join(tags) + "\n")
    lines.append("## Upload settings\n")
    lines.append("- Audience: **Made for kids** (COPPA).\n- Category: Education.\n- Language: English; upload the `.en.srt` file as English subtitles (also burned into the video).\n"
                 f"- Thumbnail: `Virtue_Valley_Ep{num:02d}_thumbnail.jpg` (1280×720).\n- Add to playlist \"Virtue Valley — Little Hearts, Big Values\" in episode order.\n"
                 "- Note: YouTube turns off comments, end screens, cards and the notification bell on *Made for kids* videos. "
                 "Point to the next episode in the description and the playlist instead, and invite parents to talk back on the channel's Community posts or your website.\n")
    guide = []
    guide.append(f"## Episode {num} · {v} — *{title}*\n")
    guide.append(f"**Story:** {h['LOGLINE']}\n")
    guide.append(f"**Chant:** \"{h['MANTRA']}\"\n")
    guide.append("**Pause-and-discuss questions (from the episode):**\n")
    for q in questions:
        opts = " / ".join(q[k] for k in ("A", "B", "C") if k in q)
        guide.append(f"- {q['Q']} *({opts})*")
    guide.append("")
    guide.append("**Quiz answers:**\n")
    for i, q in enumerate(quiz, 1):
        guide.append(f"{i}. {q['Q']} — **{q['ANSWER']}: {q[q['ANSWER']]}**. {q['WHY']}")
    guide.append("")
    guide.append(f"**Mission:** {mission}\n")
    guide.append("**Grown-ups' notes:**\n")
    for p in points:
        guide.append(f"- {p}")
    guide.append("")
    return "\n".join(lines), "\n".join(guide), yt_title, ch


def _bible_parts(ep):
    verse = next((s for s in ep.segments if s.type == "VERSE"), None)
    parable = next((s for s in ep.segments if s.type == "PARABLE"), None)
    prayer = next((s for s in ep.segments if s.type == "PRAYER"), None)
    v_text = verse.fields.get("TEXT", "") if verse else ""
    v_ref = verse.params.get("ref", "") if verse else ""
    p_title = parable.params.get("title", "") if parable else ""
    p_ref = parable.params.get("ref", "") if parable else ""
    pray = [it.text for it in prayer.items if getattr(it, "text", None)] if prayer else []
    talk = next((s.talk for s in ep.segments if s.type == "GROWNUPS"), [])
    return v_text, v_ref, p_title, p_ref, pray, talk


def describe_s2(ep, plan):
    h = ep.header
    sid = int(h["SERIES"])
    num = int(h["EPISODE"])
    v = h["VIRTUE"]
    title = h["TITLE"]
    mission = next((s.fields.get("TEXT", "") for s in ep.segments if s.type == "MISSION"), "")
    points = next((s.points for s in ep.segments if s.type == "GROWNUPS"), [])
    questions = [s.fields for s in ep.segments if s.type == "QUESTION"]
    quiz = next((s.quiz for s in ep.segments if s.type == "QUIZ"), [])
    v_text, v_ref, p_title, p_ref, pray, talk = _bible_parts(ep)
    em = EMOJI.get(v, "🍇")
    fruit = "Abiding in Jesus" if num == 10 else f"{v}"
    yt_title = f"{h['THUMB_TEXT'].title()} {em} {title} | {fruit} | Fruit of the Spirit for Kids | Virtue Valley S{sid} Ep {num}"
    if len(yt_title) > 100:
        yt_title = f"{title} {em} | {fruit} | Fruit of the Spirit for Kids | Virtue Valley S{sid}E{num}"
    if len(yt_title) > 100:
        yt_title = f"{title} {em} | {fruit} | Bible Story for Kids | Virtue Valley S{sid}E{num}"
    ch = chapters(plan)
    lines = [f"# Virtue Valley — Series {sid}: The Fruit of the Spirit — Episode {num}: {title}\n",
             "## YouTube title\n", f"{yt_title}\n", "## Description\n", "```"]
    lines.append(f"{h['LOGLINE']}\n")
    lines.append(f"In this {int(plan.duration // 60)}-minute animated story, children (and grown-ups!) discover the Spirit Fruit of "
                 f"{v.upper() if num < 10 else 'ABIDING IN THE VINE'} with Grandpa Bo the buffalo, Mama Clover the cow, Gigi the goat, "
                 "Shelly the sheep, Ruby the apple, Benny the banana, Cody the carrot and Brij the brinjal.\n")
    if p_title:
        lines.append(f"📖 Bible story (shadow-puppet theatre): {p_title} ({p_ref})")
    if v_text:
        lines.append(f"💛 Memory verse: \"{v_text}\" ({v_ref}, WEB)")
    lines.append(f"✨ Today's chant: \"{h['MANTRA']}\"")
    lines.append(f"🎯 Mission: {mission}")
    lines.append("🧠 Pause-and-think questions, a memory-verse game, a quiz, a family prayer and a Grown-Ups' Corner.\n")
    lines.append("CHAPTERS")
    for t, name in ch:
        lines.append(f"{fmt_chapter(t)} {name}")
    lines.append("")
    lines.append("FOR PARENTS & TEACHERS")
    for p in points:
        lines.append(f"• {p}")
    if talk:
        lines.append("")
        lines.append("TALK ABOUT IT AT DINNER")
        for q in talk:
            lines.append(f"• {q}")
    lines.append("")
    lines.append("\"But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, "
                 "and self-control.\" (Galatians 5:22-23, WEB)")
    if num == 10:
        lines.append("The series finale: all nine Spirit Fruits glow on the Vine! Watch the whole series in order.")
    else:
        lines.append(f"Grow all nine Spirit Fruits on the Vine! This is episode {num} of 10. Watch in order.")
    lines.append("Scripture quotations are from the World English Bible (public domain).")
    lines.append(f"#VirtueValley #FruitOfTheSpirit #{v.replace(' ', '').replace('-', '')} #BibleStoriesForKids #ChristianKids")
    lines.append("```\n")
    star = CHAR_TAG.get(h.get("THUMB_CHAR", "").split(",")[0].strip().lower(), "Gigi the goat")
    tags = BASE_TAGS[:8] + S2_TAGS + [v.lower(), f"{v.lower()} for kids", "Grandpa Bo", star]
    if p_title:
        tags.append(p_title)
    lines.append("## Tags\n")
    lines.append(", ".join(tags) + "\n")
    lines.append("## Upload settings\n")
    lines.append("- Audience: **Made for kids** (COPPA).\n- Category: Education.\n- Language: English; upload the `.en.srt` file as English subtitles (also burned into the video).\n"
                 f"- Thumbnail: `Virtue_Valley_S{sid:02d}E{num:02d}_thumbnail.jpg` (1280×720).\n"
                 "- Add to playlist \"Virtue Valley — The Fruit of the Spirit\" in episode order.\n"
                 "- Note: YouTube turns off comments, end screens, cards and the notification bell on *Made for kids* videos. "
                 "Invite parents to share their child's \"fruit moments\" on the channel's Community posts or your website.\n")
    guide = [f"## Episode {num} · {v} — *{title}*\n", f"**Story:** {h['LOGLINE']}\n"]
    if p_title:
        guide.append(f"**Bible story:** {p_title} ({p_ref})\n")
    if v_text:
        guide.append(f"**Memory verse:** \"{v_text}\" — {v_ref} (WEB)\n")
    guide.append(f"**Chant:** \"{h['MANTRA']}\"\n")
    guide.append("**Pause-and-discuss questions (from the episode):**\n")
    for q in questions:
        opts = " / ".join(q[k] for k in ("A", "B", "C") if k in q)
        guide.append(f"- {q['Q']}" + (f" *({opts})*" if opts else ""))
    guide.append("")
    if quiz:
        guide.append("**Quiz answers:**\n")
        for i, q in enumerate(quiz, 1):
            guide.append(f"{i}. {q['Q']} — **{q['ANSWER']}: {q[q['ANSWER']]}**. {q['WHY']}")
        guide.append("")
    guide.append(f"**Mission:** {mission}\n")
    if pray:
        guide.append("**Family prayer (from the episode):** " + " ".join(pray) + "\n")
    guide.append("**Grown-ups' notes:**\n")
    for p in points:
        guide.append(f"- {p}")
    if talk:
        guide.append("\n**Talk about it:**\n")
        for q in talk:
            guide.append(f"- {q}")
    guide.append("")
    return "\n".join(lines), "\n".join(guide), yt_title, ch


SEASON_TITLES = {1: "Good Roots", 2: "The Fruit of the Spirit", 3: "Walking with God", 4: "Love One Another",
                 5: "Strong & Steadfast"}


def describe_season(ep, plan):
    """Five-season plan (SEASON: n). Calm, honest packaging: the title says what the story is about, no clickbait."""
    h = ep.header
    sn = int(h["SEASON"])
    num = int(h["EPISODE"])
    v = h["VIRTUE"]
    title = h["TITLE"]
    stitle = SEASON_TITLES.get(sn, "")
    mission = next((s.fields.get("TEXT", "") for s in ep.segments if s.type == "MISSION"), "")
    points = next((s.points for s in ep.segments if s.type == "GROWNUPS"), [])
    questions = [s.fields for s in ep.segments if s.type == "QUESTION"]
    quiz = next((s.quiz for s in ep.segments if s.type == "QUIZ"), [])
    v_text, v_ref, p_title, p_ref, pray, talk = _bible_parts(ep)
    em = EMOJI.get(v, "🌳")
    code = f"S{sn}E{num}"
    yt_title = f"{title} {em} | {v} for Kids | Bible Story & Song of the Heart | Virtue Valley {code}"
    if len(yt_title) > 100:
        yt_title = f"{title} {em} | {v} for Kids | Bible Story | Virtue Valley {code}"
    if len(yt_title) > 100:
        yt_title = f"{title} {em} | {v} for Kids | Virtue Valley {code}"
    ch = chapters(plan)
    mins = int(round(plan.duration / 60))
    lines = [f"# Virtue Valley — Season {sn}: {stitle} — Episode {num}: {title}\n",
             "## YouTube title\n", f"{yt_title}\n", "## Description\n", "```"]
    lines.append(f"{h['LOGLINE']}\n")
    lines.append(f"A gentle {mins}-minute animated story about {v.upper()} for children aged 4–10 (and the grown-ups who "
                 f"watch with them), with {CAST_V4}.\n")
    if p_title:
        lines.append(f"📖 Bible story: {p_title} ({p_ref})")
    if v_text:
        lines.append(f"💛 Memory verse: \"{v_text}\" ({v_ref}, WEB)")
    lines.append(f"✨ Today's chant: \"{h['MANTRA']}\"")
    lines.append(f"🎯 Mission: {mission}")
    lines.append("🧠 Pause-and-think questions, a wiggle break, Miss Olive's chalkboard, a quiz, a family prayer "
                 "and a Grown-Ups' Corner.\n")
    lines.append("Made to be calm and wholesome: warm colours, an unhurried pace and a clear ending, so it is easy to "
                 "watch one episode and then go and live it.\n")
    lines.append("CHAPTERS")
    for t, name in ch:
        lines.append(f"{fmt_chapter(t)} {name}")
    lines.append("")
    lines.append("FOR PARENTS & TEACHERS")
    for p in points:
        lines.append(f"• {p}")
    if talk:
        lines.append("")
        lines.append("TALK ABOUT IT AT DINNER")
        for q in talk:
            lines.append(f"• {q}")
    lines.append("")
    lines.append(f"Season {sn}: {stitle}. Twenty virtues, twenty Virtue Fruits on the Great Virtue Tree. "
                 f"This is episode {num} of 20; watch in order to see the Golden Blossom bloom on Harvest Night.")
    lines.append("Scripture quotations are from the World English Bible (public domain).")
    lines.append(f"#VirtueValley #{v.replace(' ', '').replace('-', '')} #BibleStoriesForKids #ChristianKids #KidsStories")
    lines.append("```\n")
    star = CHAR_TAG_V4.get(h.get("THUMB_CHAR", "").split(",")[0].strip().lower(), "Gracie the goat")
    tags = BASE_TAGS[:8] + S_TAGS + [v.lower(), f"{v.lower()} for kids", f"{v.lower()} story", "Grandpa Barnaby", star]
    if p_title:
        tags.append(p_title)
    lines.append("## Tags\n")
    lines.append(", ".join(tags) + "\n")
    lines.append("## Upload settings\n")
    lines.append("- Audience: **Made for kids** (COPPA).\n- Category: Education.\n"
                 "- Language: English; upload the `.en.srt` file as English subtitles (also burned into the video).\n"
                 f"- Thumbnail: `Virtue_Valley_S{sn}E{num:02d}_thumbnail.jpg` (1280×720).\n"
                 f"- Add to playlist \"Virtue Valley — Season {sn}: {stitle}\" in episode order.\n"
                 "- Note: YouTube turns off comments, end screens, cards and the notification bell on *Made for kids* videos. "
                 "Point to the next episode in the description and the playlist instead.\n")
    guide = [f"## Episode {num} · {v} — *{title}*\n", f"**Story:** {h['LOGLINE']}\n"]
    if p_title:
        guide.append(f"**Bible story:** {p_title} ({p_ref})\n")
    if v_text:
        guide.append(f"**Memory verse:** \"{v_text}\" — {v_ref} (WEB)\n")
    guide.append(f"**Chant:** \"{h['MANTRA']}\"\n")
    guide.append("**Pause-and-discuss questions (from the episode):**\n")
    for q in questions:
        opts = " / ".join(q[k] for k in ("A", "B", "C") if k in q)
        guide.append(f"- {q['Q']}" + (f" *({opts})*" if opts else ""))
    guide.append("")
    if quiz:
        guide.append("**Quiz answers:**\n")
        for i, q in enumerate(quiz, 1):
            guide.append(f"{i}. {q['Q']} — **{q['ANSWER']}: {q[q['ANSWER']]}**. {q['WHY']}")
        guide.append("")
    guide.append(f"**Mission:** {mission}\n")
    if pray:
        guide.append("**Family prayer (from the episode):** " + " ".join(pray) + "\n")
    guide.append("**Grown-ups' notes:**\n")
    for p in points:
        guide.append(f"- {p}")
    if talk:
        guide.append("\n**Talk about it:**\n")
        for q in talk:
            guide.append(f"- {q}")
    guide.append("")
    return "\n".join(lines), "\n".join(guide), yt_title, ch


GUIDE_HEAD = """# Virtue Valley — Parent & Teacher Guide

*Little Hearts, Big Values* · 10 animated episodes (≈10–11 minutes each) for ages 3–8 and the grown-ups who watch with them.

## How each episode is built (and why)

| Part | What happens | The learning science behind it |
|---|---|---|
| Cold open | A character faces a problem; the story freezes on a question | **Curiosity gap / open loop** (Zeigarnik effect): unfinished stories hold attention |
| Virtue Tree | Grandpa Bo poses the episode's Big Question | **Advance organiser**: a question to carry through the story primes attention |
| Story chapters | A relatable mistake, a feeling made visible (e.g. a "guilt stone"), a mentor, a repair | **Narrative transportation** and **emotion labelling**; guilt (about an action) rather than shame (about the self) |
| "What would YOU do?" | The story pauses for a choice with a countdown | **Prediction & active responding** increase engagement and memory |
| Say it together | A short rhythmic chant, said three times, then by the child alone | **Production effect** — saying it aloud makes it stick |
| Virtue Fruit | The tree lights up one fruit per virtue (N/10) | **Goal-gradient & collection motivation**: progress across the series |
| Quiz | Three quick questions with a 4-second think timer | **Retrieval practice** (testing effect) beats re-watching |
| Mission | One concrete "When… I will…" plan for the week | **Implementation intentions** turn values into habits |
| Grown-Ups' Corner | Short, research-based coaching tips | Adults' responses shape whether children practise the virtue |
| Next time… | A teaser for the next episode | **Open loop** that invites the next story |

**Identity language:** characters say "I want to *be* an honest goat", not just "don't lie" — children are more motivated to *be a helper* than to *help* (Bryan et al., 2014).
**Praise the virtue, not just the outcome:** stories that model honesty being praised increase children's truth-telling more than stories about punishment for lying (Lee et al., 2014).

## Using the series

1. Watch together when you can; pause at the countdown and let the child answer out loud.
2. Say the chant together at bedtime or in the car during the week.
3. Do the Mission and tick it off together; celebrate effort, not perfection.
4. Optional: draw a Virtue Tree on paper and add a fruit each time your child lives a virtue.

"""


GUIDE_HEAD_S2 = """# Virtue Valley — Series 2: The Fruit of the Spirit — Parent & Teacher Guide

*"But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control."*
— Galatians 5:22-23 (WEB)

Ten animated episodes (≈13–14 minutes each) for ages 3–8 and the grown-ups who watch with them. Each episode grows one
Spirit Fruit on Grandpa Bo's Spirit Vine; the finale (John 15:5) shows that fruit grows by staying joined to Jesus,
not by trying harder alone.

## What's new in Series 2 (and why)

| Part | What happens | The learning science behind it |
|---|---|---|
| Bible story in shadow-puppet theatre | Grandpa Bo tells a true Bible story with lantern-lit puppets, while the friends watch | **Narrative transportation**; a *new visual register* signals "this story is special" and renews attention mid-episode |
| Memory-verse game | The verse is read, then said three times while words vanish one by one | **Vanishing cues** + **retrieval practice**: recalling missing words builds durable memory |
| Fruit diagram | The fruit is cut open to show 3 "seeds" (concrete steps), or a road forks into two choices | **Dual coding** (words + pictures) and **worked examples** |
| Family prayer | The friends close their eyes and pray simply, ending together with "Amen!" | Modelling a short, sincere, child-sized prayer that families can copy |
| Spirit Vine | A fruit lights up each episode (N/9) | **Goal-gradient** and **collection motivation** across the series |
| Talk about it | Two dinner-table questions in the Grown-Ups' Corner | **Elaborative conversation** between parent and child deepens learning |

The friends still make relatable mistakes, feel real feelings, repair relationships and choose a "When… I will…" Mission:
the Spirit's fruit is shown in ordinary playground moments, never as perfection.

## Using the series

1. Watch together; pause at the questions and let your child answer out loud.
2. Learn the memory verse together during the week (bedtime, car, breakfast). Try the "vanishing words" game on paper.
3. Pray the episode's short prayer together, then add your own words.
4. Do the Mission and celebrate "fruit moments" you notice: *"That was patience! I saw the Spirit growing fruit in you."*

"""


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("--series", type=int, default=1)
    ap.add_argument("--season", type=int, default=None, help="five-season plan: scripts/sNN, output/seasonN")
    ap.add_argument("--only", type=int, default=None, help="regenerate just this episode's youtube.md")
    a = ap.parse_args()
    sid = a.series
    if a.season:
        sid = a.season
        sdir, out = os.path.join(ROOT, "scripts", f"s{sid:02d}"), os.path.join(ROOT, "output", f"season{sid}")
        guide_path = os.path.join(ROOT, "docs", f"season{sid}", "PARENT_TEACHER_GUIDE.md")
        head = (f"# Virtue Valley — Season {sid}: {SEASON_TITLES.get(sid, '')} — Parent & Teacher Guide\n\n"
                "See `docs/SEASONS_PLAN.md` for how each 20-minute episode is built and why.\n\n")
        paths = sorted(glob.glob(os.path.join(sdir, "e*.vvs")))
    elif sid == 1:
        sdir, out, guide_path, head = os.path.join(ROOT, "scripts"), os.path.join(ROOT, "output"), \
            os.path.join(ROOT, "docs", "PARENT_TEACHER_GUIDE.md"), GUIDE_HEAD
        paths = sorted(glob.glob(os.path.join(sdir, "ep*.vvs")))
    else:
        sdir, out = os.path.join(ROOT, "scripts", f"s{sid:02d}"), os.path.join(ROOT, "output", f"s{sid:02d}")
        guide_path, head = os.path.join(ROOT, "docs", f"series{sid}", "PARENT_TEACHER_GUIDE.md"), GUIDE_HEAD_S2
        paths = sorted(glob.glob(os.path.join(sdir, "e*.vvs")))
    os.makedirs(out, exist_ok=True)
    guide_parts = [head, "## Episodes\n"]
    index = [f"# Virtue Valley — {'Season' if a.season else 'Series'} {sid} Episode Index\n", "| # | Virtue | Title | Length | Chant |", "|---|---|---|---|---|"]
    for p in paths:
        ep, errs = parse(p)
        if a.only is not None and int(ep.header["EPISODE"]) != a.only:
            continue
        plan = compile_episode(ep)
        md, guide, yt_title, ch = describe(ep, plan)
        num = int(ep.header["EPISODE"])
        name = (f"Virtue_Valley_S{sid}E{num:02d}_youtube.md" if a.season else
                f"Virtue_Valley_Ep{num:02d}_youtube.md" if sid == 1 else f"Virtue_Valley_S{sid:02d}E{num:02d}_youtube.md")
        with open(os.path.join(out, name), "w", encoding="utf-8") as f:
            f.write(md)
        guide_parts.append(guide)
        d = plan.duration
        index.append(f"| {num} | {ep.header['VIRTUE']} | {ep.header['TITLE']} | {int(d // 60)}:{int(d % 60):02d} | {ep.header['MANTRA']} |")
        print(num, yt_title, len(yt_title), f"{d / 60:.2f} min", flush=True)
    if a.only is not None:
        raise SystemExit(0)
    os.makedirs(os.path.dirname(guide_path), exist_ok=True)
    with open(guide_path, "w", encoding="utf-8") as f:
        f.write("\n".join(guide_parts))
    with open(os.path.join(out, "EPISODE_INDEX.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(index) + "\n")
