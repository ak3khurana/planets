#!/usr/bin/env python3
"""Assemble the web edition of the trilogy: a landing page plus the three book pages.

Run after build.py. Writes dist/site/{index,formed,built,the-profound-mystery}.html.
"""
import html as H
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
SITE = DIST / "site"

BOOKS = [
    {
        "slug": "formed", "dir": "1-formed", "n": "Book One", "title": "Formed",
        "subtitle": "The Making, Meaning, and Mission of Man",
        "color": "#7a2e22", "dark": "#e0917a",
        "verse": "Then the LORD God formed the man of dust from the ground and breathed into his "
                 "nostrils the breath of life, and the man became a living creature.",
        "ref": "Genesis 2:7",
        "about": "What is a man? <em>Formed</em> answers from Genesis and the Gospels, from the long "
                 "wisdom of the church, and from the best of genetics, neuroscience, and psychology. "
                 "A man is dust that God has breathed on. He is set in a garden to work it and keep it, "
                 "to guard what is given him, and to spend his strength for others as Christ spent his.",
        "search": "Formed is Book One of the Image & Likeness trilogy, a Christian book on what a man is. "
                  "It joins Scripture, theology and the science of sex differences across a prologue, "
                  "thirteen chapters and an epilogue, set as a readable web book with endnotes.",
    },
    {
        "slug": "built", "dir": "2-built", "n": "Book Two", "title": "Built",
        "subtitle": "The Making, Meaning, and Mission of Woman",
        "color": "#2f5560", "dark": "#8cc3cf",
        "verse": "And the rib that the LORD God had taken from the man he made into a woman "
                 "and brought her to the man.",
        "ref": "Genesis 2:22",
        "about": "What is a woman? <em>Built</em> follows her from the garden to the empty tomb, through "
                 "Scripture, the church's long memory, and biology and psychology at their best. The Hebrew "
                 "says God <em>built</em> her, as a house is built. She is a helper in the image of the God "
                 "who helps, a woman of valor, and the mother of all living.",
        "search": "Built is Book Two of the Image & Likeness trilogy, a Christian book on what a woman is. "
                  "It joins Scripture, theology and the science of sex differences across a prologue, "
                  "thirteen chapters and an epilogue, set as a readable web book with endnotes.",
    },
    {
        "slug": "the-profound-mystery", "dir": "3-the-profound-mystery", "n": "Book Three",
        "title": "The Profound Mystery", "subtitle": "Man, Woman, and the Divine Order of Love",
        "color": "#7d5f17", "dark": "#d9b45f",
        "verse": "This mystery is profound, and I am saying that it refers to Christ and the church.",
        "ref": "Ephesians 5:32",
        "about": "Written for men and women to read side by side. Each chapter looks at one truth "
                 "<em>Through His Eyes</em>, then <em>Through Her Eyes</em>, then <em>Together</em>, so "
                 "that a man can understand the woman beside him and a woman the man. It moves from Eden "
                 "through marriage, friendship, parenthood, and grace for the broken, to the wedding feast "
                 "of the Lamb.",
        "search": "The Profound Mystery is Book Three of the Image & Likeness trilogy, a Christian book on "
                  "man and woman together: marriage, singleness, friendship, parenthood and grace. Each "
                  "chapter sees one truth through his eyes, through her eyes and together.",
    },
]


def toc(slug: str):
    page = (DIST / f"{slug}.html").read_text(encoding="utf-8")
    nav = re.search(r'<nav id="TOC".*?</nav>', page, re.S).group(0)
    items = re.findall(r'<li( class="part")?><a href="#([^"]+)">(.*?)</a></li>', nav, re.S)
    return [(bool(p), i, re.sub(r"<[^>]+>", "", t)) for p, i, t in items]


def words(book_dir: str) -> int:
    n = 0
    for f in sorted((ROOT / book_dir).glob("*.md")):
        t = re.sub(r"^\[\^[^\]]+\]:.*$", "", f.read_text(encoding="utf-8"), flags=re.M)
        n += len(re.findall(r"[A-Za-z0-9’'-]+", t))
    return n


