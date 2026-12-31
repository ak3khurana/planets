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
        sid = int(ep.header.get("SERIES", 1) or 1)
        w_lo, w_hi, t_lo, t_hi = ((930, 1080, 585, 690) if sid == 1 else (1200, 1600, 720, 900) if sid < 11
                                  else (2000, 2300, 1140, 1290))     # five-season plan: ~20 minutes
        if not (w_lo <= total_w <= w_hi):
            print(f"   WARNING: spoken words {total_w} outside target {w_lo}–{w_hi}")
        if not (t_lo <= total_t <= t_hi):
            print(f"   WARNING: estimated length outside {t_lo // 60}:{t_lo % 60:02d}–{t_hi // 60}:{t_hi % 60:02d}")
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
