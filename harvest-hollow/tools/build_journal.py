#!/usr/bin/env python3
"""
Compile the Steward's Seed Journal (family companion workbook) from every episode script.

Usage:
    python3 harvest-hollow/tools/build_journal.py

Writes harvest-hollow/companion/STEWARDS_SEED_JOURNAL.md: one page per episode with the memory verse,
big idea, the week's Steward Challenge, and the Family Discussion Guide.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from validate import section_body  # noqa: E402

DLG_RE = re.compile(r"^\*\*([A-Z0-9][A-Z0-9 .,'&’\-()]*?):\*\*\s*(.*)$")


def field(text: str, label: str) -> str:
    m = re.search(r"^- \*\*" + re.escape(label) + r"[^*]*:\*\*\s*(.+)$", text, re.M)
    return m.group(1).strip() if m else ""


def challenge(script: str) -> str:
    m = re.search(r"^### \[[^\]]+\] STEWARD CHALLENGE.*?$(.*?)^### ", script, re.M | re.S)
    if not m:
        return ""
    lines = []
    for line in m.group(1).splitlines():
        d = DLG_RE.match(line.strip())
        if d:
            lines.append(re.sub(r"\*\([^)]*\)\*\s*", "", d.group(2)).strip())
    return " ".join(lines)


def main() -> int:
    files = sorted((ROOT / "episodes").rglob("ep*.md"))
    out = [
        "# The Steward's Seed Journal",
        "### A family companion to *The Stewards of Harvest Hollow*",
        "",
        "One page per episode. Watch together, then use the page at the dinner table, in the car, or at bedtime.",
        "Each page has the memory verse, the big idea, the week's Steward Challenge, questions for every age, a "
        "hands-on activity, and a family prayer.",
        "",
        "**How to use it:** Watch one or two episodes, then put the screen away and do the challenge together. "
        "Review the memory verse daily that week. Revisit earlier pages often: spaced review is how lessons stick.",
        "",
        "---",
        "",
    ]
    for f in files:
        text = f.read_text(encoding="utf-8")
        t = re.search(r"^# (EP \d{3} — .+)$", text, re.M)
        title = t.group(1) if t else f.stem
        guide = section_body(text, "FAMILY DISCUSSION GUIDE").strip()
        out += [
            f"## {title}",
            "",
            f"**Memory verse:** {field(text, 'Memory Verse (KJV)')}",
            "",
            f"**Big idea:** {field(text, 'Big Idea')}",
            "",
            f"**This week's Steward Challenge:** {challenge(section_body(text, 'SCRIPT'))}",
            "",
            guide,
            "",
            "**Our family's notes:** ______________________________________________",
            "",
            "---",
            "",
        ]
    dest = ROOT / "companion" / "STEWARDS_SEED_JOURNAL.md"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text("\n".join(out), encoding="utf-8")
    print(f"Wrote {dest} ({len(files)} episode pages)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
