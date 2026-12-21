# Books

Two books on becoming mature before marriage, written from a conservative viewpoint: one for India and one for America. They share a conviction, not a text. Each is written for its own culture.

## India: *Before the Fire*

*Seven Steps Every Son and Daughter of India Must Walk Alone Before Walking Them Together*

The book is built on the Saptapadi, the seven steps of the Hindu wedding. Each of its seven Parts walks one step (nourishment, strength, prosperity, joy, the generations, the seasons, friendship) and has four movements:

1. **A story chapter.** Together these make up a novel about Kabir (Lucknow) and Meera (Bhopal, working in Pune). Their engagement breaks three weeks before the wedding, and the two of them spend the next two years becoming the people who could have married.
2. **The Step.** A teaching chapter addressed to both sons and daughters.
3. **To the Son** and **To the Daughter.** Two letters written in a parent's voice.
4. **The Mirror.** Seven questions for the reader.

An Introduction and Prologue open the book. An Epilogue, *A Word to Parents* and *Your First Step* close it. In total it runs to about 95,000 words, or 249 pages at 6 × 9 in.

- `india/manuscript/` holds the source chapters in Markdown, in reading order.
- `india/BOOK-BIBLE.md` holds the canon: thesis, voice rules, characters, timeline and continuity notes.
- `india/build/` holds the compiled editions: PDF (typeset for print), EPUB, DOCX (editable manuscript), a single-file HTML reading copy, and the combined Markdown.
- `india/tools/` holds the build script and stylesheets.

### Building

```
python3 books/india/tools/build.py            # md, docx, epub and pdf
python3 books/india/tools/build.py pdf        # one target
```

The build needs pandoc, python-docx, pypdf, Node with Playwright (Chromium), and the EB Garamond font installed locally. The PDF is made in two passes: first the body is rendered with an outline, then the contents page is numbered from that outline. The front matter is rendered without page numbers and the two parts are merged.

## America: *Words You Can Keep*

*What Every American Son and Daughter Must Become Before They Say the Vow*

The book is built on the eight phrases of the traditional wedding vow from the Book of Common Prayer: *I take thee*, *to have and to hold*, *from this day forward*, *for better, for worse*, *for richer, for poorer*, *in sickness and in health*, *to love and to cherish* and *till death us do part*. It defines maturity as the ability to make a promise and keep it when it costs you. Each of its eight Parts has four movements:

1. **A story chapter.** Together these make up a novel about the twins Wes Mercer (Marietta, Ohio) and Hannah Mercer (an ICU nurse in Denver). Eighteen years after their father walked out, the first of his letters arrives. Over the next two years Wes is apprenticed to an old electrician and Hannah learns to stop keeping score, and both become people who can keep a vow.
2. **A teaching chapter** addressed to both sons and daughters.
3. **To My Son** and **To My Daughter.** Letters from Dan Mercer, the father who left, now sober and trying to tell his children the truth.
4. **The Rehearsal.** Practices and questions for the reader.

An Introduction and Prologue open the book. An Epilogue, *A Word to Parents* and *Before You Say It* close it. In total it runs to about 95,000 words, or PAGES pages at 6 × 9 in.

- `america/manuscript/` holds the source chapters in Markdown, in reading order.
- `america/BOOK-BIBLE.md` holds the canon: thesis, voice rules, characters and timeline. `america/notes/` holds the detailed canon notes the writers kept for each Part.
- `america/build/` holds the compiled editions: PDF, EPUB, DOCX, the HTML reading copy and the combined Markdown.
- `america/tools/` holds the build script and stylesheets, adapted from the India book's.

```
python3 books/america/tools/build.py          # md, docx, epub and pdf
```

The two books share a toolchain and a conviction, but nothing else: different frameworks, different stories, different readers.
