\version "2.24.3"
\language "english"
\header {
  title = "Breakfast on the Shore"
  subtitle = "Captain Beacon's Story Light · John 21 · a gentle sea ballad"
  composer = "Words and music: Lantern Harbor · after John 21:1–23"
  tagline = "Lantern Harbor · Soli Deo Gloria"
}
\paper { #(set-paper-size "letter") top-margin = 12 bottom-margin = 12 left-margin = 16 right-margin = 16
  ragged-last-bottom = ##t system-system-spacing.basic-distance = #16 }
chordsPart = \chordmode { f2. | c2. | f2. | c2. | d2.:m | f2. | bf2. | c2. | f2. | f4. bf4. | f2. | c2. | f2. | f4. c4. | c4. f4. | f2. | f2. | d4.:m c4. | bf4. c4. | f2. | f4. bf4. | c2. | f4. c4. | f2. }
melody = { \clef treble \key f \major \time 6/8 \tempo 4. = 56  
  \sectionLabel \markup \bold "Verses 1–3 · Captain Beacon" c'4 d'8 f'4 f'8 | g'4 a'8 a'4 g'8 | f'4 g'8 a'4. | r2 r8 c'8 | d'4 f'8 f'4 g'8 | a'4 c''8 a'4 g'8 | f'4 g'8 f'4. | r2 r8 c'8 | f'4 f'8 a'4 a'8 | c''4 c''8 d''4 c''8 | a'4 g'8 f'4. | r2 r8 c''8 | c''4 a'8 a'4 g'8 | a'4 c''8 a'8 g'8 f'8 | g'4 a'8 f'4. | r2. | \sectionLabel \markup \bold "Refrain · after each verse (1: Feed my lambs · 2: Tend my sheep · 3: Feed my sheep)" a'4 g'8 f'4 g'8 | a'4. c''4. | d''4 c''8 a'4 g'8 | f'2. | a'4 a'8 bf'4 a'8 | g'4 f'8 g'4 a'8 | c''4 a'8 g'4. | f'2. \bar "|." }
\score {
  <<
    \new ChordNames \chordsPart
    \new Staff { \new Voice = "mel" \melody }
    \new Lyrics \lyricsto "mel" { "Sev" -- "en" "tired" "fish" -- "er" -- "men," "out" "the" "whole" "night" "through," "Not" "a" "fish" "in" "all" "the" "nets," "noth" -- "ing" "more" "to" "do." "Then" "a" "Strang" -- "er" "on" "the" "shore" "called" "a" -- "cross" "the" "sea:" "Cast" "your" "net" "on" "the" "right" "side!" "and" "full" "as" "full" "could" "be!" "Si" -- "mon," "do" "you" "love" "Me?" "Lord," "You" "know" "I" "do." "Feed" "My" "lambs," "and" "fol" -- "low" "Me," "I" "have" "work" "for" "you." }
\new Lyrics \lyricsto "mel" { "It's" "the" "Lord!" "cried" "John," "and" "Pe" -- "ter" "jumped" "right" "in!" "Swim" -- "ming" "for" "the" "shore" "to" "the" "One" "who" "loves" "him" "so." "There" "by" "a" "fire" "of" "coals," "with" "fish" "and" "bread" "laid" "on." "Je" -- "sus" "said," "Come" "and" "eat" "break" -- "fast!" "At" "the" "break" "of" "dawn." "Si" -- "mon," "do" "you" "love" "Me?" "Lord," "You" "know" "I" "do." "Tend" "My" "sheep," "and" "fol" -- "low" "Me," "I" "have" "work" "for" "you." }
\new Lyrics \lyricsto "mel" { "Then" "a" "say" -- "ing" "spread" "a" -- "mong" "the" "broth" -- "ers" "wide:" "John" "will" "nev" -- "er" "die!" "But" "that's" "not" "what" "Je" -- "sus" "said." "So" "John" "wrote" "it" "down" "so" "that" "we" "would" "al" -- "ways" "know:" "Go" "back" "to" "what" "He" "real" -- "ly" "said," "and" "let" "ru" -- "mors" "go." "Si" -- "mon," "do" "you" "love" "Me?" "You" "know" "ev" -- "'ry" -- "thing!" "Feed" "My" "sheep," "and" "fol" -- "low" "Me," "I" "have" "work" "for" "you." }
  >>
  \layout { indent = 0 \context { \Score \override SpacingSpanner.base-shortest-duration = #(ly:make-moment 1/16) } }
}
