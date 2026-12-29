\version "2.24.3"
\language "english"
\header {
  title = "Seasoned with Salt"
  subtitle = "Memory verse song · Colossians 4:6, word for word (World English Bible)"
  composer = "Music: Lantern Harbor · Text: Colossians 4:6 WEB (public domain)"
  tagline = "Lantern Harbor · Soli Deo Gloria"
}
\paper { #(set-paper-size "letter") top-margin = 12 bottom-margin = 12 left-margin = 16 right-margin = 16
  ragged-last-bottom = ##t system-system-spacing.basic-distance = #16 }
chordsPart = \chordmode { d2 a2 | d2. e4:m | d2 a2 | g2 d4 a4 | e2:m a2 | d2 g4 d4 }
melody = { \clef treble \key d \major \time 4/4 \tempo 4 = 104  
  \sectionLabel \markup \bold "Sing it twice: once with Pinch, once on your own" a'8 a'8 d''4 cs''8 b'8 a'8 b'8 | a'2 r4 fs'8 g'8 | a'8 d''4. r4 a'8 a'8 | b'4 a'4 fs'8 g'8 a'8 b'8 | a'4 g'8 fs'8 e'2 | d'8 fs'8 a'4 b'4 d''4 \bar "|." }
\score {
  <<
    \new ChordNames \chordsPart
    \new Staff { \new Voice = "mel" \melody }
    \new Lyrics \lyricsto "mel" { "Let" "your" "speech" "al" -- "ways" "be" "with" "grace," "sea" -- "soned" "with" "salt," "that" "you" "may" "know" "how" "you" "ought" "to" "an" -- "swer" "each" "one." "Co" -- "los" -- "sians" "four" "six!" }
  >>
  \layout { indent = 0 \context { \Score \override SpacingSpanner.base-shortest-duration = #(ly:make-moment 1/16) } }
}
