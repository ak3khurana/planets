"""Look up verses in the World English Bible (public domain).

    from bible import lookup; lookup("Galatians 5:22-23")

The WEB JSON (one file per book) lives in build/bible/; fetch it once with
    python3 tools/bible.py --fetch
Text comes from github.com/TehShrike/world-english-bible (WEB, public domain)."""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DIR = os.path.join(ROOT, "build", "bible")
BOOKS = ("genesis exodus leviticus numbers deuteronomy joshua judges ruth 1samuel 2samuel 1kings 2kings "
         "1chronicles 2chronicles ezra nehemiah esther job psalms proverbs ecclesiastes songofsolomon isaiah "
         "jeremiah lamentations ezekiel daniel hosea joel amos obadiah jonah micah nahum habakkuk zephaniah "
         "haggai zechariah malachi matthew mark luke john acts romans 1corinthians 2corinthians galatians "
         "ephesians philippians colossians 1thessalonians 2thessalonians 1timothy 2timothy titus philemon "
         "hebrews james 1peter 2peter 1john 2john 3john jude revelation").split()
ALIAS = {"psalm": "psalms", "song": "songofsolomon", "songofsongs": "songofsolomon"}
_cache = {}


def fetch():
    os.makedirs(DIR, exist_ok=True)
    for b in BOOKS:
        p = os.path.join(DIR, b + ".json")
        if not os.path.exists(p):
            subprocess.run(["curl", "-sSfL", "-o", p,
                            f"https://raw.githubusercontent.com/TehShrike/world-english-bible/master/json/{b}.json"],
                           check=True)


def _book(name):
    key = re.sub(r"[^a-z0-9]", "", name.lower())
    key = ALIAS.get(key, key)
    if key not in BOOKS:
        raise KeyError(f"unknown book {name!r}")
    if key not in _cache:
        with open(os.path.join(DIR, key + ".json"), encoding="utf-8") as f:
            data = json.load(f)
        verses = {}
        for it in data:
            if "verseNumber" in it and "value" in it:
                k = (it["chapterNumber"], it["verseNumber"])
                verses[k] = (verses.get(k, "") + " " + it["value"]).strip()
        _cache[key] = verses
    return _cache[key]


def lookup(ref, lord=True):
    """'Galatians 5:22-23' -> exact WEB text (verses joined with a space)."""
    m = re.match(r"^\s*(.+?)\s+(\d+):(\d+)(?:\s*[-–]\s*(\d+))?\s*$", ref)
    if not m:
        raise ValueError(f"bad reference {ref!r}")
    book, ch, v0, v1 = m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
    vs = _book(book)
    out = []
    for v in range(v0, v1 + 1):
        if (ch, v) not in vs:
            raise KeyError(f"{ref}: verse {ch}:{v} not found")
        out.append(vs[(ch, v)])
    txt = " ".join(out)
    txt = re.sub(r"\s+", " ", txt).strip()
    if lord:  # WEB "LORD" editions render the divine name as LORD; friendlier for families
        txt = re.sub(r"(^|[.!?:;“\"]\s*)Yahweh", lambda m: m.group(1) + "The LORD", txt)
        txt = txt.replace("Yahweh", "the LORD")
    return txt


def norm(s):
    """Loose form for comparing a script's quoted verse with the WEB text."""
    s = s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').replace("—", " ")
    return re.sub(r"[^a-z0-9' ]+", " ", s.lower()).split()


def check_excerpt(ref, text):
    """None if `text` is a contiguous excerpt of the WEB verse(s), else an error string."""
    try:
        full = norm(lookup(ref))
    except (KeyError, ValueError, FileNotFoundError) as e:
        return f"verse lookup failed: {e}"
    want = norm(text)
    n = len(want)
    for i in range(len(full) - n + 1):
        if full[i:i + n] == want:
            return None
    return f"TEXT is not an exact excerpt of {ref} (WEB): {lookup(ref)!r}"

