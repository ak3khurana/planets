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
         "Punctuality": "⏰", "Meticulousness": "🔍", "Courage": "🦁", "Honoring Parents": "🍎", "Respecting Elders": "🌳"}
BASE_TAGS = ["Virtue Valley", "kids cartoon", "moral stories for kids", "character education", "values for kids",
             "social emotional learning", "SEL", "bedtime stories", "animated stories", "preschool", "kindergarten",
             "good manners", "family values", "stories with morals", "cartoon for kids"]


CHAR_TAG = {"bo": "Grandpa Bo the buffalo", "clover": "Mama Clover the cow", "gigi": "Gigi the goat", "shelly": "Shelly the sheep",
            "ruby": "Ruby the apple", "benny": "Benny the banana", "cody": "Cody the carrot", "brij": "Brij the brinjal",
            "applewood": "Mother Applewood"}


def describe(ep, plan):
    h = ep.header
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


if __name__ == "__main__":
    out = os.path.join(ROOT, "output")
    os.makedirs(out, exist_ok=True)
    guide_parts = [GUIDE_HEAD, "## Episodes\n"]
    index = ["# Virtue Valley — Episode Index\n", "| # | Virtue | Title | Length | Chant |", "|---|---|---|---|---|"]
    for p in sorted(glob.glob(os.path.join(ROOT, "scripts", "ep*.vvs"))):
        ep, errs = parse(p)
        plan = compile_episode(ep)
        md, guide, yt_title, ch = describe(ep, plan)
        num = int(ep.header["EPISODE"])
        with open(os.path.join(out, f"Virtue_Valley_Ep{num:02d}_youtube.md"), "w", encoding="utf-8") as f:
            f.write(md)
        guide_parts.append(guide)
        d = plan.duration
        index.append(f"| {num} | {ep.header['VIRTUE']} | {ep.header['TITLE']} | {int(d // 60)}:{int(d % 60):02d} | {ep.header['MANTRA']} |")
        print(num, yt_title, f"{d / 60:.2f} min", flush=True)
    with open(os.path.join(ROOT, "docs", "PARENT_TEACHER_GUIDE.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(guide_parts))
    with open(os.path.join(out, "EPISODE_INDEX.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(index) + "\n")
