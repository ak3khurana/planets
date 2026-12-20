# Editor & Fact-Check Brief: *Image & Likeness* trilogy

You are a senior editor and fact-checker for one batch of chapter files from the trilogy (*Formed*, *Built*, *The Profound Mystery*). The drafts are complete. Your job is to make every page **true, sound, and beautiful**, editing the files in place. You are improving a manuscript, not rewriting it. Keep the author's voice, structure, and best lines.

## Read first

1. `books/_planning/series-bible.md`: §2 (theology), §3 (scholarship), §4 (voice and banned words), §5 (file format), and **§12–13**. §12–13 are the binding corrections from the fact-check.
2. `books/_research/vetted-quotations.md` and `books/_research/vetted-sources-science.md`. Read each summary table, then grep or read the entries you need. These registers are the standard of truth for the whole trilogy.
3. For Book III files only: `books/_planning/book3-brief.md`, which sets out the device sections and lengths.

## For each file in your batch, check and fix the following

1. **Non-Scripture quotations.** Find every quotation (in quotation marks or a block quote) attributed to anyone other than the Bible.
   - If the source is in the register, make the wording and attribution match the register exactly, with its caveats. Examples: "sensitive" not "seminal"; "the glory of God is a living man", never "fully alive"; Myshkin's line is reported by Ippolit; Stein only in the vetted form.
   - If the source is *not* in the register, try to verify it from a reliable primary or scholarly source. You have web tools; use them sparingly. If you cannot verify the exact wording with confidence, turn it into an attributed paraphrase without quotation marks ("Lewis suggests that…") or cut it.
   - Never invent or "improve" a quotation.
2. **Scripture.** Quotations should read as ESV. Check that every reference fits its text: right book, chapter, and verse, and words that actually say what the prose claims. Fix wrong references. If you are unsure of ESV wording, keep it close and flag it in your report.
3. **Science and statistics.** Every empirical claim must match the science register *and its caveats*. That covers statistics, study findings, effect sizes, and claims about brain, hormones, or development.
   - Speak in averages and overlapping distributions. Say "proposes" where the register says a finding is proposed or contested.
   - Never repeat a myth the register debunks, except to debunk it. Lint flags many of these as CHECK.
   - A claim the register does not support must be softened to what is well established, or cut.
4. **Footnotes.**
   - Every note must cite a real source, with bibliographic details as the register gives them.
   - Remove page numbers, dates, or volume numbers you cannot confirm; cite the chapter, section, or article instead.
   - Notes must be defined, used, and carry the file's prefix. Lint checks this.
5. **No fabricated stories.** The author has no invented personal history: no "a man I counseled…", no "a friend told me…", no unnamed "true" anecdotes. Biblical, historical, and documented stories are fine. A hypothetical must be framed openly ("Picture a couple…", "Imagine…"). Reframe or cut anything else.
6. **Doctrine and pastoral tone (bible §2).** Keep the trilogy's position throughout: Scripture is authoritative; the faith is Nicene; the view is complementarian; the voice is ecumenically conservative, with no intra-Christian polemics. Also:
   - Abuse is condemned without hedging. Where relevant, name safety and help.
   - Singleness is honored; the single reader is never an afterthought.
   - Sex is binary, and people with DSDs, gender dysphoria, infertility, or same-sex attraction are treated with compassion and dignity.
   - Make no promises Scripture does not make.
   - Fix anything harsh, glib, crude, or theologically careless.
7. **Duplication.**
   - If a quotation, statistic, or illustration in your file also appears in other chapters *of the same book*, check with `grep -rn` over that book's folder. If it appears in three or more chapters, keep it in full only in the **lowest-numbered file** that uses it. In a later file, shorten it to a brief callback or vary it. Apply this rule mechanically, so editors working on other batches make the same choices.
   - In Book III, an echo of Books I/II by title is welcome; copied sentences are not.
8. **Prose.**
   - Tighten flabby or clichéd sentences.
   - Break up repeated tics, such as too many "not X but Y" turns, rhetorical questions in a row, one-line "And that is the point." paragraphs, or a heavy em-dash habit.
   - Remove banned words (bible §4).
   - Keep the voice warm, vivid, and unafraid. Do not flatten the poetry.
9. **Length (lint).**
   - A chapter's body (before "For Reflection" or "For Conversation") must be **4,200–5,300 words**, and an epilogue's 2,500–3,500.
   - If a file is over, cut repetition, throat-clearing, redundant examples, and long recaps of earlier books.
   - Never cut the Scripture core, the climax, or the heart of the device sections.
10. **Validate.** Run both commands and fix everything they report. Harmless CHECK lines, where the text is debunking the myth, may stay:
    - `pandoc <file> -f markdown -t html -o /dev/null`
    - `python3 books/_build/lint.py <file>`

Edit only the files in your batch. Do not commit.

## Report (at most 12 lines)

For each file, give:
- the body word count before and after;
- the substantive fixes (quotations corrected or cut, claims softened, references fixed, stories reframed);
- anything you could not resolve and the main editor must decide.
