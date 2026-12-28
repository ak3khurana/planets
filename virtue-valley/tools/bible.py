#!/usr/bin/env python3
"""Look up verses in the World English Bible (public domain), with the LORD rendering.

    python3 tools/bible.py "Galatians 5:22-23" "John 13:34" "Psalm 23:1"
    python3 tools/bible.py --fetch        # download the WEB text into build/bible/ (once)
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "engine"))
import bible  # noqa: E402

if __name__ == "__main__":
    if sys.argv[1:] == ["--fetch"]:
        bible.fetch()
        sys.exit(0)
    for r in sys.argv[1:]:
        print(f"{r}: {bible.lookup(r)}")
