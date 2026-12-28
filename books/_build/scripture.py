#!/usr/bin/env python3
"""Find Scripture references in the rendered books and build an Index of Scripture.

The parser reads references as the books write them: "Gen 2:7", "Genesis 2",
"1 Cor 11:8–9, 11–12", "Gen 1:27; 2:24", and a bare "(2:11)" that continues the
book last named. `annotate()` wraps each reference in the HTML in a span with an
id, so that the index can link to the very place it was cited, and so that the
PDF build can learn the page of every citation from Chromium's named
destinations.
"""
import re
from collections import OrderedDict, defaultdict

# Canonical name, chapter count, spellings used in the books (longest first in the regex).
BOOKS = [
    ("Genesis", 50, ["Genesis", "Gen"]),
    ("Exodus", 40, ["Exodus", "Exod"]),
    ("Leviticus", 27, ["Leviticus", "Lev"]),
    ("Numbers", 36, ["Numbers", "Num"]),
    ("Deuteronomy", 34, ["Deuteronomy", "Deut"]),
    ("Joshua", 24, ["Joshua", "Josh"]),
    ("Judges", 21, ["Judges", "Judg"]),
    ("Ruth", 4, ["Ruth"]),
    ("1 Samuel", 31, ["1 Samuel", "1 Sam"]),
    ("2 Samuel", 24, ["2 Samuel", "2 Sam"]),
    ("1 Kings", 22, ["1 Kings", "1 Kgs"]),
    ("2 Kings", 25, ["2 Kings", "2 Kgs"]),
    ("1 Chronicles", 29, ["1 Chronicles", "1 Chr"]),
    ("2 Chronicles", 36, ["2 Chronicles", "2 Chr"]),
    ("Ezra", 10, ["Ezra"]),
    ("Nehemiah", 13, ["Nehemiah", "Neh"]),
    ("Esther", 10, ["Esther", "Esth", "Est"]),
    ("Job", 42, ["Job"]),
    ("Psalms", 150, ["Psalms", "Psalm", "Pss", "Ps"]),
    ("Proverbs", 31, ["Proverbs", "Prov"]),
    ("Ecclesiastes", 12, ["Ecclesiastes", "Eccl"]),
    ("Song of Songs", 8, ["Song of Songs", "Song of Solomon", "Song"]),
    ("Isaiah", 66, ["Isaiah", "Isa"]),
    ("Jeremiah", 52, ["Jeremiah", "Jer"]),
    ("Lamentations", 5, ["Lamentations", "Lam"]),
    ("Ezekiel", 48, ["Ezekiel", "Ezek"]),
    ("Daniel", 12, ["Daniel", "Dan"]),
    ("Hosea", 14, ["Hosea", "Hos"]),
    ("Joel", 3, ["Joel"]),
    ("Amos", 9, ["Amos"]),
    ("Obadiah", 1, ["Obadiah", "Obad"]),
    ("Jonah", 4, ["Jonah"]),
    ("Micah", 7, ["Micah", "Mic"]),
    ("Nahum", 3, ["Nahum", "Nah"]),
    ("Habakkuk", 3, ["Habakkuk", "Hab"]),
    ("Zephaniah", 3, ["Zephaniah", "Zeph"]),
    ("Haggai", 2, ["Haggai", "Hag"]),
    ("Zechariah", 14, ["Zechariah", "Zech"]),
    ("Malachi", 4, ["Malachi", "Mal"]),
    ("Matthew", 28, ["Matthew", "Matt"]),
    ("Mark", 16, ["Mark"]),
    ("Luke", 24, ["Luke"]),
    ("John", 21, ["John"]),
    ("Acts", 28, ["Acts"]),
    ("Romans", 16, ["Romans", "Rom"]),
    ("1 Corinthians", 16, ["1 Corinthians", "1 Cor"]),
    ("2 Corinthians", 13, ["2 Corinthians", "2 Cor"]),
    ("Galatians", 6, ["Galatians", "Gal"]),
    ("Ephesians", 6, ["Ephesians", "Eph"]),
    ("Philippians", 4, ["Philippians", "Phil"]),
    ("Colossians", 4, ["Colossians", "Col"]),
    ("1 Thessalonians", 5, ["1 Thessalonians", "1 Thess"]),
    ("2 Thessalonians", 3, ["2 Thessalonians", "2 Thess"]),
    ("1 Timothy", 6, ["1 Timothy", "1 Tim"]),
    ("2 Timothy", 4, ["2 Timothy", "2 Tim"]),
    ("Titus", 3, ["Titus"]),
    ("Philemon", 1, ["Philemon", "Philem"]),
    ("Hebrews", 13, ["Hebrews", "Heb"]),
    ("James", 5, ["James", "Jas"]),
    ("1 Peter", 5, ["1 Peter", "1 Pet"]),
    ("2 Peter", 3, ["2 Peter", "2 Pet"]),
    ("1 John", 5, ["1 John"]),
    ("2 John", 1, ["2 John"]),
    ("3 John", 1, ["3 John"]),
    ("Jude", 1, ["Jude"]),
    ("Revelation", 22, ["Revelation", "Rev"]),
]
ORDER = {name: i for i, (name, _, _) in enumerate(BOOKS)}
CHAPTERS = {name: n for name, n, _ in BOOKS}
SPELLING = {s: name for name, _, spellings in BOOKS for s in spellings}
FIRST_NT = ORDER["Matthew"]

