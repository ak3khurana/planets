#!/usr/bin/env python3
"""Build the American book (Words You Can Keep) into Markdown, DOCX, EPUB, HTML and PDF.

Usage: python3 books/america/tools/build.py [md] [docx] [epub] [pdf]
Outputs go to books/america/build/.
Needs: pandoc, node with playwright (for PDF), python-docx (for the DOCX styles).
"""
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MS = ROOT / "manuscript"
OUT = ROOT / "build"
TOOLS = ROOT / "tools"

TITLE = "Words You Can Keep"
SUBTITLE = "What Every American Son and Daughter Must Become Before They Say the Vow"
SLUG = "words-you-can-keep"

SCENE_BREAK_DOCX = '::: {custom-style="Scene Break"}\n\u2767\n:::'
PAGEBREAK_DOCX = '```{=openxml}\n<w:p><w:r><w:br w:type="page"/></w:r></w:p>\n```'


def chapter_files():
    files = sorted(p for p in MS.glob("*.md") if p.name[:2].isdigit())
    return [f for f in files if not f.name.startswith("00-")]


def classify_h1(text):
    t = text.strip()
    if re.match(r"PART (ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT)$", t):
        return "part"
    if t == "The Rehearsal":
        return "mirror"
    if re.match(r"\d+\. To My (Son|Daughter):", t):
        return "letter"
    return "chapter"


def clean_body(md, target):
    """Normalise one manuscript file for a given target: 'html' or 'docx'."""
    lines = md.splitlines()
    # drop spacer lines
    lines = [l for l in lines if l.strip() != "&nbsp;"]
    # drop a horizontal rule that only precedes an H1 (H1 already breaks the page)
    out = []
    for i, line in enumerate(lines):
        if line.strip() == "---":
            j = i + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j < len(lines) and lines[j].startswith("# "):
                continue
        out.append(line)
    # tag H1s
    tagged = []
    for line in out:
        m = re.match(r"^# (.+)$", line)
        if m:
            text = m.group(1).strip()
            cls = classify_h1(text)
            if target == "html":
                num = re.match(r"^(\d+)\. (.+)$", text)
                if num and cls in ("chapter", "letter"):
                    text = f'<span class="num">{num.group(1)}</span>{num.group(2)}'
                line = f"# {text} {{.{cls}}}"
            else:
                line = f"# {text}"
        elif target == "docx" and line.strip() == "---":
            line = SCENE_BREAK_DOCX
        tagged.append(line)
    if target == "html":
        # keep a letter's signature (and anything under it) on the page with the last paragraph
        body = [l for l in tagged if l.strip()]
        if "Dad" in body[-3:]:
            k = max(i for i, l in enumerate(tagged) if l.strip() == "Dad")
            tagged = tagged[:k] + ["::: sig", *tagged[k:], ":::"]
    return "\n".join(tagged).strip() + "\n"


def combined_markdown(target):
    parts = []
    for f in chapter_files():
        parts.append(clean_body(f.read_text(encoding="utf-8"), target))
    return "\n\n".join(parts)


FRONT_HTML = """
<section class="title-page">
  <div class="title">Words<br>You Can Keep</div>
  <div class="ornament">&#10087;</div>
  <div class="subtitle">What Every American Son and Daughter<br>Must Become Before They Say the Vow</div>
</section>
<section class="notice-page">
  <p>This book contains a story. Wes and Hannah Mercer, their family, friends and neighbors, and the businesses and churches they belong to are invented, and any resemblance to real persons is coincidental. Marietta, Parkersburg, Denver and the high plains of eastern Colorado are real places, and so, the author hopes, is everything the characters learn.</p>
  <p>Nothing in this book is a substitute for professional help. If you or someone you know is in danger, call 911. The National Domestic Violence Hotline is 1-800-799-7233 (or text START to 88788). The 988 Suicide &amp; Crisis Lifeline answers calls and texts at 988.</p>
</section>
<section class="dedication-page">
  <p><em>For every child who left a porch light on.</em></p>
</section>
<section class="epigraph-page">
  <blockquote>
    <p><em>If ever two were one, then surely we.<br>If ever man were loved by wife, then thee.</em></p>
    <p class="attr">&mdash; Anne Bradstreet, &ldquo;To My Dear and Loving Husband&rdquo; (1678)</p>
  </blockquote>
  <blockquote>
    <p><em>Many waters cannot quench love, neither can the floods drown it.</em></p>
    <p class="attr">&mdash; Song of Songs 8:7</p>
  </blockquote>
</section>
<section class="epigraph-page vow-page">
  <blockquote>
    <p><em>I take thee to my wedded wife, to have and to hold from this day forward, for better for worse, for richer for poorer, in sickness and in health, to love and to cherish, till death us do part, according to God&rsquo;s holy ordinance; and thereto I plight thee my troth.</em></p>
    <p class="attr">&mdash; The Book of Common Prayer</p>
  </blockquote>
</section>
"""


