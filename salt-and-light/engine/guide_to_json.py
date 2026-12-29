#!/usr/bin/env python3
"""Parse the five season episode guides (Markdown) into web/episodes.json for the guide page.

Usage: python3 engine/guide_to_json.py   (run from salt-and-light/)
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
GUIDES = sorted((ROOT / "episode-guide").glob("season-*.md"))
OUT = ROOT / "web" / "episodes.json"

FIELDS = {
    "logline": "logline", "story": "story", "spark lab": "lab", "hero file": "hero",
    "word vault": "vault", "mission": "mission", "clue / cliffhanger": "clue",
}
EP_RE = re.compile(r'^###\s+S(\d+)E(\d+)\s+[—–-]+\s+"(.+?)"\s*(.*)$')
ARC_RE = re.compile(r'^#{1,3}\s+ARC\s*(\d+)\s*(?:\((?:S\d+)?E\d+\s*[–-]\s*(?:S\d+)?E\d+\))?\s*[:·—–-]*\s*(.*)$', re.I)
FIELD_RE = re.compile(r'^\*\*([^*]+?):\*\*\s*(.*)$')
RANGE_RE = re.compile(r'\s*\((?:S\d+)?E\d+\s*[–-]\s*(?:S\d+)?E\d+\)\s*')


SMALL = {"a", "an", "and", "at", "by", "for", "in", "of", "on", "or", "the", "to"}


def smart_title(s):
    words = s.lower().split()
    out = [w if (i and w in SMALL) else w[:1].upper() + w[1:] for i, w in enumerate(words)]
    return " ".join(out)


def meta_value(lines, key):
    for ln in lines[:16]:
        m = re.search(r"\*\*" + key + r":?\s*(.*?)\*\*\s*(.*)$", ln, re.I)
        if m:
            head, tail = m.group(1), m.group(2)
            val = (head + " " + tail).strip() if head else tail
            return re.sub(r"^>\s*", "", val).strip()
    return ""


def parse(path):
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()
    m = re.search(r"Season\s+(\d+):\s*(.+)$", lines[0])
    season = {"n": int(m.group(1)), "title": smart_title(m.group(2).strip()),
              "god": meta_value(lines, "God-focus"), "lessons": meta_value(lines, "Core lessons"),
              "sections": [], "arcs": []}
    cur_sec = None
    cur_arc = None
    cur_ep = None
    cur_field = None
    for ln in lines[1:]:
        if ln.startswith("#"):
            em = EP_RE.match(ln)
            am = ARC_RE.match(ln)
            cur_field = None
            if em:
                cur_ep = {"id": f"s{em.group(1)}e{int(em.group(2)):02d}", "s": int(em.group(1)),
                          "e": int(em.group(2)), "title": em.group(3), "note": em.group(4).strip(" ()*"),
                          **{v: "" for v in FIELDS.values()}}
                if cur_arc is None:
                    cur_arc = {"n": len(season["arcs"]) + 1, "name": "", "tag": "", "eps": []}
                    season["arcs"].append(cur_arc)
                cur_arc["eps"].append(cur_ep)
                cur_sec = None
                continue
            if am:
                name = RANGE_RE.sub(" ", am.group(2)).strip(" :·—–-")
                cur_arc = {"n": int(am.group(1)), "name": smart_title(name) if name.isupper() else name,
                           "tag": "", "eps": []}
                season["arcs"].append(cur_arc)
                cur_ep = None
                cur_sec = None
                continue
            level = len(ln) - len(ln.lstrip("#"))
            head = ln.lstrip("#").strip()
            if cur_ep is None and season["arcs"] == [] and level >= 2:
                cur_sec = {"h": head, "level": level, "md": []}
                season["sections"].append(cur_sec)
            continue
        if cur_ep is not None:
            fm = FIELD_RE.match(ln)
            if fm:
                label = fm.group(1).strip().lower()
                key = FIELDS.get(label)
                if key is None and label.startswith("final shot"):
                    key = "clue"
                if key:
                    cur_field = key
                    cur_ep[key] = fm.group(2).strip()
                    continue
            if ln.strip() in ("", "---"):
                cur_field = None
                continue
            if cur_field:
                cur_ep[cur_field] += " " + ln.strip()
            continue
        if cur_arc is not None and not cur_arc["eps"]:
            s = ln.strip()
            if s.startswith("*") and s.endswith("*") and not cur_arc["tag"]:
                cur_arc["tag"] = s.strip("*").strip()
            continue
        if cur_sec is not None:
            cur_sec["md"].append(ln)
    for sec in season["sections"]:
        md = "\n".join(sec["md"]).strip()
        md = re.sub(r"\n-{3,}\s*$", "", md).strip()
        sec["md"] = md
    season["sections"] = [s for s in season["sections"] if s["md"]]
    return season


def main():
    seasons = [parse(p) for p in GUIDES]
    for s in seasons:
        eps = [e for a in s["arcs"] for e in a["eps"]]
        missing = [(e["id"], k) for e in eps for k in FIELDS.values() if not e[k]]
        print(f"Season {s['n']}: {s['title']}  arcs={len(s['arcs'])} eps={len(eps)} "
              f"sections={[x['h'] for x in s['sections']]} missing={missing[:6]}")
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({"seasons": seasons}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(OUT, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
