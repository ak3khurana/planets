"""Turn a Fountain screenplay into the documents a production needs.

    python3 fountain_tools.py SCRIPT.fountain OUT_DIR

Writes:
  <name>.pdf                 industry-format screenplay (Courier Prime 12pt, US Letter)
  <name>_Recording_Script.md voice-session script, one numbered line per take, grouped by actor
  <name>_Recording_Script.csv the same lines for the audio engineer (take names)
  <name>_Stats.md            line and word counts per character and a running-time estimate

Fountain is plain text (fountain.io), so the script itself will still be
readable in a thousand years even if every program that reads it is gone."""
import csv
import os
import re
import sys

from reportlab.lib.colors import Color
from reportlab.lib.pagesizes import LETTER
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "fonts")

SCENE_RE = re.compile(r"^(INT|EXT|EST|INT\./EXT|INT/EXT|I/E)[\. ]", re.I)
GROUPS = {"ALL", "KIDS", "ALL THREE", "DAD AND MOM", "EVERYONE"}


# ============================================================ parsing


def ep_label(title, upper=False):
    """'S1E2 "The Waters Above"' from the title page (Season n, Episode n and the quoted name)."""
    import re as _re
    lines = title.get("Title", [])
    m = next((_re.search(r"Season (\d+), Episode (\d+)", l) for l in lines if "Episode" in l), None)
    code = f"S{m.group(1)}E{m.group(2)}" if m else "S?E?"
    name = next((l.strip('"“”') for l in lines if l.startswith('"')), "")
    name = name.upper() if upper else name.title()
    return f'{code} "{name}"'


def parse(path):
    raw = open(path, encoding="utf-8").read().replace("\r\n", "\n")
    lines = raw.split("\n")
    title = {}
    i = 0
    key = None
    if lines and re.match(r"^\w[\w ]*:", lines[0]):
        while i < len(lines) and lines[i].strip():
            m = re.match(r"^(\w[\w ]*):\s*(.*)$", lines[i])
            if m and not lines[i].startswith(("\t", "   ")):
                key = m.group(1).strip()
                title[key] = [m.group(2).strip()] if m.group(2).strip() else []
            elif key:
                title[key].append(lines[i].strip())
            i += 1
    body = lines[i:]
    # paragraphs
    paras, cur = [], []
    for ln in body:
        if ln.strip() == "":
            if cur:
                paras.append(cur)
                cur = []
        else:
            cur.append(ln.rstrip())
    if cur:
        paras.append(cur)

    els = []
    scene_no = 0
    for p in paras:
        first = p[0].strip()
        if first.startswith("[[") and p[-1].strip().endswith("]]"):
            els.append(dict(t="note", text=" ".join(x.strip() for x in p)[2:-2].strip()))
        elif first.startswith("#"):
            els.append(dict(t="section", text=first.lstrip("#").strip()))
        elif first.startswith("="):
            els.append(dict(t="synopsis", text=first[1:].strip()))
        elif first.startswith("~"):
            els.append(dict(t="lyrics", lines=[x.strip()[1:].strip() for x in p]))
        elif first.startswith(">") and first.endswith("<"):
            els.append(dict(t="centered", text=first[1:-1].strip()))
        elif len(p) == 1 and (SCENE_RE.match(first) or (first.startswith(".") and not first.startswith(".."))):
            scene_no += 1
            els.append(dict(t="scene", text=first.lstrip(".").upper(), n=scene_no))
        elif len(p) == 1 and first.isupper() and first.endswith("TO:"):
            els.append(dict(t="transition", text=first))
        elif first.startswith(">"):
            els.append(dict(t="transition", text=first[1:].strip()))
        elif len(p) > 1 and _is_character(first):
            name = first
            parts = []
            for x in p[1:]:
                xs = x.strip()
                if xs.startswith("(") and xs.endswith(")"):
                    parts.append(("paren", xs))
                else:
                    if parts and parts[-1][0] == "dia":
                        parts[-1] = ("dia", parts[-1][1] + " " + xs)
                    else:
                        parts.append(("dia", xs))
            els.append(dict(t="dialogue", name=name, parts=parts, scene=scene_no))
        else:
            els.append(dict(t="action", text=" ".join(x.strip() for x in p)))
    return title, els


def _is_character(s):
    s2 = re.sub(r"\(.*?\)", "", s).strip()
    if not s2 or not s2.replace(" ", "").replace("'", "").replace(".", "").replace("&", "").isalnum():
        return False
    return s2.isupper() and len(s2) <= 30


