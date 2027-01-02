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
                                  else (2300, 2800, 1290, 1620))     # five-season plan: ~21-23 minutes on screen
        if not (w_lo <= total_w <= w_hi):
            print(f"   WARNING: spoken words {total_w} outside target {w_lo}–{w_hi}")
        if not (t_lo <= total_t <= t_hi):
            print(f"   WARNING: estimated length outside {t_lo // 60}:{t_lo % 60:02d}–{t_hi // 60}:{t_hi % 60:02d}")
        if sid >= 11:
            # fun check: the very first second is a surprise, and the episode really laughs
            co = next((sg for sg in ep.segments if sg.type == "COLD_OPEN"), None)
            if co is not None:
                first = []
                for it in co.items:
                    if it.kind != "dir":
                        break
                    first.append(it)
                if not any(d.name in ("sfx", "fx", "action", "roll", "run") for d in first):
                    print("   WARNING: COLD_OPEN should open on a surprise (an @sfx/@fx/@action before the first line)")
            import re as _re
            laughs = sum(len(_re.findall(r"\[(?:laugh|chuckle)\]", it.text)) for sg in ep.segments for it in sg.items
                         if it.kind == "line")
            laughs += sum(1 for sg in ep.segments for it in sg.items
                          if (it.kind == "line" and it.action in ("laugh", "giggle")) or
                          (it.kind == "dir" and it.name == "action" and len(it.args) > 1 and it.args[1] in ("laugh", "giggle")))
            print(f"   laughter beats: {laughs}")
            if laughs < 8:
                print("   WARNING: fewer than 8 laughter beats ([laugh]/[chuckle] tags or laugh/giggle actions)")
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