DASH = "[–-]"
VERSE = r"\d{1,3}[a-c]?"
# One citation after a book name: "2", "2:7", "2:7a", "2:7–9", "2:4–3:24", "1–3" (chapters).
CITE = rf"\d{{1,3}}(?::{VERSE}(?:{DASH}\d{{1,3}}(?::{VERSE})?[a-c]?)?|{DASH}\d{{1,3}}(?!:))?"
# Continuations: ", 22" (verse), ", 11–12" (verses), "; 2:24" or ", 3:4" (new chapter).
CONT = rf"(?:(?:,\s?|;\s?)(?:\d{{1,3}}:{VERSE}(?:{DASH}\d{{1,3}}(?::{VERSE})?[a-c]?)?|{VERSE}(?:{DASH}\d{{1,3}}[a-c]?)?(?![\d:])(?!\s[A-Z])))"
NAMES = "|".join(sorted((re.escape(s) for s in SPELLING), key=len, reverse=True))
FULL = re.compile(rf"(?<![\w.])(?P<book>{NAMES})\.?\s(?P<refs>{CITE}(?:{CONT})*)(?![\d:])")
# A bare citation at the start of a parenthesis continues the last book named: "(2:11)".
BARE = re.compile(rf"(?<=\()(?P<refs>\d{{1,3}}:{VERSE}(?:{DASH}\d{{1,3}}(?::{VERSE})?[a-c]?)?(?:{CONT})*)(?=[);,])")


def split_refs(book: str, refs: str):
    """Yield (chapter, verse_start, verse_end_display) items from a citation list."""
    chapter = None
    for piece in re.split(r"[,;]\s?", refs):
        piece = piece.strip()
        if not piece:
            continue
        piece = re.sub(r"(?<=\d)[a-c]\b", "", piece)
        if ":" in piece.split("–")[0].split("-")[0]:
            ch, rest = piece.split(":", 1)
            chapter = int(ch)
            yield chapter, rest.replace("-", "–")
        elif chapter is None:
            # Chapter citation: "Genesis 2" or "Genesis 1–3".
            yield piece.replace("-", "–"), None
        else:
            yield chapter, piece.replace("-", "–")


def entry_key(chapter, verses):
    """A sortable key and the display text for one citation."""
    if verses is None:
        first = int(str(chapter).split("–")[0])
        return (first, -1, 0, str(chapter)), str(chapter)
    v0 = re.match(r"\d+", verses)
    v_first = int(v0.group(0)) if v0 else 0
    span = 0 if "–" not in verses else 1
    return (int(chapter), v_first, span, verses), f"{chapter}:{verses}"


