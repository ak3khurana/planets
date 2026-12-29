\version "2.24.3"
\language "english"
\header {
  title = "Did You Hear?"
  subtitle = "The Gossip Gulls · doo-wop shuffle; each verse jumps up a key as the rumor grows"
  composer = "Words and music: Lantern Harbor"
  tagline = "Lantern Harbor · Soli Deo Gloria"
}
\paper { #(set-paper-size "letter") top-margin = 12 bottom-margin = 12 left-margin = 16 right-margin = 16
  ragged-last-bottom = ##t system-system-spacing.basic-distance = #16 }
chordsPart = \chordmode { c1 | a1:m | f1 | g1:7 | c1 | c1 | g1:7 | c1 | a1:m | f1 | g1:7 | c1 | df1 | af1:7 | df1 | bf1:m | gf1 | af1:7 | df1 | d1 | a1:7 | d1 | b1:m | g1 | a1:7 | d1 | ef1 | bf1:7 | ef1 | c1:m | af1 | bf1:7 | ef1 }
melody = { \clef treble \key c \major \time 4/4 \tempo 4 = 138 \mark \markup \small "swing the eighths" 
  \sectionLabel \markup \bold "Hook · all three gulls" e'8 g'8 c''4 e'8 g'8 c''4 | a'8 a'8 g'8 a'8 c''8 a'8 g'4 | a'8 a'8 a'8 a'8 a'8 c''4 a'8 | b'8 b'8 b'8 b'8 d''2 | e'8 g'8 c''2 r4 | \sectionLabel \markup \bold "Verse 1 · Gilly" c''8 c''8 c''8 a'8 g'8 g'8 a'8 g'8 | a'4 b'4 c''2 | \sectionLabel \markup \bold "Hook" e'8 g'8 c''4 e'8 g'8 c''4 | a'8 a'8 g'8 a'8 c''8 a'8 g'4 | a'8 a'8 a'8 a'8 a'8 c''4 a'8 | b'8 b'8 b'8 b'8 d''2 | e'8 g'8 c''2 r4 | \sectionLabel \markup \bold "Verse 2 · Gully (up a key)" \key df \major df''8 df''8 df''8 bf'8 af'8 af'8 bf'8 af'8 | bf'4 c''4 df''2 | \sectionLabel \markup \bold "Hook" f'8 af'8 df''4 f'8 af'8 df''4 | bf'8 bf'8 af'8 bf'8 df''8 bf'8 af'4 | bf'8 bf'8 bf'8 bf'8 bf'8 df''4 bf'8 | c''8 c''8 c''8 c''8 ef''2 | f'8 af'8 df''2 r4 | \sectionLabel \markup \bold "Verse 3 · Gus (up a key)" \key d \major d''8 d''8 d''8 b'8 a'8 a'8 b'8 a'8 | b'4 cs''4 d''2 | \sectionLabel \markup \bold "Hook" fs'8 a'8 d''4 fs'8 a'8 d''4 | b'8 b'8 a'8 b'8 d''8 b'8 a'4 | b'8 b'8 b'8 b'8 b'8 d''4 b'8 | cs''8 cs''8 cs''8 cs''8 e''2 | fs'8 a'8 d''2 r4 | \sectionLabel \markup \bold "Verse 4 · all, frantic (up a key)" \key ef \major ef''8 ef''8 ef''8 c''8 bf'8 bf'8 c''8 bf'8 | c''8 c''8 d''8 d''8 ef''4 g''4 | \sectionLabel \markup \bold "Hook · biggest" g'8 bf'8 ef''4 g'8 bf'8 ef''4 | c''8 c''8 bf'8 c''8 ef''8 c''8 bf'4 | c''8 c''8 c''8 c''8 c''8 ef''4 c''8 | d''8 d''8 d''8 d''8 f''2 | g'8 bf'8 ef''2 r4 \bar "|." }
\score {
  <<
    \new ChordNames \chordsPart
    \new Staff { \new Voice = "mel" \melody }
    \new Lyrics \lyricsto "mel" { "Did" "you" "hear?" "Did" "you" "hear?" "Gath" -- "er" "round" "and" "lend" "an" "ear!" "I" "heard" "it" "from" "a" "crab" "who" "heard" "it" "from" "a" "gull!" "Did" "you" "hear?!" "Cap" -- "tain" "Bea" -- "con" "said" "to" -- "night's" "his" "fi" -- "nal" "night!" "Did" "you" "hear?" "Did" "you" "hear?" "Gath" -- "er" "round" "and" "lend" "an" "ear!" "I" "heard" "it" "from" "a" "crab" "who" "heard" "it" "from" "a" "gull!" "Did" "you" "hear?!" "Bea" -- "con's" "go" -- "ing" "out!" "He's" "gon" -- "na" "lose" "his" "light!" "Did" "you" "hear?" "Did" "you" "hear?" "Gath" -- "er" "round" "and" "lend" "an" "ear!" "I" "heard" "it" "from" "a" "crab" "who" "heard" "it" "from" "a" "gull!" "Did" "you" "hear?!" "Bea" -- "con's" "fall" -- "ing" "down!" "He's" "sink" -- "ing" "in" "the" "sea!" "Did" "you" "hear?" "Did" "you" "hear?" "Gath" -- "er" "round" "and" "lend" "an" "ear!" "I" "heard" "it" "from" "a" "crab" "who" "heard" "it" "from" "a" "gull!" "Did" "you" "hear?!" "A" "mon" -- "ster" "ate" "the" "light" -- "house" "and" "it's" "com" -- "ing" "af" -- "ter" "ME!" "Did" "you" "hear?" "Did" "you" "hear?" "Gath" -- "er" "round" "and" "lend" "an" "ear!" "I" "heard" "it" "from" "a" "crab" "who" "heard" "it" "from" "a" "gull!" "Did" "you" "hear?!" }
  >>
  \layout { indent = 0 \context { \Score \override SpacingSpanner.base-shortest-duration = #(ly:make-moment 1/16) } }
}