def base_name(name):
    return re.sub(r"\s*\(.*?\)", "", name).strip()


# ============================================================ PDF


def _fonts():
    pdfmetrics.registerFont(TTFont("CP", os.path.join(FONTS, "CourierPrime-Regular.ttf")))
    pdfmetrics.registerFont(TTFont("CP-B", os.path.join(FONTS, "CourierPrime-Bold.ttf")))
    pdfmetrics.registerFont(TTFont("CP-I", os.path.join(FONTS, "CourierPrime-Italic.ttf")))
    pdfmetrics.registerFont(TTFont("CP-BI", os.path.join(FONTS, "CourierPrime-BoldItalic.ttf")))


def _wrap(text, width):
    words, out, cur = text.split(), [], ""
    for w in words:
        if len(cur) + len(w) + (1 if cur else 0) <= width:
            cur = (cur + " " + w) if cur else w
        else:
            if cur:
                out.append(cur)
            cur = w
    if cur:
        out.append(cur)
    return out or [""]


IN = 72.0
PW, PH = LETTER
TOP = PH - 1.0 * IN
BOTTOM = 1.0 * IN
LH = 12.0
L_ACTION = 1.5 * IN
L_CHAR = 3.7 * IN
L_PAREN = 3.1 * IN
L_DIA = 2.5 * IN
R_EDGE = 7.5 * IN


class Doc:
    def __init__(self, path, header):
        _fonts()
        self.c = canvas.Canvas(path, pagesize=LETTER)
        self.c.setTitle(header)
        self.page = 0
        self.y = TOP
        self.header = header

    def new_page(self, numbered=True):
        if self.page > 0:
            self.c.showPage()
        self.page += 1
        self.y = TOP
        if numbered and self.page > 1:
            self.c.setFont("CP", 12)
            self.c.drawRightString(R_EDGE, PH - 0.5 * IN, f"{self.page - 1}.")
            self.c.setFont("CP", 9)
            self.c.setFillColor(Color(0.45, 0.45, 0.45))
            self.c.drawString(L_ACTION, PH - 0.5 * IN, self.header)
            self.c.setFillColor(Color(0, 0, 0))

    def need(self, nlines):
        if self.y - nlines * LH < BOTTOM:
            self.new_page()

    def line(self, x, s, font="CP", size=12):
        self.c.setFont(font, size)
        self.c.drawString(x, self.y, s)
        self.y -= LH

    def gap(self, n=1):
        self.y -= LH * n
        if self.y < BOTTOM:
            self.new_page()