def parse_text(text: str, last_book=None):
    """Return citations found in a run of plain text and the last book named.

    Each citation is (start, end, book, [(sortkey, display), ...]).
    """
    found = []
    events = []
    for m in FULL.finditer(text):
        events.append((m.start(), m.end(), SPELLING[m.group("book")], m.group("refs")))
    for m in BARE.finditer(text):
        events.append((m.start(), m.end(), None, m.group("refs")))
    events.sort()
    pos = -1
    for start, end, book, refs in events:
        if start < pos:
            continue
        if book is None:
            if last_book is None:
                continue
            book = last_book
        items = []
        for chapter, verses in split_refs(book, refs):
            first = int(str(chapter).split("–")[0])
            if first < 1 or first > CHAPTERS[book]:
                items = []
                break
            items.append(entry_key(chapter, verses))
        if items:
            found.append((start, end, book, items))
            pos = end
        last_book = book
    return found, last_book


def tie(citation: str) -> str:
    """Join a book's name to its chapter with no-break spaces, so "Phil" never ends a line
    or a page apart from its "2:22"."""
    m = re.match(r"(?:[1-3]\s)?[A-Z][A-Za-z]*(?:\sof\s[A-Z][a-z]+)?\.?\s(?=\d)", citation)
    if not m:
        return citation
    return m.group(0).replace(" ", "\u00a0") + citation[m.end():]


SKIP_BLOCKS = re.compile(r"<(style|script|nav|h1|title)\b[^>]*>.*?</\1>", re.S)


def annotate(body: str, sections):
    """Wrap each citation in `body` (HTML) in <span class="sref" id="sr-N">.

    `sections` is a list of (section_id, label) in document order; a citation is
    credited to the level-1 section it falls in. Returns the new HTML and a list
    of occurrences (id, book, sortkey, display, section_id).
    """
    occurrences = []
    out = []
    last_book = None
    counter = 0
    current = None
    starts = {sid for sid, _ in sections}
    # Protect blocks that must not be annotated.
    protected = {}

    def protect(m):
        k = f"\x00{len(protected)}\x00"
        protected[k] = m.group(0)
        return k
    work = SKIP_BLOCKS.sub(protect, body)
    in_em = 0
    for tok in re.split(r"(<[^>]+>|\x00\d+\x00)", work):
        if not tok:
            continue
        if tok.startswith("<") or tok.startswith("\x00"):
            m = re.match(r'<section id="([^"]+)" class="level1', tok)
            if m:
                current = m.group(1) if m.group(1) in starts else None
                last_book = None
            if re.match(r"<em\b", tok):
                in_em += 1
            elif tok == "</em>":
                in_em = max(0, in_em - 1)
            out.append(protected.get(tok, tok))
            continue
        if in_em or current is None:
            # Italic runs hold titles ("Genesis 1–15"), not citations.
            out.append(tok)
            continue
        found, last_book = parse_text(tok, last_book)
        if not found:
            out.append(tok)
            continue
        cursor = 0
        for start, end, book, items in found:
            counter += 1
            sid = f"sr-{counter}"
            out.append(tok[cursor:start])
            out.append(f'<span class="sref" id="{sid}">{tie(tok[start:end])}</span>')
            for key, display in items:
                occurrences.append((sid, book, key, display, current))
            cursor = end
        out.append(tok[cursor:])
    return "".join(out), occurrences


def group(occurrences):
    """book -> OrderedDict(display -> [occurrence ids in order]) with entries sorted."""
    by_book = defaultdict(dict)
    keys = {}
    for sid, book, key, display, section in occurrences:
        by_book[book].setdefault(display, []).append((sid, section))
        keys[(book, display)] = key
    result = OrderedDict()
    for book in sorted(by_book, key=ORDER.get):
        entries = sorted(by_book[book].items(), key=lambda kv: keys[(book, kv[0])])
        result[book] = OrderedDict(entries)
    return result


