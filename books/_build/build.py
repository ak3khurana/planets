#!/usr/bin/env python3
"""Build the Image & Likeness books into HTML, EPUB, and PDF.

Usage:  python3 books/_build/build.py [book-dir ...]
Output: books/dist/<book>.{md,html,epub,pdf}
"""
import base64
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent  # books/
BUILD = ROOT / "_build"
DIST = ROOT / "dist"
FONTS = BUILD / "fonts"
sys.path.insert(0, str(BUILD))
import scripture  # noqa: E402
import covers  # noqa: E402

BOOKS = {
    "1-formed": {
        "title": "Formed",
        "subtitle": "The Making, Meaning, and Mission of Man",
        "series": "Image & Likeness · Book One",
        "accent": "#7a2e22",
        "slug": "formed",
        "accent_dark": "#e0917a",
    },
    "2-built": {
        "title": "Built",
        "subtitle": "The Making, Meaning, and Mission of Woman",
        "series": "Image & Likeness · Book Two",
        "accent": "#2f5560",
        "slug": "built",
        "accent_dark": "#8cc3cf",
    },
    "3-the-profound-mystery": {
        "title": "The Profound Mystery",
        "subtitle": "Man, Woman, and the Divine Order of Love",
        "series": "Image & Likeness · Book Three",
        "accent": "#8a6a1f",
        "slug": "the-profound-mystery",
        "accent_dark": "#d9b45f",
    },
}

LATIN = ("U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, "
         "U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, "
         "U+2212, U+2215, U+FEFF, U+FFFD")
LATIN_EXT = ("U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, "
             "U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, "
             "U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF")


def font_faces(embed: bool) -> str:
    out = []
    for subset, rng in (("latin", LATIN), ("latin-ext", LATIN_EXT)):
        for weight in (400, 600):
            for style in ("normal", "italic"):
                f = FONTS / f"eb-garamond-{subset}-{weight}-{style}.woff2"
                if embed:
                    src = "data:font/woff2;base64," + base64.b64encode(f.read_bytes()).decode()
                else:
                    src = f"fonts/{f.name}"
                out.append(
                    "@font-face{font-family:'EB Garamond';font-style:%s;font-weight:%d;"
                    "font-display:swap;src:url(%s) format('woff2');unicode-range:%s;}"
                    % (style, weight, src, rng))
    return "\n".join(out)


