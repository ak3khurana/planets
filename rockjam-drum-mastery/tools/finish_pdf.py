"""Helpers for build-book.mjs.

  finish_pdf.py markers BODY.pdf
      Prints JSON {marker: page number} for the hidden @@id@@ markers of pass 1.
  finish_pdf.py finish COVER.pdf BODY.pdf META.json OUT.pdf
      Joins cover + body, adds bookmarks (from META outline) and document info.
"""
import json
import re
import sys

from pypdf import PdfReader, PdfWriter


def markers(path):
    found = {}
    for i, page in enumerate(PdfReader(path).pages):
        for m in re.findall(r"@@([A-Za-z0-9-]+)@@", page.extract_text() or ""):
            found.setdefault(m, i + 1)
    print(json.dumps(found))


def finish(cover, body, meta_path, out):
    meta = json.load(open(meta_path, encoding="utf-8"))
    w = PdfWriter()
    for p in PdfReader(cover).pages:
        w.add_page(p)
    offset = len(w.pages)
    for p in PdfReader(body).pages:
        w.add_page(p)
    w.add_outline_item("Cover", 0)
    for item in meta["outline"]:
        if not item.get("p"):
            continue
        parent = w.add_outline_item(item["t"], item["p"] - 1 + offset)
        for kid in item.get("kids", []):
            if kid.get("p"):
                w.add_outline_item(kid["t"], kid["p"] - 1 + offset, parent=parent)
    w.add_metadata({"/Title": meta["title"], "/Subject": meta["subject"], "/Creator": "Skillful Praise book builder"})
    w.page_mode = "/UseOutlines"
    with open(out, "wb") as f:
        w.write(f)
    print(f"wrote {out}: {len(w.pages)} pages")


if __name__ == "__main__":
    if sys.argv[1] == "markers":
        markers(sys.argv[2])
    else:
        finish(*sys.argv[2:6])