def to_pdf(title, els, path):
    head = " ".join(title.get("Title", [""])) + " · " + " ".join(title.get("Title", ["", ""])[1:2])
    d = Doc(path, "THE ALPHA & OMEGA MAP · " + ep_label(title, True) + " · " + " ".join(title.get("Draft date", [])))
    # ---- title page
    d.new_page(numbered=False)
    c = d.c
    y = PH * 0.62
    for k, t in enumerate(title.get("Title", [])):
        c.setFont("CP-B" if k in (0, 2) else "CP", 16 if k in (0, 2) else 12)
        c.drawCentredString(PW / 2, y, t)
        y -= 26 if k in (0, 2) else 20
    y -= 24
    for k in ("Credit", "Author", "Source"):
        for t in title.get(k, []):
            c.setFont("CP", 12)
            for ln in _wrap(t, 60):
                c.drawCentredString(PW / 2, y, ln)
                y -= 16
            y -= 6
    yb = 1.6 * IN
    for k in ("Draft date", "Contact", "Notes"):
        for t in title.get(k, []):
            c.setFont("CP", 10)
            for ln in _wrap(t, 70):
                c.drawString(L_ACTION, yb, ln)
                yb -= 13
    d.new_page()
    prev = None
    for e in els:
        t = e["t"]
        if t == "section":
            d.need(4)
            if prev is not None:
                d.gap()
            c.setFont("CP-B", 12)
            c.drawCentredString(PW / 2, d.y, e["text"].upper())
            w = pdfmetrics.stringWidth(e["text"].upper(), "CP-B", 12)
            c.line(PW / 2 - w / 2, d.y - 2, PW / 2 + w / 2, d.y - 2)
            d.y -= LH
            d.gap()
        elif t == "synopsis":
            ls = _wrap(e["text"], 66)
            d.need(len(ls) + 1)
            for ln in ls:
                d.line(L_ACTION, ln, "CP-I", 10)
            d.gap()
        elif t == "scene":
            d.need(4)
            c.setFont("CP-B", 12)
            c.drawString(L_ACTION, d.y, e["text"])
            c.setFont("CP", 12)
            c.drawRightString(L_ACTION - 0.35 * IN, d.y, str(e["n"]))
            c.drawString(R_EDGE + 0.1 * IN, d.y, str(e["n"]))
            d.y -= LH
            d.gap()
        elif t == "action":
            ls = _wrap(e["text"], 60)
            bold = e["text"].startswith(("GRAPHIC", "MUSIC", "SFX"))
            d.need(min(len(ls), 3) + 1)
            for ln in ls:
                if d.y < BOTTOM:
                    d.new_page()
                d.line(L_ACTION, ln, "CP-B" if bold else "CP")
            d.gap()
        elif t == "note":
            ls = _wrap(e["text"], 84)
            h = (len(ls) + 1) * 11 + 6
            if d.y - h < BOTTOM:
                d.new_page()
            c.setFillColor(Color(0.93, 0.93, 0.88))
            c.setStrokeColor(Color(0.7, 0.68, 0.55))
            c.roundRect(L_ACTION - 6, d.y - h + 12, 6.1 * IN, h, 4, fill=1, stroke=1)
            c.setFillColor(Color(0.25, 0.22, 0.1))
            c.setFont("Helvetica-Bold", 8)
            c.drawString(L_ACTION, d.y, "PRODUCTION NOTE")
            yy = d.y - 11
            c.setFont("Helvetica", 9)
            for ln in ls:
                c.drawString(L_ACTION, yy, ln)
                yy -= 11
            c.setFillColor(Color(0, 0, 0))
            d.y -= h + 4
            d.gap()
        elif t == "dialogue":
            block = [("char", e["name"])]
            for kind, s in e["parts"]:
                if kind == "paren":
                    for ln in _wrap(s, 26):
                        block.append(("paren", ln))
                else:
                    for ln in _wrap(s, 35):
                        block.append(("dia", ln))
            if d.y - len(block) * LH < BOTTOM:
                d.new_page()
            for kind, s in block:
                if kind == "char":
                    d.line(L_CHAR, s)
                elif kind == "paren":
                    d.line(L_PAREN, s)
                else:
                    d.line(L_DIA, s)
            d.gap()
        elif t == "lyrics":
            d.need(len(e["lines"]) + 1)
            for ln in e["lines"]:
                d.line(L_DIA, ln, "CP-I")
            d.gap()
        elif t == "transition":
            d.need(2)
            c.setFont("CP", 12)
            c.drawRightString(R_EDGE, d.y, e["text"])
            d.y -= LH
            d.gap()
        elif t == "centered":
            d.need(2)
            c.setFont("CP-B", 12)
            c.drawCentredString(PW / 2, d.y, e["text"])
            d.y -= LH
            d.gap()
        prev = t
    c.save()
    return d.page - 1


# ============================================================ recording script & stats

RATE = {"NARRATOR": 2.0, "SELAH": 2.2, "EB": 2.0, "DRAKON": 2.0, "ECHO": 2.9, "GRACE": 2.5, "ETERNITY": 2.9,
        "BLESSING": 2.8}


def lines_of(els):
    out = []
    scene_head = ""
    section = ""
    last_line = ""
    n = 0
    for e in els:
        if e["t"] == "scene":
            scene_head = f"{e['n']}. {e['text']}"
        elif e["t"] == "section":
            section = e["text"]
        elif e["t"] == "dialogue":
            who = base_name(e["name"])
            paren = " ".join(s for k, s in e["parts"] if k == "paren")
            text = " ".join(s for k, s in e["parts"] if k == "dia")
            # each spoken chunk with its own parenthetical becomes its own take
            pend = []
            for k, s in e["parts"]:
                if k == "paren":
                    pend.append(s)
                else:
                    n += 1
                    out.append(dict(n=n, who=who, ext=e["name"], dir=" ".join(pend), text=s, scene=scene_head,
                                    section=section, cue=last_line))
                    last_line = f"{who}: {s}"
                    pend = []
            del paren, text
    return out


def est_seconds(els):
    """Very rough running-time estimate by section."""
    sec = {}
    order = []
    cur = "START"
    for e in els:
        if e["t"] == "section":
            cur = e["text"]
            order.append(cur)
            sec.setdefault(cur, 0.0)
        elif e["t"] == "dialogue":
            who = base_name(e["name"])
            words = sum(len(s.split()) for k, s in e["parts"] if k == "dia")
            sec[cur] = sec.get(cur, 0.0) + words / RATE.get(who, 2.6) + 0.45
        elif e["t"] == "action":
            sec[cur] = sec.get(cur, 0.0) + 0.8
        elif e["t"] == "lyrics":
            sec[cur] = sec.get(cur, 0.0) + 2.6 * len(e["lines"])
    return order, sec


