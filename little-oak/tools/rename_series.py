"""One-time rename of the series and three characters (Dec 2026).

  Harvest Hollow / The Stewards of Harvest Hollow  ->  Little Oak
  Pip Sparrow                                       ->  Sammy Sparrow
  Fenton Foxglove (fox)                             ->  Felix Fox
  Professor Sophia Hootsworth (owl)                 ->  Professor Hoot (Sophia Hoot in her own career story)
  Felix Ferret (guest, Eps 106-107)                 ->  Freddie Ferret (so the fox can be Felix)

Already applied; kept as a record of the mapping. A second pass fixed a few phrases by hand
("half of Little Oak", "the Little Oak oak-leaf logo" -> "Little Oak oak-leaf logo").

Usage: python3 tools/rename_series.py [--dry]   (run from the series folder; skips video/ and site/,
which have their own sources and are regenerated)
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP = {'video', 'site', '.git', '__pycache__'}
EXTS = {'.md', '.py', '.html', '.css', '.json', '.txt'}

# words after "the Hollow" that show it is the town used as a noun ("the Hollow is..." -> "Little Oak is...")
NOUNISH = ("is|was|has|had|and|to|at|in|on|for|of|with|from|by|as|sees|learns|holds|keeps|gives|give|makes|make|"
           "waits|cheers|gathers|returns|sways|sits|feels|looks|will|can|could|would|should|did|does|goes|celebrates|"
           "comes|gets|rests|sleeps|wakes|turns|stands|hums|buzzes|knows|loves|needs|wants|works|shines|glows|"
           "prepares|says|hears|becomes|became|grows|grew|ever|itself|again|today|tonight|together|all|too|that|this|"
           "where|when|while|who|which|or|but|so|because|after|before|until|since|through|under|over|into|onto|than|"
           "like|now|then|gathered|celebrated|learned|watched|waited|cheered|knew|saw|got|went|came|felt|looked|"
           "belongs|deserves|depends|uses|used|runs|ran|trades|traded|built|builds|faces|faced|discovers|discovered|"
           "starts|started|finds|found|meets|met|hears|heard|smells|tastes|sparkles|wakes|woke|lights|lit|has|"
           "spends|saves|gives|gave|owes|pays|paid|buys|bought|sells|sold|lends|lent|borrows|borrowed")
END = r"""(?=(?:['’]s\b)|\s+(?:%s)\b|[.,;:!?)\]—–"”’*_]|-(?!\w)|\s*$)""" % NOUNISH

RULES = [
    # the guest ferret moves aside first
    (r"\bFelix Ferret\b", "Freddie Ferret"), (r"\bFELIX FERRET\b", "FREDDIE FERRET"),
    # series
    (r"\bThe Stewards of Harvest Hollow\b", "Little Oak"),
    (r"\bthe Stewards of Harvest Hollow\b", "Little Oak"),
    (r"\bTHE STEWARDS OF HARVEST HOLLOW\b", "LITTLE OAK"),
    (r"\bHarvest Hollow\b", "Little Oak"), (r"\bHARVEST HOLLOW\b", "LITTLE OAK"),
    (r"\bHollow College\b", "Little Oak College"), (r"\bHOLLOW COLLEGE\b", "LITTLE OAK COLLEGE"),
    (r"\bthe whole Hollow\b", "all of Little Oak"), (r"\bThe whole Hollow\b", "All of Little Oak"),
    (r"\bwhole Hollow\b", "whole town"),
    (r"\bthe Hollow" + END, "Little Oak"), (r"\bThe Hollow" + END, "Little Oak"),
    (r"\bthe Hollow\b", "the Little Oak"), (r"\bThe Hollow\b", "The Little Oak"),
    (r"\bthis Hollow\b", "this town"),
    (r"\bHollow\b", "Little Oak"), (r"\bHOLLOW\b", "LITTLE OAK"),
    # the sparrow
    (r"\bPi{2,}p\b", "Sammyyy"), (r"\bPI{2,}P\b", "SAMMYYY"),
    (r"\bPip(?=\d)", "Sammy"), (r"\bPIP(?=\d)", "SAMMY"),
    (r"\bPips\b", "Sammys"), (r"\bPip\b", "Sammy"), (r"\bPIP\b", "SAMMY"),
    # the fox
    (r"\bFenton Foxglove\b", "Felix Fox"), (r"\bFENTON FOXGLOVE\b", "FELIX FOX"),
    (r"\b(Mr\.|Mister) Foxglove\b", r"\1 Fox"), (r"\bMR\. FOXGLOVE\b", "MR. FOX"),
    (r"\bFoxgloves\b", "Foxes"), (r"\bFoxglove\b", "Felix"), (r"\bFOXGLOVE\b", "FELIX"),
    (r"\bFenton\b", "Felix"), (r"\bFENTON\b", "FELIX"),
    # the owl
    (r"\bSophia Hootsworth\b", "Sophia Hoot"), (r"\bHootsworth\b", "Hoot"), (r"\bHOOTSWORTH\b", "HOOT"),
]


def main():
    dry = '--dry' in sys.argv
    total, files = 0, 0
    for p in sorted(ROOT.rglob('*')):
        if not p.is_file() or p.suffix not in EXTS or any(part in SKIP for part in p.relative_to(ROOT).parts):
            continue
        if p.name == 'rename_series.py':
            continue
        s = p.read_text(encoding='utf-8'); o = s; n = 0
        for a, b in RULES:
            s, k = re.subn(a, b, s); n += k
        if s != o:
            files += 1; total += n
            if not dry: p.write_text(s, encoding='utf-8')
    print(f"{'would change' if dry else 'changed'} {total} names in {files} files")


if __name__ == '__main__':
    main()