CSS = r"""
:root { --accent: ACCENT; --ink: #1f1b16; --soft: #3a332b; --paper: #fbf7ef; --muted: #6d6358; --rule: #d9cfbf; }
* { box-sizing: border-box; }
html { font-size: 20px; }
body { margin: 0; background: var(--paper); color: var(--ink);
  font-family: 'EB Garamond', 'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif;
  line-height: 1.58; font-variant-numeric: oldstyle-nums; -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility; font-kerning: normal; }
main { max-width: 34rem; margin: 0 auto; padding: 3rem 1.4rem 6rem; }
p { margin: 0; text-align: justify; hyphens: auto; -webkit-hyphens: auto; }
p + p { text-indent: 1.4em; }
h1, h2, h3 { font-weight: 600; line-height: 1.2; hyphens: manual; }
section.level1 { padding-top: 5rem; }
section.level1 > h1 { text-align: center; margin: 0 0 2.2rem; font-size: 2rem; font-weight: 400;
  letter-spacing: .01em; }
h1 .label { display: block; font-size: .78rem; letter-spacing: .32em; text-transform: uppercase;
  color: var(--accent); margin-bottom: .9rem; font-weight: 600; }
h1 .title { display: block; }
section.level1 > h1::after { content: ""; display: block; width: 3.2rem; height: 1px;
  background: var(--accent); margin: 1.6rem auto 0; }
h2 { font-size: 1.12rem; margin: 2.6rem 0 1rem; text-align: center; font-weight: 600;
  letter-spacing: .14em; text-transform: uppercase; color: var(--accent); }
h3 { font-size: 1.05rem; margin: 2rem 0 .6rem; font-style: italic; font-weight: 400; }
blockquote { margin: 1.2rem 1.6rem; font-style: italic; color: var(--soft); }
blockquote p { text-align: left; text-indent: 0 !important; }
blockquote p + p { margin-top: .5rem; }
blockquote em { font-style: normal; }
section.level1 > blockquote { margin: 0 auto 2.4rem; max-width: 26rem; text-align: center; }
section.level1 > blockquote p { text-align: center; }
section.level1 > blockquote p:last-child { font-style: normal; font-variant: small-caps;
  letter-spacing: .05em; color: var(--muted); }
section.level1 > blockquote + p { text-indent: 0; display: flow-root; }
section.level1 > blockquote + p.opening-short { display: block; }
section.level1 > blockquote + p.opening-short::first-letter { float: none; font-size: 1.9em; line-height: 1; padding: 0 .02em 0 0; }
section.level1 > blockquote + p::first-letter { float: left; font-size: 3.6em; line-height: .82;
  padding: .06em .08em 0 0; color: var(--accent); font-weight: 400; }
ol, ul { padding-left: 1.4rem; margin: .8rem 0; }
li { margin: .4rem 0; }
li p { text-indent: 0 !important; }
hr { border: 0; text-align: center; margin: 2rem 0; }
hr::after { content: "❧"; color: var(--accent); font-size: 1.2rem; }
a { color: var(--accent); text-decoration: none; }
a.footnote-ref sup, sup { font-size: .62em; line-height: 0; }
section.footnotes, aside.footnotes { break-before: avoid; margin-top: 3rem; padding-top: 1rem; border-top: 1px solid var(--rule);
  font-size: .78rem; line-height: 1.45; color: var(--soft); }
section.footnotes hr, aside.footnotes hr { display: none; }
section.footnotes p, aside.footnotes p { text-align: left; text-indent: 0 !important; }
section.footnotes ol, aside.footnotes ol { padding-left: 1.6rem; }
section.footnotes::before, aside.footnotes::before { content: "Notes"; display: block; text-align: center;
  font-size: .8rem; letter-spacing: .3em; text-transform: uppercase; color: var(--accent); margin-bottom: .8rem; }
a.footnote-back { margin-left: .3em; }
/* title page & front matter */
.titlepage { min-height: 80vh; display: flex; flex-direction: column; justify-content: center;
  align-items: center; text-align: center; padding: 4rem 0; }
.titlepage .series { text-indent: 0; text-align: center; font-size: .8rem; letter-spacing: .34em;
  text-transform: uppercase; color: var(--muted); margin-bottom: 2.5rem; }
.titlepage .book-title { font-size: 3.6rem; letter-spacing: .28em; font-weight: 400; margin: 0 0 1.2rem;
  padding-left: .28em; color: var(--ink); }
.titlepage .book-subtitle { text-indent: 0; text-align: center; font-style: italic; font-size: 1.2rem;
  color: var(--accent); }
.titlepage::after { content: "✦"; color: var(--accent); margin-top: 2.5rem; }
.dedication { text-align: center; margin: 6rem 0; }
.dedication .line-block { text-align: center; line-height: 1.8; font-style: italic; }
.dedication p { text-align: center; text-indent: 0 !important; line-height: 1.8; }
.front-epigraph { margin: 5rem 0; }
.front-epigraph blockquote { text-align: center; }
.front-epigraph blockquote p { text-align: center; }
.note-on-sources { margin: 5rem 0 2rem; font-size: .84rem; color: var(--soft); }
.note-on-sources h2 { font-size: .82rem; }
nav#TOC { margin: 5rem 0 2rem; }
nav#TOC::before { content: "Contents"; display: block; text-align: center; font-size: .9rem;
  letter-spacing: .34em; text-transform: uppercase; color: var(--accent); margin-bottom: 1.6rem; }
nav#TOC ul { list-style: none; padding: 0; margin: 0; }
nav#TOC li { margin: .35rem 0; text-align: center; }
nav#TOC a { color: var(--ink); }
nav#TOC a:hover { color: var(--accent); }
nav#TOC li.part { margin-top: 1.3rem; font-variant: small-caps; letter-spacing: .08em; color: var(--accent); }
nav#TOC li.part a { color: var(--accent); }
section.part { min-height: 70vh; display: flex; flex-direction: column; justify-content: center; }
section.part > h1 { font-size: 1.7rem; }
section.part > blockquote + p::first-letter { float: none; font-size: inherit; color: inherit; padding: 0; }
.colophon { margin-top: 6rem; text-align: center; font-size: .75rem; color: var(--muted); }
.colophon p { text-align: center; text-indent: 0 !important; }
/* Index of Scripture */
section.scripture-index p.index-note { text-align: center; text-indent: 0 !important; font-size: .78rem;
  font-style: italic; color: var(--muted); margin: -1rem auto 1.4rem; max-width: 26rem; }
section.scripture-index h2.testament { margin: 2rem 0 1rem; font-size: .86rem; }
section.scripture-index h3.sbook { font-size: .8rem; font-style: normal; font-weight: 600; letter-spacing: .12em;
  text-transform: uppercase; color: var(--accent); margin: 1rem 0 .3rem; break-after: avoid; }
.index-cols > h3.sbook:first-child { margin-top: 0; }
ul.sindex, .sindex ul { list-style: none; padding: 0; margin: 0; font-size: .8rem; line-height: 1.42; }
ul.sindex li, .sindex li { margin: 0; padding-left: 1.5em; text-indent: -1.5em; break-inside: avoid; }
ul.sindex .sv, .sindex .sv { font-variant-numeric: lining-nums; margin-right: .4em; }
ul.sindex .sl, .sindex li a { color: var(--soft); }
ul.sindex .sl a { color: inherit; border-bottom: 1px dotted var(--rule); }
span.sref { scroll-margin-top: 30vh; }
span.sref:target { background: color-mix(in srgb, var(--accent) 20%, transparent); border-radius: 2px;
  box-shadow: 0 0 0 .14em color-mix(in srgb, var(--accent) 20%, transparent); }
@media screen and (min-width: 640px) { .index-cols { columns: 2; column-gap: 2rem; } }
@media (max-width: 600px) { html { font-size: 18px; } main { padding: 2rem 1.1rem 4rem; }
  .titlepage .book-title { font-size: 2.6rem; } p { text-align: left; } }
@media print {
  html { font-size: 11.5pt; }
  body { background: white; }
  main { max-width: none; padding: 0; }
  section.level1 { break-before: page; padding-top: 1.2in; }
  .titlepage { min-height: 7in; break-after: page; }
  .dedication, .front-epigraph, .note-on-sources, nav#TOC { break-before: page; }
  section.part { min-height: 0; padding-top: 2.4in; }
  h2, h3 { break-after: avoid; }
  section.level1 > h1::after { }
  a { color: inherit; }
  nav#TOC a { color: inherit; }
  nav#TOC { margin-top: 1.2rem; }
  nav#TOC li { margin: .2rem 0; }
  nav#TOC li.part { margin-top: .8rem; }
  .index-cols { columns: 2; column-gap: .3in; }
  ul.sindex { font-size: .74rem; line-height: 1.36; }
  ul.sindex .sl a { border-bottom: 0; }
  section.scripture-index h2.testament { break-before: auto; }
}
@page { size: 6in 9in; margin: .8in .75in .85in; }
"""

