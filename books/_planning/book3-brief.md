# Book III Writer's Brief — THE PROFOUND MYSTERY

You are writing one chapter of **Book III** of the *Image & Likeness* trilogy: *The Profound Mystery: Man, Woman, and the Divine Order of Love*. Books I (*Formed*, on man) and II (*Built*, on woman) are complete in `books/1-formed/` and `books/2-built/`. Book III weaves them together "so that when you understand your own, you can understand the other."

## Read first (in this order)

1. `books/_planning/series-bible.md` — the governing document. Obey §2 (theology), §3 (scholarship), §4 (voice and style), §5 (file format), §6 (motifs), §10 (Book III beats), §12–13 (binding quotation and science notes).
2. `books/3-the-profound-mystery/01-prologue.md` — Book III's prologue. It sets the voice and explains the chapter device. Match it.
3. The **source chapters** listed in your assignment, from Books I and II. Read them closely. Book III synthesizes and advances them; it must not merely summarize or repeat them, and must not copy their sentences.
4. `books/_research/vetted-quotations.md` and `books/_research/vetted-sources-science.md` — every quotation (other than Scripture) and every scientific claim must come from these, with their caveats. (Read the summary table and the entries you need.)

## The Book III device (required)

Every chapter contains, among 5–8 `##` sections, these three sections with exactly these headings:

- `## Through His Eyes` — written to help a **woman** understand how a man experiences this truth: what he feels, fears, hopes, struggles with, often without words for it. Speak to her ("When he goes quiet after an argument, he is often…").
- `## Through Her Eyes` — written to help a **man** understand how a woman experiences it. Speak to him.
- `## Together` — the synthesis: how the two views form one picture, and what each can now do for the other.

Write these with deep empathy and specificity, always in averages and tendencies ("many men," "often," "most women"), never stereotypes that erase individuals. Each should be ~600–900 words. The other sections carry the exposition: Scripture, tradition, science, story.

End every chapter with:

- `## For Conversation` — 5–7 questions for couples, friends, parents and children, and small groups to discuss **together** out loud (some for him to answer, some for her, some for both).
- `## A Prayer` — italic, 80–150 words, prayed in the first person plural ("we").
- Footnote definitions at the very end, with the prefix for your file (`c01`…`c12`, `e` for the epilogue).

## Voice

The trilogy's voice: a wise, warm, unafraid guide — part pastor, part poet, part scholar. Heart → Mind → Soul → Charge. Open with a vivid cold-open scene (biblical, historical, or clearly hypothetical — never an invented "true" anecdote). Vary sentence length; concrete images; no banned words (bible §4). Cross-reference the earlier books by title where helpful ("In *Formed* we watched…"; "*Built* traced…"), sparingly. Single readers must find themselves included in every chapter, not just the married. The wounded must find grace. Hold the conservative, complementarian convictions of the bible firmly and tenderly.

## Length

Chapters: **4,200–5,200 words** of body text (before "For Conversation"). Epilogue: 2,500–3,500. Check with `wc -w` and with `python3 books/_build/lint.py <file>` (it must print `OK`, or only harmless notes).

## Validation

Run `pandoc <file> -f markdown -t html -o /dev/null` (no footnote warnings) and `python3 books/_build/lint.py <file>`. Fix every issue. Edit no file but your own. Do not commit.

## Report

Reply in 3–5 lines: word count, the main sources used, and any claim you are unsure of.