def toc_entries():
    """Every H1 in reading order, with the subtitle lines that follow it."""
    entries = []
    for f in chapter_files():
        lines = [l for l in f.read_text(encoding="utf-8").splitlines() if l.strip() and l.strip() != "&nbsp;"]
        for i, line in enumerate(lines):
            if not line.startswith("# "):
                continue
            title = line[2:].strip()
            sub = []
            for nxt in lines[i + 1:i + 3]:
                if nxt.startswith("## ") or nxt.startswith("### "):
                    sub.append(nxt.lstrip("#").strip().strip("*"))
                else:
                    break
            entries.append({"title": title, "kind": classify_h1(title), "sub": sub})
    return entries


def _esc(t):
    return (t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
             .replace("'", "&rsquo;"))


def contents_html(pages=None):
    rows = []
    for k, e in enumerate(toc_entries()):
        pg = str(pages[k]) if pages else ""
        if e["kind"] == "part":
            mantra = e["sub"][0] if e["sub"] else ""
            gloss = e["sub"][1] if len(e["sub"]) > 1 else ""
            rows.append(f'<div class="toc-row toc-part"><span class="t">{_esc(e["title"].title())}'
                        f' &middot; <em>{_esc(mantra)}</em> <span class="gloss">{_esc(gloss)}</span></span>'
                        f'<span class="lead"></span><span class="pg">{pg}</span></div>')
        elif e["kind"] in ("chapter", "letter") and re.match(r"\d+\. ", e["title"]):
            n, t = e["title"].split(". ", 1)
            rows.append(f'<div class="toc-row toc-sub"><span class="t"><span class="n">{n}</span>{_esc(t)}</span>'
                        f'<span class="lead"></span><span class="pg">{pg}</span></div>')
        elif e["kind"] == "mirror":
            rows.append(f'<div class="toc-row toc-sub toc-mirror"><span class="t"><span class="n"></span><em>The Rehearsal</em></span>'
                        f'<span class="lead"></span><span class="pg">{pg}</span></div>')
        else:
            sub = f': <em>{_esc(e["sub"][0])}</em>' if e["sub"] else ""
            rows.append(f'<div class="toc-row toc-top"><span class="t">{_esc(e["title"])}{sub}</span>'
                        f'<span class="lead"></span><span class="pg">{pg}</span></div>')
    return ('<section class="contents-page"><h2 class="contents-title">Contents</h2>'
            + "\n".join(rows) + "</section>")


def build_markdown():
    fm = (MS / "00-front-matter.md").read_text(encoding="utf-8")
    md = fm.strip() + "\n\n" + combined_markdown("docx")
    path = OUT / f"{SLUG}.md"
    path.write_text(md, encoding="utf-8")
    return path


def _page(inner):
    css = (TOOLS / "print.css").read_text(encoding="utf-8")
    return f"""<!DOCTYPE html>
<html lang="en-US"><head><meta charset="utf-8"><title>{TITLE}</title>
<style>{css}</style></head>
<body>
{inner}
</body></html>"""


def body_html():
    body_md = combined_markdown("html")
    body = subprocess.run(["pandoc", "-f", "markdown+smart", "-t", "html5"],
                          input=body_md, capture_output=True, text=True, check=True).stdout
    return f"<main>{body}</main>"


def render(html_path, pdf_path, footer=True):
    cmd = ["node", str(TOOLS / "render_pdf.js"), str(html_path), str(pdf_path)]
    if not footer:
        cmd.append("--no-footer")
    subprocess.run(cmd, check=True)


def outline_pages(pdf_path):
    """1-based page number of every top-level outline item (one per H1)."""
    from pypdf import PdfReader
    r = PdfReader(str(pdf_path))
    return [r.get_destination_page_number(item) + 1 for item in r.outline if not isinstance(item, list)]


