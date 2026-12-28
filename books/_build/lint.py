#!/usr/bin/env python3
"""Quality checks for chapter files: length, structure, footnotes, banned words, myths."""
import pathlib
import re
import sys

BANNED = [r"\bdelve", r"\btapestr", r"\bnavigat", r"in today's world", r"it's important to note",
          r"it is important to note", r"at the end of the day", r"game-changer", r"\bunpack",
          r"\bresonat", r"\bempower", r"testament to", r"\brealm", r"\bembark", r"multifaceted",
          r"intricate dance", r"let's dive", r"in conclusion", r"\blandscape"]
MYTHS = [r"20,000 words", r"7,000 words", r"left[- ]brain", r"right[- ]brain", r"every seven seconds",
         r"fully alive", r"seminal figures", r"confidence in the face of risk", r"divine dance",
         r"perichoresis[^.]{0,80}danc", r"war[- ]horse", r"permanent(ly)? (chang|reduc|reshap)",
         r"boys prefer (machines|mechanical|objects)", r"more indirectly aggressive",
         r"what he cannot lose", r"nor ought man to despise", r"strength/power",
         r"the great enthusiasms"]


def body_words(text: str) -> int:
    text = re.sub(r"^\[\^[^\]]+\]:.*$", "", text, flags=re.M)        # footnote defs
    text = re.split(r"## For (Reflection|Conversation)", text)[0]
    text = re.sub(r"\[\^[^\]]+\]", "", text)
    return len(re.findall(r"[A-Za-z0-9ʿʾāēīōūḥṣšâêîôû'’-]+", text))


def check(path: pathlib.Path):
    t = path.read_text(encoding="utf-8")
    issues = []
    name = path.name
    first = t.lstrip().splitlines()[0] if t.strip() else ""
    if not first.startswith("# ") and not name.startswith("00-"):  # front matter opens with a title page
        issues.append("does not start with H1")
    is_chapter = "-ch" in name
    is_epi = name.startswith("90-")
    n = body_words(t)
    if is_chapter and not (3900 <= n <= 5400):
        issues.append(f"body words {n} outside 4000-5000")
    if is_epi and not (2300 <= n <= 3800):
        issues.append(f"body words {n} outside 2500-3500")
    if is_chapter or is_epi:
        if "## For Reflection" not in t and "## For Conversation" not in t:
            issues.append("missing For Reflection/Conversation")
        if "## A Prayer" not in t:
            issues.append("missing A Prayer")
        if name.startswith(("1", "2", "3", "4")) and "3-the-profound" in str(path):
            for h in ("## Through His Eyes", "## Through Her Eyes", "## Together"):
                if h not in t:
                    issues.append(f"missing {h}")
    used = set(re.findall(r"\[\^([^\]]+)\](?!:)", t))
    defined = set(re.findall(r"^\[\^([^\]]+)\]:", t, flags=re.M))
    if used - defined:
        issues.append(f"undefined notes: {sorted(used - defined)}")
    if defined - used:
        issues.append(f"unused notes: {sorted(defined - used)}")
    m = re.search(r"-ch(\d\d)-", name)
    prefix = f"c{m.group(1)}-" if m else ("e-" if is_epi else ("p-" if name.startswith("01-") else None))
    if prefix:
        bad = [u for u in used | defined if not u.startswith(prefix)]
        if bad:
            issues.append(f"note labels without prefix {prefix}: {sorted(bad)[:5]}")
    low = t.lower()
    for b in BANNED:
        for mm in re.finditer(b, low):
            ctx = low[max(0, mm.start() - 40): mm.end() + 40].replace("\n", " ")
            issues.append(f"banned '{b}': …{ctx}…")
    for b in MYTHS:
        for mm in re.finditer(b, low):
            ctx = low[max(0, mm.start() - 60): mm.end() + 60].replace("\n", " ")
            issues.append(f"CHECK '{b}': …{ctx}…")
    journeys = len(re.findall(r"\bjourney", low))
    if journeys > 1:
        issues.append(f"'journey' x{journeys}")
    crucials = len(re.findall(r"\bcrucial", low))
    if crucials > 1:
        issues.append(f"'crucial' x{crucials}")
    return n, issues


if __name__ == "__main__":
    root = pathlib.Path(__file__).resolve().parent.parent
    targets = [pathlib.Path(a) for a in sys.argv[1:]] or sorted(root.glob("[123]-*/*.md"))
    total = 0
    for p in targets:
        if p.is_dir():
            files = sorted(p.glob("*.md"))
        else:
            files = [p]
        for f in files:
            n, issues = check(f)
            total += n
            flag = "OK " if not issues else "!! "
            print(f"{flag}{f.parent.name}/{f.name}: {n} words")
            for i in issues:
                print(f"     - {i}")
    print(f"TOTAL body words: {total}")
