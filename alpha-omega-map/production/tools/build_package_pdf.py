"""Combine the production briefs into one PDF for sending to studios.

    python3 build_package_pdf.py

Needs pandoc, and Node with the playwright package and its Chromium."""
import os
import subprocess
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DOCS = [
    "README.md",
    "PRODUCTION_GUIDE.md",
    "series/DESIGN_BRIEFS.md",
    "series/CASTING.md",
    "S01E01/S01E01_Shot_List.md",
    "series/music/MUSIC_BRIEF.md",
    "series/BRAND_KIT.md",
    "S01E01/S01E01_Church_and_Family_Kit.md",
    "S01E01/S01E01_Let_There_Be_Light_Timing.md",
]
CSS = """
@page { size: Letter; margin: 0.7in 0.7in 0.8in 0.7in; }
body { font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1d1b3a; }
h1 { font-size: 20pt; color: #8a1c1c; border-bottom: 3px solid #e8c56a; padding-bottom: 4px; page-break-before: always; }
h1:first-of-type { page-break-before: avoid; }
h2 { font-size: 14pt; color: #1d1b3a; margin-top: 1.3em; }
h3 { font-size: 12pt; color: #5b3a7a; }
table { border-collapse: collapse; width: 100%; margin: 0.6em 0; font-size: 9.5pt; page-break-inside: auto; }
th, td { border: 1px solid #d9c9a0; padding: 4px 6px; vertical-align: top; text-align: left; }
th { background: #f3e3bd; }
tr { page-break-inside: avoid; }
blockquote { border-left: 4px solid #e8c56a; margin: 0.6em 0; padding: 0.2em 0.9em; background: #fffaf0; }
code, pre { font-family: 'DejaVu Sans Mono', monospace; font-size: 8.5pt; background: #f6f2e6; }
pre { padding: 8px; white-space: pre; overflow: hidden; }
pre, pre code { font-size: 6.8pt; }
.cover { text-align: center; padding-top: 2.4in; page-break-after: always; }
.cover .t { font-size: 30pt; font-weight: bold; color: #8a1c1c; }
.cover .s { font-size: 16pt; margin-top: 10px; }
.cover .d { font-size: 11pt; margin-top: 40px; color: #555; }
"""
# Printed by Node Playwright's Chromium: argv[1] is the HTML file, argv[2] the PDF.
PRINT_JS = r"""
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage();
  await pg.goto('file://' + process.argv[1]);
  await pg.pdf({
    path: process.argv[2], format: 'Letter', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: "<div style='font-size:8px;width:100%;text-align:center;color:#777'>" +
      "The Alpha &amp; Omega Map &middot; S1E1 Production Package &middot; <span class='pageNumber'></span></div>",
    margin: { top: '0.7in', bottom: '0.8in', left: '0.7in', right: '0.7in' },
  });
  await b.close();
})();
"""


def main():
    parts = []
    for d in DOCS:
        html = subprocess.run(["pandoc", "-f", "gfm", "-t", "html", os.path.join(ROOT, d)], capture_output=True,
                              text=True, check=True).stdout
        parts.append(f"<section>{html}</section>")
    cover = ("<div class='cover'><div class='t'>THE ALPHA &amp; OMEGA MAP</div>"
             "<div class='s'>Production Package · Season 1, Episode 1<br>\"Let There Be Light\" (Genesis 1:1–5)</div>"
             "<div class='d'>Briefs for the studio, voice director, composer and church partners.<br>"
             "The screenplay is a separate PDF.</div></div>")
    doc = f"<html><head><meta charset='utf-8'><style>{CSS}</style></head><body>{cover}{''.join(parts)}</body></html>"
    out = os.path.join(ROOT, "Production_Package.pdf")
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as f:
        f.write(doc)
        tmp = f.name
    subprocess.run(["node", "-e", PRINT_JS, tmp, out], check=True)
    os.remove(tmp)
    print(out)


if __name__ == "__main__":
    main()