def build_pdf():
    from pypdf import PdfReader, PdfWriter
    tmp = OUT / "tmp"
    tmp.mkdir(exist_ok=True)
    body = body_html()
    (tmp / "body.html").write_text(_page(body), encoding="utf-8")
    render(tmp / "body.html", tmp / "body.pdf", footer=True)
    pages = outline_pages(tmp / "body.pdf")
    entries = toc_entries()
    if len(pages) != len(entries):
        raise SystemExit(f"outline has {len(pages)} top-level items but the book has {len(entries)} H1s")
    front = FRONT_HTML + contents_html(pages)
    (tmp / "front.html").write_text(_page(front), encoding="utf-8")
    render(tmp / "front.html", tmp / "front.pdf", footer=False)

    # reading copy of the whole book in one HTML file
    html_path = OUT / f"{SLUG}-print.html"
    html_path.write_text(_page(front + body), encoding="utf-8")

    w = PdfWriter()
    fr = PdfReader(str(tmp / "front.pdf"))
    for pg in fr.pages:
        w.add_page(pg)
    if len(fr.pages) % 2:  # start the body on a right-hand page
        w.add_blank_page()
    offset = len(w.pages)
    for pg in PdfReader(str(tmp / "body.pdf")).pages:
        w.add_page(pg)
    w.add_outline_item("Contents", FRONT_HTML.count("<section"))
    parent = None
    for e, p in zip(entries, pages):
        idx = offset + p - 1
        if e["kind"] == "part":
            label = e["title"].title() + (f" \u00b7 {e['sub'][0]}" if e["sub"] else "")
            parent = w.add_outline_item(label, idx)
        elif parent is not None and (e["kind"] == "mirror" or re.match(r"\d+\. ", e["title"])):
            w.add_outline_item(e["title"], idx, parent=parent)
        else:
            parent = None
            label = e["title"] + (f": {e['sub'][0]}" if e["sub"] else "")
            w.add_outline_item(label, idx)
    w.add_metadata({"/Title": TITLE, "/Subject": SUBTITLE})
    w.page_mode = "/UseOutlines"
    pdf_path = OUT / f"{SLUG}.pdf"
    with open(pdf_path, "wb") as fh:
        w.write(fh)
    shutil.rmtree(tmp)
    return pdf_path, html_path


def make_reference_docx():
    ref = OUT / "reference.docx"
    subprocess.run(["pandoc", "-o", str(ref), "--print-default-data-file", "reference.docx"], check=True)
    from docx import Document
    from docx.shared import Pt, Inches
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    doc = Document(str(ref))
    from docx.oxml.ns import qn
    from docx.shared import RGBColor
    from docx.enum.style import WD_STYLE_TYPE
    for st in doc.styles:
        try:
            if st.font is None:
                continue
        except Exception:
            continue
        st.font.name = "EB Garamond"
        rpr = st.element.rPr
        if rpr is not None and rpr.rFonts is not None:
            for attr in ("w:asciiTheme", "w:hAnsiTheme", "w:eastAsiaTheme", "w:cstheme"):
                rpr.rFonts.attrib.pop(qn(attr), None)
            rpr.rFonts.set(qn("w:cs"), "EB Garamond")
        if st.style_id.startswith("Heading") or st.style_id in ("Title", "Subtitle", "TOCHeading"):
            st.font.color.rgb = RGBColor(0x1B, 0x1B, 0x1B)
    by_id = {st.style_id: st for st in doc.styles}
    for sid in ("Title", "Subtitle"):
        st = by_id[sid]
        st.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    by_id["Title"].font.size = Pt(34)
    by_id["Title"].paragraph_format.space_before = Pt(150)
    by_id["Subtitle"].font.size = Pt(13)
    by_id["Subtitle"].font.italic = True
    fms = doc.styles.add_style("Front Matter", WD_STYLE_TYPE.PARAGRAPH)
    fms.base_style = by_id["BodyText"]
    fms.paragraph_format.first_line_indent = Inches(0)
    fms.paragraph_format.space_before = Pt(5)
    ep = doc.styles.add_style("Epigraph", WD_STYLE_TYPE.PARAGRAPH)
    ep.base_style = by_id["BodyText"]
    ep.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    ep.paragraph_format.first_line_indent = Inches(0)
    ep.paragraph_format.space_before = Pt(4)
    ep.paragraph_format.space_after = Pt(4)
    ep.font.size = Pt(10)
    sb = doc.styles.add_style("Scene Break", WD_STYLE_TYPE.PARAGRAPH)
    sb.base_style = by_id["BodyText"]
    sb.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sb.paragraph_format.first_line_indent = Inches(0)
    sb.paragraph_format.space_before = Pt(8)
    sb.paragraph_format.space_after = Pt(8)
    sb.font.color.rgb = RGBColor(0x27, 0x46, 0x6B)
    normal = by_id["Normal"]
    normal.font.size = Pt(11)
    for sid in ("BodyText", "FirstParagraph", "Compact"):
        if sid in by_id:
            st = by_id[sid]
            st.font.size = Pt(11)
            st.paragraph_format.space_before = Pt(0)
            st.paragraph_format.space_after = Pt(0)
            st.paragraph_format.line_spacing = 1.2
            st.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    by_id["BodyText"].paragraph_format.first_line_indent = Inches(0.25)
    by_id["FirstParagraph"].paragraph_format.first_line_indent = Inches(0)
    by_id["FirstParagraph"].paragraph_format.space_before = Pt(6)
    if "BlockText" in by_id:
        by_id["BlockText"].paragraph_format.space_before = Pt(6)
        by_id["BlockText"].paragraph_format.space_after = Pt(6)
    h1 = by_id["Heading1"]
    h1.paragraph_format.page_break_before = True
    h1.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    h1.paragraph_format.space_before = Pt(72)
    h1.paragraph_format.space_after = Pt(24)
    h1.font.size = Pt(24)
    h1.font.bold = False
    for sid, size in (("Heading2", 16), ("Heading3", 13)):
        h = by_id[sid]
        h.font.size = Pt(size)
        h.font.bold = False
        h.font.italic = sid == "Heading2"
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Inches(6), Inches(9)
    for side in ("left_margin", "right_margin"):
        setattr(sec, side, Inches(0.7))
    sec.top_margin, sec.bottom_margin = Inches(0.7), Inches(0.8)
    doc.save(str(ref))
    return ref


