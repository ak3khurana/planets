# Image & Likeness

A trilogy of Christian books on manhood, womanhood, and the divine order of love.

| | Title | Subject |
|---|---|---|
| Book One | *Formed: The Making, Meaning, and Mission of Man* | What a man is (Gen 2:7) |
| Book Two | *Built: The Making, Meaning, and Mission of Woman* | What a woman is (Gen 2:22) |
| Book Three | *The Profound Mystery: Man, Woman, and the Divine Order of Love* | Man and woman together (Eph 5:32) |

Each book joins Scripture, theology, and the long tradition of the church with the best current genetics, neuroscience, psychology, and sociology. Book Three is written for men and women to read side by side. Each of its chapters looks at one truth *Through His Eyes*, *Through Her Eyes*, and *Together*, and ends with questions for conversation.

## Read

The finished editions are in `dist/`:

- `dist/site/index.html`: the web edition, a landing page that links to all three books (open in any browser; it reads well on phones and has a dark mode).
- `dist/formed.pdf`, `dist/built.pdf`, `dist/the-profound-mystery.pdf`: print editions, 6 × 9 in, with page-numbered contents and bookmarks.
- `dist/*.epub`: e-book editions for Apple Books, Kobo, and other EPUB readers.

Each book ends with an Index of Scripture. In the PDF it gives page numbers, and each number is a link to the place where the passage is cited; on the web it gives chapters, each linked to the exact citation, which is highlighted on arrival; in the EPUB it gives chapters, linked to their openings. The e-books and the web edition carry covers drawn from the series emblem, the broken token of the landing page.

## Layout

- `1-formed/`, `2-built/`, `3-the-profound-mystery/`: the manuscripts, one Markdown file per section, in reading order. Footnotes sit at the end of each file.
- `_planning/series-bible.md`: the governing document. It sets out the theology, scholarly standards, voice, chapter structure, recurring motifs, and the binding corrections from the fact-check.
- `_planning/book3-brief.md`, `_planning/qa-brief.md`: the briefs for the Book Three writers and for the editors.
- `_research/vetted-quotations.md`, `_research/vetted-sources-science.md`: the fact-check registers. Every non-biblical quotation and scientific claim in the books was checked against these.
- `_build/`: the build scripts. `scripture.py` finds the Scripture references and builds the index (a bare reference such as "(2:11)" always continues the book last named); `covers.py` draws the covers.

## Build

Requires Python 3, Pandoc 3, Node with Playwright (Chromium), poppler-utils (`pdftotext`), and `pypdf`.

```sh
python3 books/_build/lint.py books/1-formed books/2-built books/3-the-profound-mystery   # checks
python3 books/_build/build.py      # HTML, EPUB, and PDF for each book, in books/dist/
python3 books/_build/site.py       # the web edition, in books/dist/site/
```

Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), copyright © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved. The books are set in EB Garamond (SIL Open Font License).
