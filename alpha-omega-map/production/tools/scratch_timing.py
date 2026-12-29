"""Time every line of the script with a scratch read, for planning only.

    python3 scratch_timing.py SCRIPT.fountain OUT_DIR

The scratch read uses computer voices only to measure how long each line takes.
It is NOT for the show: real actors replace it. Writes <name>_Timing.csv and
<name>_Timing.md (per-line seconds and a per-section running time)."""
import csv
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.dirname(os.path.dirname(HERE)))

import fountain_tools as F  # noqa: E402
from engine import tts  # noqa: E402

VOICE_OF = {
    "NARRATOR": "narrator", "SELAH": "selah", "DAD": "dad", "MOM": "mom", "ETERNITY": "eternity",
    "BLESSING": "blessing", "GRACE": "grace", "DRAKON": "drakon", "DOUBT": "doubt", "FEAR": "fear",
    "PRIDE": "pride", "ECHO": "echo", "EB": "eb", "KAMI": "kami", "PEMBA": "fear", "OLIVE": "mom",
    "ZEKE": "pride", "MEI": "kami", "JOEY": "fear", "SOAR": "dad", "DUSTY": "eb", "TRUTH": "grace",
    "ALL": "eternity", "KIDS": "eternity", "ALL THREE": "eternity", "DAD AND MOM": "dad",
}

# Non-dialogue screen time the word count can't see, per section (seconds), with the reason.
HOLDS = {
    "COLD OPEN": (9, "rainbow chase 3s, spark and smoke 2s, city blackout hold 3s, beat 1s"),
    "MAIN TITLES": (31, "theme song (31s demo)"),
    "ACT ONE": (14, "family prayer settle 2s, Blessing's hurt beat 2s, eyes open in the glass 3s, Map unrolls 4s, "
                    "Selah appears 3s"),
    "ACT TWO": (24, "travel ride 12s, silence before the first words 3s, hold before \"Let there be light\" 3s, "
                    "light flood 3s, curtains of light and dark 3s"),
    "THE MARGINS": (24, "roll-call music beats 8s, quiz countdowns 3 x 5s = 15s, confetti 1s"),
    "ACT THREE": (14, "page lifts 2s, Drakon rises 3s, Eternity decides 3s, morning floods 4s, leap through 2s"),
    "ACT FOUR": (12, "tumble home 2s, re-solder 3s, lamp glows 3s, prayer settle 2s, handwriting reveal 2s"),
    "THE SCARLET THREAD": (8, "thread travels to the cross and the empty tomb"),
    "MEMORY VERSE SONG": (22, "the sung verse with actions (22s demo)"),
    "TAG": (8, "sunrise 2s, pear reveal 2s, splash 2s, eye in the hedge 2s"),
}
GAP = 0.3


def main(src, out_dir):
    title, els = F.parse(src)
    rows = F.lines_of(els)
    items = []
    for r in rows:
        who = VOICE_OF.get(r["who"], "eternity")
        text = r["text"].replace("LORD", "Lord")
        items.append((who, text))
    uniq = sorted(set(items))
    keys = dict(zip(uniq, tts.synth_all(uniq, concurrency=3)))
    base = os.path.join(out_dir, os.path.splitext(os.path.basename(src))[0])
    sec = {}
    order = []
    with open(base + "_Timing.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["line", "section", "scene", "character", "seconds", "line_text"])
        for r, it in zip(rows, items):
            pcm, words = tts.load_clip(it[0], keys[it])
            d = len(pcm) / tts.SR
            if r["section"] not in sec:
                order.append(r["section"])
                sec[r["section"]] = 0.0
            sec[r["section"]] += d + GAP
            w.writerow([r["n"], r["section"], r["scene"], r["who"], f"{d:.2f}", r["text"]])
    for s in HOLDS:
        if s not in sec:
            order.append(s)
            sec[s] = 0.0
    order = [s for s in [e["text"] for e in els if e["t"] == "section"]]
    total = 0.0
    md = ["# S1E1 \"Let There Be Light\": Scratch Timing", "",
          "Every line was read once by a computer voice **only to measure its length**. Real actors replace these "
          "reads. Child actors usually read a little slower and add natural pauses, so expect the recorded episode "
          "to run 5 to 10% longer than the dialogue time below.", "",
          "| Section | Dialogue | Holds (no dialogue) | Total |", "|---|---|---|---|"]
    for s in order:
        h, why = HOLDS.get(s, (0, ""))
        v = sec.get(s, 0.0) + h
        total += v
        md.append(f"| {s.title()} | {sec.get(s, 0.0):.0f}s | {h}s | {int(v // 60)}:{int(v % 60):02d} |")
    total += 20
    md.append("| End slate | | 20s | 0:20 |")
    md.append(f"| **Total** | | | **{int(total // 60)}:{int(total % 60):02d}** |")
    md += ["", "**What the holds are:**", ""]
    for s in order:
        if s in HOLDS:
            md.append(f"- **{s.title()}:** {HOLDS[s][1]}")
    md.append("")
    md.append("Per-line seconds are in the matching `_Timing.csv`.")
    open(base + "_Timing.md", "w", encoding="utf-8").write("\n".join(md) + "\n")
    print(f"total {int(total // 60)}:{int(total % 60):02d}")
    for s in order:
        print(f"  {s:22s} {sec.get(s, 0.0):6.1f}s + {HOLDS.get(s, (0,))[0]}s")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