def bar(current: str) -> str:
    links = "".join(
        f'<a href="{b["slug"]}.html"{" aria-current=\"page\"" if b["slug"] == current else ""}>{b["title"]}</a>'
        for b in BOOKS)
    return ('<nav class="series-bar"><a class="home" href="index.html">Image &amp; Likeness</a>'
            f'<span class="books">{links}</span></nav>')


BAR_CSS = """<style>
.series-bar{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem;justify-content:space-between;align-items:center;
  max-width:34rem;margin:0 auto;padding:1rem 1.1rem 0;font-size:.78rem;letter-spacing:.02em}
.series-bar a{color:var(--muted);text-decoration:none;padding:.5rem 0;display:inline-block}
.series-bar a:hover,.series-bar a:focus-visible{color:var(--accent)}
.series-bar .home{font-style:italic}
.series-bar .books{display:flex;gap:1rem;flex-wrap:wrap}
.series-bar [aria-current]{color:var(--accent)}
@media print{.series-bar{display:none}}
</style>"""


def book_page(b: dict):
    page = (DIST / f"{b['slug']}.html").read_text(encoding="utf-8")
    meta = f'<meta name="claude:search" content="{H.escape(b["search"])}">'
    page = page.replace("</title>", "</title>\n" + meta, 1)
    page = page.replace("</head>", BAR_CSS + "\n</head>", 1)
    page = page.replace("<body>", "<body>\n" + bar(b["slug"]), 1)
    (SITE / f"{b['slug']}.html").write_text(page, encoding="utf-8")


TOKEN_SVG = """<svg class="token" viewBox="0 0 800 440" role="img"
  aria-labelledby="tk-t tk-d" preserveAspectRatio="xMidYMid meet">
<title id="tk-t">A symbolon: one token broken into two halves</title>
<desc id="tk-d">A round token split along a jagged seam. The left half, labelled Formed, is deep red;
the right half, labelled Built, is blue-green. The rings carved on each half only line up when the two
are brought together, and a line of gold, labelled The Profound Mystery, shines in the seam.</desc>
<defs>
  <clipPath id="tk-l"><path d="M0 0H400L384 60L414 120L386 180L416 240L384 300L414 360L396 440H0Z"/></clipPath>
  <clipPath id="tk-r"><path d="M800 0H400L384 60L414 120L386 180L416 240L384 300L414 360L396 440H800Z"/></clipPath>
  <filter id="tk-g" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>
<g transform="translate(-22 0)">
  <g clip-path="url(#tk-l)">
    <circle cx="400" cy="220" r="178" fill="#7a2e22"/>
    <g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2">
      <circle cx="400" cy="220" r="148"/><circle cx="400" cy="220" r="112"/><circle cx="400" cy="220" r="76"/>
    </g>
    <path d="M400 92V348M272 220H528" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>
  </g>
  <text x="300" y="228" class="tk-label">Formed</text>
</g>
<g transform="translate(22 0)">
  <g clip-path="url(#tk-r)">
    <circle cx="400" cy="220" r="178" fill="#2f5560"/>
    <g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2">
      <circle cx="400" cy="220" r="148"/><circle cx="400" cy="220" r="112"/><circle cx="400" cy="220" r="76"/>
    </g>
    <path d="M400 92V348M272 220H528" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>
  </g>
  <text x="500" y="228" class="tk-label">Built</text>
</g>
<path d="M400 34L384 60L414 120L386 180L416 240L384 300L414 360L396 406" fill="none"
  stroke="#e2b54f" stroke-width="10" filter="url(#tk-g)" opacity=".75"/>
<path d="M400 34L384 60L414 120L386 180L416 240L384 300L414 360L396 406" fill="none"
  stroke="#f1cf72" stroke-width="2.5"/>
<text x="400" y="432" class="tk-gold">The Profound Mystery</text>
</svg>"""


