#!/usr/bin/env python3
"""Turn a compiled episode timeline into a readable screenplay (Markdown with timecodes).

    python3 tools/screenplay.py build/S1E1/timeline.pkl episodes/s01e01/SCRIPT.md
"""
import pickle
import sys

HEAD = {"dark": "COLD OPEN — DARKNESS", "title": "MAIN TITLE", "living_room": "INT. FAMILY LIVING ROOM — NIGHT",
        "travel": "THROUGH THE MAP", "deep": "THE BEGINNING — THE FACE OF THE DEEP", "booknook": "BLESSING'S BOOK NOOK",
        "lab": "ETERNITY'S LAB", "quiz": "SELAH STOP! (QUIZ)", "thread": "THE SCARLET THREAD",
        "memory": "MEMORY VERSE WITH EB", "arkcrew": "ARK CREW AROUND THE WORLD",
        "garden": "EXT. FRUIT OF THE SPIRIT GARDEN — MORNING", "credits": "END CREDITS"}
NAMES = {"narrator": "NARRATOR", "eb": "EB (EBENEZER)", "pear": "PEACE THE PEAR"}


def tc(x):
    m, s = divmod(int(x), 60)
    return f"{m:02d}:{s:02d}"


def main(src, dst):
    tl = pickle.load(open(src, "rb"))
    m = tl["meta"]
    out = [f"# The Alpha & Omega Map — {m['code']}: \"{m['title']}\"", "",
           f"**Passage:** {m['passage']}  ·  **Memory verse:** {m['memory']}  ·  **Runtime:** {tc(tl['duration'])}", "",
           "Scripture lines are quoted word-for-word from the King James Version (public domain). "
           "Biblical events follow the text; the family's adventure is the fictional frame story.", ""]
    events = [(s["t0"], 0, "scene", s) for s in tl["scenes"]] + [(l["t0"], 1, "line", l) for l in tl["says"]]
    last_bg = None
    for t, _, kind, e in sorted(events, key=lambda x: (x[0], x[1])):
        if kind == "scene":
            if e["bg"] != last_bg:
                out += ["", f"### [{tc(t)}] {HEAD.get(e['bg'], e['bg'].upper())}", ""]
            last_bg = e["bg"]
            continue
        who = NAMES.get(e["who"], e["who"].upper())
        mood = f" *({e['mood']})*" if e.get("mood") and e["mood"] not in ("neutral", "happy") else ""
        verse = f"  \n  — *{e['verse']} (KJV)*" if e.get("verse") else ""
        out.append(f"`{tc(t)}` **{who}**{mood}: {e['text']}{verse}  ")
    open(dst, "w").write("\n".join(out) + "\n")
    print("wrote", dst, len(tl["says"]), "lines")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