NOTE_CHAPTERS = ("Numbers refer to chapters (Prol. Prologue; Pt. Part opener; Epil. Epilogue). "
                 "Each links to the place where the passage is cited.")
NOTE_PAGES = "Numbers refer to pages."


def index_html(occurrences, labels, pages=None, placeholder=False):
    """Render the Index of Scripture section.

    labels: section_id -> short locator ("Prol.", "3", "Epil.").
    pages:  occurrence id -> page number (print edition). With pages, locators are
            page numbers; without, chapter labels. With placeholder, every
            occurrence gets its own link so that the PDF learns all their pages.
    """
    grouped = group(occurrences)
    note = NOTE_PAGES if (pages is not None or placeholder) else NOTE_CHAPTERS
    rows = [f'<p class="index-note">{note}</p>']
    testament = None
    for book, entries in grouped.items():
        t = "Old Testament" if ORDER[book] < FIRST_NT else "New Testament"
        if t != testament:
            if testament is not None:
                rows.append("</div>")
            rows.append(f'<h2 class="testament">{t}</h2>\n<div class="index-cols">')
            testament = t
        rows.append(f'<h3 class="sbook">{book}</h3>\n<ul class="sindex">')
        for display, occ in entries.items():
            locs = []
            seen = set()
            for sid, section in occ:
                if placeholder:
                    key, text = sid, "000"
                elif pages is not None:
                    key = pages.get(sid)
                    text = str(key) if key else ""
                else:
                    key = section
                    text = labels.get(section, "")
                if key in seen or not text:
                    continue
                seen.add(key)
                locs.append((key if pages is not None and not placeholder else 0, f'<a href="#{sid}">{text}</a>'))
            locs.sort(key=lambda kv: kv[0])
            rows.append(f'<li><span class="sv">{display}</span> <span class="sl">{", ".join(a for _, a in locs)}</span></li>')
        rows.append("</ul>")
    if testament is not None:
        rows.append("</div>")
    return ('<section id="index-of-scripture" class="level1 scripture-index">\n'
            '<h1>Index of Scripture</h1>\n' + "\n".join(rows) + "\n</section>\n")


def index_markdown(occurrences, labels, anchors):
    """The same index as Markdown for the EPUB, with chapter locators linked to headings."""
    grouped = group(occurrences)
    lines = ["# Index of Scripture {#index-of-scripture .scripture-index}", "",
             f"[{NOTE_CHAPTERS.replace(' Each links to the place where the passage is cited.', '')}]{{.index-note}}", ""]
    testament = None
    for book, entries in grouped.items():
        t = "Old Testament" if ORDER[book] < FIRST_NT else "New Testament"
        if t != testament:
            if testament is not None:
                lines += [":::", ""]
            lines += [f"## {t} {{.testament .unnumbered .unlisted}}", "", "::: {.index-cols}", ""]
            testament = t
        lines += [f"### {book} {{.sbook .unnumbered .unlisted}}", "", "::: {.sindex}", ""]
        for display, occ in entries.items():
            locs, seen = [], set()
            for _, section in occ:
                if section in seen or section not in labels:
                    continue
                seen.add(section)
                locs.append(f"[{labels[section]}](#{anchors[section]})")
            lines.append(f"- [{display}]{{.sv}} {', '.join(locs)}")
        lines += ["", ":::", ""]
    if testament is not None:
        lines += [":::", ""]
    return "\n".join(lines) + "\n"


def short_label(heading_text: str) -> str:
    m = re.match(r"(Chapter|Part)\s+([\w-]+)", heading_text)
    if m:
        if m.group(1) == "Chapter":
            return m.group(2)
        words = {"One": "1", "Two": "2", "Three": "3", "Four": "4"}
        return "Pt. " + words.get(m.group(2), m.group(2))
    if heading_text.startswith("Prologue"):
        return "Prol."
    if heading_text.startswith("Epilogue"):
        return "Epil."
    if heading_text.startswith("For Further Reading"):
        return "Rdg."
    return "Front"
