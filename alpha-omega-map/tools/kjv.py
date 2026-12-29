#!/usr/bin/env python3
"""Look up exact King James Version (public domain) text, e.g.:

    python3 tools/kjv.py "Genesis 1:1-5" "John 1:5" "Revelation 22:21"

Downloads the KJV JSON (thiagobodruk/bible) once to tools/.cache/.
Every on-screen or narrated Scripture quote in the series is checked with this.
"""
import json, os, re, sys, urllib.request

URL = "https://raw.githubusercontent.com/thiagobodruk/bible/master/json/en_kjv.json"
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache", "en_kjv.json")


def load():
    if not os.path.exists(CACHE):
        os.makedirs(os.path.dirname(CACHE), exist_ok=True)
        urllib.request.urlretrieve(URL, CACHE)
    return json.load(open(CACHE, encoding="utf-8-sig"))


ALIASES = {"psalm": "psalms", "song of songs": "song of solomon", "revelations": "revelation"}


def find_book(bible, name):
    n = ALIASES.get(name.lower().strip(), name.lower().strip())
    for b in bible:
        if b["name"].lower() == n:
            return b
    for b in bible:
        if b["name"].lower().startswith(n):
            return b
    raise SystemExit(f"Unknown book: {name}")


def lookup(bible, ref):
    m = re.match(r"^\s*(.+?)\s+(\d+)(?::(\d+)(?:\s*-\s*(\d+)(?::(\d+))?)?)?\s*$", ref)
    if not m:
        raise SystemExit(f"Bad reference: {ref}")
    book, ch, v1, v2, v2b = m.groups()
    b = find_book(bible, book)
    ch = int(ch)
    chapters = b["chapters"]
    if v1 is None:  # whole chapter
        return [(ch, i + 1, t) for i, t in enumerate(chapters[ch - 1])]
    v1 = int(v1)
    if v2b:  # cross-chapter range "Gen 1:31-2:3"
        ch2, end = int(v2), int(v2b)
    else:
        ch2, end = ch, int(v2) if v2 else v1
    out = []
    for c in range(ch, ch2 + 1):
        verses = chapters[c - 1]
        start = v1 if c == ch else 1
        stop = end if c == ch2 else len(verses)
        out += [(c, v, verses[v - 1]) for v in range(start, stop + 1)]
    return out


if __name__ == "__main__":
    bible = load()
    for ref in sys.argv[1:]:
        rows = lookup(bible, ref)
        print(f"== {ref} (KJV)")
        for c, v, t in rows:
            print(f"{c}:{v} {t}")
