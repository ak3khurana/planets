#!/usr/bin/env python3
"""Draw the e-book covers (1600 x 2560) with headless Chromium.

Each cover carries the series emblem, the symbolon: one round token broken in two.
*Formed* shows its own half in red with the other half only traced, *Built* the same
from the other side, and *The Profound Mystery* both halves joined along a seam of
gold. Output: books/dist/covers/<slug>.jpg
"""
import pathlib
import subprocess

BUILD = pathlib.Path(__file__).resolve().parent
DIST = BUILD.parent / "dist"
FONTS = BUILD / "fonts"

COVERS = {
    "formed": {
        "book": "Book One", "title": "Formed", "subtitle": "The Making, Meaning, and Mission of Man",
        "accent": "#7a2e22", "halves": ("solid", "ghost"),
        "verse": "Then the LORD God formed the man of dust from the ground and breathed into his "
                 "nostrils the breath of life.",
        "ref": "Genesis 2:7",
    },
    "built": {
        "book": "Book Two", "title": "Built", "subtitle": "The Making, Meaning, and Mission of Woman",
        "accent": "#2f5560", "halves": ("ghost", "solid"),
        "verse": "And the rib that the LORD God had taken from the man he made into a woman "
                 "and brought her to the man.",
        "ref": "Genesis 2:22",
    },
    "the-profound-mystery": {
        "book": "Book Three", "title": "The Profound Mystery",
        "subtitle": "Man, Woman, and the Divine Order of Love",
        "accent": "#7d5f17", "halves": ("solid", "solid"),
        "verse": "This mystery is profound, and I am saying that it refers to Christ and the church.",
        "ref": "Ephesians 5:32",
    },
}

SEAM = "M400 34L384 60L414 120L386 180L416 240L384 300L414 360L396 406"
LEFT = "M0 0H400L384 60L414 120L386 180L416 240L384 300L414 360L396 440H0Z"
RIGHT = "M800 0H400L384 60L414 120L386 180L416 240L384 300L414 360L396 440H800Z"


def half(side: str, mode: str, color: str) -> str:
    shift = -22 if side == "l" else 22
    if mode == "ghost":
        # The other half, only traced: what this book does not hold by itself.
        return f'''<g transform="translate({shift} 0)"><g clip-path="url(#c{side})">
  <circle cx="400" cy="220" r="178" fill="none" stroke="#1f1b16" stroke-opacity=".22" stroke-width="2.4"
    stroke-dasharray="7 9"/>
  <g fill="none" stroke="#1f1b16" stroke-opacity=".09" stroke-width="2">
    <circle cx="400" cy="220" r="148"/><circle cx="400" cy="220" r="112"/><circle cx="400" cy="220" r="76"/></g>
</g></g>'''
    return f'''<g transform="translate({shift} 0)"><g clip-path="url(#c{side})">
  <circle cx="400" cy="220" r="178" fill="{color}"/>
  <g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2">
    <circle cx="400" cy="220" r="148"/><circle cx="400" cy="220" r="112"/><circle cx="400" cy="220" r="76"/></g>
  <path d="M400 92V348M272 220H528" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>
</g></g>'''


def token(c: dict) -> str:
    left_mode, right_mode = c["halves"]
    left_color = "#7a2e22"
    right_color = "#2f5560"
    joined = left_mode == right_mode == "solid"
    seam = ""
    if joined:
        seam = f'''<path d="{SEAM}" fill="none" stroke="#e2b54f" stroke-width="10" filter="url(#glow)" opacity=".8"/>
<path d="{SEAM}" fill="none" stroke="#f1cf72" stroke-width="2.6"/>'''
    return f'''<svg viewBox="0 0 800 440" width="1240" height="682" xmlns="http://www.w3.org/2000/svg">
<defs><clipPath id="cl"><path d="{LEFT}"/></clipPath><clipPath id="cr"><path d="{RIGHT}"/></clipPath>
<filter id="glow" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="7"/></filter></defs>
{half("l", left_mode, left_color)}
{half("r", right_mode, right_color)}
{seam}
</svg>'''