def index_page():
    cards = []
    for b in BOOKS:
        items = toc(b["slug"])
        chapters = [(i, t) for part, i, t in items if not part]
        lis = "".join(f'<li><a href="{b["slug"]}.html#{i}">{H.escape(t)}</a></li>' for i, t in chapters)
        n_ch = sum(1 for _, t in chapters if t.startswith("Chapter"))
        w = words(b["dir"])
        cards.append(f"""
<section class="book" id="{b['slug']}" style="--c:{b['color']};--cd:{b['dark']}">
  <div class="wrap book-grid">
    <div class="book-head">
      <img class="cover" src="covers/{b['slug']}.jpg" width="1600" height="2560" alt="Cover of {b['title']}" loading="lazy">
      <p class="n">{b['n']}</p>
      <h2>{b['title']}</h2>
      <p class="sub">{b['subtitle']}</p>
      <blockquote><p>{b['verse']}</p><cite>{b['ref']}</cite></blockquote>
      <p class="about">{b['about']}</p>
      <p class="facts">{n_ch} chapters · about {round(w, -3):,} words</p>
      <a class="read" href="{b['slug']}.html">Begin reading {b['title']}</a>
    </div>
    <ol class="contents">{lis}</ol>
  </div>
</section>""")
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Image &amp; Likeness</title>
<meta name="claude:search" content="Image &amp; Likeness is a trilogy of Christian books on manhood, womanhood and marriage: Formed, Built and The Profound Mystery. This landing page shows a broken two-part token and links to each book's chapters. It reads like a publisher's series page or an online library.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#ffffff,#121110);--ink:light-dark(#1d1a17,#ece6dc);
  --muted:light-dark(#5f5850,#aaa196);--rule:light-dark(#e4ddd2,#2e2a26)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:19px/1.55 "EB Garamond",Garamond,Georgia,serif;overflow-x:clip}}
a{{color:inherit}}
.wrap{{max-width:1180px;margin:0 auto;padding:0 20px}}
header.wrap{{padding:44px 20px 8px;text-align:center}}
header h1{{font-weight:400;font-size:clamp(40px,7vw,64px);line-height:1.05;margin:0}}
header .tag{{font-style:italic;color:var(--muted);font-size:clamp(19px,2.4vw,23px);margin:.5rem auto 0;max-width:36rem}}
.token{{display:block;width:min(100%,640px);height:auto;margin:14px auto 0;max-height:52vh}}
.tk-label{{font:italic 30px "EB Garamond",Georgia,serif;fill:#fff;text-anchor:middle}}
.tk-gold{{font:italic 22px "EB Garamond",Georgia,serif;fill:light-dark(#7d5f17,#e2b54f);text-anchor:middle}}
.lead{{max-width:40rem;margin:18px auto 44px;text-align:center;color:var(--ink)}}
.lead p{{margin:.6rem 0}}
.book{{background:var(--c);color:#fff;padding:56px 0}}
.book-grid{{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:28px 56px;align-items:start}}
.cover{{float:right;width:150px;height:auto;margin:4px 0 18px 26px;border-radius:2px;
  box-shadow:0 1px 2px rgba(0,0,0,.25),0 10px 28px rgba(0,0,0,.35)}}
.n{{margin:0;font-style:italic;opacity:.85}}
.book h2{{font-weight:400;font-size:clamp(38px,5.4vw,52px);line-height:1.05;margin:.1rem 0 .2rem}}
.sub{{margin:0 0 1.2rem;font-style:italic;font-size:22px;opacity:.92}}
blockquote{{margin:0 0 1.2rem;padding-left:1rem;border-left:2px solid rgba(255,255,255,.5)}}
blockquote p{{margin:0;font-style:italic}}
cite{{display:block;font-style:normal;font-size:16px;opacity:.85;margin-top:.3rem}}
.about{{margin:0 0 .8rem}}
.facts{{margin:0 0 1.4rem;font-size:16px;opacity:.85}}
.read{{display:inline-block;background:#fff;color:var(--c);text-decoration:none;padding:12px 22px;
  border-radius:999px;font-weight:600;min-height:44px}}
.read:hover,.read:focus-visible{{outline:2px solid #fff;outline-offset:3px}}
.contents{{list-style:none;margin:0;padding:0;columns:1;border-top:1px solid rgba(255,255,255,.35)}}
.contents li{{border-bottom:1px solid rgba(255,255,255,.22)}}
.contents a{{display:block;padding:9px 0;text-decoration:none;font-size:17px}}
.contents a:hover,.contents a:focus-visible{{text-decoration:underline}}
.how.wrap{{padding:56px 20px 40px}}
.how h2{{font-weight:400;font-size:clamp(32px,4.4vw,44px);line-height:1.05;margin:0 0 1.2rem;text-align:center}}
.steps{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin:0;padding:0;list-style:none}}
.steps li{{border-top:3px solid var(--s);padding-top:12px}}
.steps b{{display:block;font-weight:600;font-size:21px;margin-bottom:.2rem}}
.steps p{{margin:0;color:var(--muted)}}
footer.wrap{{border-top:1px solid var(--rule);padding:24px 20px 40px;color:var(--muted);font-size:15px}}
footer p{{margin:.3rem 0;max-width:52rem}}
@media (prefers-color-scheme:dark){{:root:not([data-theme=light]) .book{{background:color-mix(in srgb,var(--c) 70%,#000)}}}}
:root[data-theme=dark] .book{{background:color-mix(in srgb,var(--c) 70%,#000)}}
@media (max-width:760px){{.book-grid,.steps{{grid-template-columns:minmax(0,1fr)}}.book{{padding:40px 0}}
  .cover{{width:104px;margin-left:16px}}}}
</style>
</head>
<body>
<header class="wrap">
  <h1>Image &amp; Likeness</h1>
  <p class="tag">Three books on man, woman, and the divine order of love</p>
</header>
{TOKEN_SVG}
<div class="wrap lead">
  <p>In the ancient world a <em>symbolon</em> was a token broken in two. Each friend kept one half, and when
  the halves were brought together and the jagged edges fit, each knew the other. Male and female are like that:
  neither one is the whole image of God alone.</p>
  <p>Read your own book first, then the other's, then the third side by side.</p>
</div>
{''.join(cards)}
<section class="how wrap">
  <h2>How to read the trilogy</h2>
  <ol class="steps">
    <li style="--s:#7a2e22"><b>Know your own</b><p>A man begins with <em>Formed</em>, a woman with <em>Built</em>.
      Each chapter ends with questions for reflection and a prayer.</p></li>
    <li style="--s:#2f5560"><b>Learn the other</b><p>Then read the other book, to see from the inside
      what God made the one across the table to be.</p></li>
    <li style="--s:#b08a2e"><b>Read it together</b><p><em>The Profound Mystery</em> is for two: spouses,
      engaged couples, friends, parents and grown children, small groups. Each chapter ends with questions for
      conversation.</p></li>
  </ol>
</section>
<footer class="wrap">
  <p>Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), copyright © 2001 by Crossway,
  a publishing ministry of Good News Publishers. Used by permission. All rights reserved.</p>
  <p>If you are in danger at home, in the United States you can call the National Domestic Violence Hotline at
  1-800-799-7233. Elsewhere, contact your local emergency services.</p>
</footer>
</body>
</html>
"""
    (SITE / "index.html").write_text(page, encoding="utf-8")


if __name__ == "__main__":
    SITE.mkdir(parents=True, exist_ok=True)
    for b in BOOKS:
        book_page(b)
    index_page()
    (SITE / "covers").mkdir(exist_ok=True)
    for b in BOOKS:
        shutil.copy(SITE.parent / "covers" / f"{b['slug']}.jpg", SITE / "covers" / f"{b['slug']}.jpg")
    print("site written to", SITE)