def build_docx():
    ref = make_reference_docx()
    fm = (MS / "00-front-matter.md").read_text(encoding="utf-8")
    fm = re.sub(r"\A# .*\n+### .*\n", "", fm)
    fm = fm.replace("\n---\n", "\n\n" + PAGEBREAK_DOCX + "\n\n").replace("&nbsp;", "")
    fm = '::: {custom-style="Front Matter"}\n' + fm.replace("## Contents", ":::\n\n## Contents\n\n::: {custom-style=\"Front Matter\"}") + "\n:::\n"
    md = fm + "\n\n" + combined_markdown("docx")
    path = OUT / f"{SLUG}.docx"
    subprocess.run(["pandoc", "-f", "markdown+smart", "-o", str(path), "--reference-doc", str(ref),
                    "--metadata", f"title={TITLE}", "--metadata", f"subtitle={SUBTITLE}"],
                   input=md, text=True, check=True)
    ref.unlink()
    return path


def build_epub():
    md = combined_markdown("html")
    front = ("# Words You Can Keep {.unnumbered}\n\n*" + SUBTITLE + "*\n\n"
             "*For every child who left a porch light on.*\n\n"
             "> *If ever two were one, then surely we.  \n> If ever man were loved by wife, then thee.*  \n"
             "> — Anne Bradstreet, \"To My Dear and Loving Husband\" (1678)\n\n"
             "> *Many waters cannot quench love, neither can the floods drown it.*  \n> — Song of Songs 8:7\n\n"
             "> *I take thee to my wedded wife, to have and to hold from this day forward, for better for worse, "
             "for richer for poorer, in sickness and in health, to love and to cherish, till death us do part, "
             "according to God's holy ordinance; and thereto I plight thee my troth.*  \n"
             "> — The Book of Common Prayer\n\n")
    path = OUT / f"{SLUG}.epub"
    subprocess.run(["pandoc", "-f", "markdown+smart", "-o", str(path), "--toc", "--toc-depth=1",
                    "--split-level=1", "--css", str(TOOLS / "epub.css"),
                    "--metadata", f"title={TITLE}", "--metadata", f"subtitle={SUBTITLE}",
                    "--metadata", "lang=en-US"], input=front + md, text=True, check=True)
    return path


def main():
    OUT.mkdir(exist_ok=True)
    targets = sys.argv[1:] or ["md", "docx", "epub", "pdf"]
    if "md" in targets:
        print("markdown:", build_markdown())
    if "docx" in targets:
        print("docx:", build_docx())
    if "epub" in targets:
        print("epub:", build_epub())
    if "pdf" in targets:
        pdf, html = build_pdf()
        print("pdf:", pdf)
        print("html:", html)


if __name__ == "__main__":
    main()
