#!/usr/bin/env python3
"""
Harvest Hollow script validator.

Usage:
    python3 harvest-hollow/tools/validate.py [path ...]

Each path may be an episode .md file or a directory (searched recursively for ep*.md).
With no arguments, validates every episode under harvest-hollow/episodes/.

Checks (see bible/03_EPISODE_FORMAT_AND_SCRIPT_SPEC.md):
  * Title line "# EP NNN — Title"
  * Required ## sections, in order
  * Required ### script segments, in order
  * Spoken-word count in SCRIPT >= 1400 (dialogue lines only, parentheticals excluded)
  * At least one [SOURCE CARD: ...] and at least two [PAUSE ...] beats
  * Episode card contains the memory verse and technique lists
Exit status is 1 if any file fails.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

MIN_SPOKEN = 1400

REQUIRED_SECTIONS = [
    "EPISODE CARD",
    "THUMBNAIL & TITLE PACK",
    "SCRIPT",
    "PRODUCTION NOTES",
    "FAMILY DISCUSSION GUIDE",
    "SOURCES & FURTHER READING",
]

REQUIRED_SEGMENTS = [
    "COLD OPEN",
    "TITLE STING",
    "ACT ONE",
    "THE SEED LAB",
    "THE RING WINDOW",
    "ACT TWO",
    "THE OWL'S DEEP DIVE",
    "STEWARD CHALLENGE",
    "SEED RECAP",
    "MEMORY VERSE SONG",
    "OPEN LOOP",
    "END",
]

CARD_FIELDS = [
    "Big Idea",
    "Memory Verse (KJV)",
    "Kid-Words Version",
    "Virtue Spotlight",
    "Learning Objectives",
    "Wonder Fact",
    "Scholarly Anchors",
    "Learning-Science Techniques Used",
    "Craft Principles Used",
    "Spiral Callbacks",
]

TITLE_RE = re.compile(r"^# EP (\d{3}) — .+", re.M)
SECTION_RE = re.compile(r"^## (.+?)\s*$", re.M)
SEGMENT_RE = re.compile(r"^### \[(\d{1,2}:\d{2})\] (.+?)\s*$", re.M)
DIALOGUE_RE = re.compile(r"^\*\*([A-Z0-9][A-Z0-9 .,'&’\-()]*?):\*\*\s*(.*)$")
PAREN_RE = re.compile(r"\*\([^)]*\)\*|\([^)]*\)")
WORD_RE = re.compile(r"[A-Za-z0-9’'\-]+")


def spoken_words(script_text: str) -> int:
    total = 0
    for line in script_text.splitlines():
        m = DIALOGUE_RE.match(line.strip())
        if not m:
            continue
        speech = PAREN_RE.sub(" ", m.group(2))
        speech = speech.replace("*", " ")
        total += len(WORD_RE.findall(speech))
    return total


def section_body(text: str, name: str) -> str:
    sections = [(m.group(1).strip(), m.start(), m.end()) for m in SECTION_RE.finditer(text)]
    for i, (title, _start, end) in enumerate(sections):
        if title.upper().startswith(name):
            stop = sections[i + 1][1] if i + 1 < len(sections) else len(text)
            return text[end:stop]
    return ""


def validate(path: Path) -> tuple[bool, list[str], dict]:
    text = path.read_text(encoding="utf-8")
    problems: list[str] = []
    stats: dict = {}

    m = TITLE_RE.search(text)
    if not m:
        problems.append("missing title line '# EP NNN — Title'")
    else:
        stats["ep"] = m.group(1)

    found_sections = [s.strip().upper() for s in SECTION_RE.findall(text)]
    idx = 0
    for req in REQUIRED_SECTIONS:
        hit = next((i for i in range(idx, len(found_sections)) if found_sections[i].startswith(req)), None)
        if hit is None:
            problems.append(f"missing or out-of-order section '## {req}'")
        else:
            idx = hit + 1

    script = section_body(text, "SCRIPT")
    segs = [(t, name.strip().upper()) for t, name in SEGMENT_RE.findall(script)]
    idx = 0
    for req in REQUIRED_SEGMENTS:
        hit = next((i for i in range(idx, len(segs)) if segs[i][1].startswith(req)), None)
        if hit is None:
            problems.append(f"missing or out-of-order segment '### [m:ss] {req}'")
        else:
            idx = hit + 1

    card = section_body(text, "EPISODE CARD")
    for field in CARD_FIELDS:
        if field not in card:
            problems.append(f"episode card missing field '{field}'")

    words = spoken_words(script)
    stats["spoken"] = words
    stats["total_words"] = len(WORD_RE.findall(text))
    if words < MIN_SPOKEN:
        problems.append(f"spoken words {words} < {MIN_SPOKEN}")

    if "[SOURCE CARD:" not in script:
        problems.append("no [SOURCE CARD: ...] in script")
    pauses = len(re.findall(r"\[PAUSE", script))
    stats["pauses"] = pauses
    if pauses < 2:
        problems.append(f"only {pauses} [PAUSE ...] beats (need >= 2)")

    end_times = [t for t, n in segs if n.startswith("END")]
    stats["end"] = end_times[0] if end_times else "?"
    return (not problems), problems, stats


def collect(args: list[str]) -> list[Path]:
    root = Path(__file__).resolve().parent.parent
    targets = [Path(a) for a in args] or [root / "episodes"]
    files: list[Path] = []
    for t in targets:
        if t.is_dir():
            files.extend(sorted(t.rglob("ep*.md")))
        elif t.is_file():
            files.append(t)
        else:
            print(f"WARN: {t} not found", file=sys.stderr)
    return files


def main() -> int:
    files = collect(sys.argv[1:])
    if not files:
        print("No episode files found.")
        return 1
    failures = 0
    total_spoken = 0
    for f in files:
        ok, problems, stats = validate(f)
        total_spoken += stats.get("spoken", 0)
        flag = "PASS" if ok else "FAIL"
        print(f"{flag}  {f.name:<55} spoken={stats.get('spoken', 0):>5}  total={stats.get('total_words', 0):>5}  "
              f"pauses={stats.get('pauses', 0):>2}  end={stats.get('end', '?')}")
        for p in problems:
            print(f"       - {p}")
        failures += 0 if ok else 1
    print(f"\n{len(files) - failures}/{len(files)} passed · {total_spoken:,} spoken words "
          f"(~{total_spoken / 145:.0f} min of dialogue at 145 wpm)")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