DARK_CSS = r"""
@media screen {
  :root { color-scheme: light dark; }
  :root[data-theme=light] { color-scheme: light; }
  :root[data-theme=dark] { color-scheme: dark; --accent: ACCENT_DARK; --ink: #e8e0d2; --soft: #cfc5b6;
    --paper: #17140f; --muted: #a3978a; --rule: #3b342c; }
}
@media screen and (prefers-color-scheme: dark) {
  :root:not([data-theme=light]) { --accent: ACCENT_DARK; --ink: #e8e0d2; --soft: #cfc5b6;
    --paper: #17140f; --muted: #a3978a; --rule: #3b342c; }
}
"""

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$pagetitle$</title>
<style>
$fonts$
$css$
</style>
</head>
<body>
<main>
$body$
</main>
</body>
</html>
"""


def gather(book_dir: pathlib.Path) -> str:
    files = sorted(p for p in book_dir.glob("*.md"))
    parts = []
    for f in files:
        parts.append(f.read_text(encoding="utf-8").strip())
    return "\n\n".join(parts) + "\n"


def postprocess_html(html: str, meta: dict) -> str:
    # Split "Chapter 1: Title" / "Part One: Title" / "Prologue: Title" into label + title spans.
    def split_h1(m):
        attrs, inner = m.group(1), m.group(2)
        mm = re.match(r"((?:Chapter|Part)\s+[\w-]+|Prologue|Epilogue)\s*:\s*(.+)", inner, re.S)
        if not mm:
            return m.group(0)
        return f'<h1{attrs}><span class="label">{mm.group(1)}</span><span class="title">{mm.group(2)}</span></h1>'
    html = re.sub(r"<h1([^>]*)>(.*?)</h1>", split_h1, html, flags=re.S)
    # Mark part sections and part entries in TOC.
    html = re.sub(r'<section id="(part-[^"]*)" class="level1">', r'<section id="\1" class="level1 part">', html)
    html = re.sub(r'<li><a href="#(part-[^"]*)"', r'<li class="part"><a href="#\1"', html)
    # Remove TOC entry for the hidden front-matter heading, if any.
    html = re.sub(r'<li><a href="#a-note-on-scripture-and-sources"[^<]*</a></li>\s*', "", html)
    return html


def fix_outline(pdf_path: pathlib.Path, html: str):
    """Give the PDF bookmarks clean titles.

    Chromium builds the outline from rendered heading text, so the label and title
    spans run together ("CHAPTER 1Dust and Breath") and soft line breaks drop their
    spaces. Each bookmark is matched to its heading by letters alone and retitled.
    """
    try:
        from pypdf import PdfWriter
        from pypdf.generic import NameObject, TextStringObject
    except ImportError:
        return
    key = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())
    proper = {}
    for m in re.finditer(r'<h1[^>]*><span class="label">(.*?)</span><span class="title">(.*?)</span></h1>', html, re.S):
        label, title = (re.sub(r"<[^>]+>", "", x).strip() for x in m.groups())
        proper[key(label + title)] = f"{label}: {title}"
    for m in re.finditer(r"<h([12])[^>]*>(.*?)</h\1>", html, re.S):
        text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m.group(2))).strip()
        proper.setdefault(key(text), text)
    w = PdfWriter(clone_from=str(pdf_path))
    root = w._root_object
    if "/Outlines" not in root:
        return

    def walk(node):
        item = node.get("/First")
        while item is not None:
            o = item.get_object()
            title = str(o.get("/Title", ""))
            fixed = proper.get(key(title))
            if fixed:
                o[NameObject("/Title")] = TextStringObject(fixed)
            if "/First" in o:
                walk(o)
            item = o.get("/Next")

    walk(root["/Outlines"].get_object())
    w.write(str(pdf_path))


def citation_pages(pdf_path: pathlib.Path) -> dict:
    """Page number of every linked citation (span id sr-N), from Chromium's named destinations."""
    from pypdf import PdfReader
    r = PdfReader(str(pdf_path))
    pages = {}
    for name, dest in r.named_destinations.items():
        n = str(name).lstrip("/")
        if n.startswith("sr-"):
            pages[n] = r.get_destination_page_number(dest) + 1
    return pages


