#!/usr/bin/env python3
"""Validate a .vvs script and print an estimated timing breakdown."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "engine"))
from script import parse, estimate  # noqa: E402


def main(paths):
    bad = 0
    for p in paths:
        ep, errors = parse(p)
        print(f"== {p}: Episode {ep.header.get('EPISODE')} — {ep.header.get('VIRTUE')} — {ep.header.get('TITLE')}")
        total_t, total_w = 0, 0
        for seg, words, t in estimate(ep):
            total_t += t
            total_w += words
            label = seg.params.get("chapter", seg.params.get("setting", ""))
            print(f"   {seg.type:10s} {label[:38]:38s} {words:5d} words  ~{t:6.1f}s")
        print(f"   TOTAL spoken words: {total_w}   estimated length: {int(total_t // 60)}:{int(total_t % 60):02d}")
        if not (930 <= total_w <= 1060):
            print(f"   WARNING: spoken words {total_w} outside target 950–1050")
        if not (585 <= total_t <= 645):
            print("   WARNING: estimated length outside 9:45–10:45")
        if errors:
            bad += 1
            print(f"   {len(errors)} ERROR(S):")
            for e in errors:
                print("     -", e)
        else:
            print("   OK: no errors")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