EXTRA = {  # fixed beats the word count can't see (seconds)
    "COLD OPEN": 6, "MAIN TITLES": 0, "ACT ONE": 14, "ACT TWO": 16, "THE MARGINS": 22, "ACT THREE": 12,
    "ACT FOUR": 8, "THE SCARLET THREAD": 10, "MEMORY VERSE SONG": 6, "TAG": 24}


def write_recording(title, els, base):
    rows = lines_of(els)
    with open(base + "_Recording_Script.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["line", "take_name", "character", "direction", "line_text", "scene", "cue_line"])
        for r in rows:
            w.writerow([r["n"], f"S01E01_{r['who'].replace(' ', '_')}_{r['n']:04d}", r["who"], r["dir"], r["text"],
                        r["scene"], r["cue"]])
    by = {}
    for r in rows:
        key = "GROUP" if r["who"] in GROUPS else r["who"]
        by.setdefault(key, []).append(r)
    order = sorted(by, key=lambda k: (k == "GROUP", -len(by[k])))
    md = ["# THE ALPHA & OMEGA MAP · " + ep_label(title) + ": Recording Script", "",
          "Every spoken line is numbered once, in story order, and listed here under its actor. Read the **cue** "
          "(the line just before) to know what you are answering. **Directions** are starting points: the director "
          "may ask for other reads. Record 3 takes of every line. At the end of each actor's session, also record "
          "wild efforts: laughs, gasps, a scream of joy for the Map ride, breaths, and running sounds.", "",
          "**Narrator rule:** the Narrator's lines are Scripture (KJV). Read them exactly as written, "
          "reverent and unhurried, never theatrical.", "",
          "Take names for the engineer: `S01E01_<CHARACTER>_<line number>_take<k>.wav` (48 kHz, 24-bit, mono).", ""]
    for k in order:
        md.append(f"## {k} ({len(by[k])} line{'s' if len(by[k]) != 1 else ''})")
        md.append("")
        if k == "GROUP":
            md.append("_Record these with the whole cast in the room together._")
            md.append("")
        if k == "TRUTH":
            md.append("_Truth is a puppy: every sound he makes is a vocal effect. Record with a vocal effects artist, or "
                      "source from real puppy recordings: playful barks, the one big brave bark (below), soft whines, "
                      "and a low growl that can build in three steps (small, louder, full). The growl plays every "
                      "time a lie is told._")
            md.append("")
        for r in by[k]:
            who = f"**{r['ext']}** " if k == "GROUP" else ""
            d = f" _{r['dir']}_" if r["dir"] else ""
            md.append(f"**{r['n']}.** {who}{d}  ")
            md.append(f"> {r['text']}")
            md.append(f"<sub>Scene {r['scene']} · cue: {r['cue'] or '(top of scene)'}</sub>")
            md.append("")
        md.append("")
    open(base + "_Recording_Script.md", "w", encoding="utf-8").write("\n".join(md))
    return rows, by


def write_stats(title, els, rows, by, base, pages):
    total = 0.0
    md = ["# " + ep_label(title) + ": Script Statistics", "",
          f"Script length: **{pages} pages** (industry format).", "",
          "Running time is measured line by line in the matching `_Timing.md` file.", ""]
    md += ["", "## Lines and words per character", "", "| Character | Lines | Words |", "|---|---|---|"]
    for k in sorted(by, key=lambda k: -sum(len(r["text"].split()) for r in by[k])):
        md.append(f"| {k.title()} | {len(by[k])} | {sum(len(r['text'].split()) for r in by[k])} |")
    md.append(f"| **All** | **{len(rows)}** | **{sum(len(r['text'].split()) for r in rows)}** |")
    open(base + "_Stats.md", "w", encoding="utf-8").write("\n".join(md) + "\n")
    return total


def main(src, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    title, els = parse(src)
    base = os.path.join(out_dir, os.path.splitext(os.path.basename(src))[0])
    pages = to_pdf(title, els, base + ".pdf")
    rows, by = write_recording(title, els, base)
    total = write_stats(title, els, rows, by, base, pages)
    print(f"{pages} pages, {len(rows)} lines")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
