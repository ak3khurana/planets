#!/usr/bin/env python3
"""
Verify quoted Scripture in the episode scripts against the King James Version text.

Usage:
    curl -sSL -o /tmp/en_kjv.json https://raw.githubusercontent.com/thiagobodruk/bible/master/json/en_kjv.json
    python3 harvest-hollow/tools/check_scripture.py /tmp/en_kjv.json [episode files or dirs]

What it checks: every quotation written as  "quoted words" — Book C:V  (or C:V–V), wherever it appears in a
script: the Memory Verse field, ON-SCREEN TEXT lines, dialogue. A quotation passes when its words appear, in
order, in the referenced verse(s); "..." in a quotation may skip words. Lines marked "(paraphrase)" are skipped.
Comparison ignores case, punctuation, and curly vs. straight quotes.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ALIASES = {"Psalm": "Psalms", "Song of Songs": "Song of Solomon", "Canticles": "Song of Solomon",
           "Revelations": "Revelation"}
BOOK = r"(?:[1-3] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)?"
QUOTE_RE = re.compile(
    r"[\"“]([^\"“”]{8,}?)[\"”]\s*(?:\(KJV\)\s*)?[—–-]{1,2}\s*(" + BOOK + r")\.? (\d+):(\d+)(?:\s*[–-]\s*(\d+))?")
# Inline form: "quote" (Book C:V) or "quote," he said (Book C:V, KJV)
INLINE_RE = re.compile(
    r"[\"“]([^\"“”]{8,}?)[\"”][,.;:!?]?\s{0,2}\((" + BOOK + r")\.? (\d+):(\d+)(?:\s*[–-]\s*(\d+))?(?:,? ?KJV)?\)")


def norm(s: str) -> str:
    s = s.replace("’", "'").replace("‘", "'").replace("æ", "ae").replace("Æ", "Ae").lower()
    s = re.sub(r"[{}\[\]]", "", s)
    s = re.sub(r"(?<=[a-z])-(?=[a-z])", "", s)  # Beer-sheba == Beersheba
    s = re.sub(r"[^a-z0-9' ]+", " ", s)
    s = s.replace("'", "")
    return re.sub(r"\s+", " ", s).strip()


def load_kjv(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    return {b["name"]: b["chapters"] for b in data}


def verses(kjv: dict, book: str, ch: int, v1: int, v2: int | None) -> str | None:
    book = ALIASES.get(book, book)
    chapters = kjv.get(book)
    if not chapters or ch > len(chapters):
        return None
    chap = chapters[ch - 1]
    end = v2 or v1
    if v1 < 1 or end > len(chap):
        return None
    return " ".join(chap[v1 - 1:end])


def matches(quote: str, text: str) -> bool:
    hay = " " + norm(text) + " "
    pos = 0
    for frag in re.split(r"\.\.\.|…", quote):
        f = norm(frag)
        if not f:
            continue
        i = hay.find(" " + f + " ", pos)
        if i < 0:
            return False
        pos = i + len(f)
    return True


ARCHAIC = re.compile(r"\b(thee|thou|thy|thine|ye|hath|doth|saith|unto|shalt|hast|art thou|lo|behold|verily|(?!teeth\b|beneath\b|\w*(?:twen|thir|for|fif|six|seven|eigh|nine)tieth\b)\w{2,}eth)\b", re.I)
QUOTED = re.compile(r"[\"“]([^\"“”]{12,}?)[\"”]")
SPEAKER = re.compile(r"^\*\*([A-Z][A-Z .’'\-]*?)(?: \((?:V\.O\.|O\.S\.)\))?:\*\*\s*(.*)$")
# Ring Window speakers: Bible people speak Scripture only (Series Bible, Reverence Rule)
BIBLE_SPEAKERS = {"JESUS", "GOD", "THE LORD", "PAUL", "PETER", "SOLOMON", "JOSEPH", "MOSES", "DAVID",
                  "SAMUEL", "ELI", "LYDIA", "LABAN", "JACOB", "ZACCHAEUS", "NEHEMIAH", "DANIEL", "RUTH",
                  "BOAZ", "ABRAHAM", "ISAAC", "JOHN THE BAPTIST", "MARY", "MARTHA", "BARNABAS", "AQUILA",
                  "PRISCILLA", "JEHOSHAPHAT", "JOASH", "JEHOASH", "ELIJAH", "ELISHA", "THE WIDOW", "PHARAOH",
                  "JOHN", "JAMES", "MATTHEW", "LUKE", "TIMOTHY", "ESTHER", "MORDECAI", "HAMAN", "ABIGAIL", "NABAL"}


def whole_bible(kjv: dict) -> str:
    return " " + " ".join(norm(v) for chs in kjv.values() for ch in chs for v in ch) + " "


def found_anywhere(quote: str, bible: str) -> bool:
    # every "..."-separated fragment must occur somewhere (sentences may come from adjacent verses)
    for frag in re.split(r"\.\.\.|…|(?<=[.;:?!])\s+", quote):
        f = norm(frag)
        if len(f.split()) >= 3 and (" " + f + " ") not in bible:
            return False
    return True


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    kjv = load_kjv(Path(sys.argv[1]))
    targets = [Path(a) for a in sys.argv[2:]] or [ROOT / "episodes"]
    files = []
    for t in targets:
        files.extend(sorted(t.rglob("ep*.md")) if t.is_dir() else [t])
    checked = bad = 0
    for f in files:
        for ln, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if "paraphrase" in line.lower():
                continue
            for m in [*QUOTE_RE.finditer(line), *INLINE_RE.finditer(line)]:
                quote, book, ch, v1, v2 = m.group(1), m.group(2), int(m.group(3)), int(m.group(4)), m.group(5)
                text = verses(kjv, book, ch, v1, int(v2) if v2 else None)
                checked += 1
                ref = f"{book} {ch}:{v1}" + (f"–{v2}" if v2 else "")
                if text is None:
                    bad += 1
                    print(f"UNKNOWN REF  {f.name}:{ln}  {ref}")
                elif not matches(quote, text):
                    bad += 1
                    print(f"MISMATCH     {f.name}:{ln}  {ref}\n   script: {quote}\n   KJV:    {text}")
    # Sweep 2: uncited KJV-style quotes and Bible-figure lines must exist somewhere in the KJV
    bible = whole_bible(kjv)
    swept = missing = 0
    for f in files:
        for ln, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if ("paraphrase" in line.lower() or "Steward Principle" in line
                    or QUOTE_RE.search(line) or INLINE_RE.search(line)):
                continue
            cands = []
            sm = SPEAKER.match(line)
            if sm and sm.group(1).strip() in BIBLE_SPEAKERS:
                cands.append(re.sub(r"\*\([^)]*\)\*", "", sm.group(2)))
            else:
                cands += [q for q in QUOTED.findall(line) if ARCHAIC.search(q) and len(q.split()) >= 4]
            for q in cands:
                swept += 1
                if not found_anywhere(q, bible):
                    missing += 1
                    print(f"NOT IN KJV   {f.name}:{ln}\n   {q.strip()[:220]}")
    print(f"\n{checked} cited quotations checked · {bad} need attention")
    print(f"{swept} uncited KJV-style quotes swept · {missing} not found verbatim "
          f"(fix, or mark the line '(paraphrase)')")
    bad += missing
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