def page(slug: str) -> str:
    c = COVERS[slug]
    title_size = 236 if len(c["title"]) < 8 else 138
    spacing = ".22em" if len(c["title"]) < 8 else ".1em"
    faces = "\n".join(
        f"@font-face{{font-family:'EB Garamond';font-style:{st};font-weight:{w};"
        f"src:url('file://{FONTS}/eb-garamond-{sub}-{w}-{st}.woff2') format('woff2');}}"
        for sub in ("latin", "latin-ext") for w in (400, 600) for st in ("normal", "italic"))
    title = c["title"].upper()
    if slug == "the-profound-mystery":
        title = "THE PROFOUND<br>MYSTERY"
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
{faces}
html, body {{ margin: 0; width: 1600px; height: 2560px; }}
body {{ background: #f6f0e3; color: #1f1b16; font-family: 'EB Garamond', serif; position: relative;
  overflow: hidden; font-variant-numeric: oldstyle-nums; }}
.frame {{ position: absolute; inset: 70px; border: 3px solid {c["accent"]}; }}
.frame::after {{ content: ""; position: absolute; inset: 16px; border: 1px solid {c["accent"]}; opacity: .55; }}
.series {{ position: absolute; top: 250px; width: 100%; text-align: center; font-size: 46px;
  letter-spacing: .42em; text-transform: uppercase; color: #6d6358; padding-left: .42em; }}
.series b {{ display: block; font-weight: 400; font-size: 40px; color: {c["accent"]}; margin-top: 26px; }}
h1 {{ position: absolute; top: {560 if len(c["title"]) < 8 else 520}px; width: 100%; margin: 0; text-align: center;
  font-weight: 400; font-size: {title_size}px; letter-spacing: {spacing}; padding-left: {spacing}; line-height: 1.08; }}
.sub {{ position: absolute; top: {900 if len(c["title"]) < 8 else 900}px; width: 100%; text-align: center;
  font-style: italic; font-size: 66px; color: {c["accent"]}; }}
.rule {{ position: absolute; top: 1040px; left: 740px; width: 120px; height: 2px; background: {c["accent"]}; }}
.token {{ position: absolute; top: 1190px; left: 180px; }}
.verse {{ position: absolute; top: 2010px; left: 260px; right: 260px; text-align: center; font-style: italic;
  font-size: 50px; line-height: 1.42; color: #3a332b; }}
.ref {{ display: block; font-style: normal; font-variant: small-caps; letter-spacing: .08em; font-size: 44px;
  color: #6d6358; margin-top: 22px; }}
</style></head><body>
<div class="frame"></div>
<div class="series">Image &amp; Likeness<b>{c["book"]}</b></div>
<h1>{title}</h1>
<div class="sub">{c["subtitle"]}</div>
<div class="rule"></div>
<div class="token">{token(c)}</div>
<div class="verse">&ldquo;{c["verse"]}&rdquo;<span class="ref">{c["ref"]}</span></div>
</body></html>'''


JS = r"""
const { chromium } = require('playwright');
(async () => {
  const [src, out] = process.argv.slice(1);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 2560 }, deviceScaleFactor: 1 });
  await p.goto('file://' + src);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: out, type: 'jpeg', quality: 90 });
  await b.close();
})();
"""


def make(slug: str) -> pathlib.Path:
    out_dir = DIST / "covers"
    out_dir.mkdir(parents=True, exist_ok=True)
    src = BUILD / f"cover-{slug}.html"
    src.write_text(page(slug), encoding="utf-8")
    out = out_dir / f"{slug}.jpg"
    subprocess.run(["node", "-e", JS, str(src), str(out)], check=True)
    src.unlink()
    return out


if __name__ == "__main__":
    for s in COVERS:
        print(make(s))