def pandoc_anchors(md_path: pathlib.Path) -> dict:
    """Heading text -> the id pandoc gives each level-1 section of the combined book."""
    out = subprocess.run(["pandoc", str(md_path), "-f", "markdown+smart", "--wrap=none", "-t", "html5",
                          "--section-divs"], check=True, capture_output=True, text=True).stdout
    anchors = {}
    for m in re.finditer(r'<section id="([^"]+)" class="level1[^"]*">\s*<h1>(.*?)</h1>', out, re.S):
        anchors[re.sub(r"<[^>]+>", "", m.group(2)).strip()] = m.group(1)
    return anchors


def build(book_key: str):
    meta = BOOKS[book_key]
    book_dir = ROOT / book_key
    DIST.mkdir(exist_ok=True)
    md = gather(book_dir)
    md_path = DIST / f"{meta['slug']}.md"
    md_path.write_text(md, encoding="utf-8")

    css = CSS.replace("ACCENT", meta["accent"])
    tpl_path = BUILD / "template.html"
    tpl_path.write_text(TEMPLATE, encoding="utf-8")

    common = ["pandoc", str(md_path), "-f", "markdown+smart", "--wrap=none",
              "--metadata", f"pagetitle={meta['title']} — {meta['subtitle']}"]

    # HTML: render each file separately so that notes collect at the end of each chapter.
    fragments, toc_items = [], []
    for f in sorted(book_dir.glob("*.md")):
        idp = "f" + f.stem.split("-")[0] + "-"
        frag = subprocess.run(["pandoc", str(f), "-f", "markdown+smart", "--wrap=none", "-t", "html5",
                               "--section-divs", "--id-prefix", idp],
                              check=True, capture_output=True, text=True).stdout
        fragments.append(frag)
        m = re.search(r'<section id="([^"]+)" class="level1">\s*<h1>(.*?)</h1>', frag, re.S)
        if m:
            toc_items.append((m.group(1), re.sub(r"<[^>]+>", "", m.group(2)).strip()))
    labels = {i: scripture.short_label(t) for i, t in toc_items}
    indexed = [(i, t) for i, t in toc_items if not t.startswith("For Further Reading")]
    toc_all = toc_items + [("index-of-scripture", "Index of Scripture")]
    toc_html = '<nav id="TOC" role="doc-toc">\n<ul>\n' + "\n".join(
        f'<li{" class=\"part\"" if t.startswith("Part ") else ""}><a href="#{i}">{t}</a></li>'
        for i, t in toc_all) + "\n</ul>\n</nav>\n"
    body = fragments[0] + "\n" + toc_html + "\n".join(fragments[1:])
    body = re.sub(r'<section id="(f[1-4]0-[^"]*)" class="level1">', r'<section id="\1" class="level1 part">', body)
    def mark_short(m):
        text = re.sub(r"<[^>]+>", "", m.group(2))
        cls = ' class="opening-short"' if len(text) < 220 else ""
        return f"{m.group(1)}<p{cls}>{m.group(2)}</p>"
    body = re.sub(r"(</blockquote>\s*)<p>(.*?)</p>", mark_short, body, flags=re.S)
    body, citations = scripture.annotate(body, indexed)
    colophon = ('<div class="colophon"><p>' + meta["series"] + "</p>"
                "<p>Set in EB Garamond (SIL Open Font License).</p></div>")

    def page(index_section: str) -> str:
        html = (TEMPLATE.replace("$pagetitle$", f"{meta['title']} — {meta['subtitle']}")
                .replace("$fonts$", font_faces(embed=True))
                .replace("$css$", css + DARK_CSS.replace("ACCENT_DARK", meta["accent_dark"]))
                .replace("$body$", body + "\n" + index_section))
        html = postprocess_html(html, meta)
        return html.replace("</main>", colophon + "\n</main>")

    html = page(scripture.index_html(citations, labels))
    (DIST / f"{meta['slug']}.html").write_text(html, encoding="utf-8")

    # EPUB: the same index, with chapter locators linked to pandoc's own heading ids.
    by_text = pandoc_anchors(md_path)
    anchors = {i: by_text[t] for i, t in toc_items if t in by_text}
    md_path.write_text(md + "\n" + scripture.index_markdown(
        citations, {i: l for i, l in labels.items() if i in anchors}, anchors), encoding="utf-8")
    epub_css = BUILD / f"epub-{meta['slug']}.css"
    epub_css.write_text(font_faces(embed=False).replace("url(fonts/", "url(../fonts/") + css
                        + "\n.index-cols { columns: auto !important; }\n", encoding="utf-8")
    font_args = []
    for f in sorted(FONTS.glob("*.woff2")):
        font_args += ["--epub-embed-font", str(f)]
    subprocess.run(common + ["-t", "epub3", "--toc", "--toc-depth=1", "--split-level=1",
                             "--css", str(epub_css), *font_args,
                             "--epub-cover-image", str(covers.make(meta["slug"])),
                             "--metadata", f"title={meta['title']}",
                             "--metadata", f"subtitle={meta['subtitle']}",
                             "--metadata", "lang=en-US",
                             "-o", str(DIST / f"{meta['slug']}.epub")], check=True)

    # PDF via headless Chromium, in two passes. The first links every citation from the
    # index, so that Chromium records the page of each; the second prints those pages.
    pdf_path = DIST / f"{meta['slug']}.pdf"
    print_path = DIST / f"{meta['slug']}.print.html"
    render = lambda: subprocess.run(["node", str(BUILD / "pdf.js"), str(print_path), str(pdf_path),
                                     meta["title"]], check=True)
    print_path.write_text(page(scripture.index_html(citations, labels, placeholder=True)), encoding="utf-8")
    render()
    pages = citation_pages(pdf_path)
    missing = {sid for sid, *_ in citations} - set(pages)
    if missing:
        print(f"warning: {len(missing)} citations without a page, e.g. {sorted(missing)[:5]}")
    print_html = page(scripture.index_html(citations, labels, pages=pages))
    print_path.write_text(print_html, encoding="utf-8")
    render()
    moved = {k: (v, pages[k]) for k, v in citation_pages(pdf_path).items() if pages.get(k) != v}
    if moved:
        print(f"warning: {len(moved)} citations changed page between passes, e.g. {list(moved.items())[:5]}")
    fix_outline(pdf_path, print_html)
    entries = len({(b, d) for _, b, _, d, _ in citations})
    print(f"index: {len(citations)} citations, {entries} entries")
    print(f"built {meta['slug']}: html, epub, pdf")


if __name__ == "__main__":
    (BUILD / "toc-only.html").write_text("<nav id=\"TOC\" role=\"doc-toc\">\n$toc$\n</nav>\n", encoding="utf-8")
    keys = sys.argv[1:] or [k for k in BOOKS if any((ROOT / k).glob("*.md"))]
    for k in keys:
        build(k.rstrip("/").split("/")[-1])
