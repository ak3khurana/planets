"""Write SCREENPLAY.md from the film itself, so the script on paper always matches the video.

    python3 screenplay.py            (after the voices are cached: it reads real line timings)
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import episode  # noqa: E402

GARDEN = {"chhotu": "छोटू", "tinku": "टिंकू", "pinku": "पिंकू", "chinku": "चिंकू", "bholu": "भोलू", "nani": "नानी",
          "baingan": "बैंगन चाचा", "aloo": "आलू दादा"}
STORY = {"david": "दाऊद", "goliath": "गोलियत", "saul": "राजा शाऊल", "aloo": "यिशै", "lahsun": "शमूएल", "tinku": "एलीआब",
         "pinku": "अबीनादाब", "chinku": "शम्मा", "carrot": "सैनिक", "radish": "सैनिक", "chili": "पलिश्ती", "nani": "नानी"}

SCENES = {
    "0 opening": ("शुरुआत", "Cold open: Goliath's challenge and David's sling, then the episode's own thumbnail as its title "
                  "card. Dusk in Nani's garden: the friends pop up one by one; Nani welcomes the children; each friend says hello."),
    "1 garden": ("बगिया — शाम", "The garden gets ready for tomorrow's fair. Bholu mocks Chhotu for being small; Chhotu hides; "
                 "Nani finds him and gathers everyone under the neem tree for a story."),
    "2 hills": ("बेतलेहेम की पहाड़ियाँ", "Young David keeps his father's sheep, rescues a lamb, and prays Psalm 23 with his harp. "
                "(1 शमूएल 16:11; भजन संहिता 23)"),
    "3 jesse": ("यिशै का घर", "Samuel comes to Jesse's house. The tall sons are passed over; the LORD looks at the heart; "
                "David is anointed. (1 शमूएल 16:1–13)"),
    "4 elah": ("एला की तराई", "Two armies, one valley, and Goliath's challenge. Israel is afraid for forty days. (1 शमूएल 17:1–16)"),
    "5 camp": ("दाऊद छावनी में", "Jesse sends David with food; David hears the challenge; Eliab scolds him; David says he will fight. "
               "(1 शमूएल 17:17–31)"),
    "6 tent": ("शाऊल का तंबू", "David before King Saul: the lion and the bear, and the armour that does not fit. (1 शमूएल 17:32–39)"),
    "7 brook": ("नाला", "Five smooth stones, counted aloud with the children. (1 शमूएल 17:40)"),
    "8 battle": ("आमने-सामने", "Goliath mocks; David answers in the name of the LORD; one stone; the Philistines flee; "
                 "Saul asks whose son he is. (1 शमूएल 17:41–58)"),
    "9 garden night": ("वापस बगिया", "Bholu says sorry. The next evening at the fair, Chhotu is afraid, prays, and recites his poem."),
    "10 verse": ("सवाल और याद-वचन", "Three recap questions, each with a pause for the children watching to answer first; the memory "
                 "verse, said three times with the words on screen (भजन संहिता 56:3); what are you afraid of?; a prayer together."),
    "11 blessing": ("आशीष", "Nani speaks the blessing softly as the children fall asleep. (गिनती 6:24–26)"),
}


def name(actor, story):
    if actor == "narrator":
        return "नानी (कथा)"
    base = actor.rstrip("0123456789")
    return (STORY if story else GARDEN).get(base) or GARDEN.get(base) or STORY.get(base, base)


def main():
    F = episode.build()
    marks = sorted(F.markers)
    lines = sorted((e for e in F.audio if e.get("kind") == "dialogue" and e.get("text")), key=lambda e: e["t"])
    out = ["# छोटा दाऊद, बड़ा परमेश्वर",
           f"### आनंद बगिया · कहानी 1 · 1 शमूएल 16–17 · {int(F.t // 60)}:{int(F.t % 60):02d}",
           "",
           "**Lesson.** When you feel small and afraid, trust God: He is bigger than any giant. God looks at the heart, "
           "and the battle is the LORD's.",
           "",
           "**Memory verse.** \"जिस समय मुझे डर लगेगा, मैं तुझ पर भरोसा रखूँगा।\" — भजन संहिता 56:3",
           "",
           "**Form.** A spoken story with calm background music. There are no songs. Scripture lines follow the Hindi "
           "Bible (O.V., checked against the IRV) and show their reference on screen.",
           "",
           "*This file is generated from `episode.py` by `screenplay.py`. Times are from the finished film.*",
           ""]
    for k, (t0, label) in enumerate(marks):
        t1 = marks[k + 1][0] if k + 1 < len(marks) else F.t
        title, desc = SCENES.get(label, (label, ""))
        story = label.split()[0] in {"2", "3", "4", "5", "6", "7", "8"}
        out += ["---", "", f"## {label.split()[0]} · {title}  *({int(t0 // 60)}:{int(t0 % 60):02d}–{int(t1 // 60)}:{int(t1 % 60):02d})*", "", desc, ""]
        for e in lines:
            if t0 <= e["t"] < t1:
                group = e.get("actors") or [e.get("actor", e["who"])]
                if len(group) > 1:
                    names = [name(a, story) for a in group]
                    out.append(f"- `{int(e['t'] // 60)}:{e['t'] % 60:04.1f}` **{', '.join(dict.fromkeys(names))} (साथ में):** {e['text']}")
                    continue
                who = name(e.get("actor", e["who"]), story)
                if e.get("actor") and e["actor"] != "narrator" and e["who"] != e["actor"].rstrip("0123456789") \
                        and e["who"] not in ("soldier", "chili", "chhotu", "baingan"):
                    who += f" ({name(e['who'], story)} की आवाज़)" if e["who"] in GARDEN or e["who"] in STORY else ""
                out.append(f"- `{int(e['t'] // 60)}:{e['t'] % 60:04.1f}` **{who}:** {e['text']}")
        out.append("")
    with open(os.path.join(HERE, "SCREENPLAY.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(out))
    print("SCREENPLAY.md", len(lines), "lines")


if __name__ == "__main__":
    main()
